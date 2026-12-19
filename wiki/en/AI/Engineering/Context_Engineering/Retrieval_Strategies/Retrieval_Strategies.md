---
order: 0
nav_order: 40
---

# Retrieval Strategies

## Overview

**Retrieval Strategies** is the collective term for methodologies by which LLMs fetch relevant information from external data sources. This layer determines "what form of data to retrieve and how," and choosing the wrong strategy leads to degraded retrieval quality → increased hallucination → lower final response quality.

```mermaid
flowchart TD
    A[User question] --> B{Choose Retrieval Strategy}
    B -->|"Unstructured text documents"| C[RAG]
    B -->|"Complex relationships, global analysis"| D[GraphRAG]
    B -->|"Structured DB queries, aggregation, filters"| E[NL2SQL]
    B -->|"Mixed structured+unstructured"| F["Hybrid RAG (SQL + Vector)"]
    B -->|"Codebases & live file trees"| H["Agentic Search (grep/LSP)"]
    C --> G["Retrieval results → LLM context injection → Final response"]
    D --> G
    E --> G
    F --> G
    H --> G
```

## 4 Core Strategies

### 1. RAG (Retrieval-Augmented Generation)

The basic strategy of chunking and embedding unstructured text documents, then searching via vector similarity.

```
Suitable data: PDFs, emails, web pages, internal documents, news articles
Suitable questions: "Explain ~", "What are the conditions for ~?", "What's the difference between ~?"
Search method: Vector ANN (HNSW, FAISS)
```

→ Details: [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]]

---

### 2. GraphRAG

A strategy that uses Knowledge Graph structural relationships and community clusters to perform complex multi-hop reasoning and global summarization.

```
Suitable data: Documents where entity relationships matter (papers, law, corporate networks)
Suitable questions: "What are the main themes of this dataset?", "What's the relationship between A and B?", "Who are the key players in this industry?"
Search method: Graph traversal (Local Search / Global Search)
```

→ Details: [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]]

---

### 3. NL2SQL (Natural Language to SQL)

A strategy that converts natural language questions to SQL queries and retrieves directly from RDBMS.

```
Suitable data: RDBMS, data warehouses, transaction DBs
Suitable questions: "What was last month's total revenue?", "Top 5 best-selling products?"
Search method: SQL query execution (deterministic)
Core challenge: Schema Linking, SQL generation accuracy
```

→ Details: [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]

---

### 4. Agentic Search & Code Retrieval

An index-free strategy where the agent iteratively invokes `ripgrep`, `glob`, and AST/LSP tools to explore live filesystems and codebases directly.

```
Suitable data: Source code repositories, configs, logs, rapidly changing local files
Suitable questions: "Where is this symbol called?", "Trace the auth middleware execution path"
Search method: Deterministic lexical/symbol search (grep/glob/LSP) + optional semantic routing
```

→ Details: [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]]

---

## Decision Criteria: "Which Strategy for Which Data?"

| Data type                             | Question type                          | Recommended strategy      | Alternative           |
| ------------------------------------- | -------------------------------------- | ------------------------- | --------------------- |
| Unstructured documents (PDF, text)    | Fact retrieval, explanation            | **RAG**                   | GraphRAG              |
| Unstructured documents                | Global summary, entity relationships   | **GraphRAG**              | RAG                   |
| Structured DB (numbers, transactions) | Aggregation, filters, ranking          | **NL2SQL**                | —                     |
| Structured DB                         | Simple lookup                          | **NL2SQL**                | —                     |
| Mixed structured + unstructured       | Complex analysis                       | **Hybrid (SQL + Vector)** | —                     |
| Knowledge graph / ontology            | Relationship inference                 | **GraphRAG**              | RAG                   |
| Codebases & live file trees           | Symbol tracing, exact reference lookup | **Agentic Search**        | Hybrid (LSP + Vector) |

### Cost-Complexity Trade-off

```mermaid
flowchart LR
    RAG["RAG<br/>Easy to build<br/>text only"] --> NL["NL2SQL<br/>Schema Linking<br/>exact figures"]
    NL --> GR["GraphRAG<br/>costly indexing<br/>strong analysis"]
    GR --> HY["Hybrid<br/>highest ops complexity<br/>widest coverage"]
```

Low cost/complexity → High cost/complexity

## Combination Patterns

**Agentic Retrieval**: An agent analyzes questions and dynamically selects strategies.

```mermaid
flowchart TD
    Q[Question] --> R[Router Agent]
    R -->|"Document question"| A[Run RAG]
    R -->|"Numerical question"| B[Run NL2SQL]
    R -->|"Relationship question"| C[Run GraphRAG]
    R -->|"Complex question"| D[Run multiple strategies in parallel, then combine]
```

→ See [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]]

## Sub-documents

| Chapter            | Document                                                                                                                          | Content                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **RAG**            | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG\|RAG]]                                                       | Basics of Vector-based RAG                                                                         |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion\|Document Ingestion]]                         | Document Parsing/OCR, OCR-mediated vs OCR-free                                                     |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies\|Chunking Strategies]]                       | 5 Document Splitting Strategies                                                                    |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage\|Vector Storage]]                                 | Vector DB, HNSW, FAISS                                                                             |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval\|Advanced Retrieval]]                         | Reranking, Multi-Query, RAG Fusion                                                                 |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG\|Agentic RAG]]                                       | Self-RAG, CRAG, Multi-Agent RAG                                                                    |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG\|Hybrid RAG]]                                         | Dense+Sparse, Vector+Graph, Multi-Store Hybrid                                                     |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG\|Multimodal RAG]]                                 | Search and Generation Including Images and Tables                                                  |
| **GraphRAG**       | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG\|GraphRAG]]                                                 | Microsoft GraphRAG, Community Clustering, LazyGraphRAG/LightRAG                                    |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph\|Knowledge Graph]]                   | Knowledge Graph Overview                                                                           |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF\|LPG & RDF]]                             | Neo4j Cypher vs SPARQL                                                                             |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology\|Ontology]]                                 | OWL, Domain Ontology                                                                               |
|                    | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction\|Agentic KG Construction]]   | Agent-based Knowledge Graph Automatic Construction Pipeline                                        |
| **NL2SQL**         | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL\|NL2SQL]]                                                     | Text-to-SQL Pipeline, Benchmarks, State-of-the-Art Techniques                                      |
| **Agentic Search** | [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval\|Agentic Search & Code Retrieval]] | Index-free live filesystem, `grep`, and AST/LSP search; Vector RAG & Compiled Knowledge comparison |

For vector and graph retrieval strategies, retrieval quality is capped by the expressiveness of the embedding model. The architecture and selection criteria of embedding and reranker models themselves are covered in [[en/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding_Models]] and [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal_Embeddings]].

## Long-context vs RAG

Long-context processing can handle entire documents directly without building an index, but a large window does not guarantee reliable use of evidence at every position. RAG can reduce input cost by selecting relevant evidence, but adds challenges including missed retrievals, stale indexes and access control. Agentic search is another option that uses tools to explore current sources.

The UNREAL study uses representations from the same model for retrieval and long-context evidence selection. Under its experimental conditions it reports lower FLOPs and TTFT than full-context inference from roughly 32K tokens. This result is specific to its models, data and settings, not a guarantee that all RAG is cheaper. Compare recall, multi-hop accuracy, latency and cost on actual questions and corpora.

## Sources

- Kinderman et al. (2026), "UNREAL: Unifying Retrieval and Long-Context with a Single Model" — [arXiv:2610.08463](https://arxiv.org/abs/2610.08463)

## Related Concepts

[[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding Models]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal Embeddings]]
