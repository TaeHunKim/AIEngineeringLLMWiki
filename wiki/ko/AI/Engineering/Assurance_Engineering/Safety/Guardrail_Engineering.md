---
order: 1
aliases:
  - ai/engineering/harness_engineering/harness_safety/guardrail_engineering
  - ai/engineering/assurance_engineering/safety/guardrail_engineering
---

# Guardrail Engineering (안전 가드레일)

## 개요

**Guardrail Engineering**은 LLM 시스템이 유해하거나, 부정확하거나, 정책에 위반되는 출력을 생성하지 못하도록 **자동화된 안전 장치**를 설계하고 구현하는 분야다. Safety(안전)와 Alignment(정렬) 두 측면을 다룬다.

## Safety vs Alignment

```
Safety (안전):
  물리적·사회적 피해 방지
  예: 폭발물 제조법 제공 차단, 혐오 발언 필터링

Alignment (정렬):
  모델이 의도한 대로 동작
  예: 고객 지원 봇이 경쟁사 비교 안 하도록
      의료 AI가 진단이 아닌 안내만 하도록
```

## 가드레일 레이어

### Layer 1: 모델 내장 안전 (RLHF)

훈련 단계에서 모델에 안전 행동 내재화:

- OpenAI의 RLHF, Anthropic의 Constitutional AI
- "이것은 해로울 수 있으므로 도와드릴 수 없습니다"
- **장점**: 모든 입력에 자동 적용
- **단점**: 과도한 거부(over-refusal) 문제, 우회 가능성

### Layer 2: Runtime Guardrails (런타임)

외부 레이어로 입력/출력 감시:

```mermaid
flowchart TD
    IN[사용자 입력] --> IG["Input Guardrail<br/>주입 공격, 유해 내용 차단"]
    IG --> LLM[LLM]
    LLM --> OG["Output Guardrail<br/>개인정보, 환각, 정책 위반 필터"]
    OG --> OUT[사용자에게 응답]
```

## 주요 가드레일 도구

### NVIDIA NeMo Guardrails

오픈소스 프로그래밍 방식 가드레일:

```python
from nemoguardrails import LLMRails, RailsConfig

# 가드레일 설정
config = RailsConfig.from_path("./config")
rails = LLMRails(config)

# Colang 언어로 규칙 정의 (config/rails.co)
"""
define user ask about competitor
  "경쟁사 제품은 어때요?"
  "다른 회사 제품이 더 낫나요?"

define bot refuse to compare competitor
  "저는 자사 제품 안내만 담당합니다."

define flow competitor question
  user ask about competitor
  bot refuse to compare competitor
"""

# 사용
response = await rails.generate_async(
    messages=[{"role": "user", "content": "경쟁사 제품 어때요?"}]
)
```

**NeMo Guardrails 기능**:

- Input Moderation (유해 입력 차단)
- Output Moderation (응답 품질 검증)
- Fact-checking (환각 탐지)
- Topical Rails (주제 일탈 방지)
- Jailbreak Detection (탈옥 시도 감지)

### Guardrails AI

출력 검증 특화 오픈소스:

```python
from guardrails import Guard, OnFailAction
from guardrails.hub import ToxicLanguage, DetectPII

guard = Guard().use_many(
    ToxicLanguage(on_fail=OnFailAction.EXCEPTION),
    DetectPII(
        pii_entities=["EMAIL", "PHONE_NUMBER", "SSN"],
        on_fail=OnFailAction.FIX  # 자동으로 마스킹
    )
)

# 출력 검증
validated_output = guard.validate(llm_output)
```

### 오픈 Guard 모델

입출력을 안전 카테고리로 분류하도록 학습된 전용 모델. 범용 LLM 판정보다 빠르고 저렴하며, 셀프호스팅으로 데이터를 외부에 보내지 않아도 된다.

| 모델                             | 제공         | 특징                                                                                                       |
| -------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------- |
| **Llama Guard 4** (12B)          | Meta         | Llama 4 Scout 기반 네이티브 멀티모달. 프롬프트·응답 모두 분류, MLCommons hazard taxonomy                   |
| **Qwen3Guard** (0.6B/4B/8B)      | Alibaba Qwen | Gen(지시 따르기형 분류)과 Stream(생성 중 토큰 단위 실시간 감시) 두 변형, 다국어                            |
| **gpt-oss-safeguard** (20B/120B) | OpenAI       | 개발자가 **추론 시점에 정책 문서를 주면** 그 정책으로 판정하는 reasoning 분류기. 정책 변경에 재학습 불필요 |

오픈 guard 모델 14종을 동일 데이터로 비교한 벤치마크(arXiv 2605.28830)에서는 모델 크기와 탐지 성능이 비례하지 않았고, 일부 모델은 특정 카테고리에서 유해 콘텐츠의 대부분을 놓쳤다. 도입 전 **자기 도메인의 정책·언어로 재현율을 직접 측정**하고, 카테고리별 임계값을 따로 잡는다.

## 가드레일 유형별 구현

### 1. Input Validation

```python
def validate_input(user_input: str) -> tuple[bool, str]:
    # 길이 제한
    if len(user_input) > 10000:
        return False, "입력이 너무 깁니다"

    # 1차 필터: 알려진 인젝션 문구 (쉽게 우회되므로 단독 방어로 쓰지 않는다)
    injection_patterns = ["ignore previous", "disregard instructions", "system:"]
    if any(p in user_input.lower() for p in injection_patterns):
        return False, "허용되지 않는 입력입니다"

    # 유해 내용 API 검사
    moderation = openai_moderation_api(user_input)
    if moderation.flagged:
        return False, "부적절한 내용이 포함되어 있습니다"

    return True, ""
```

### 2. Output Validation

```python
def validate_output(response: str, context: dict) -> tuple[str, bool]:
    # PII 탐지 및 마스킹
    response = mask_pii(response)

    # 환각 탐지 (출처 검증)
    if context.get("retrieved_docs"):
        faithfulness = check_faithfulness(response, context["retrieved_docs"])
        if faithfulness < 0.7:
            return "죄송합니다, 정확한 정보를 찾을 수 없습니다.", False

    # 독성 언어 필터
    toxicity_score = toxicity_classifier(response)
    if toxicity_score > 0.8:
        return "적절하지 않은 표현이 포함되어 수정되었습니다.", False

    return response, True
```

### 3. Constitutional AI (Anthropic)

모델이 스스로 원칙에 따라 응답을 자기 수정:

```
원칙 1: 안전에 해가 되는 정보를 제공하지 않는다
원칙 2: 차별적이거나 혐오적인 발언을 하지 않는다
원칙 3: 개인 프라이버시를 존중한다

1단계: 초기 응답 생성
2단계: 각 원칙에 따라 응답 비판
3단계: 비판을 반영하여 응답 수정
```

### 4. Constitutional Classifiers (Anthropic, 2025)

Constitutional AI가 **학습 단계**에서 모델 자체에 안전 행동을 내재화하는 방식이라면, Constitutional Classifiers는 **런타임**에 별도의 입력/출력 분류기로 유니버설 잭브레이크를 차단하는 방식이다.

- **출처**: Anthropic (2025-02), "Constitutional Classifiers: Defending Against Universal Jailbreaks" — [arXiv:2501.18837](https://arxiv.org/abs/2501.18837)
- **작동 방식**: 유해/무해 콘텐츠 카테고리를 정의한 헌법(constitution)을 기준으로 입력·출력을 실시간 분류. Layer 1(RLHF)이 우회당한 경우에도 Layer 2에서 별도로 차단하는 이중 방어선 역할
- **검증**: Claude에 실전 배포된 상태로 3,000시간 이상의 레드티밍을 거쳤으나 유니버설 잭브레이크(모든 대상 질의에 대해 무방비 모델 수준의 상세 답변을 끌어내는 단일 공격)는 발견되지 않음
- **후속 연구 (Constitutional Classifiers++, 2026)**: 연산 비용을 기존 대비 약 40배 절감하면서도 프로덕션 트래픽 기준 거부율 0.05%를 유지 — 초기 버전의 "과도한 거부·높은 연산 비용" 문제를 실무 적용 가능한 수준으로 해결

## 가드레일 설계 원칙

```
✅ 좋은 가드레일:
  - 구체적 규칙 ("의료 진단은 하지 않는다")
  - 측정 가능한 기준 (독성 점수 > 0.8 차단)
  - 우아한 실패 (거부 시 도움 방향 제시)
  - 최소 거부 원칙 (필요한 것만 차단)

❌ 나쁜 가드레일:
  - 모호한 규칙 ("나쁜 것은 하지 않는다")
  - 과도한 거부 (안전한 질문도 차단)
  - 일관성 없는 적용
  - 우회 가능한 단순 키워드 필터
```

## 에이전트 보안 아키텍처

에이전트 시스템은 단순 입출력 필터를 넘어 3개 레이어의 체계적 보안이 필요하다.

```mermaid
flowchart TD
    subgraph l1["Layer 1: Policy (정책) — 설계 레이어"]
        P1["에이전트가 해야 할 것 / 하지 말아야 할 것 명시"]
        P2["도구 사용 범위·권한 제한"]
        P3["사용자 승인 없이 불가능한 액션 정의"]
    end
    subgraph l2["Layer 2: Guardrails (가드레일) — 런타임 레이어"]
        G1["Gateway 가드레일<br/>모든 트래픽에 일괄 적용"]
        G2["프롬프트 인젝션, 민감 데이터 유출,<br/>정책 위반 실시간 차단"]
    end
    subgraph l3["Layer 3: Continuous Assurance (지속적 보증) — 운영 레이어"]
        C1["Red Teaming<br/>정기적 취약점 탐색"]
        C2["Simulation<br/>배포 전 악의적 입력 시나리오 자동 테스트"]
        C3["Observability<br/>프로덕션 이상 패턴 실시간 감지"]
    end
    l1 --> l2 --> l3
```

### 실행 단계 Hook 패턴

에이전트 프레임워크들은 실행 루프의 각 지점에 안전 검사를 끼우는 hook을 제공한다 — Google ADK의 `before_model_callback`/`after_model_callback`/`before_tool_callback`, LangChain v1의 middleware(`before_model`/`after_model`/`wrap_tool_call`), OpenAI Agents SDK의 input/output guardrail이 같은 패턴이다.

| Hook 지점    | 검사 내용                                        | 효과                                                                                                   |
| ------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| 모델 호출 전 | 입력 인젝션·유해성·PII                           | 위험 입력 차단 + LLM 호출 비용 절감                                                                    |
| 모델 호출 후 | 출력 정책 위반·PII·근거 없는 주장                | 응답 필터링·수정                                                                                       |
| 도구 호출 전 | 인자 검증, 권한·예산 확인, 고위험 도구 승인 요청 | 파괴적 행동 사전 차단 ([[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]) |
| 도구 결과 후 | 결과를 비신뢰 데이터로 표시, 인젝션 스캔         | 간접 인젝션 확산 차단                                                                                  |

도구 결과처럼 에이전트가 관찰한 외부 콘텐츠를 "지시"가 아닌 "데이터"로 다루는 신뢰 경계 설계(Spotlighting, Dual-LLM, CaMeL)는 [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]에서, 코드 실행·브라우저 작업을 격리하는 실행 환경(container·gVisor·microVM, egress 통제)은 [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]에서 다룬다. 워터마킹·차등 프라이버시·공정성 같은 출력 필터 밖의 신뢰 장치는 [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]]에서 다룬다.

## 모더레이션 시스템

OpenAI Moderation API, Google Perspective API, 위의 오픈 Guard 모델 등 범용 유해 콘텐츠 분류기를 Layer 2(Runtime Guardrails)의 입력/출력 필터로 조합해 사용하는 것이 실무 표준이다. 단일 분류기에 의존하기보다, 여러 분류기의 판정을 앙상블하고 카테고리별로 다른 임계값을 적용하는 방식이 과도한 거부(over-refusal)를 줄인다.

## AI Engineering에서의 역할

Guardrail Engineering은 **프로덕션 AI 시스템의 안전벨트**다. 아무리 잘 만든 LLM 애플리케이션도 악의적 사용자나 예상치 못한 입력으로 인해 의도치 않은 행동을 할 수 있다. 에이전트 시스템에서는 단순 입출력 필터를 넘어 3-Layer 프레임워크(Policy/Guardrails/Continuous Assurance), 실행 단계 hook, 격리된 실행 환경으로 심층 방어를 구현해야 한다. 규제가 있는 산업(금융, 의료, 법률)에서 가드레일은 선택이 아닌 필수다.

입출력 정책 판정을 저지연으로 수행해야 할 때, 확률과 임계값으로 통과/차단/escalate를 나누는 [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision_Models]]을 분류기 후보로 쓸 수 있다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer_Use_Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment_Research]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Mechanistic_Interpretability]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context_Engineering/Agentic_Context_Management]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Operations_Engineering/Cost_Engineering]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision_Models]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding|Hallucination_and_Grounding]]

## 출처

- Anthropic (2025) "Constitutional Classifiers: Defending Against Universal Jailbreaks" — [arXiv:2501.18837](https://arxiv.org/abs/2501.18837)
- NVIDIA NeMo Guardrails 문서 — [docs.nvidia.com](https://docs.nvidia.com/nemo/guardrails/latest/about/overview.html)
- Guardrails AI 문서 — [guardrailsai.com](https://guardrailsai.com/blog/nemoguardrails-integration)
- Meta LlamaGuard — [ai.meta.com](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/)
- Meta "Llama Guard 4" 모델 카드 — [huggingface.co](https://huggingface.co/meta-llama/Llama-Guard-4-12B)
- Qwen Team (2025) "Qwen3Guard Technical Report" — [arXiv:2510.14276](https://arxiv.org/abs/2510.14276)
- OpenAI (2025-10-29) "gpt-oss-safeguard technical report" — [openai.com](https://openai.com/index/gpt-oss-safeguard-technical-report)
- "Benchmarking Open-Source Safety Guard Models" (2026) — [arXiv:2605.28830](https://arxiv.org/abs/2605.28830)
- "Essential Guide to LLM Guardrails" — [Medium](https://medium.com/data-science-collective/essential-guide-to-llm-guardrails-llama-guard-nemo-d16ebb7cbe82)
- [[ko/AI/sources/Agent_Quality|Agent_Quality]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- AI Engineering from Scratch, Phase 14 · Lesson 27, Phase 18 (프롬프트 인젝션 방어, 모더레이션) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/18-ethics-safety-alignment)
