---
order: 4
aliases:
  - ai/engineering/context_engineering/retrieval_strategies/rag/advanced_retrieval
---

# Advanced Retrieval (고급 검색 기법)

## 개요

기본 벡터 검색(단순 쿼리 → Top-K 반환)을 넘어, 검색 품질을 향상시키는 다양한 고급 기법들. Reranking, Query Transformation, Multi-query 등이 포함된다.

## 기본 RAG의 한계

```
문제 1 — Query-Document Mismatch:
  쿼리: "파이썬으로 어떻게 정렬하나요?"
  문서: "Python의 sort() 함수..." (키워드 다름 → 낮은 유사도)

문제 2 — 단일 관점:
  쿼리 하나로는 관련 문서의 다양한 측면을 커버 못함

문제 3 — 상위 K개의 노이즈:
  유사도 점수가 높아도 실제 관련성이 낮은 문서 포함 가능
```

## Reranking (재정렬)

### 왜 Reranking이 필요한가

벡터 검색(Bi-encoder)은 빠르지만 구조적 한계가 있다. 쿼리와 문서를 **독립적으로** 인코딩한 뒤 코사인 유사도로 비교하기 때문에, 두 텍스트 사이의 상호작용(토큰 레벨 교차 어텐션)을 포착하지 못한다.

```
Bi-encoder의 한계:
  embed("파이썬 정렬 방법") ↔ embed("Python sort() 함수 사용법")
  → 표면적 키워드 차이로 낮은 유사도 → 좋은 문서가 누락

Cross-encoder의 해법:
  Transformer(  [CLS] 파이썬 정렬 방법 [SEP] Python sort() 함수... )
  → 두 텍스트 전체를 함께 처리 → 정밀한 관련성 점수
```

단, Cross-encoder는 모든 문서 쌍을 inference해야 하므로 수백만 문서에 직접 적용 불가. **Two-Stage Retrieval**로 해결한다.

### Two-Stage Retrieval 파이프라인

```mermaid
flowchart LR
    Q[사용자 쿼리] --> S1["Stage 1: Bi-encoder<br/>벡터 검색<br/>전체 문서 → Top-50~100<br/>(수 ms)"]
    S1 --> S2["Stage 2: Cross-encoder Reranker<br/>쌍별 정밀 스코어링<br/>Top-50 → Top-5<br/>(50~500ms)"]
    S2 --> G["LLM 생성<br/>(최종 컨텍스트 전달)"]
```

Stage 1에서 recall을 확보하고, Stage 2에서 precision을 높이는 구조. Reranking만으로 RAG 응답 품질을 **15~40% 향상** 가능 [1][2].

### Cross-Encoder Reranking

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
pairs = [(query, doc) for doc in candidate_docs]  # Top-50 후보
scores = reranker.predict(pairs)
reranked_docs = sorted(zip(scores, candidate_docs), reverse=True)[:5]
```

### 주요 Reranker 모델 비교

| 모델                             | 타입                 | 특징                                                              |
| -------------------------------- | -------------------- | ----------------------------------------------------------------- |
| **BAAI/bge-reranker-v2-m3**      | Cross-encoder (오픈) | 다국어, 568M params, 셀프호스팅 기본 선택지                       |
| **Qwen3-Reranker** (0.6B/4B/8B)  | Cross-encoder (오픈) | LLM 기반, 다국어·긴 문서, 크기별 지연·정확도 선택                 |
| **Cohere Rerank 4 (Pro / Fast)** | API                  | 관리형, 다국어, 반구조화 JSON, 32K 컨텍스트 지원                  |
| **Voyage rerank-3**              | API                  | 최대 32K 컨텍스트, 자연어 프롬프트 기반 instruction following     |
| **Jina Reranker v3 / v3.5**      | 오픈 가중치·API      | 0.6B listwise(LBNL 아키텍처), 다국어, v3.5에서 131K 컨텍스트 확장 |
| **ColBERT v2**                   | Late Interaction     | 토큰별 MaxSim, 사전 인덱싱으로 빠른 재정렬                        |
| **FlashRank**                    | Cross-encoder (경량) | MiniLM 기반, CPU 실행 가능                                        |

순위는 벤치마크·도메인·언어마다 달라지므로, 후보 2~3개를 자기 데이터의 질의-정답 쌍으로 직접 비교해 고른다 [1].

#### BGE Reranker 사용 예시

```python
from FlagEmbedding import FlagReranker

reranker = FlagReranker("BAAI/bge-reranker-v2-m3", use_fp16=True)
scores = reranker.compute_score(
    [(query, doc) for doc in candidate_docs],
    normalize=True  # 0~1 범위로 정규화
)
top_docs = [doc for _, doc in sorted(zip(scores, candidate_docs), reverse=True)[:5]]
```

#### ColBERT: Late Interaction

Cross-encoder보다 빠르면서 Bi-encoder보다 정확한 중간 방식. 쿼리와 문서를 별도 인코딩하되, **토큰 레벨**에서 MaxSim 연산으로 상호작용:

```
score(q, d) = Σ_i max_j (E_q[i] · E_d[j])
  → 쿼리의 각 토큰이 문서에서 가장 유사한 토큰과 매칭
```

서버 사이드 인덱스(RAGatouille 라이브러리)를 구축하면 대규모에서도 빠르게 동작 [4].

### Cohere Rerank API

```python
import cohere

co = cohere.ClientV2()  # CO_API_KEY 환경 변수 사용
docs = [doc.page_content for doc in candidates]
response = co.rerank(model="rerank-v3.5", query=query, documents=docs, top_n=5)
top_docs = [docs[r.index] for r in response.results]  # relevance_score 순으로 정렬됨
```

기존 키워드/벡터 검색 시스템에 2nd stage로 추가만 하면 되어 도입 비용이 낮다 [3].

### RRF와 성능-지연 트레이드오프

Dense+Sparse 결과를 모델 없이 순위만으로 결합하는 RRF는 reranker 앞단에 쓰인다 → [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid_RAG]].

```
정확도 높음  ← Cross-encoder (BGE/Qwen3) → API Reranker (Cohere)
               ↕ 지연·비용 증가
지연시간 낮음 ← FlashRank / RRF / Bi-encoder 단독
```

**실무 팁:**

- Top-K는 Stage 1에서 50~100, Stage 2 출력은 3~5로 좁히는 것이 일반적
- 문서를 512 토큰 안팎으로 truncate하면 reranking 속도와 품질 균형을 맞출 수 있음
- 정적 코퍼스에서는 쿼리-문서 점수를 캐싱하면 중복 비용 절감 가능
- reranker 도입 효과는 반드시 recall@k·nDCG와 p95 지연을 함께 측정해 판단

### LLM-as-Reranker

일반 LLM도 reranker로 사용할 수 있다. 접근 방식은 두 가지다 [8][9].

**Pointwise Reranking**: 쿼리와 문서 하나씩을 LLM에 넣어 관련성 점수를 요청. Top-K 문서마다 LLM을 호출하므로 비용·지연이 선형 증가한다.

**Listwise Reranking**: 쿼리와 후보 문서 전체를 한 번에 입력해 순위 목록을 출력하게 한다. Pointwise보다 일관성이 높지만, 문서가 많아질수록 컨텍스트 길이(O(n²) 어텐션 비용)와 지연이 폭발한다.

#### Cross-Encoder 전용 모델 대비 트레이드오프

일반 목적 LLM을 listwise reranker로 쓰면 전용 Cross-encoder보다 지연이 수 배~십수 배 길고 비용도 높으며, 벤치마크 정확도에서도 전용 모델을 넘지 못하는 경우가 많다(전용 reranker 벤더의 자체 측정 [8]이라 수치 자체보다 경향으로 참고). 주요 단점:

- **Score 비일관성**: LLM은 절대 점수(0~1)를 안정적으로 출력하도록 훈련되지 않아 calibration이 불량
- **Pointwise의 취약성**: 후보 문서를 개별적으로 평가하므로 문서 간 상대 비교 신호를 잃음
- **실시간 부적합**: 수십 개 후보를 대화형 지연 예산 안에서 처리하기 어려움

#### LLM Reranker가 유리한 경우

- **복잡한 추론이 필요한 reranking**: 논리적 함의 판단, 다단계 추론 등 전용 모델이 학습하지 못한 고난도 태스크 [9]
- **오프라인 배치 처리**: 지연이 허용되고 정확도가 최우선인 데이터 파이프라인
- **소수 후보 listwise 정밀화**: Cross-encoder로 Top-50 → Top-5로 좁힌 뒤, 최종 3개를 LLM listwise로 재정렬하는 3단계 파이프라인

```
권장 파이프라인 (비용 효율 최대화):
  Stage 1: BM25 / 벡터 검색 → Top-100 (수 ms, recall 확보)
  Stage 2: Cross-encoder Reranker → Top-5 (수십~수백 ms, precision 확보)
  Stage 3: LLM Listwise (선택) → Top-3 (초 단위, 복잡 추론 필요 시만)
```

## Query Transformation (쿼리 변환)

### Query Rewriting (쿼리 재작성)

원본 쿼리를 검색에 더 효과적인 형태로 변환:

```python
import os
from openai import OpenAI

client = OpenAI()

def rewrite_query(user_query: str) -> str:
    resp = client.responses.create(
        model=os.environ["OPENAI_MODEL"],
        instructions="사용자 질문을 문서 검색에 최적화된 키워드 중심 검색 쿼리로 변환하라.",
        input=user_query,
    )
    return resp.output_text.strip()
```

### Step-Back Prompting

구체적 질문을 더 추상적인 질문으로 변환하여 배경 지식 검색:

```
원본: "GPT-4의 RLHF는 어떻게 작동하나요?"
Step-back: "강화학습으로 LLM을 학습하는 방법은?"
→ 더 넓은 범위의 관련 문서 검색 가능
```

### Multi-Query Retrieval

단일 쿼리를 여러 관점의 쿼리로 확장:

```python
import os
from pydantic import BaseModel

class ExpandedQueries(BaseModel):
    queries: list[str]

def generate_multi_queries(question: str) -> list[str]:
    resp = client.responses.parse(
        model=os.environ["OPENAI_MODEL"],
        input=f"다음 질문을 다양한 검색 관점에서 5가지 쿼리로 재작성하라: {question}",
        text_format=ExpandedQueries,
    )
    return resp.output_parsed.queries
```

### Decomposition (질문 분해)

복잡한 질문을 서브 질문으로 분해 후 단계적 검색:

```
복잡한 질문: "A사와 B사의 2024년 매출과 영업이익을 비교하고 성장률을 계산하세요"

서브 질문:
  1. "A사의 2024년 매출은?"
  2. "A사의 2024년 영업이익은?"
  3. "B사의 2024년 매출은?"
  4. "B사의 2024년 영업이익은?"
  5. 각 답변으로 성장률 계산
```

### HyDE (Hypothetical Document Embeddings)

Gao et al.(2022)이 제안한 Zero-shot 쿼리 확장 기법 [10]. 짧은 질문과 긴 설명문 사이의 **표현 불일치(Query-Document Gap)**를 해소하기 위해, LLM으로 가상의 답변 문서를 먼저 생성한 뒤 **가상 문서의 임베딩**으로 실제 벡터 DB를 검색한다. Dense 인코더의 bottleneck 특성 덕분에 가상 문서에 사실 오류가 섞여도 의미적 방향만 추출되어 전문 도메인(의료·법률·기술 문서)에서 recall이 개선된다. 여러 가상 문서를 생성해 임베딩을 평균 내는 **Multi-HyDE** 변형도 쓰인다.

```python
import os
from openai import OpenAI

client = OpenAI()

def hyde_embed(query: str) -> list[float]:
    hypothetical_doc = client.responses.create(
        model=os.environ["OPENAI_MODEL"],
        instructions="질문에 대한 백과사전식 설명 단락을 작성하라.",
        input=query,
    ).output_text
    return (
        client.embeddings.create(input=hypothetical_doc, model="text-embedding-3-small")
        .data[0]
        .embedding
    )
```

**주의사항**: 매 질의마다 LLM 생성 지연·비용이 추가되며, 사실 확인형(날짜·수치)이나 쿼리가 이미 문서 어휘와 유사한 경우에는 오히려 환각으로 검색 방향이 틀어질 수 있다. 지연 예산이 여유롭고 전문 개념 질의 비중이 높을 때 Reranking과 함께 선택적으로 적용한다.

## RAG Fusion

Multi-query + RRF를 결합한 패턴:

```mermaid
flowchart TD
    Q[사용자 쿼리] -->|LLM으로 4개 쿼리 생성| Q1[쿼리1] & Q2[쿼리2] & Q3[쿼리3] & Q4[쿼리4]
    Q1 -->|벡터 검색| R1[결과1]
    Q2 -->|벡터 검색| R2[결과2]
    Q3 -->|벡터 검색| R3[결과3]
    Q4 -->|벡터 검색| R4[결과4]
    R1 & R2 & R3 & R4 -->|RRF 융합| TOP[최종 Top-K 문서]
    TOP -->|LLM 생성| ANS[응답]
```

## Contextual Compression (컨텍스트 압축)

검색된 청크 전체를 LLM에 넣지 않고 실제 관련 문장만 추출하거나 토큰 중요도 기반으로 압축해 전달한다. 구체적인 구현 패턴(Extractive Filtering, LLMLingua-2, Map-Reduce)은 [[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]] 참고.

## 평가 지표

| 지표            | 의미                                   | 계산            |
| --------------- | -------------------------------------- | --------------- |
| **Precision@K** | 상위 K개 중 관련 문서 비율             | TP / K          |
| **Recall@K**    | 전체 관련 문서 중 상위 K에 포함된 비율 | TP / 전체 관련  |
| **MRR**         | 첫 번째 관련 문서의 역수 순위 평균     | Σ(1/rank_i) / N |
| **NDCG**        | 랭킹 품질 (관련성 + 순서 고려)         | 복합 계산       |

## AI Engineering에서의 역할

Advanced Retrieval은 RAG 파이프라인의 **정밀도 레이어**다. 기본 검색이 "관련 문서를 찾는" 것이라면, 고급 검색은 "가장 유용한 컨텍스트를 최적 형태로 제공하는" 것이다. Reranking만으로도 RAG 응답 품질을 15~30% 향상시킬 수 있다.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking_Strategies]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector_Storage]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid_RAG]] · [[ko/AI/Engineering/Context_Engineering/Context_Compression|Context_Compression]]

## 출처

1. Reranking for RAG: +40% Accuracy with Cross-Encoders (2025 Guide) — [ailog.fr](https://app.ailog.fr/en/blog/guides/reranking)
2. Build BGE Reranker: Cross-Encoder Reranking for Better RAG — [markaicode.com](https://markaicode.com/bge-reranker-cross-encoder-reranking-rag/)
3. Cohere Rerank Best Practices — [docs.cohere.com](https://docs.cohere.com/docs/reranking-best-practices)
4. Reranking with ColBERT: Precision Without Pain — [Medium](https://medium.com/@ThinkingLoop/reranking-with-colbert-precision-without-pain-b390dda517f0)
5. Nogueira & Cho (2019) "Passage Re-ranking with BERT" — [arXiv:1901.04085](https://arxiv.org/abs/1901.04085)
6. Gao et al. (2023) "RAG Survey" — [arXiv:2312.10997](https://arxiv.org/abs/2312.10997)
7. Top 7 Rerankers for RAG — [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/06/top-rerankers-for-rag/)
8. Houir Alami (2025) "Should You Use LLMs for Reranking? Pointwise, Listwise, and Cross-Encoders" — [zeroentropy.dev](https://zeroentropy.dev/articles/should-you-use-llms-for-reranking-a-deep-dive-into-pointwise-listwise-and-cross-encoders/)
9. "A Thorough Comparison of Cross-Encoders and LLMs for Reranking SPLADE" — [arXiv:2403.10407](https://arxiv.org/html/2403.10407v1)
10. Gao et al. (2022) "Precise Zero-Shot Dense Retrieval without Relevance Labels" (HyDE) — [arXiv:2212.10496](https://arxiv.org/abs/2212.10496)

- LangChain Advanced RAG 문서 — [python.langchain.com](https://python.langchain.com/docs/how_to/multi_query/)
