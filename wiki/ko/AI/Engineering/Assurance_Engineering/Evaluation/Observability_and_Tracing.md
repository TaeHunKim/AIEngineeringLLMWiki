---
order: 5
aliases:
  - ai/engineering/harness_engineering/harness_evaluation/observability_and_tracing
  - ai/engineering/assurance_engineering/evaluation/observability_and_tracing
---

# Observability & Tracing (옵저버빌리티 & 트레이싱)

## 개요

**LLM Observability**는 LLM 기반 애플리케이션의 동작을 실시간으로 모니터링, 추적, 분석하는 실천이다. 전통적인 APM(Application Performance Monitoring)에 LLM 특화 지표(토큰 사용량, 환각률, 응답 품질 등)를 더한 개념이다.

## 왜 필요한가

```
전통 APM의 한계:
  서버 CPU 100% → "과부하"
  응답 시간 5초 → "느림"

LLM Observability 필요 이유:
  "모델이 환각을 일으키고 있는가?"
  "어떤 프롬프트가 비용이 많이 드는가?"
  "어떤 단계에서 실패하는가?"
  "사용자가 응답을 유용하게 느끼는가?"
```

## 핵심 추적 지표

| 범주     | 지표                                                                   | 수집 방법                                                                                                          |
| -------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 비용     | 입력·출력·캐시 토큰, 요청당·사용자당 비용                              | API 응답의 `usage` 필드 × 모델별 단가표                                                                            |
| 지연     | TTFT(Time to First Token), TPOT(토큰당 시간), 전체 latency P50/P95/P99 | 스트리밍 첫 chunk 시각, span duration                                                                              |
| 품질     | 충실도·관련성·환각 점수, 사용자 피드백                                 | 샘플링한 trace에 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]] 온라인 평가 |
| 에이전트 | 도구 호출 성공률, 단계 수, 재시도 횟수, 태스크 완료율                  | 도구 span 속성, 궤적 평가                                                                                          |

```python
# 비용 계산 — 단가는 코드에 박지 말고 설정에서 읽는다 (모델·가격이 자주 바뀜)
PRICES = load_price_table()  # {"model-id": {"input": 1M당 USD, "output": 1M당 USD}}

def record_cost(model: str, usage) -> float:
    p = PRICES[model]
    cost = (usage.input_tokens * p["input"] + usage.output_tokens * p["output"]) / 1_000_000
    metrics.record({"model": model, "cost_usd": cost,
                    "input_tokens": usage.input_tokens, "output_tokens": usage.output_tokens})
    return cost
```

## 계측 표준: OpenTelemetry GenAI & OpenInference

특정 플랫폼 SDK에 종속되지 않으려면 **벤더 중립적 OpenTelemetry 표준 속성**으로 계측한다. 그러면 백엔드(LangSmith, Langfuse, Phoenix, Datadog 등)를 바꿔도 계측 코드는 그대로다.

- **OTel GenAI Semantic Conventions (`gen_ai.*`)**: OpenTelemetry 공식 워킹 그룹이 정의한 표준 속성. v1.42.0부터 GenAI·OpenAI·MCP 정의가 코어 저장소에서 별도 `semantic-conventions-genai` 저장소로 분리 이관되었다. `gen_ai.provider.name`(구 `gen_ai.system`), `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.operation.name`(`chat`, `execute_tool`, `invoke_agent`) 등을 정의하며, 아직 Development 상태라 속성 이름이 바뀔 수 있으므로 계측 라이브러리 버전을 고정한다.
- **OpenInference (Arize)**: RAG·에이전트 워크플로(Retriever 문서 목록, Tool 스키마, Reranker 점수 등)를 세밀하게 표현하기 위해 OTel 위에서 확장한 오픈 스펙. Phoenix·Langfuse 등 다수 도구가 수집 포맷으로 지원한다.

## 분산 추적 (Distributed Tracing)

Agent 시스템처럼 여러 단계가 있는 경우 하나의 trace 아래 span 트리로 전체 흐름을 추적한다:

```mermaid
flowchart TD
    REQ[사용자 요청] --> ORC["Span: orchestrator (2.3초)"]
    ORC --> RA["Span: research_agent (1.1초)"]
    ORC --> AA["Span: analysis_agent (0.9초)"]
    ORC --> FR["Span: final_response (0.3초) ✓"]
    RA --> WS["Span: web_search (0.8초) ✓"]
    RA --> RP["Span: result_processing (0.3초) ✓"]
    AA --> LC["Span: llm_call (0.7초) ✓"]
    AA --> OP["Span: output_parse (0.2초) ✓"]
```

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] 2026-07-28 spec은 `_meta`의 `traceparent`를 W3C Trace Context로 고정해, 에이전트 → MCP Server 경계를 넘어 하나의 trace로 이어지게 한다.

## 주요 플랫폼

### LangSmith (LangChain)

LangChain/LangGraph와 가장 긴밀하게 통합된다. 환경 변수만 설정하면 이후 실행이 자동으로 추적된다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=lsv2_...
export LANGSMITH_PROJECT=my-rag-project
```

프롬프트 버전 관리, 데이터셋 기반 오프라인 평가, trace에 대한 온라인 평가를 한 곳에서 제공한다.

### Langfuse (오픈소스)

오픈소스·셀프호스팅 가능하며, Python SDK v3부터 OpenTelemetry 기반이다. 2026-01 ClickHouse에 인수됐다.

```python
from langfuse import observe, get_client  # LANGFUSE_PUBLIC_KEY / SECRET_KEY / HOST 환경 변수 사용

@observe()  # 함수 단위 span 자동 생성, 중첩 호출은 자식 span
def retrieve(query: str) -> list[str]:
    return retriever.invoke(query)

@observe()
def answer(query: str) -> str:
    docs = retrieve(query)
    return llm.invoke(build_prompt(query, docs)).content

answer("LLM이란?")
get_client().flush()  # 짧게 끝나는 스크립트는 종료 전 flush
```

비용 분석·프롬프트 관리·셀프호스팅이 강점이다.

### Arize Phoenix (오픈소스)

OpenInference 기반으로 RAG·에이전트 평가에 강하다. `register()`로 OTel tracer를 설정하고 설치된 OpenInference instrumentor를 자동 적용한다.

```python
from phoenix.otel import register

register(project_name="my-llm-app", auto_instrument=True)
# 이후 OpenAI·LangChain 등의 호출이 OpenInference span으로 수집됨
```

## 플랫폼 선택 가이드

| 기준                   | 추천                                             |
| ---------------------- | ------------------------------------------------ |
| LangChain 생태계       | LangSmith                                        |
| 자체 호스팅 필요       | Langfuse                                         |
| RAG 평가 중심          | Arize Phoenix                                    |
| 실험·프롬프트 연구     | W&B Weave                                        |
| 이미 쓰는 APM으로 통합 | OTel GenAI 계측 + Datadog/Grafana 등 기존 백엔드 |

## 에이전트 Observability

에이전트 시스템은 다중 단계 실행, 도구 호출, 에이전트 간 통신이 모두 추적 대상이다. 로그·trace·지표의 3축과 에이전트 운영 관점은 [[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]에서, 관리형 플랫폼의 내장 관측(OTel 호환 자동 계측, Agent Identity 연동)은 [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]에서 다룬다.

### Dynamic Sampling 전략

모든 실행을 동등하게 저장·평가하면 비용이 폭발한다. 중요도 기반 차등 샘플링:

```python
import random

def should_keep_trace(execution: dict) -> bool:
    if execution.get("has_error"):                  # 에러는 100% 보존
        return True
    if execution.get("tool_retry_count", 0) > 2:    # 이상 패턴 100% 보존
        return True
    if execution.get("latency_ms", 0) > 30_000:
        return True
    return random.random() < 0.10                   # 정상 실행은 10% 샘플링
```

### Operational vs Quality Dashboard 이중 체계

에이전트 모니터링은 두 가지 목적이 다르므로 대시보드를 분리하는 것이 모범 사례:

```mermaid
flowchart LR
    subgraph op["Operational Dashboard (운영팀용)"]
        O1[시스템 가용성 / 업타임]
        O2[에이전트 실행 성공률]
        O3["평균 실행 시간 (P50/P95/P99)"]
        O4["비용 (토큰 사용량, API 호출 비용)"]
        O5[에러율 및 알람]
    end
    subgraph qa["Quality Dashboard (AI/ML팀용)"]
        Q1["태스크 달성률 (자동 평가 기반)"]
        Q2[도구 선택 정확도]
        Q3["실행 경로 효율성 (불필요한 단계 비율)"]
        Q4[Reasoning Drift 지표]
        Q5["사용자 만족도 신호 (thumbs up/down 등)"]
    end
```

### 알람 기준

| 알람      | 조건 예시                               | 대응 채널 |
| --------- | --------------------------------------- | --------- |
| 지연 급증 | P99 latency > 10초                      | Slack     |
| 에러율    | error rate > 5%                         | PagerDuty |
| 품질 저하 | 온라인 평가 평균 점수 < 기준선 − 허용폭 | 팀 이메일 |
| 비용 급증 | 시간당 비용 > 예산 상한                 | Slack     |

품질 알람의 기준선은 배포 직후 1~2주 데이터로 잡고, 모델·프롬프트 버전이 바뀔 때마다 다시 잡는다.

## AI Engineering에서의 역할

Observability는 **프로덕션 AI 시스템의 신경계**다. "왜 사용자 불만이 늘었나", "어떤 쿼리가 비용을 많이 쓰나", "파인튜닝 후 성능이 개선됐나" 같은 질문에 데이터 기반으로 답할 수 있게 한다. 에이전트 시스템에서는 표준 계측 + Dynamic Sampling + 이중 대시보드로 단순 LLM 추적을 넘어 에이전트 품질까지 관찰해야 한다. 없으면 블랙박스 운영이 되어 개선이 불가능하다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Data_Flywheel]] · [[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]

## 출처

- MLflow "Top 5 LLM and Agent Observability Tools in 2026" — [mlflow.org](https://mlflow.org/top-5-agent-observability-tools/)
- LangSmith 문서 — [docs.langchain.com](https://docs.langchain.com/langsmith/home)
- Langfuse 공식 문서 — [langfuse.com](https://langfuse.com)
- Arize Phoenix 문서 — [docs.arize.com/phoenix](https://docs.arize.com/phoenix)
- OpenTelemetry "Semantic Conventions for Generative AI" — [opentelemetry.io](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- "LLMOps Observability: LangSmith vs Arize vs Langfuse" — [Medium](https://medium.com/@kanerika/llmops-observability-langsmith-vs-arize-vs-langfuse-vs-w-b-f1baeabd1bbf)
- [[ko/AI/sources/Agent_Quality|Agent_Quality]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
