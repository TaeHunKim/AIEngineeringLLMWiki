---
order: 5
---

# HyDE (Hypothetical Document Embeddings)

## 개요

**HyDE**(Hypothetical Document Embeddings)는 사용자 쿼리에 대한 **가상의 답변 문서**를 LLM으로 생성하고, 그 가상 문서의 임베딩으로 실제 문서를 검색하는 기법이다. 쿼리와 문서 간의 **표현 불일치(representation gap)** 문제를 해결한다.

## 제창

- **저자**: Gao et al. (2022)
- **논문**: "Precise Zero-Shot Dense Retrieval without Relevance Labels" — [arXiv:2212.10496](https://arxiv.org/abs/2212.10496)

## 문제: Query-Document Gap

```
쿼리 표현: "파이썬에서 리스트 정렬하는 방법"
  → 짧은 자연어 질문 스타일

문서 표현: "Python의 list.sort() 메서드는 in-place 정렬을 수행하며..."
  → 긴 설명문 스타일

→ 임베딩 공간에서 두 표현의 거리가 멀 수 있음
```

## HyDE 작동 방식

```mermaid
flowchart TD
    S1["1단계: 가상 문서 생성<br/>쿼리 → LLM → 가상 답변 문서<br/>(사실 여부 무관, 의미 구조가 중요)"] --> S2
    S2["2단계: 가상 문서 임베딩<br/>embed(가상 문서) → 임베딩 벡터<br/>실제 문서와 유사한 공간 위치"] --> S3
    S3["3단계: 실제 문서 검색<br/>cosine_sim(가상 임베딩, 실제 문서들)<br/>→ Top-K 반환"] --> S4
    S4["4단계: 최종 답변 생성<br/>검색된 실제 문서 → LLM → 응답"]
```

## 구현 예시

```python
import os
from openai import OpenAI

client = OpenAI()

def hyde_embed(query: str) -> list[float]:
    # 1. 가상 답변 문서 생성
    hypothetical_doc = client.responses.create(
        model=os.environ["OPENAI_MODEL"],
        instructions="질문에 대한 백과사전식 설명 단락을 작성하라.",
        input=query,
    ).output_text

    # 2. 가상 문서를 임베딩해 벡터 DB 검색에 사용
    return (
        client.embeddings.create(input=hypothetical_doc, model="text-embedding-3-small")
        .data[0]
        .embedding
    )

query_vec = hyde_embed("파이썬 리스트 정렬 방법")
# results = vectorstore.similarity_search_by_vector(query_vec, k=5)
```

## HyDE가 효과적인 이유

Dense Contrastive Encoder의 **Dense Bottleneck** 특성:
```mermaid
flowchart LR
    HD[가상 문서] --> ENC[인코더] --> EMB[임베딩 벡터]
    NOTE["사실 오류는 걸러지고<br/>의미적 패턴만 추출됨"] -.-> ENC
```

잘못된 사실을 포함하더라도 **올바른 의미적 방향**으로 검색할 수 있음.

## 장단점

### 장점
- 쿼리-문서 표현 불일치 해소
- Zero-shot (추가 학습 없이) 성능 향상
- 특히 전문 도메인(의료, 법률, 기술)에서 효과적
- 단순 쿼리 임베딩 대비 recall↑

### 단점
- 가상 문서 생성 비용 (LLM 추가 호출)
- 레이턴시 증가 (생성 시간 추가)
- 가상 문서의 환각이 심하면 검색 방향이 잘못될 수 있음
- 짧고 명확한 쿼리에는 효과 제한적

## 적합한 케이스

```
효과 높음:
  - 전문 기술 문서 검색 (API 문서, 논문)
  - 도메인 특화 QA (의료, 법률)
  - 쿼리가 짧고 문서가 긴 경우
  - 개념 설명을 찾는 경우

효과 낮음:
  - 쿼리가 이미 문서 언어와 유사한 경우
  - 사실 확인형 쿼리 (날짜, 수치 등)
  - 실시간 레이턴시가 중요한 경우
```

## Multi-HyDE 변형

여러 가상 문서를 생성하고 임베딩을 평균:
```python
import os
import numpy as np

# 3개 가상 문서 생성 후 평균 임베딩 계산
hypothetical_docs = [
    client.responses.create(
        model=os.environ["OPENAI_MODEL"],
        instructions="질문에 대한 간결한 설명 문서를 작성하라.",
        input=query,
    ).output_text
    for _ in range(3)
]
embeds = [
    e.embedding
    for e in client.embeddings.create(
        input=hypothetical_docs, model="text-embedding-3-small"
    ).data
]
avg_embedding = np.mean(embeds, axis=0).tolist()
# results = vectorstore.similarity_search_by_vector(avg_embedding, k=5)
```

## AI Engineering에서의 역할

HyDE는 Advanced Retrieval 기법 중 쿼리 변환 계열의 대표 기법이다. 특히 전문 도메인에서 RAG 파이프라인의 recall을 높이는 데 효과적이며, 비용 대비 효과 측면에서 reranking과 보완적으로 사용하면 시너지가 크다.

## 관련 개념
[[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced_Retrieval]] · [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking_Strategies]] · [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector_Storage]]

## 출처
- Gao et al. (2022) "Precise Zero-Shot Dense Retrieval without Relevance Labels" — [arXiv:2212.10496](https://arxiv.org/abs/2212.10496)
- Machine Learning Plus "HyDE for RAG Explained" — [machinelearningplus.com](https://machinelearningplus.com/gen-ai/hypothetical-document-embedding-hyde-a-smarter-rag-method-to-search-documents/)
- Zilliz "Better RAG with HyDE" — [zilliz.com](https://zilliz.com/learn/improve-rag-and-information-retrieval-with-hyde-hypothetical-document-embeddings)
