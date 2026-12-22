---
order: 1
aliases:
  - ai/engineering/agent_engineering/agent_applications/coding_agents
---

# Coding Agents (코딩 에이전트)

## 개요

**Coding Agent**는 코드베이스를 읽고, 파일을 수정하고, 셸에서 테스트·빌드를 실행하며 소프트웨어 작업을 자율적으로 수행하는 에이전트다(Claude Code, Codex, Cursor Agent, OpenHands [1], Devin 등). 자동완성에서 시작해 터미널·IDE·클라우드에서 **장시간 독립 작업을 맡는 팀원**으로 진화했고, 코드에는 **테스트·컴파일러·타입체커라는 즉각적이고 저렴한 verifier**가 있어 에이전트 기법이 가장 먼저 성숙한 영역이다.

모델 능력이 비슷해진 지금 차별점은 모델보다 **주변 스캐폴딩** — 컨텍스트 파일, 도구 표면, 권한, 검증 루프 — 에 있다. 이 문서는 그 요소를 코딩 도메인 관점에서 묶고, 각 요소의 일반론은 해당 문서에 위임한다.

특정 변경 하나를 spec, 위임, 검증, 리뷰로 운영하는 절차는 [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering 트랙]]에서 다룬다. 이 문서는 도구를 구성하는 요소를 본다.

## 구성 요소

### 1. 프로젝트 컨텍스트 파일

저장소 루트의 `AGENTS.md`(도구 중립 관례)나 `CLAUDE.md` 같은 파일이 **매 세션 자동 로드되는 영속 지침** 역할을 한다. 빌드·테스트 명령, 아키텍처 규칙, 금지 사항을 담는다. 설계 원칙은 다음과 같다.

- **짧게 유지**: 항상 로드되므로 길수록 토큰을 소모하고 [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context Rot]]을 앞당긴다. 상세 절차는 필요할 때만 불러오는 Skill로 분리한다(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]).
- **기계적으로 강제할 수 있는 규칙은 지침이 아니라 훅·린터로**: 문장 규칙은 위반될 수 있지만 pre-commit 검사는 위반을 막는다.
- 디렉터리 구조 예시와 Agent Workbench 표면은 [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent_Workbench]]에 있다.

### 2. Spec-driven 개발

코드 생성 전에 **요구사항·설계·작업 목록을 문서(spec)로 먼저 확정**하고, 에이전트가 그 spec을 기준으로 구현·검증하게 하는 워크플로다. 모호한 프롬프트 한 줄로 시작하는 "vibe coding"과 달리 spec이 **사람이 검토 가능한 중간 산출물**이 되어 의도 드리프트와 재작업을 줄인다.

Piskala(2026)는 spec의 엄격도를 세 단계로 나눈다 [3] — **spec-first**(구현 전에 쓰고 이후엔 참고만), **spec-anchored**(spec을 코드와 함께 유지·갱신), **spec-as-source**(spec이 원본이고 코드는 생성물). 대부분의 팀은 spec-first 또는 spec-anchored에서 운영한다.

| 도구                | 산출물 흐름                                                                     | 특징                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| GitHub Spec Kit [4] | constitution → specify → plan → tasks → implement → converge                    | 프로젝트 원칙(constitution)을 한 번 정하고, implement/converge를 수렴할 때까지 반복. 에이전트 중립 오픈소스 |
| Kiro (AWS) [5]      | `requirements.md` → `design.md` → `tasks.md`                                    | IDE에 내장. 작업을 의존성 단위 wave로 실행, `.kiro/hooks/`의 훅으로 저장·도구 호출 시점 자동화              |
| OpenSpec [6]        | 변경 단위 `proposal.md` · `specs/` · `design.md` · `tasks.md` → apply → archive | 기존 코드베이스(brownfield) 변경을 delta(`ADDED Requirements`, SHALL·WHEN/THEN)로 기술                      |

**한계**: spec 작성·검토 비용이 들므로 한 파일짜리 수정에는 과하다. spec이 코드와 어긋나면 오히려 잘못된 근거가 되므로, spec-anchored 운영이라면 spec 갱신을 PR 체크에 넣는다. spec은 "무엇을"을 고정할 뿐 정확성을 보장하지 않으므로, 결국 아래 verify 루프의 테스트가 최종 판정자다.

### 3. Plan → Edit → Verify 루프

```
탐색(read-only)  →  계획 수립  →  수정  →  테스트/린트 실행  →  실패 시 로그를 근거로 재수정
```

핵심은 마지막 단계다 — **테스트 결과가 객관적 피드백**이므로 에이전트가 자기 판단이 아니라 실행 결과로 수렴한다. 테스트가 부실하면 에이전트는 통과만 하는 코드를 만들 수 있으므로, 테스트 먼저 작성(TDD)이나 별도 reviewer 에이전트로 보완한다. 일반 패턴은 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct_Pattern]]·[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]]를 따른다.

### 4. 병렬·백그라운드 실행

- **git worktree**로 작업 디렉터리를 분리해 여러 에이전트가 같은 저장소에서 충돌 없이 병렬 작업
- **서브에이전트 위임**으로 탐색·리뷰 같은 부작업을 별도 컨텍스트에서 수행해 메인 컨텍스트 보호 (→ [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]])
- **병렬 에이전트 오케스트레이션**: 한 기능을 여러 에이전트에 나눠 각자 worktree에서 구현하게 하고 결과를 비교·병합한다. 병목은 실행이 아니라 **사람의 검토**로 옮겨가므로, 작업 단위를 파일이 겹치지 않게 쪼개고 각 결과에 테스트 결과를 붙여 돌려받는다(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]])
- **클라우드/백그라운드 에이전트**가 이슈를 받아 PR까지 비동기로 처리 — 장시간 실행 인프라는 [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]]과 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] 참고
- **코드베이스 탐색**: 정적 벡터 인덱스 대신 `ripgrep`·`glob`·AST/LSP로 라이브 작업 트리를 능동 탐색하는 패턴은 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic_Search_and_Code_Retrieval]] 참고

### 5. 권한과 샌드박스

파일 쓰기·셸 실행은 비가역적일 수 있으므로 **권한 모드**(읽기 전용 → 수정 자동 승인 → 완전 자율)로 자율성을 위험도에 맞춰 조절한다(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]]). 저장소 내용·이슈 본문·의존성 README는 **비신뢰 입력**이므로 Lethal Trifecta(비밀 접근 + 비신뢰 콘텐츠 + 외부 통신)가 성립하는 환경은 샌드박스와 승인 게이트가 필요하다(→ [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]], [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]).

### 6. Agent–Computer Interface (ACI)

SWE-agent [2]는 에이전트용으로 설계한 **전용 명령 인터페이스**(파일 뷰어, 린트가 붙은 편집기, 간결한 검색 출력)가 원시 셸보다 성능을 크게 높인다고 보였다. 도구 출력 형식이 에이전트 성능의 변수라는 점은 [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]]의 도구 설계와 같은 맥락이다.

## 평가

| 벤치마크                 | 측정                                    |
| ------------------------ | --------------------------------------- |
| SWE-bench Verified / Pro | 실제 GitHub 이슈 해결(테스트 통과 기준) |
| Terminal-Bench           | 터미널 환경의 복합 셸 작업              |

세부와 한계(데이터 오염, 포화)는 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]을 참고한다. 벤치마크 점수는 **하네스 구성에 따라 크게 달라지므로** 같은 모델도 스캐폴딩이 다르면 비교 불가하다. 자사 코드베이스 기준의 회귀 평가셋이 최종 판단 근거다.

## 경계 정리

| 문서                                                                                                    | 다루는 것                                                                      |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks\|Agent_Frameworks]]             | 에이전트 SDK(Claude Agent SDK 등) 일반                                         |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent_Workbench]]                              | Workbench 7가지 표면                                                           |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]] | 평가 주도 개발                                                                 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous_Systems]]       | 권한 모드, 안전 제어, 장기 실행                                                |
| [[ko/AI/Agentic_Software_Engineering/index\|Agentic Software Engineering]]                              | 특정 변경의 spec·위임·검증·승인 절차                                           |
| **본 문서**                                                                                             | 코딩 도메인에 특화된 요소(컨텍스트 파일·spec·verify 루프·worktree)의 통합 관점 |

## AI Engineering에서의 역할

코딩 에이전트는 에이전트 엔지니어링의 **테스트베드**다. 객관적 verifier(테스트·컴파일러)가 있어 새로운 기법 — 컨텍스트 파일, Skills, 서브에이전트 위임, 샌드박스 권한 모델, 백그라운드 실행 — 이 가장 먼저 검증되고 다른 도메인으로 퍼진다. 같은 이유로 실패 모드도 먼저 드러난다: 테스트를 고치거나 특수 처리해 통과만 하는 코드는 학습·평가 양쪽의 reward hacking 사례이므로([[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward_Models_and_Verifiers]]), 숨은 테스트·변경 범위 검사·사람 리뷰를 검증 루프에 포함한다. 팀 관점에서는 에이전트가 읽는 저장소 자체(지침 파일, 테스트, 린트 규칙)를 **에이전트 친화적으로 정비하는 일**이 모델 선택만큼 생산성을 좌우한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent_Frameworks]] · [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic_Search_and_Code_Retrieval]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent_Workbench]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security_Agents]] · [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]

## 출처

- **[1]** Wang et al. (2024) "OpenHands: An Open Platform for AI Software Developers as Generalist Agents" — [arXiv:2407.16741](https://arxiv.org/abs/2407.16741)
- **[2]** Yang et al. (2024) "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering" — [arXiv:2405.15793](https://arxiv.org/abs/2405.15793)
- Jimenez et al. (2024) "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?" — [arXiv:2310.06770](https://arxiv.org/abs/2310.06770)
- AGENTS.md — [agents.md](https://agents.md)
- **[3]** Piskala (2026) "Spec-Driven Development: From Code to Contract in the Age of AI Coding Assistants" — [arXiv:2602.00180](https://arxiv.org/abs/2602.00180)
- **[4]** GitHub Spec Kit — [github.com/github/spec-kit](https://github.com/github/spec-kit)
- **[5]** Kiro Docs "Specs" · "Hooks" — [kiro.dev/docs/specs](https://kiro.dev/docs/specs/)
- **[6]** OpenSpec — [github.com/Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec)
