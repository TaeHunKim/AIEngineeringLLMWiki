---
order: 3
aliases:
  - ai/engineering/context_engineering/retrieval_strategies/rag/vector_storage
---

# Vector Storage (벡터 저장소)

## 개요

**Vector Storage**(Vector Database, 벡터 DB)는 고차원 벡터(임베딩)를 저장하고, 주어진 쿼리 벡터와 **의미적으로 유사한** 벡터를 빠르게 검색하는 특수 데이터베이스다. RAG 파이프라인에서 청킹된 문서의 임베딩을 저장하고 검색하는 핵심 인프라다.

## 왜 일반 DB로 부족한가

```
텍스트 유사도 검색:
  "강아지 먹이"와 "개 사료" → 동일 의미이나 키워드 다름

SQL WHERE: "개 사료" IN documents → 일치 없음 ❌
Vector DB: cos_sim(embed("강아지 먹이"), embed("개 사료")) ≈ 0.92 → 검색됨 ✅
```

## ANN (Approximate Nearest Neighbor) 검색

정확한 최근접 이웃 검색(Exact NN)은 O(N×d) 연산으로 대규모 데이터에서 너무 느림. 벡터 DB는 ANN 알고리즘으로 **근사 검색**을 빠르게 수행:

### HNSW (Hierarchical Navigable Small World)

- **원리**: 여러 계층의 그래프로 벡터를 구성. 높은 계층에서 넓게 탐색, 낮은 계층에서 세밀하게 탐색.
- **특징**: 빠른 검색 (O(log N)), 높은 정확도, 동적 삽입 가능
- **단점**: 메모리 사용↑
- Pinecone, Weaviate, Qdrant에서 기본 사용

### FAISS (Facebook AI Similarity Search)

- Meta AI가 개발한 오픈소스 ANN 라이브러리
- IVF (Inverted File Index) + PQ (Product Quantization) 조합
- 수십억 벡터 대상 검색에 최적화
- GPU 가속 지원

### ScaNN (Google)

- Google이 개발, Vertex AI Vector Search에서 사용
- Asymmetric Hashing + Anisotropic Quantization
- 대규모 (수십억) 벡터에서 최고 성능

### DiskANN / Vamana (디스크 기반 대규모 ANN)

- Microsoft Research가 개발한 **SSD 기반 그래프 ANN** 알고리즘(Subramanya et al., NeurIPS 2019).
- HNSW가 전체 그래프와 벡터를 RAM에 상주시켜야 해 수억~수십억 벡터에서 비용이 폭증하는 한계를 극복하기 위해, **압축 벡터(PQ)만 RAM에 두고 원본 벡터·그래프 인접 리스트는 NVMe SSD에서 읽는다**.
- Qdrant, Milvus, Azure AI Search, LanceDB 등 현대 벡터 DB들이 메모리 비용 절감을 위해 DiskANN 또는 유사한 디스크 기반 아키텍처를 채택하고 있다.

### 벡터 양자화 (Vector Quantization) 및 Object Storage 네이티브 DB

고차원 임베딩(예: 1536~3072차원 FP32)을 그대로 메모리에 올리면 스토리지·RAM 비용이 급격히 커진다. 실무에서는 두 단계로 압축·최적화한다:

| 양자화 방식                   | 비트 수 | 메모리 절감 | 정밀도 복구 기법                                     |
| ----------------------------- | ------- | ----------- | ---------------------------------------------------- |
| **Scalar Quantization (SQ8)** | 8-bit   | 4×          | Top-K 이후 원본 FP32/FP16 벡터로 재점수화(rescoring) |
| **Product Quantization (PQ)** | 가변    | 8~32×       | 서브벡터 클러스터 중심 코드북 근사                   |
| **Binary Quantization (BQ)**  | 1-bit   | **32×**     | 2~4배 Oversampling 후 원본 벡터로 Rescoring          |

또한 RAM 상주형 클러스터 비용을 줄이기 위해 **S3/GCS 같은 Object Storage에 컬럼형(Lance/Parquet) 인덱스를 직접 저장**하고 캐시 노드로 서빙하는 **Object Storage 네이티브 벡터 DB**(예: **LanceDB**, **Turbopuffer**)가 대규모 RAG·에이전트 메모리 백엔드로 확산되고 있다. 클라우드 스토리지 자체에 벡터 인덱스를 내장한 **Amazon S3 Vectors**도 2025-12-02 GA로 전환되었다(인덱스당 최대 20억 벡터, 버킷당 10,000 인덱스, 빈번 질의 약 100ms 이하 / 저빈도 질의 1초 미만, Amazon Bedrock Knowledge Bases·OpenSearch Service 네이티브 연동 — AWS 공식 발표 기준).

## 주요 벡터 DB 비교

| DB           | 호스팅               | 특징                   | 적합 케이스                 |
| ------------ | -------------------- | ---------------------- | --------------------------- |
| **Pinecone** | 완전 관리형 SaaS     | 쉬운 설정, 필터링 강력 | 빠른 프로토타이핑, 스타트업 |
| **Weaviate** | 자체 호스팅/클라우드 | GraphQL, 멀티모달      | 복잡한 쿼리                 |
| **Qdrant**   | 자체 호스팅/클라우드 | Rust 기반, 빠른 필터링 | 고성능 자체 호스팅          |
| **Chroma**   | 로컬/자체 호스팅     | 개발자 친화, 가벼움    | 개발·테스트                 |
| **pgvector** | PostgreSQL 확장      | 기존 Postgres와 통합   | 기존 PG 인프라 보유         |
| **FAISS**    | 로컬 라이브러리      | 메모리 내, 빠름        | PoC, 소규모                 |
| **Milvus**   | 자체 호스팅          | 엔터프라이즈급 확장성  | 대규모 엔터프라이즈         |

## 벡터 DB 핵심 기능

### 유사도 메트릭

```text
# 코사인 유사도: 방향(의미) 유사성
cosine_sim = dot(A, B) / (||A|| × ||B||)

# 유클리드 거리: 절대 거리
euclidean = sqrt(Σ(a_i - b_i)²)

# 내적 (Inner Product): 방향 + 크기 모두 고려
dot_product = Σ(a_i × b_i)
```

임베딩 기반 의미 검색에는 **코사인 유사도** 가장 많이 사용.

### 메타데이터 필터링

```python
# 벡터 검색 + 메타데이터 필터 동시 적용
results = collection.query(
    query_embeddings=[query_vector],
    n_results=5,
    where={
        "source": "legal_docs",
        "year": {"$gte": 2022},
        "language": "ko"
    }
)
```

### Hybrid Search

Dense (벡터) + Sparse (키워드, BM25) 검색을 결합:

```
최종 점수 = α × dense_score + (1-α) × sparse_score
```

- 키워드 정확 매칭 + 의미적 유사도 동시 활용
- RRF (Reciprocal Rank Fusion)으로 결과 합산

## 인덱싱 파이프라인

```python
# 전형적인 인덱싱 파이프라인
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings

# 1. 임베딩 모델 초기화
embeddings = OpenAIEmbeddings(model="text-embedding-3-large")

# 2. 청크를 벡터 DB에 저장
vectorstore = Chroma.from_documents(
    documents=chunks,  # 청킹된 문서들
    embedding=embeddings,
    collection_name="my_docs",
    persist_directory="./chroma_db"
)

# 3. 검색
retriever = vectorstore.as_retriever(
    search_type="mmr",   # Maximal Marginal Relevance (다양성 보장)
    search_kwargs={"k": 5, "fetch_k": 20}
)
results = retriever.invoke("질문 내용")
```

## MMR (Maximal Marginal Relevance)

상위-K 결과가 유사한 문서로만 채워지는 문제 방지:

```
MMR 점수 = λ × sim(query, doc) - (1-λ) × max_sim(doc, already_selected)
```

관련성과 다양성의 균형을 맞춰 중복 결과 최소화.

## AI Engineering에서의 역할

벡터 DB는 RAG 시스템의 **장기 기억** 역할을 한다. 수백만 개의 문서를 수 밀리초 안에 의미 기반으로 검색하는 것을 가능하게 만든다. 선택은 규모(문서 수), 호스팅 요구사항, 필터링 복잡도, 비용에 따라 결정된다.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking_Strategies]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced_Retrieval]] · [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM_Memory]] · [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic_Cache]]

## 출처

- Vertex AI Vector Search 문서 — [[ko/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)]]
- Johnson et al. (2019) "Billion-scale similarity search with GPUs (FAISS)" — [arXiv:1702.08734](https://arxiv.org/abs/1702.08734)
- Malkov & Yashunin (2018) "Efficient and robust approximate nearest neighbor search using HNSW" — [arXiv:1603.09320](https://arxiv.org/abs/1603.09320)
- Subramanya et al. (2019) "DiskANN: Fast Accurate Billion-point Nearest Neighbor Search on a Single Node" — [NeurIPS 2019](https://papers.nips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html)
- AWS (2025-12-02) "Amazon S3 Vectors is now generally available" — [aws.amazon.com](https://aws.amazon.com/blogs/aws/amazon-s3-vectors-now-generally-available-with-increased-scale-and-performance/)
