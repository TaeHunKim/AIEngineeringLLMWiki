---
order: 4
---

# Advanced Retrieval

## Overview

Various advanced techniques beyond basic vector search (simple query → return Top-K) that improve retrieval quality. Includes Reranking, Query Transformation, Multi-query, etc.

## Limitations of Basic RAG

```
Problem 1 — Query-Document Mismatch:
  Query: "How do you sort in Python?"
  Document: "Python's sort() function..." (different keywords → low similarity)

Problem 2 — Single perspective:
  A single query can't cover various aspects of relevant documents

Problem 3 — Noise in top K:
  Even with high similarity scores, documents with low actual relevance may be included
```

## Reranking

### Why Reranking Is Needed

Vector search (Bi-encoder) is fast but has structural limitations. Since query and document are encoded **independently** then compared by cosine similarity, it cannot capture the interaction between the two texts (token-level cross-attention).

```
Bi-encoder limitation:
  embed("How to sort in Python") ↔ embed("How to use Python sort() function")
  → Low similarity due to surface keyword differences → Good documents missed

Cross-encoder solution:
  Transformer([CLS] How to sort in Python [SEP] Python sort() function...)
  → Process both texts together → Precise relevance score
```

However, Cross-encoder requires inference for every document pair, making it infeasible to apply directly to millions of documents. Solved by **Two-Stage Retrieval**.

### Two-Stage Retrieval Pipeline

```mermaid
flowchart LR
    Q[User query] --> S1["Stage 1: Bi-encoder<br/>Vector search<br/>All docs → Top-50~100<br/>(few ms)"]
    S1 --> S2["Stage 2: Cross-encoder Reranker<br/>Pairwise precise scoring<br/>Top-50 → Top-5<br/>(50~500ms)"]
    S2 --> G["LLM generation<br/>(final context passed)"]
```

Stage 1 ensures recall, Stage 2 improves precision. Reranking alone can improve RAG response quality by **15~40%** [1][2].

### Cross-Encoder Reranking

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
pairs = [(query, doc) for doc in candidate_docs]  # Top-50 candidates
scores = reranker.predict(pairs)
reranked_docs = sorted(zip(scores, candidate_docs), reverse=True)[:5]
```

### Key Reranker Model Comparison

| Model                            | Type                        | Characteristics                                                              |
| -------------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| **BAAI/bge-reranker-v2-m3**      | Cross-encoder (open)        | Multilingual, 568M params, the default self-hosted choice                    |
| **Qwen3-Reranker** (0.6B/4B/8B)  | Cross-encoder (open)        | LLM-based, multilingual and long documents; choose size for latency/accuracy |
| **Cohere Rerank 4 (Pro / Fast)** | API                         | Managed, multilingual, semi-structured JSON, 32K context                     |
| **Voyage rerank-3**              | API                         | Up to 32K context, natural-language instruction following                    |
| **Jina Reranker v3 / v3.5**      | Open weights / API          | 0.6B listwise (LBNL architecture), multilingual, 131K context in v3.5        |
| **ColBERT v2**                   | Late Interaction            | Token-level MaxSim; fast reranking via pre-indexing                          |
| **FlashRank**                    | Cross-encoder (lightweight) | MiniLM-based, runs on CPU                                                    |

Rankings differ by benchmark, domain and language, so pick by comparing 2–3 candidates directly on query–answer pairs from your own data [1].

#### BGE Reranker Usage Example

```python
from FlagEmbedding import FlagReranker

reranker = FlagReranker("BAAI/bge-reranker-v2-m3", use_fp16=True)
scores = reranker.compute_score(
    [(query, doc) for doc in candidate_docs],
    normalize=True  # normalize to 0~1 range
)
top_docs = [doc for _, doc in sorted(zip(scores, candidate_docs), reverse=True)[:5]]
```

#### ColBERT: Late Interaction

A middle approach faster than Cross-encoder but more accurate than Bi-encoder. Separately encode query and documents, but interact at **token level** with MaxSim operation:

```
score(q, d) = Σ_i max_j (E_q[i] · E_d[j])
  → Each query token matches the most similar token in the document
```

Builds a server-side index (RAGatouille library) for fast operation at scale [4].

### Cohere Rerank API

```python
import cohere

co = cohere.ClientV2()  # uses the CO_API_KEY environment variable
docs = [doc.page_content for doc in candidates]
response = co.rerank(model="rerank-v3.5", query=query, documents=docs, top_n=5)
top_docs = [docs[r.index] for r in response.results]  # sorted by relevance_score
```

Adoption cost is low since it just needs to be added as a 2nd stage to an existing keyword/vector search system [3].

### RRF and the Performance–Latency Trade-off

RRF, which fuses Dense+Sparse results by rank alone without a model, is used ahead of the reranker → [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]].

```
Higher accuracy  ← Cross-encoder (BGE/Qwen3) → API Reranker (Cohere)
                   ↕ more latency and cost
Lower latency    ← FlashRank / RRF / Bi-encoder alone
```

**Practical tips:**

- Typically retrieve 50–100 in Stage 1 and narrow to 3–5 in Stage 2
- Truncating documents to around 512 tokens balances reranking speed and quality
- For static corpora, caching query–document scores avoids duplicate cost
- Judge a reranker's benefit by measuring recall@k / nDCG together with p95 latency

### LLM-as-Reranker

General LLMs can also be used as rerankers. Two approaches [8][9]:

**Pointwise Reranking**: Feed LLM one query and document at a time to request relevance score. Cost and latency grow linearly as LLM is called per Top-K document.

**Listwise Reranking**: Input query and all candidate documents at once to output a ranked list. More consistent than Pointwise but context length (O(n²) attention cost) and latency explode as documents increase.

#### Trade-offs vs. Dedicated Cross-Encoder Models

Using a general-purpose LLM as a listwise reranker is several to more than ten times slower and more expensive than a dedicated cross-encoder, and often doesn't beat dedicated models on benchmark accuracy either (from a dedicated-reranker vendor's own measurements [8], so treat it as a trend rather than exact figures). Main drawbacks:

- **Score inconsistency**: LLMs aren't trained to output stable absolute scores (0–1), so calibration is poor
- **Pointwise fragility**: evaluating candidates individually loses relative comparison signals between documents
- **Unsuitable for real time**: hard to process dozens of candidates within an interactive latency budget

#### When LLM Reranker Is Advantageous

- **Reranking requiring complex reasoning**: High-difficulty tasks like logical entailment, multi-step reasoning that dedicated models haven't learned [9]
- **Offline batch processing**: Data pipelines where latency is acceptable and accuracy is top priority
- **Listwise refinement of few candidates**: 3-stage pipeline where Cross-encoder narrows Top-50 → Top-5, then LLM listwise re-ranks final 3

## Query Transformation

### Query Rewriting

Transform original query into a more effective form for retrieval:

```python
rewrite_prompt = """
Transform the following user question into a keyword-focused query
optimized for document retrieval.
Original: {query}
Search query:
"""
optimized_query = llm.invoke(rewrite_prompt.format(query=user_query)).content
```

### Step-Back Prompting

Transform specific questions into more abstract questions to retrieve background knowledge:

```
Original: "How does GPT-4's RLHF work?"
Step-back: "How are LLMs trained with reinforcement learning?"
→ Can retrieve documents covering a wider range
```

### Multi-Query Retrieval

Expand a single query into multiple queries from different perspectives:

```python
multi_query_prompt = """
Rewrite the following question in 5 different versions from various perspectives:
Question: {question}

1.
2.
3.
4.
5.
"""
queries = llm.invoke(multi_query_prompt).content.splitlines()
# Search each of 5 queries → union of results → deduplicate
```

### Decomposition

Break complex questions into sub-questions then retrieve step by step:

```
Complex question: "Compare Company A and Company B's 2024 revenue and operating profit, then calculate growth rate"

Sub-questions:
  1. "What was Company A's 2024 revenue?"
  2. "What was Company A's 2024 operating profit?"
  3. "What was Company B's 2024 revenue?"
  4. "What was Company B's 2024 operating profit?"
  5. Calculate growth rate from each answer
```

### HyDE (Hypothetical Document Embeddings)

A zero-shot query expansion technique proposed by Gao et al. (2022) [10]. To bridge the **Query-Document Gap** between short questions and long explanatory documents, the LLM first generates a hypothetical answer document, and the system searches the vector DB using the **embedding of that hypothetical document**. Thanks to the dense encoder bottleneck, semantic direction is preserved even when the hypothetical passage contains factual errors, improving recall in specialized domains (medical, legal, technical docs). A **Multi-HyDE** variant generates multiple hypothetical passages and averages their embeddings.

```python
import os
from openai import OpenAI

client = OpenAI()

def hyde_embed(query: str) -> list[float]:
    hypothetical_doc = client.responses.create(
        model=os.environ["OPENAI_MODEL"],
        instructions="Write a concise encyclopedia-style paragraph answering the question.",
        input=query,
    ).output_text
    return (
        client.embeddings.create(input=hypothetical_doc, model="text-embedding-3-small")
        .data[0]
        .embedding
    )
```

**Trade-offs**: Adds LLM generation latency and cost to every query, and hallucinated hypotheticals can steer retrieval off-course for exact fact lookups (dates, numbers) or queries that already match document terminology. Apply selectively alongside reranking for conceptual queries in specialized domains when latency budget permits.

## RAG Fusion

Pattern combining Multi-query + RRF:

```mermaid
flowchart TD
    Q[User query] -->|Generate 4 queries with LLM| Q1[Query1] & Q2[Query2] & Q3[Query3] & Q4[Query4]
    Q1 -->|Vector search| R1[Results1]
    Q2 -->|Vector search| R2[Results2]
    Q3 -->|Vector search| R3[Results3]
    Q4 -->|Vector search| R4[Results4]
    R1 & R2 & R3 & R4 -->|RRF fusion| TOP[Final Top-K documents]
    TOP -->|LLM generation| ANS[Response]
```

## Contextual Compression

Extract only actually relevant parts from retrieved chunks:

```python
import os
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model=os.environ["OPENAI_MODEL"], temperature=0)
compressed_docs = [
    llm.invoke(
        f"Extract only the sentences relevant to the query.\nQuery: {query}\nDocument: {doc.page_content}"
    ).content
    for doc in base_retriever.invoke(query)
]
```

## Evaluation Metrics

| Metric          | Meaning                                           | Calculation         |
| --------------- | ------------------------------------------------- | ------------------- |
| **Precision@K** | Ratio of relevant documents in top K              | TP / K              |
| **Recall@K**    | Ratio of all relevant documents included in top K | TP / Total relevant |
| **MRR**         | Mean reciprocal rank of first relevant document   | Σ(1/rank_i) / N     |
| **NDCG**        | Ranking quality (considers relevance + order)     | Complex calculation |

## Role in AI Engineering

Advanced Retrieval is the **precision layer** of the RAG pipeline. If basic retrieval "finds relevant documents," advanced retrieval "provides the most useful context in optimal form." Reranking alone can improve RAG response quality by 15~30%.

## Related Concepts

[[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]] · [[en/AI/Engineering/Context_Engineering/Context_Compression|Context Compression]]

## Sources

1. Reranking for RAG: +40% Accuracy with Cross-Encoders (2025 Guide) — [ailog.fr](https://app.ailog.fr/en/blog/guides/reranking)
2. Build BGE Reranker: Cross-Encoder Reranking for Better RAG — [markaicode.com](https://markaicode.com/bge-reranker-cross-encoder-reranking-rag/)
3. Cohere Rerank Best Practices — [docs.cohere.com](https://docs.cohere.com/docs/reranking-best-practices)
4. Reranking with ColBERT: Precision Without Pain — [Medium](https://medium.com/@ThinkingLoop/reranking-with-colbert-precision-without-pain-b390dda517f0)
5. Nogueira & Cho (2019) "Passage Re-ranking with BERT" — [arXiv:1901.04085](https://arxiv.org/abs/1901.04085)
6. Gao et al. (2023) "RAG Survey" — [arXiv:2312.10997](https://arxiv.org/abs/2312.10997)
7. Top 7 Rerankers for RAG — [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/06/top-rerankers-for-rag/)
8. Houir Alami (2025) "Should You Use LLMs for Reranking?" — [zeroentropy.dev](https://zeroentropy.dev/articles/should-you-use-llms-for-reranking-a-deep-dive-into-pointwise-listwise-and-cross-encoders/)
9. "A Thorough Comparison of Cross-Encoders and LLMs for Reranking SPLADE" — [arXiv:2403.10407](https://arxiv.org/html/2403.10407v1)
10. Gao et al. (2022) "Precise Zero-Shot Dense Retrieval without Relevance Labels" (HyDE) — [arXiv:2212.10496](https://arxiv.org/abs/2212.10496)

- LangChain Advanced RAG docs — [python.langchain.com](https://python.langchain.com/docs/how_to/multi_query/)
