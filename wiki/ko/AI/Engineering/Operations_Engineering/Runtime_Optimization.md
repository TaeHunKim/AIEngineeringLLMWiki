---
order: 2
aliases:
  - ai/engineering/loop_engineering/runtime_optimization
  - ai/engineering/operations_engineering/runtime_optimization
---

# Runtime Optimization (런타임 최적화)

## 개요

**Runtime Optimization**은 AI 시스템이 프로덕션에서 실행되는 동안 **애플리케이션이 API를 호출하는 횟수와 크기 자체를 줄여** 비용·레이턴시를 최적화하는 전략이다. 모델을 다시 학습하지 않고도 운영 효율을 높이는 방법들을 다룬다. 셀프호스팅 서빙 엔진 내부에서 GPU 자원을 어떻게 최대로 활용할 것인가(PagedAttention, RadixAttention, Speculative Decoding, 분산 서빙 등)는 별도 챕터 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]]에서 다룬다 — 두 챕터는 각각 **API 호출 측**과 **서빙 엔진 내부**라는 서로 다른 레이어를 최적화한다.

## 왜 필요한가

```
월 비용 ≈ 요청 수 × (입력 토큰 × 입력 단가 + 출력 토큰 × 출력 단가)

→ 줄일 수 있는 항: 요청 수(캐시), 입력 토큰(캐시·압축), 단가(라우팅·Batch API), 출력 토큰(형식 제약)
```

트래픽이 늘면 몇 퍼센트의 절감도 큰 금액이 되고, 지연 개선은 곧 사용자 경험이다. 아래 기법들은 각각 위 식의 다른 항을 줄인다.

## Prompt Caching

공급사 API가 반복되는 프롬프트 접두부(system prompt, 도구 정의, 긴 문서)의 계산 결과를 재사용하고 캐시된 입력 토큰에 할인 단가를 적용하는 기능. 애플리케이션 쪽 코드 변경이 가장 적으면서 효과가 큰 레버다 — 정적 내용을 앞에, 가변 내용을 뒤에 두는 프롬프트 배치만으로 적중률이 결정된다. 설계는 [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]]에서 다룬다.

## Semantic Cache (시맨틱 캐시)

전통적 캐시는 정확한 문자열 일치만 재사용하지만, **Semantic Cache**는 의미적으로 유사한 질의에 캐시된 응답을 재사용해 LLM 호출 자체를 건너뛴다. 오탐(다른 질문에 같은 답)과 테넌트 간 격리가 핵심 위험이다 → [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic_Cache]]

## 모델 라우팅 (Model Routing)

쿼리 복잡도에 따라 저렴한 모델과 고가 모델을 나눠 호출한다. 간단한 휴리스틱부터 선호 데이터로 학습한 라우터(RouteLLM 등)까지 정교화 수준이 다양하며, 구현 상세와 프로덕션 로그로 라우팅 정책을 계속 갱신하는 동적 버전은 [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]에서 다룬다.

## 배치 처리 (Batching)

두 가지를 구분한다.

- **Batch API**: 즉시 응답이 필요 없는 대량 작업(평가, 데이터 라벨링, 임베딩 재생성)은 OpenAI Batch API·Anthropic Message Batches 같은 비동기 배치 엔드포인트로 보낸다. 최대 24시간 내 처리 조건으로 표준 단가의 약 50%가 적용된다.
- **동시 실행**: 실시간 요청을 병렬로 보내 처리량을 높이는 것은 비용이 아니라 지연·처리량 최적화다. rate limit 안에서 동시성을 제한한다.

```python
import asyncio

async def run_concurrently(queries: list[str], max_concurrency: int = 10) -> list:
    sem = asyncio.Semaphore(max_concurrency)  # rate limit 보호

    async def one(q: str):
        async with sem:
            return await llm.ainvoke(q)

    return await asyncio.gather(*(one(q) for q in queries))
```

## 스트리밍 (Streaming)

Time-to-First-Token 최소화로 체감 속도를 향상시킨다:

```python
# LangChain 스트리밍
for chunk in llm.stream("긴 분석 리포트 작성해줘"):
    print(chunk.content, end="", flush=True)
    # → 첫 토큰이 0.5초 만에 사용자에게 전달
    # (전체 완료 10초 vs TTFB 0.5초)
```

## 비용 제어 루프 (Cost Control Loop)

요청별 비용과 예산 소진율을 측정하고 품질·비용 제약에 따라 정책을 조정한다. 조직 차원의 예산·FinOps는 [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]], 라우팅 정책은 [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]에서 다룬다.

## 최적화 전략 요약 (애플리케이션 레이어)

| 전략                | 줄이는 것      | 효과가 큰 조건                              | 주의점                        |
| ------------------- | -------------- | ------------------------------------------- | ----------------------------- |
| Prompt Caching      | 입력 단가·TTFT | 긴 고정 접두부(시스템 프롬프트, 도구, 문서) | 접두부가 바뀌면 캐시 무효     |
| Semantic Cache      | 호출 수        | 반복 질문이 많은 FAQ형 트래픽               | 오탐, 개인화 응답 재사용 금지 |
| Model Routing       | 단가           | 난이도 분포가 넓은 트래픽                   | 라우팅 오류 시 품질 저하      |
| Batch API           | 단가           | 지연 허용 대량 작업                         | 실시간 경로에는 부적합        |
| Context Compression | 입력 토큰      | 긴 검색 결과·대화 이력                      | 핵심 정보 손실                |
| Streaming           | 체감 지연      | 긴 응답                                     | 비용은 그대로                 |

효과 수치는 트래픽 특성에 따라 크게 달라지므로, 도입 전후로 요청당 비용·p95 지연·품질 지표를 함께 측정한다. 서빙 엔진 내부 최적화(PagedAttention, RadixAttention, Speculative Decoding, Disaggregated Serving)는 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]]에서 다룬다.

## AI Engineering에서의 역할

Runtime Optimization은 AI 서비스가 **경제적으로 지속 가능하도록 하는 엔지니어링**이다. API 호출 측 최적화(캐싱·라우팅·배칭)와 자체 호스팅 서빙 엔진 내부 최적화([[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]])는 서로 다른 레이어이며, 두 레이어를 함께 고려해야 총소유비용(TCO)을 최소화할 수 있다. 게이트웨이·배포 전략 등 조직 차원의 프로덕션 운영은 [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]] 참고.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic_Cache]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]] · [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]] · [[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]] · [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous_Optimization]] · [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Operations_Engineering/Cost_Engineering]]

## 출처

- Ong et al. (ICLR 2025) "RouteLLM: Learning to Route LLMs with Preference Data" — [arxiv.org/abs/2406.18665](https://arxiv.org/abs/2406.18665)
- LangChain Caching 문서 — [python.langchain.com](https://python.langchain.com/docs/how_to/llm_caching/)
- Anthropic "Reducing LLM API Costs" — [anthropic.com/docs](https://docs.anthropic.com/en/docs/build-with-claude/caching)
- OpenAI "Batch API" — [platform.openai.com](https://platform.openai.com/docs/guides/batch)
- Anthropic "Batch processing" — [docs.anthropic.com](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing)
