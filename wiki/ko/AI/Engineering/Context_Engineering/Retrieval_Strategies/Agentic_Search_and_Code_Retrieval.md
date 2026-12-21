---
order: 5
aliases:
  - ai/engineering/context_engineering/retrieval_strategies/agentic_search_and_code_retrieval
---

# Agentic Search & Code Retrieval (에이전틱 검색과 코드·파일시스템 탐색)

## 개요

**Agentic Search (Filesystem / Lexical Retrieval)**는 사전 구축된 벡터 인덱스에 단발성 유사도 질의를 던지는 전통적 RAG 대신, 에이전트가 직접 `grep`/`ripgrep`, `glob`, 파일 범위 읽기, AST·LSP 심볼 탐색 같은 네이티브 도구를 **반복 호출하며 실시간 작업 트리에서 필요한 컨텍스트를 능동적으로 수집하는 검색 전략**이다. 코드베이스·기술 문서·설정 파일처럼 정확성과 최신성이 핵심인 환경에서 사실상의 표준 검색 방식으로 자리잡았다.

## 왜 코드·실시간 문서에서 Vector RAG가 한계를 드러내는가

비정형 PDF·사내 지식 코퍼스에서는 벡터 RAG가 여전히 유효하지만, 코드베이스와 빠르게 변하는 파일 트리에서는 네 가지 구조적 한계가 두드러진다.

1. **식별자 정확 매칭 취약**: "어디서 `retry_budget`이 초기화되는가?" 같은 질의는 의미 유사도가 아니라 정확한 심볼·문자열 탐색 문제다. Dense 임베딩은 개념적으로 비슷한 다른 재시도 로직을 반환하면서 정작 목표 식별자를 놓치기 쉽다.
2. **코드는 단어 집합이 아니라 호출 그래프**: 버그 추적은 `API Route → Service → Repository → SQL`처럼 임포트·참조 관계를 따라 파일 간 이동(hop)을 요구한다. Top-K 유사도 청크 나열은 이 실행 경로를 보존하지 못한다.
3. **청킹에 의한 구문 파괴**: 고정 토큰 크기 분할은 클래스 정의, 데코레이터, 파일 상단 임포트, 타입 선언을 중간에서 절단해 컨텍스트 무결성을 깨뜨린다.
4. **Stale Index (인덱스 노후화)**: 브랜치 전환, 커밋, 로컬 편집이 수초마다 발생하는 코드 저장소에서 백그라운드 벡터 재인덱싱은 필연적으로 지연되며, 낡은 인덱스는 그럴듯한 환각 버그를 유발한다.

## Agentic Search 실행 루프

```mermaid
flowchart TD
    Q["사용자 질의 / 이슈"] --> MAP["1. 구조 파악<br/>디렉터리 트리 · glob · AGENTS.md"]
    MAP --> GREP["2. 정밀 어휘·심볼 탐색<br/>ripgrep / AST(tree-sitter) / LSP 참조 조회"]
    GREP --> READ["3. 대상 파일 범위 읽기<br/>함수·클래스 단위 원문 확인"]
    READ --> CHECK{"충분한 근거 확보?"}
    CHECK -->|"추가 추적 필요<br/>(호출자·타입 정의)"| GREP
    CHECK -->|"예"| ANS["최종 분석 / 코드 수정"]
```

### 빈 결과의 신뢰 원칙 (Trust in Empty Results)

에이전트 검색에서 결정적인 설계 속성은 **도구가 빈 결과를 돌려줬을 때 이를 신뢰할 수 있는가**다.

- **Vector RAG의 모호성**: 검색 점수가 낮거나 원하는 결과가 안 나왔을 때, 해당 내용이 코퍼스에 진짜 없는 것인지 임베딩 모델·청킹이 놓친 것인지 에이전트가 판별할 수 없다.
- **결정론적 `grep`/LSP의 확실성**: 현재 작업 트리에서 특정 심볼에 대해 `ripgrep`이 0건을 반환하면 해당 문자열이 실제로 없음을 확신하고 즉시 다른 가설(별칭, 동적 생성, 설정 파일)로 전략을 전환할 수 있다.

## 도구 계층별 역할

| 탐색 도구                     | 대상                     | 강점                                                       | 한계                                                   |
| ----------------------------- | ------------------------ | ---------------------------------------------------------- | ------------------------------------------------------ |
| **`glob` / 파일 트리**        | 경로·파일명 구조         | 프로젝트 레이아웃·테스트 위치 즉시 파악                    | 파일 내부 내용 미확인                                  |
| **`grep` / `ripgrep`**        | 전체 텍스트·정규식       | 실시간 작업 트리 반영, 밀리초 단위 정확 매칭, 빈 결과 신뢰 | 의미적 동의어·추상 개념 질의("결제 로직 어디?")에 취약 |
| **AST (`tree-sitter`) / LSP** | 구문 트리·심볼 정의·참조 | 정확한 정의 점프, 호출 그래프·타입 시그니처 추적           | 언어별 파서·언어 서버 기동 비용                        |
| **경량 시맨틱 인덱스 (선택)** | 개념·자연어 설명         | 추상 질의의 초기 진입점 후보 탐색                          | 동기화 비용, 식별자 정밀도 한계                        |

실무 코딩 에이전트(Claude Code, Codex, Cursor Agent 등)는 **경량 저장소 안내 파일(`AGENTS.md`) + 결정론적 `grep`/`glob`/LSP 탐색**을 주축으로 삼고, 대규모 모노레포의 추상적 개념 질의에만 선택적으로 시맨틱 검색을 보조 결합하는 하이브리드 구성을 채택한다.

## 지식 활용 3대 패러다임 비교

컨텍스트를 외부에서 공급하는 방식은 세 축으로 비교할 수 있다.

| 구분               | Traditional / Vector RAG      | Agentic Filesystem Search                       | Compiled Knowledge (LLM Wiki / OKF)                |
| ------------------ | ----------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| **지식 준비 시점** | 사전 청킹·임베딩 인덱싱       | **인덱싱 없음** (실시간 파일 직접 탐색)         | 사전 요약·교차참조로 마크다운 지식 베이스 컴파일   |
| **탐색 방식**      | 질의당 1회 Top-K 유사도 조회  | 에이전트의 다단계 도구 루프 (`grep`·`read`·LSP) | 인덱스(`index.md`)·상호 링크를 따라 구조적 탐색    |
| **최신성**         | 재인덱싱 주기에 종속          | **항상 최신** (라이브 작업 트리)                | 소스 인제스트·업데이트 주기에 종속                 |
| **강점 도메인**    | 대규모 비정형 PDF·문서 코퍼스 | 코드베이스, 설정, 로그, 빠르게 변하는 로컬 파일 | 반복 참조되는 도메인 지식, 연구 노트, 조직 Runbook |
| **주요 비용**      | 임베딩·벡터 DB 인프라 유지    | 다회전 도구 호출에 따른 입력 토큰·지연          | 초기 컴파일 및 유지보수 파이프라인                 |

## 실무 최적화 주의사항

- **출력 크기 제한 (Bounded Tool Output)**: `grep` 결과가 수천 줄을 반환하면 컨텍스트가 즉시 오염된다([[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context Rot]]). 매치 개수 제한(`head_limit`), 파일 목록 우선 조회(`files_with_matches`), 라인 범위 지정 읽기를 기본 계약으로 둔다.
- **서브에이전트 탐색 격리**: 광범위한 코드베이스 조사는 읽기 전용 탐색 서브에이전트에 위임해 원시 검색 로그를 격리하고, 메인 에이전트에는 파일 경로·라인 번호·요약만 돌려받는다.
- **프롬프트 캐시 친화성**: 정적 저장소 개요(`AGENTS.md`)를 프롬프트 앞단에 고정하고 동적 탐색 결과만 뒤에 누적해야 [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] 적중률을 유지할 수 있다.

## 경계 정리

| 문서                                                                                        | 다루는 것                                                                               |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **본 문서 (Agentic_Search_and_Code_Retrieval)**                                             | 비인덱싱 실시간 파일시스템·`grep`·AST/LSP 능동 탐색, Vector RAG·Compiled Knowledge 비교 |
| [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG\|Agentic_RAG]] | 벡터 인덱스 위에서의 자기성찰(Self-RAG, CRAG) 및 쿼리 라우팅                            |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]     | Spec-driven 개발, Plan→Edit→Verify 루프, worktree 병렬화 등 코딩 에이전트 전반          |
| [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format\|Open_Knowledge_Format]]      | 마크다운+YAML 기반 사전 컴파일 조직 지식 번들 표준                                      |

## AI Engineering에서의 역할

Agentic Search는 "모든 외부 데이터는 먼저 벡터 DB에 넣어야 한다"는 초기 RAG 통념을 깨고, **데이터의 구조·변경 빈도·정확성 요구에 맞춰 검색 메커니즘을 선택해야 함**을 보여준다. 코드와 파일시스템 중심 워크로드에서는 복잡한 임베딩 파이프라인을 제거하고 단순·결정론적 검색 도구를 모델의 추론 루프에 결합하는 편이 더 높은 정확도와 유지보수성을 제공한다.

## 관련 개념

[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval_Strategies]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic_RAG]] · [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]] · [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open_Knowledge_Format]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt_Caching]]

## 출처

- Anthropic Engineering (2025) "Effective context engineering for AI agents" — [anthropic.com/engineering/effective-context-engineering-for-ai-agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Yang et al. (2024) "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering" — [arXiv:2405.15793](https://arxiv.org/abs/2405.15793)
- LlamaIndex Blog "Agentic Document Workflows & Search" — [llamaindex.ai](https://www.llamaindex.ai/blog)
- Sourcegraph Engineering "Code Search & Context Engineering for Coding Agents" — [sourcegraph.com/blog](https://sourcegraph.com/blog)
