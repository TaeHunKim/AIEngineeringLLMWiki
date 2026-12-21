---
order: 0
nav_order: 40
aliases:
  - ai/engineering/context_engineering/retrieval_strategies
---

# Retrieval Strategies (검색 전략)

## 개요

**Retrieval Strategies**는 LLM이 외부 데이터 소스에서 관련 정보를 가져오는 방법론의 총칭이다. "어떤 형태의 데이터를 어떤 방식으로 검색할 것인가"를 결정하는 계층으로, 잘못된 전략 선택은 검색 품질 저하 → 환각 증가 → 최종 응답 품질 하락으로 이어진다.

```mermaid
flowchart TD
    A[사용자 질문] --> B{Retrieval Strategy 선택}
    B -->|"비정형 텍스트 문서"| C[RAG]
    B -->|"복잡한 관계·전역 분석"| D[GraphRAG]
    B -->|"정형 DB 조회 집계·필터"| E[NL2SQL]
    B -->|"복합 정형+비정형"| F["Hybrid RAG (SQL + Vector)"]
    B -->|"코드베이스·실시간 파일 트리"| H["Agentic Search (grep/LSP)"]
    C --> G["검색 결과 → LLM 컨텍스트 주입 → 최종 응답"]
    D --> G
    E --> G
    F --> G
    H --> G
```

## 4가지 핵심 전략

### 1. RAG (Retrieval-Augmented Generation)

비정형 텍스트 문서를 청킹·임베딩한 뒤 벡터 유사도로 검색하는 기본 전략.

```
적합 데이터: PDF, 이메일, 웹페이지, 사내 문서, 뉴스 기사
적합 질문: "~에 대해 설명해줘", "~의 조건은?", "~의 차이는?"
검색 방식: 벡터 ANN (HNSW, FAISS)
```

→ 상세: [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]]

---

### 2. GraphRAG

Knowledge Graph의 구조적 관계와 커뮤니티 클러스터를 활용해 복잡한 다중 홉 추론·전역 요약을 수행하는 전략.

```
적합 데이터: 엔티티 관계가 중요한 문서 (논문, 법률, 기업 관계망)
적합 질문: "이 데이터셋의 주요 테마는?", "A와 B의 관계는?", "이 업계의 핵심 플레이어는?"
검색 방식: 그래프 탐색 (Local Search / Global Search)
```

→ 상세: [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]]

---

### 3. NL2SQL (Natural Language to SQL)

자연어 질문을 SQL 쿼리로 변환해 RDBMS에서 직접 검색하는 전략.

```
적합 데이터: RDBMS, 데이터웨어하우스, 트랜잭션 DB
적합 질문: "지난 달 매출 합계는?", "가장 많이 팔린 상품 TOP 5는?"
검색 방식: SQL 쿼리 실행 (결정론적)
핵심 과제: Schema Linking, SQL 생성 정확도
```

→ 상세: [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]

---

### 4. Agentic Search & Code Retrieval

사전 벡터 인덱싱 없이 에이전트가 `ripgrep`·`glob`·AST/LSP 도구를 반복 호출해 실시간 파일시스템·코드베이스를 능동 탐색하는 전략.

```
적합 데이터: 소스 코드 저장소, 설정 파일, 로그, 빈번히 바뀌는 로컬 문서
적합 질문: "이 심볼이 어디서 호출되나?", "인증 미들웨어의 실행 경로를 추적해줘"
검색 방식: 결정론적 어휘·심볼 탐색 (grep/glob/LSP) + 선택적 시맨틱 보조
```

→ 상세: [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]]

---

## "어떤 데이터에 어떤 전략을?" 판단 기준표

| 데이터 형태                   | 질문 유형                   | 권장 전략                 | 대안                  |
| ----------------------------- | --------------------------- | ------------------------- | --------------------- |
| 비정형 문서 (PDF, 텍스트)     | 사실 검색, 설명             | **RAG**                   | GraphRAG              |
| 비정형 문서                   | 전역 요약, 엔티티 관계      | **GraphRAG**              | RAG                   |
| 정형 DB (수치, 트랜잭션)      | 집계, 필터, 랭킹            | **NL2SQL**                | —                     |
| 정형 DB                       | 단순 조회                   | **NL2SQL**                | —                     |
| 정형 + 비정형 혼합            | 복합 분석                   | **Hybrid (SQL + Vector)** | —                     |
| 지식 그래프 / 온톨로지        | 관계 추론                   | **GraphRAG**              | RAG                   |
| 코드베이스 · 라이브 파일 트리 | 심볼 추적, 정확한 참조 탐색 | **Agentic Search**        | Hybrid (LSP + Vector) |

### 비용-복잡도 트레이드오프

```mermaid
flowchart LR
    RAG["RAG<br/>구축 쉬움<br/>텍스트 전용"] --> NL["NL2SQL<br/>Schema Linking<br/>정확한 수치"]
    NL --> GR["GraphRAG<br/>고비용 인덱싱<br/>강력한 분석"]
    GR --> HY["Hybrid<br/>운영 복잡도 최고<br/>커버리지 최고"]
```

낮은 비용·복잡도 → 높은 비용·복잡도

## 전략 간 결합 패턴

**Agentic Retrieval**: 에이전트가 질문을 분석해 전략을 동적으로 선택한다.

```mermaid
flowchart TD
    Q[질문] --> R[Router Agent]
    R -->|"문서 질문"| A[RAG 실행]
    R -->|"수치 질문"| B[NL2SQL 실행]
    R -->|"관계 질문"| C[GraphRAG 실행]
    R -->|"복합 질문"| D[여러 전략 병렬 실행 후 결합]
```

→ [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]] 참고

## 하위 문서

| 챕터               | 문서                                                                                                                              | 내용                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **RAG**            | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG\|RAG]]                                                       | 벡터 기반 RAG 기초                                                             |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion\|Document Ingestion]]                         | 문서 파싱·OCR, OCR 경유 vs OCR-free                                            |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies\|Chunking Strategies]]                       | 문서 분할 전략 5가지                                                           |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage\|Vector Storage]]                                 | 벡터 DB, HNSW, FAISS                                                           |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval\|Advanced Retrieval]]                         | Reranking, Multi-Query, RAG Fusion                                             |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG\|Agentic RAG]]                                       | Self-RAG, CRAG, Multi-Agent RAG                                                |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG\|Hybrid RAG]]                                         | Dense+Sparse, Vector+Graph, Multi-Store 하이브리드                             |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG\|Multimodal RAG]]                                 | 이미지·표를 포함한 검색·생성                                                   |
| **GraphRAG**       | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG\|GraphRAG]]                                                 | Microsoft GraphRAG, 커뮤니티 클러스터링, LazyGraphRAG/LightRAG                 |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph\|Knowledge Graph]]                   | 지식 그래프 개요                                                               |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF\|LPG & RDF]]                             | Neo4j Cypher vs SPARQL                                                         |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology\|Ontology]]                                 | OWL, 도메인 온톨로지                                                           |
|                    | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction\|Agentic KG Construction]]   | 에이전트 기반 지식 그래프 자동 구축 파이프라인                                 |
| **NL2SQL**         | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL\|NL2SQL]]                                                     | Text-to-SQL 파이프라인, 벤치마크, 최신 기법                                    |
| **Agentic Search** | [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval\|Agentic Search & Code Retrieval]] | 실시간 파일시스템·`grep`·AST/LSP 능동 탐색, Vector RAG·Compiled Knowledge 비교 |

벡터·그래프 검색 전략의 품질은 임베딩 모델의 표현력에 상한이 걸린다. 임베딩·리랭커 모델 자체의 아키텍처와 선택 기준은 [[ko/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding_Models]]·[[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal_Embeddings]]에서 다룬다.

## Long-context vs RAG

Long-context는 자료를 직접 입력해 index 구축 없이 문서 전체를 다룰 수 있지만, 창이 크다는 사실이 모든 위치의 근거를 안정적으로 활용한다는 보장은 아니다. RAG는 관련 근거만 선택해 입력 비용을 줄일 수 있으나 검색 누락·오래된 index·권한 관리가 추가 과제다. Agentic search는 도구로 최신 자료를 탐색하는 또 다른 선택지다.

UNREAL 연구는 동일 모델의 내부 표현을 검색과 긴 문맥의 근거 선택에 활용하고, 실험한 조건에서 약 32K 토큰 이후 전체 문맥 처리보다 FLOPs와 TTFT가 줄었다고 보고했다. 이는 특정 모델·데이터·설정의 결과이지 모든 RAG가 항상 더 저렴하다는 보장은 아니다. 실제 질문과 corpus로 recall, multi-hop 정답률, 지연·비용을 비교한다.

## 출처

- Kinderman et al. (2026), "UNREAL: Unifying Retrieval and Long-Context with a Single Model" — [arXiv:2610.08463](https://arxiv.org/abs/2610.08463)

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding Models]] · [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal Embeddings]]
