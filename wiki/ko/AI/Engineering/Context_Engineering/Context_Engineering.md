---
order: 0
nav_order: 30
aliases:
  - ai/engineering/context_engineering
---

# Context Engineering (컨텍스트 엔지니어링)

## 개요

**Context Engineering**은 LLM의 컨텍스트 윈도우에 **무엇을, 어떤 순서로, 어떻게 담을 것인가**를 설계하는 기술이다. Andrej Karpathy (2025)가 Prompt Engineering의 후속 개념으로 제시했으며, "프롬프트는 컨텍스트의 일부일 뿐"이라는 더 넓은 시각을 제공한다.

```
컨텍스트 윈도우 = System Prompt + 검색된 문서 + 대화 히스토리
                  + 도구 결과 + 사용자 입력 + ...

Context Engineering = 이 공간을 가장 유용하게 채우는 기술
```

## 하위 문서

| 문서                                                                                             | 내용                                                                                     |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Context_Engineering/Prompt_Caching\|Prompt_Caching]]                         | 정적 프리픽스 설계, Cache Breakpoint/TTL                                                 |
| [[ko/AI/Engineering/Context_Engineering/LLM_Memory\|LLM_Memory]]                                 | 저장 위치·scope·지속성, context 선택, Memory와 RAG의 관계                                |
| [[ko/AI/Engineering/Context_Engineering/Context_Compression\|Context_Compression]]               | LLM Lingua, Map-Reduce, 비용 절감                                                        |
| [[ko/AI/Engineering/Context_Engineering/Lost_in_the_Middle\|Lost_in_the_Middle]]                 | LLM의 긴 컨텍스트 중간 활용도 저하 현상 및 회피 전략                                     |
| [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format\|Open Knowledge Format (OKF)]]     | AI 에이전트용 지식 패키징 오픈 표준, 마크다운+YAML frontmatter 번들 (Google Cloud, 2026) |
| [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic_Context_Management]] | Context Rot, Write/Select/Compress/Isolate, Compaction, Sub-agent Context Isolation      |

> **RAG, GraphRAG, NL2SQL** 등 검색 전략은 별도 챕터에서 다룬다.
> → [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies 챕터]] 참고

의미 유사도로 응답을 재사용하는 [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic_Cache]]는 창의 내용이 아니라 호출 자체를 줄이는 기법이다.

## 핵심 과제

```
1. 무엇을 넣을까?      → Retrieval Strategies (RAG / GraphRAG / NL2SQL)로 관련 정보 검색
2. 어떻게 압축할까?   → Context Compression으로 토큰 절약
3. 어떻게 기억할까?   → LLM_Memory
4. 어떤 순서로?       → "Lost in the Middle" 문제 회피 (→ Lost_in_the_Middle)
5. 루프 전체를 어떻게? → 장기 실행 에이전트의 Context Rot 대응 (→ Agentic_Context_Management)
```

## AI Engineering에서의 역할

Context Engineering은 **LLM의 즉각적 성능을 결정하는 계층**이다. 파인튜닝 없이도 올바른 컨텍스트 구성만으로 성능을 개선할 수 있다. RAG 아키텍처 설계가 이 계층의 핵심 실무다.

## 관련 개념

[[ko/AI/Engineering/Prompt_Engineering/Prompt_Engineering|Prompt Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent_Engineering/Agent_Memory]]
