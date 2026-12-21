---
order: 3
aliases:
  - ai/engineering/harness_engineering/harness_evaluation/benchmarking
  - ai/engineering/assurance_engineering/evaluation/benchmarking
---

# Benchmarking (벤치마킹)

## 개요

**Benchmarking**은 표준화된 테스트 세트를 사용하여 LLM의 능력을 측정하고 모델 간 객관적 비교를 가능하게 하는 평가 방법론이다. 단일 숫자로 복잡한 LLM 능력을 요약하는 것의 한계가 있으나, 커뮤니티 기준 설정과 진보 추적에 필수적이다.

## 주요 벤치마크

### MMLU (Massive Multitask Language Understanding)

- **저자**: Hendrycks et al. (2021)
- **내용**: 57개 과목 × 15,000+ 객관식 문제 (초등수학 ~ 전문 법률·의학)
- **측정**: 일반 세계 지식 + 문제 해결 능력
- **현황**: 프론티어 모델들이 85~90% 이상으로 수렴하면서 포화(saturation)되어, 현재는 기초 하한선 점검이나 MMLU-Pro·GPQA 등 고난도 변형으로 보완된다.

```
포함 과목 예시:
  초등/중등/고등 수학, 미국 역사, 컴퓨터 과학
  법률, 의학, 물리, 심리학, 경제학 등 57개 분야
  → 언어 모델의 "교육 수준" 측정에 가장 많이 인용됨
```

### HumanEval

- **저자**: Chen et al., OpenAI (2021)
- **내용**: 164개 Python 함수 작성 문제 (독스트링 → 코드 생성)
- **측정**: 코딩 능력 (통과율 = pass@k)
- **특징**: 단위 테스트로 객관적 정오 판별

```python
# HumanEval 문제 예시
def has_close_elements(numbers: List[float], threshold: float) -> bool:
    """Check if in given list of numbers, are any two numbers closer to each other
    than given threshold.

    >>> has_close_elements([1.0, 2.0, 3.0], 0.5)
    False
    >>> has_close_elements([1.0, 2.8, 3.0, 4.0, 5.0, 2.0], 0.3)
    True
    """
    # 모델이 이 함수 본체를 작성해야 함
```

**pass@k 메트릭**: k개 생성 중 하나라도 테스트 통과할 확률

### HellaSwag

- **저자**: Zellers et al. (2019)
- **내용**: 일상 상황 다음 문장 선택 (4지선다)
- **측정**: 상식 추론
- **특징**: 틀린 선택지가 통계적으로 그럴듯하게 설계 (AI 혼동 목적)

```
상황: "그는 잔디밭에 호스를 들고 나갔다."
정답: "그는 화단에 물을 주기 시작했다."
오답: "그는 자동차에서 뛰어내렸다." (통계적으로 그럴듯하나 문맥상 틀림)
```

### GSM8K

- 초등~중학교 수학 단어 문제 8,500개
- Chain-of-Thought 평가에 자주 사용됐으나 프론티어 모델 기준 사실상 포화

### MATH

- 고등~대학 수학 경시대회 문제
- 미적분, 선형대수, 확률 등 포함 (추론 모델 도입 이후 AIME·FrontierMath 등으로 난이도 상향 이동)

### GPQA (Graduate-level Google-Proof Q&A)

- 박사급 전문가도 어려운 문제 (생물학, 화학, 물리)
- "Google로도 쉽게 못 찾는" 깊은 전문 지식 측정

### SWE-bench

- 실제 GitHub 이슈 해결 벤치마크
- LLM이 실제 코드 버그를 고치고 단위 테스트를 통과하는 능력 측정

#### SWE-bench Verified (2024)

- **제작**: OpenAI가 원본 SWE-bench 중 이슈 설명이 불충분하거나 애초에 풀 수 없는 문제를 제거하고, 사람이 직접 검증한 **500개 문제 서브셋**으로 재구성
- **의의**: 원본 SWE-bench는 "실제로는 풀 수 없는 문제"가 섞여 있어 모델 간 비교가 왜곡된다는 지적이 있었는데, 이를 해소한 버전. 한동안 프론티어 모델 발표의 대표 지표로 인용됐다
- **현재 상태**: OpenAI는 2026-02에 Verified 점수 보고를 중단했다. 자체 audit에서 모델이 자주 실패한 문제 138개 중 59.4%가 테스트·문제 설명 결함을 가졌고, 학습 데이터 contamination 증거도 확인됐다(vendor 자체 분석)

#### SWE-bench Pro (Scale AI, 2025-09)

Verified보다 더 어려운 문제 셋 — 여러 파일에 걸친 변경과 더 긴 시간 지평의 작업을 요구한다. 다만 OpenAI는 2026-07 audit에서 Pro task의 약 30%가 broken(과도하게 엄격한 테스트, 불충분한 spec 등)이라고 추정하고, Pro 채택 권고를 철회했다(vendor 자체 분석). 코딩 벤치마크 점수는 task 품질까지 확인하고 해석해야 한다.

## 에이전트 전용 벤치마크

| 벤치마크               | 측정 대상                                                                                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BFCL**               | Function Calling 정확도                                                                                                                                                     |
| **τ-bench / τ²-bench** | 실제 업무 자동화 태스크 — 사용자 시뮬레이터와의 멀티턴 상호작용까지 포함해 τ-bench를 확장                                                                                   |
| **WebArena**           | 웹 브라우저 자동화                                                                                                                                                          |
| **OSWorld**            | 운영체제 수준 태스크 실행                                                                                                                                                   |
| **Terminal-Bench 2.0** | 터미널 환경에서의 복합 작업 수행 — 파일 조작·빌드·디버깅이 섞인 실무형 셸 태스크                                                                                            |
| **ARC-AGI-2**          | 순수 패턴 추론 — 사전 학습 데이터 암기로는 풀 수 없도록 설계되어 에이전트 도구 사용 능력과 별도로 "새로운 문제에 대한 추론"만 격리해 측정                                   |
| **GAIA**               | 범용 어시스턴트 능력 (아래 상세)                                                                                                                                            |
| **AgentBench**         | 다중 환경 에이전트 능력 (아래 상세)                                                                                                                                         |
| **RULER / NoLiMa**     | 단순 문자열 매칭(NIAH)을 넘어 다중 홉 추적·잠재 의미 추론 기반 실질 컨텍스트 크기 측정 (→ [[ko/AI/Engineering/Context_Engineering/Lost_in_the_Middle\|Lost_in_the_Middle]]) |

### GAIA (General AI Assistants)

Meta·HuggingFace 등이 공동 개발. **사람에게는 쉽지만 AI에게는 어려운** 실세계 질문 466개로 구성 — 여러 단계의 웹 검색, 파일 처리(PDF, 스프레드시트, 이미지), 도구 조합이 필요하다.

```
난이도 3단계:
  Level 1: 5단계 이하 추론, 최소 도구 사용
  Level 2: 5~10단계, 여러 도구 조합 필요
  Level 3: 임의 길이의 계획, 광범위한 도구 사용

특징: 답이 명확하고 검증 가능(사실 기반 단답형)하면서도
      "구글에 검색만 하면 바로 나오지 않는" 다단계 추론을 요구
      → 순수 지식 암기가 아니라 "에이전트로서의 문제 해결 능력"을 측정
```

GAIA는 사람 평가자가 92%, GPT-4(도구 없이)가 15% 수준의 정확도를 보여, 에이전트형 도구 사용 능력과 순수 언어 능력 사이의 간극을 드러낸 것으로 유명하다.

### AgentBench

칭화대 등이 개발. **8개의 서로 다른 환경**(OS, DB, 지식그래프, 디지털 카드게임, 격자 세계, 웹 쇼핑, 웹 브라우징, SQL)에서 LLM 에이전트의 추론·의사결정 능력을 통합 측정하는 벤치마크 스위트다.

```
AgentBench의 8개 환경 유형:
  Operating System · Database · Knowledge Graph
  Digital Card Game · House-holding (그리드 월드)
  Web Shopping · Web Browsing · SQL

측정 목적: 단일 태스크가 아니라 "다양한 환경에 걸친 일반화 능력"
          → 한 환경에 특화된 에이전트가 다른 환경에서도 잘 작동하는지 검증
```

GAIA·AgentBench 모두 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]]에서 다룬 "정적 벤치마크" 레이어에 해당하며, 실제 제품 평가에는 이를 보완하는 커스텀 오프라인·온라인 평가가 함께 필요하다.

### GDPval (OpenAI, 2025)

경제적 가치가 있는 실제 직무 산출물로 모델을 평가한다. 미국 GDP 기여가 큰 9개 산업의 44개 직업에서, 평균 10년 이상 경력의 전문가가 만든 1,320개 과제(공개 gold subset 220개)로 구성되며 — 보고서, 법률 문서, 슬라이드, 스프레드시트 등 — 다른 전문가가 모델 산출물과 사람 전문가 산출물을 블라인드로 쌍대 비교한다. 객관식·단답 벤치마크가 포화된 뒤 "실제 업무를 대신할 수 있는가"를 묻는 방향의 대표 사례지만, 과제가 단일 산출물 생성에 가깝고 반복 협업·맥락 수집은 다루지 않는다.

## 벤치마크의 한계

### 1. 데이터 오염 (Data Contamination)

훈련 데이터에 테스트 문제가 포함될 경우 성능 과대 측정:

```
LLM 학습 데이터: 2021년까지 웹 크롤링
MMLU 출시: 2020년 → 일부 문제가 학습 데이터에 포함 가능
→ "외운 것"과 "이해한 것" 구분 어려움
```

### 2. 단순 벤치마크 최적화 (Goodhart's Law)

"측정치가 목표가 되면 좋은 측정치가 아니다":

```
모델이 MMLU 특화 훈련 → MMLU 높지만 실제 능력과 괴리
```

### 3. 좁은 측정 범위

멀티모달, 장기 맥락, 코드 실행 등 복합 능력은 단일 벤치마크로 측정 어려움.

### 4. 빠른 포화

최신 모델들이 기존 벤치마크를 거의 포화(saturation)시킴:

- MMLU: 상위 모델들이 85~90%대로 수렴
- HellaSwag: 상위 모델들이 95%+ → 변별력 없어짐

## 평가 실행 프레임워크

벤치마크 **데이터셋**과 이를 모델에 돌리는 **실행기**는 별개다. 같은 벤치마크도 프롬프트 형식·few-shot 수·채점 방식이 다르면 점수가 달라지므로, 실행기를 고정해 재현 가능하게 만드는 것이 비교의 전제다.

| 프레임워크                                | 특징                                                                                                     |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **lm-evaluation-harness** (EleutherAI)    | 수십 개 표준 벤치마크를 하나의 인터페이스로 실행. 오픈 모델 비교 리더보드의 기반                         |
| **Inspect AI** (UK AI Security Institute) | Task·Solver·Scorer 구조의 오픈소스 프레임워크. 도구 사용·샌드박스 실행을 포함한 **에이전트 평가**를 지원 |

자체 골든 셋 평가도 같은 구조(데이터셋 + 실행 로직 + 채점)로 작성해 두면 공개 벤치마크와 내부 평가를 한 파이프라인으로 돌릴 수 있다.

## 실무 벤치마크 선택 전략

```text
# 1. 태스크 특화 벤치마크 우선
"코드 생성 서비스" → HumanEval, SWE-bench
"수학 교육 서비스" → MATH, GSM8K
"의료 AI" → MedQA, USMLE
"일반 QA" → MMLU, TriviaQA

# 2. 내부 골든 셋 구축
internal_test_set = [
    {"input": 실제 사용자 쿼리, "expected": 전문가 작성 답변}
    for sample in production_samples
]
# → 실제 유스케이스 반영한 평가

# 3. 주기적 재평가
weekly_benchmark_run = schedule(
    evaluate_model(internal_test_set + standard_benchmarks),
    cron="0 0 * * 1"  # 매주 월요일
)
```

## AI Engineering에서의 역할

Benchmarking은 **모델 선택, 프롬프트 최적화, 파인튜닝 효과 측정**의 객관적 기준을 제공한다. 커뮤니티 공인 벤치마크로 모델 간 비교를 하되, 실제 프로덕션 성능은 내부 도메인 특화 테스트로 측정하는 이중 전략이 권장된다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]]
[[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human_Evaluation]] · [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous_Optimization]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|Model_Engineering/RL_Environments]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]]

## 출처

- Hendrycks et al. (2021) "MMLU" — [arXiv:2009.03300](https://arxiv.org/abs/2009.03300)
- Chen et al. (2021) "HumanEval" — [arXiv:2107.03374](https://arxiv.org/abs/2107.03374)
- IBM "What Are LLM Benchmarks?" — [ibm.com](https://www.ibm.com/think/topics/llm-benchmarks)
- DataCamp "LLM Benchmarks Explained" — [datacamp.com](https://www.datacamp.com/tutorial/llm-benchmarks)
- OpenAI (2024) "Introducing SWE-bench Verified" — [openai.com](https://openai.com/index/introducing-swe-bench-verified/)
- OpenAI (2026) "Why SWE-bench Verified no longer measures frontier coding capabilities" — [openai.com](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- OpenAI (2026) "Separating signal from noise in coding evaluations" — [openai.com](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
- Deng et al. (Scale AI, 2025) "SWE-Bench Pro" — [arXiv:2509.16941](https://arxiv.org/abs/2509.16941)
- Mialon et al. (Meta/HuggingFace, 2023) "GAIA: A Benchmark for General AI Assistants" — [arXiv:2311.12983](https://arxiv.org/abs/2311.12983)
- Liu et al. (Tsinghua, 2023) "AgentBench: Evaluating LLMs as Agents" — [arXiv:2308.03688](https://arxiv.org/abs/2308.03688)
- Terminal-Bench 2.0 — [tbench.ai](https://www.tbench.ai)
- Chollet et al. (2024/2025) "ARC-AGI-2" — [arcprize.org](https://arcprize.org/arc-agi/2/)
- EleutherAI "lm-evaluation-harness" — [github.com](https://github.com/EleutherAI/lm-evaluation-harness)
- UK AI Security Institute "Inspect AI" — [inspect.aisi.org.uk](https://inspect.aisi.org.uk)
- AI Engineering from Scratch, Phase 14 · Lesson 19 (Benchmarks — SWE-bench, GAIA, AgentBench) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
- Patwardhan et al. (2025) "GDPval: Evaluating AI Model Performance on Real-World Economically Valuable Tasks" — [arXiv:2510.04374](https://arxiv.org/abs/2510.04374)
