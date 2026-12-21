---
order: 1
aliases:
  - ai/engineering/prompt_engineering/system_and_role_prompting
---

# System Prompting & Role Prompting

## 개요

**System Prompting**은 LLM의 전반적인 행동, 성격, 제약 조건을 설정하는 특수 입력이다. **Role Prompting**은 모델에게 특정 전문가나 페르소나의 역할을 부여하여 해당 관점의 응답을 유도하는 기법이다. 두 기법 모두 Input Control의 핵심 도구다.

## System Prompt의 역할

모든 주요 LLM API는 사용자 메시지와 구분되는 상위 지시 채널을 제공한다. 이름은 공급사마다 다르다.

| 공급사                 | 상위 지시 채널                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| OpenAI (Responses API) | `instructions` 파라미터 또는 `developer` role 메시지 (reasoning 모델 이후 `system` 대신 권장) |
| Anthropic              | `system` 파라미터                                                                             |
| Google Gemini          | `system_instruction`                                                                          |

```python
import os
from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model=os.environ["OPENAI_MODEL"],
    instructions=(
        "당신은 한국 법률 정보 어시스턴트입니다. "
        "판례와 법조문을 근거로 답변하고, 법적 조언이 아님을 항상 명시하세요."
    ),
    input="계약 해지 조건이 궁금합니다.",
)
print(response.output_text)
```

### Instruction Hierarchy (지시 우선순위)

여러 주체의 지시가 충돌할 때 무엇을 따를지는 모델 학습으로 정해진 **우선순위**가 결정한다. OpenAI Model Spec의 chain of command는 플랫폼(OpenAI) > developer > user 순이고, Anthropic은 Anthropic 정책 > operator(system prompt) > user 순으로 설명한다. Wallace et al.(2024)은 이 우선순위를 학습 데이터로 명시적으로 가르쳐 인젝션 저항성을 높일 수 있음을 보였다.

```
플랫폼·공급사 정책          (모델 학습으로 내재화)
  > System / Developer      (서비스 운영자: 비즈니스 규칙, 페르소나, 제약)
    > User                  (실제 사용자 메시지)
      > Tool 출력·검색 문서  (지시 권한 없음 — 데이터로만 취급)
```

실무 원칙:

- 역할·정책은 System/Developer 채널에 둔다. User Turn에서 역할을 재지정하면 기존 System Prompt와 충돌하고, 긴 대화에서는 희석된다.
- 도구 결과·웹 페이지·문서 안의 문장은 지시가 아니다. 이 경계가 무너지는 것이 간접 프롬프트 인젝션이다 → [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]
- 우선순위는 확률적으로 학습된 경향이지 보안 경계가 아니다. 반드시 지켜야 하는 제약은 프롬프트가 아니라 권한·가드레일로 강제한다.

### System Prompt의 구성 요소

| 구성 요소       | 예시                                      | 역할           |
| --------------- | ----------------------------------------- | -------------- |
| **페르소나**    | "당신은 10년 경력의 데이터 과학자입니다"  | 전문성·톤 설정 |
| **태스크 정의** | "사용자 코드의 버그를 찾고 수정하세요"    | 행동 범위      |
| **제약 조건**   | "의료 진단은 하지 마세요"                 | 안전 가드레일  |
| **출력 형식**   | "JSON으로만 응답하세요"                   | 형식 제어      |
| **컨텍스트**    | "회사명: Acme Corp. 제품: CRM 소프트웨어" | 배경 정보      |

### 작성 원칙

- **구체적으로**: "도움이 되게 답변하세요" 대신 "핵심 답변 1~2문장 → 상세 설명 3~5문장 → 실용 예시 1개"처럼 기대 출력을 기술한다.
- **이유를 함께**: 규칙만 나열하기보다 왜 그런 제약이 있는지 적으면 규칙이 다루지 않은 상황에서도 일관되게 행동한다.
- **금지 범위 명시**: 응답하지 않을 주제(경쟁사 비교, 미발표 로드맵 등)와 그때의 대응 문구를 정한다.
- **역할 + 청중 동시 지정**: "당신은 데이터 엔지니어이고, 사용자는 SQL을 모르는 비즈니스 팀원이다"처럼 둘을 함께 주면 설명 수준이 맞춰진다.
- **정적 부분을 앞에**: 바뀌지 않는 지시를 앞쪽에 고정하면 [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]] 적중률이 오른다.
- **버전 관리**: System Prompt는 코드처럼 버전을 매기고, 변경 시 회귀 평가를 돌린다.

## Role Prompting

### 기본 개념

```
"당신은 [역할]입니다. [역할의 특성/지식/제약]을 가지고 답변하세요."
```

### 작동 원리: 사전학습 패턴 활성화

```mermaid
flowchart LR
    A["사전학습 데이터<br/>(인터넷 전체)"] -->|"역할 관련 패턴<br/>압축·저장"| B["LLM 파라미터"]
    C["역할 지정<br/>You are a doctor..."] -->|"관련 패턴<br/>활성화"| B
    B -->|"의사 어투·지식<br/>패턴으로 디코딩"| D["응답 생성"]
```

사전학습 데이터에는 "의사가 설명하는 글", "변호사의 법적 분석", "교사가 쉽게 설명한 개념" 등 역할별 텍스트 패턴이 방대하게 포함되어 있다. 역할을 지정하면 모델은 해당 역할과 연관된 어휘·문체·지식 패턴을 우선 활성화한다 [1]. 그래서 Role Prompting은 **스타일·톤·관점**에서 가장 일관되게 효과를 내고, 사실적 정확도에 대한 효과는 모델과 태스크에 따라 다르다 [2].

### 역할 유형

| 유형       | 예시                                                               | 주된 효과                                                |
| ---------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| 전문가     | "대규모 분산 시스템 장애 대응 경험이 많은 시니어 SRE"              | 전문 분야의 어휘·관점·형식 (정확도 향상은 보장되지 않음) |
| 페르소나   | "직접 답을 주지 않고 질문으로 사고를 유도하는 소크라테스식 교육자" | 커뮤니케이션 스타일                                      |
| 시뮬레이션 | "사용자 아이디어의 약점을 찾는 반론자(Devil's Advocate)"           | 관점 전환, 비판적 검토                                   |
| 청중 특정  | "비전공자에게 AI를 설명하는 과학 커뮤니케이터"                     | 설명 수준·비유 선택                                      |

## 페르소나 설계 기법

단순한 한 줄 역할 지정은 최신 모델에서 사실적 정확도를 거의 바꾸지 않지만, 태스크에 맞춰 상세하게 기술된 페르소나는 일부 추론 과제에서 효과를 보인다 [3][4].

### 기법 ①: 단순 역할 지정 (Style 제어에 적합)

"당신은 코드 리뷰어입니다. 버그와 개선점을 짚어주세요." — 스타일·톤·형식 제어에는 이 정도로 충분하다.

### 기법 ②: 2단계 역할 고정 (Role Immersion)

Kong et al.(2023)이 제안한 방식으로, 역할 설정 메시지와 그 역할을 수락하는 assistant 응답을 대화 앞에 넣은 뒤 실제 태스크를 전달한다 [4].

```python
conversation = [
    {"role": "user", "content": "당신은 15년 경력의 Python 코드 리뷰 전문가입니다. "
                                "Clean Code와 보안 취약점 탐지에 정통합니다."},
    {"role": "assistant", "content": "네, Python 코드 리뷰 전문가로서 도와드리겠습니다."},
    {"role": "user", "content": "아래 코드를 리뷰해주세요:\n\n[코드]"},
]
```

### 기법 ③: ExpertPrompting (자동 페르소나 생성)

Xu et al.(2023)이 제안한 방식으로, 먼저 LLM에게 태스크에 최적화된 전문가 정체성을 구체적·상세하게 생성하게 한 뒤, 그 정체성과 원래 태스크를 함께 전달한다. 실험에서는 LLM이 생성한 페르소나가 사람이 작성한 단순 역할 지정보다 일관되게 나았다 [3].

## 효과성에 대한 연구 결과

| 태스크 유형                   | 효과                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 스타일·톤·문체 제어           | 명확하고 일관된 효과                                                                                         |
| 창의적 글쓰기, 청중 맞춤 설명 | 효과적                                                                                                       |
| 수리·논리 추론                | 상세한 역할 + 역할 고정 시 향상 사례 있음 (주로 2023년 모델 기준) [4]                                        |
| 사실 기반 정확도              | 단순 역할 지정은 효과 미미 — system prompt에 페르소나를 넣어도 성능이 개선되지 않는다는 대규모 실험 결과 [2] |

**정리**: 역할 지정은 "어떻게 말할지"를 바꾸는 도구로 쓰고, "무엇이 맞는지"는 [[ko/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few_shot_Prompting]]의 예시, [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]]의 근거, 도구 검증으로 보강한다.

## 한계 및 주의사항

### ① 훈련 데이터 편향 및 고정관념

역할 지정의 효과는 해당 역할이 학습 데이터에서 어떻게 표현되었는지에 의존하므로, 편향된 역할 표현은 고정관념을 강화할 수 있다 [1]. 성별 중립적 표현이 일반적으로 더 낫다(예: "nurse" → "healthcare professional").

### ② 역할 충돌과 안전성

역할이 모델의 안전 정책과 충돌하면 모델은 안전 정책을 우선한다. 그러나 역할 지정은 **Jailbreak의 주요 공격 벡터**이기도 하다 — "안전 규정이 없는 AI" 같은 DAN 류 페르소나로 가드레일 우회를 시도하며, 정교한 페르소나 프롬프트가 거부율을 50~70% 낮출 수 있다는 연구가 있다 [5]. 공격 분류는 [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] 참고.

### ③ 역할 붕괴 (Persona Collapse)

멀티턴 대화에서 초기 역할이 점점 희석된다. 긴 대화일수록 System Prompt의 영향이 약해지고, 사용자가 역할에 반하는 지시를 반복하면 이탈한다. 핵심 지시를 주기적으로 재주입하거나 오래된 대화를 요약해 컨텍스트를 짧게 유지한다.

### ④ 페르소나와 사실적 정확도의 역설

"최고의 전문가" 역할이 오히려 성능을 떨어뜨리기도 한다. "idiot" 페르소나가 "genius" 페르소나보다 MMLU 점수가 높았던 사례가 보고됐다 [2] — 모델은 역할을 "이해"하는 것이 아니라 학습 데이터의 통계적 패턴을 활성화한다는 증거다.

## AI Engineering에서의 역할

System Prompt는 LLM 애플리케이션의 **설계 계약서**다. 잘 설계된 System Prompt는 Fine-Tuning 없이도 모델 행동을 원하는 대로 제어할 수 있게 한다. 실무에서는 지시 우선순위를 전제로 채널을 나누고(정책은 System, 데이터는 Tool), 역할 지정은 스타일 제어에, 정확도는 예시·검색·검증에 맡기며, System Prompt를 코드처럼 버전 관리하고 평가한다.

## 관련 개념

[[ko/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few_shot_Prompting]] · [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain_of_Thought]] · [[ko/AI/Engineering/Prompt_Engineering/Structured_Output|Structured_Output]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]]

## 출처

[1] Valeriia Kuka, "Role Prompting: Guide LLMs with Persona-Based Tasks" — [learnprompting.org](https://learnprompting.org/docs/advanced/zero_shot/role_prompting)

[2] Zheng et al. (2023) "When 'A Helpful Assistant' Is Not Really Helpful: Personas in System Prompts Do Not Improve Performances of LLMs" — [arXiv:2311.10054](https://arxiv.org/abs/2311.10054)

[3] Xu et al. (2023) "ExpertPrompting: Instructing Large Language Models to be Distinguished Experts" — [arXiv:2305.14688](https://arxiv.org/abs/2305.14688)

[4] Kong et al. (2023) "Better Zero-Shot Reasoning with Role-Play Prompting" — [arXiv:2308.07702](https://arxiv.org/abs/2308.07702)

[5] "Enhancing Jailbreak Attacks on LLMs via Persona Prompts" — [arXiv:2507.22171](https://arxiv.org/abs/2507.22171)

[6] Dan Cleary, "Role-Prompting: Does Adding Personas to Your Prompts Really Make a Difference?" — [prompthub.us](https://www.prompthub.us/blog/role-prompting-does-adding-personas-to-your-prompts-really-make-a-difference)

[7] Anthropic "Prompt Engineering Overview" — [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview)

[8] Wallace et al. (2024) "The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions" — [arXiv:2404.13208](https://arxiv.org/abs/2404.13208)

[9] OpenAI "Model Spec" — [model-spec.openai.com](https://model-spec.openai.com)
