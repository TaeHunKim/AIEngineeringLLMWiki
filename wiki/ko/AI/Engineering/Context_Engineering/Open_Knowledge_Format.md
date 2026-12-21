---
order: 4
aliases:
  - ai/engineering/context_engineering/open_knowledge_format
---

# Open Knowledge Format (OKF)

## 개요

**Open Knowledge Format (OKF)**은 Google Cloud가 2026년 6월 12일 발표한 AI 에이전트용 지식 패키징 오픈 표준이다. 마크다운 파일과 YAML frontmatter로 구성된 디렉터리 구조로, 조직의 지식(테이블 스키마, API 명세, 비즈니스 메트릭, Runbook)을 어떤 LLM·프레임워크에서도 예측 가능하게 소비할 수 있는 형태로 패키징한다 — "지식 표현 비용을 한 번만 지불한다"가 핵심 명제다.

## 배경: 왜 필요한가

에이전트가 실무에서 쓸모 있으려면 조직 내부 지식이 필요한데, 이 지식은 메타데이터 카탈로그·내부 위키·코드 주석·Slack 대화·사람의 머릿속에 흩어져 있다. 그 결과 에이전트를 만들 때마다 컨텍스트 조립을 처음부터 다시 하고, 카탈로그 벤더마다 같은 데이터 모델을 재발명하며, 지식이 특정 플랫폼에 묶인다. 실무에서 자연발생적으로 쓰이던 "마크다운 디렉터리로 LLM 컨텍스트를 관리하는 패턴(LLM-wiki 패턴)"을 벤더 중립 표준으로 정리한 것이 OKF다.

## 핵심 구조

OKF 번들은 **마크다운 파일 하나 = 개념(concept) 하나**인 디렉터리다. 데이터베이스·런타임·API 키 없이 파일 시스템에서 읽기만 하면 된다.

```
knowledge-bundle/
├── orders_table.md          # type: table
├── revenue_metric.md        # type: metric
├── payment_service_api.md   # type: api
└── db_runbook.md            # type: runbook
```

```yaml
---
type: table              # 필수 필드는 type 하나 (table, metric, api, runbook, dataset, concept, service …)
title: "orders"
description: "모든 고객 주문 기록을 저장하는 테이블"
resource: "bigquery://myproject.prod.orders"   # 실제 리소스 포인터
tags: ["ecommerce", "transactional"]
---

# orders 테이블
주문 ID, 고객 ID, 결제 상태를 포함한다. 고객 정보는 [customers](./customers_table.md) 참고.

## 비즈니스 규칙
- `status = 'confirmed'` 이후 취소 시 별도 refund 레코드 생성
- `created_at` 기준 파티셔닝 — 일별 쿼리 시 파티션 조건 필수
```

필수 필드는 `type`뿐이고 나머지는 선택·확장 가능하다. 파일 간 마크다운 링크가 에이전트가 따라갈 수 있는 개념 그래프가 된다.

## RAG·Agent Skills와의 관계

|                                                                                                   | 다루는 것                                   | 관계                                                                           |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------ |
| OKF                                                                                               | 조직 지식을 **어떤 형식으로 표현할 것인가** | 지식 원천                                                                      |
| [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG\|RAG]]                       | 그 지식에서 **무엇을 찾아 넣을 것인가**     | 소규모 번들(수십~수백 파일)은 통째로 컨텍스트에, 대규모 번들은 인덱싱 후 검색  |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent Skills]] | 작업을 **어떻게 수행할 것인가** (절차)      | 같은 "마크다운 + YAML frontmatter" 형식. OKF는 사실·정의, 스킬은 절차를 담는다 |

번들은 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] Server의 Resources로 서빙해 여러 에이전트가 공유할 수도 있다.

## JSON-LD / RDF와의 차이

|                | OKF                  | JSON-LD         | RDF/OWL           |
| -------------- | -------------------- | --------------- | ----------------- |
| 작성 난이도    | 매우 낮음 (마크다운) | 중간            | 높음              |
| 필수 전문 지식 | 없음                 | JSON + 컨텍스트 | 시맨틱 웹 전문가  |
| AI 가독성      | 자연어 기반, 높음    | 구조화 데이터   | 추론 엔진 필요    |
| 사람 가독성    | 높음                 | 중간            | 낮음              |
| 런타임/DB 필요 | 없음                 | 없음            | 트리플스토어 필요 |
| 표현력         | 자유로운 마크다운    | 엄격한 스키마   | 형식 논리 기반    |

OKF는 엄밀한 추론 대신 "엔지니어가 쉽게 쓰고 에이전트가 읽을 수 있는" 실용성을 택했다. 형식 추론이 필요한 지식은 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology|Ontology]]의 영역이다.

## AI Engineering에서의 역할

OKF는 Context Engineering의 **"조직 지식 계층"**을 표준화한다. AI 프로젝트마다 같은 컨텍스트 조립 코드를 다시 쓰는 중복을 없애고, 데이터 팀·백엔드 팀 같은 도메인 전문가가 AI 인프라 없이 지식을 기여할 수 있게 하며, 여러 에이전트가 같은 조직 지식을 공유하게 한다. 단일 벤더가 제안한 초기 표준이므로, 채택 시에는 형식 자체보다 "개념당 파일 하나, 필수 메타데이터, 상호 링크"라는 구조 원칙을 가져가는 것이 핵심이다.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Context_Engineering|Context_Engineering]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph|Knowledge Graph]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]

## 출처

- Google Cloud (2026-06-12) "How the Open Knowledge Format can improve data sharing" — [cloud.google.com/blog](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing/)
- Google Cloud Platform "knowledge-catalog" GitHub — [github.com/GoogleCloudPlatform/knowledge-catalog](https://github.com/GoogleCloudPlatform/knowledge-catalog)
- OKF 공식 Spec — [github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md)
- MindStudio "What Is the Open Knowledge Format (OKF)?" — [mindstudio.ai/blog](https://www.mindstudio.ai/blog/what-is-open-knowledge-format-okf-google-llm-wiki-standard)
- Analytics Vidhya "OKF: Redefining Knowledge Bases for AI Agents" — [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2026/07/open-knowledge-format-okf/)
