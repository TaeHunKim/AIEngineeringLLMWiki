---
order: 1
aliases:
  - ai/engineering/loop_engineering/data_flywheel
---

# Data Flywheel (데이터 플라이휠)

## 개요

**Data Flywheel**은 AI 시스템이 사용될수록 더 많은 고품질 데이터가 쌓이고, 그 데이터로 모델을 개선하면 더 많은 사용을 유도하는 **자기 강화 사이클**이다. 비즈니스 전략의 Flywheel Effect를 AI에 적용한 개념이다.

```mermaid
flowchart TD
    A[사용자가 AI 사용] --> B[실제 상호작용 데이터 수집]
    B --> C["데이터 분석 & 필터링"]
    C --> D["모델 파인튜닝 / 프롬프트 개선"]
    D --> E[더 좋은 AI]
    E --> A
```

## Agent-in-the-Loop 프레임워크

**핵심 아이디어**: Agent가 단순히 태스크를 실행하는 것을 넘어서, 실행 과정에서 학습 데이터를 자동으로 생성하는 역할도 한다.

```python
from langchain_core.runnables import RunnableLambda
from langsmith import Client

class AgentInTheLoop:
    """실행하면서 동시에 학습 데이터를 생성하는 에이전트"""

    def __init__(self, agent, evaluator, data_store):
        self.agent = agent
        self.evaluator = evaluator
        self.data_store = data_store

    def run_and_collect(self, user_query: str) -> dict:
        # 1. 에이전트 실행
        response = self.agent.run(user_query)

        # 2. 자동 품질 평가
        quality_score = self.evaluator.score(
            query=user_query,
            response=response
        )

        # 3. 고품질 응답만 데이터셋에 추가
        if quality_score >= 0.8:
            self.data_store.add({
                "input": user_query,
                "output": response,
                "quality_score": quality_score,
                "timestamp": datetime.now().isoformat()
            })

        return {"response": response, "score": quality_score}

    def trigger_finetuning_if_ready(self, threshold=1000):
        """충분한 데이터가 쌓이면 파인튜닝 트리거"""
        if len(self.data_store) >= threshold:
            finetune_model(self.data_store.get_all())
            self.data_store.clear()
```

## 데이터 수집 전략

### 1. 암시적 피드백 (Implicit Feedback)

사용자 행동에서 품질 신호 추출:

```python
# 사용자 행동 → 품질 신호
behavior_signals = {
    "응답 복사": 0.8,        # 유용하다고 판단
    "재질문 없음": 0.7,       # 만족했을 가능성
    "엄지 올림": 1.0,        # 명시적 좋음
    "재질문": -0.3,          # 불만족 신호
    "대화 중단": -0.5,        # 이탈
    "엄지 내림": -1.0,        # 명시적 나쁨
}

def compute_quality_signal(session_events: list) -> float:
    score = 0.5  # 기본값
    for event in session_events:
        score += behavior_signals.get(event["type"], 0)
    return max(0, min(1, score))
```

### 2. 명시적 피드백 (Explicit Feedback)

```python
# RLHF 스타일 선호도 수집
def collect_preference(query: str, response_a: str, response_b: str) -> str:
    """사용자에게 두 응답 중 선택 요청"""
    return display_pairwise_comparison(response_a, response_b)
    # → 선택된 응답이 학습 데이터로
```

### 3. LLM-as-a-Judge 기반 자동 필터링

```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy

def auto_filter_high_quality(samples: list) -> list:
    """LLM 판사로 고품질 샘플만 선별"""
    results = evaluate(dataset=samples, metrics=[faithfulness, answer_relevancy])

    high_quality = [
        sample for sample, score in zip(samples, results.scores)
        if score["answer_relevancy"] > 0.8 and score["faithfulness"] > 0.9
    ]
    return high_quality
```

## RAG 데이터 플라이휠 실사례

**목표**: 검색 시스템을 점점 더 정확하게 만들기

```
1주차: 기본 RAG 배포
  → 사용자 질의 1,000개 수집

2주차: 검색 실패 패턴 분석
  → "찾을 수 없습니다" 응답 = 검색 미스
  → 상위 20% 쿼리 패턴 식별

3주차: 청킹 전략 최적화
  → 실패한 쿼리 기반으로 청크 크기 조정
  → +11.7% Recall 개선 (내부 측정)

4주차: Query Expansion 도입
  → 자주 실패하는 쿼리 → Multi-Query로 확장
  → 추가 +8.3% Recall 개선

→ 지속 반복
```

## 데이터 플라이휠의 구성 요소

```mermaid
flowchart LR
    PS["Production System"] --> DC["Data Collection<br/>& Labeling"]
    DC --> MT["Model Training<br/>& Evaluation"]
    MT --> DM["Deploy New Model"]
    DM --> PS
```

핵심 4요소:

1. 데이터 수집 파이프라인 (자동화 필수)
2. 품질 필터링 (LLM-as-a-Judge 또는 인간)
3. 학습 트리거 (데이터 임계치 도달 시)
4. 배포 게이팅 (성능 회귀 방지)

## 데이터 품질 관리

```python
class DataQualityPipeline:
    def process(self, raw_sample: dict) -> Optional[dict]:
        # 1. 기본 필터
        if len(raw_sample["output"]) < 50:  # 너무 짧은 응답 제거
            return None

        # 2. 중복 제거
        if self.is_duplicate(raw_sample):
            return None

        # 3. 독성 필터
        if self.toxicity_score(raw_sample["output"]) > 0.3:
            return None

        # 4. 품질 점수
        quality = self.llm_judge(raw_sample)
        if quality < 0.7:
            return None

        return {**raw_sample, "quality_score": quality}
```

## Agent Quality Flywheel

에이전트 시스템에 특화된 Data Flywheel 구조. 일반 LLM 플라이휠과 달리 **실행 궤적(execution trace)** 데이터가 핵심이다:

```mermaid
flowchart TD
    Q["① Define Quality<br/>에이전트 성공 기준 명확히 정의"] --> I
    I["② Instrument<br/>Agent Observability Suite로 실행 추적 수집"] --> E
    E["③ Evaluate<br/>Critic Agent가 execution trace 자동 평가<br/>Agent Simulation으로 사전 검증"] --> F
    F["④ Feedback Loop<br/>프롬프트/도구/아키텍처 개선<br/>Agent Registry 신규 버전 등록"] --> Q
```

```
Data Flywheel vs Agent Quality Flywheel 비교:

Data Flywheel:
  사용자 상호작용 → 텍스트 데이터 → 파인튜닝 → 더 좋은 응답

Agent Quality Flywheel:
  에이전트 실행 → execution trace → Critic Agent 평가
  → 실패 패턴 식별 → 개선 → Agent Simulation 검증
  → 배포 → 반복

  핵심 차이: 데이터가 텍스트가 아닌 "실행 궤적"
```

에이전트 플라이휠이 잘 돌기 위한 인프라: Agent Observability Suite(계측) + Critic Agent(평가) + Agent Simulation(검증) + Agent Registry(버전 관리). 자세한 내용 → [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]]

## Self-Evolving Data Flywheel _(2025-2026)_

합성 후보와 실행 궤적을 검증해 학습 데이터로 재사용할 수 있다. 실제 운영 trace와 시뮬레이터의 합성 trace를 함께 활용하는 dual flywheel에서는 각각의 출처·품질·분포를 별도로 추적해야 한다. 자동 검증이 항상 정답을 보장하거나 개선을 보장하지는 않는다. RL 환경과 검증 가능한 보상은 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]] 및 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward_Models_and_Verifiers]]를 참고한다.

## AI Engineering에서의 역할

Data Flywheel은 운영 신호를 평가와 개선에 연결한다. 에이전트 시스템에서는 실행 궤적의 수집·검증·개인정보 보호와 독립적인 회귀 평가가 필요하다.

## 관련 개념

[[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous_Optimization]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL_Environments]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human_Evaluation]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop_Engineering/Loop_Networks_and_Anchors]]

## 출처

- Lilian Weng (2023) "LLM-powered Autonomous Agents" — [lilianweng.github.io](https://lilianweng.github.io/posts/2023-06-23-agent/)
- "Self-Evolving Data Flywheel" — [emergentmind.com](https://www.emergentmind.com/topics/self-evolving-data-flywheel-d6bab9fb-b333-4f84-a20a-5dcf55ee8dbd)
- "AgenticQwen: Training Small Agentic LMs with Dual Data Flywheels" (2025) — [arxiv.org/abs/2604.21590](https://arxiv.org/abs/2604.21590)
- "Self-Distilled RLVR" (2025) — [arxiv.org/abs/2604.03128](https://arxiv.org/abs/2604.03128)
