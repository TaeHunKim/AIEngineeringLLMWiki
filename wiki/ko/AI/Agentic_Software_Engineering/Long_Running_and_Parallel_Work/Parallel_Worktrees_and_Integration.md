---
order: 2
---

# Parallel Worktrees and Integration (병렬 worktree와 통합)

## 개요

에이전트를 여러 개 동시에 돌리면 처리량은 늘지만, 같은 파일, 같은 실행 환경, 같은 base 브랜치를 두고 경쟁한다. 병렬화의 어려움은 에이전트 수보다 세 질문에 있다. 각 작업이 무엇을 건드리는가, 결과를 어떤 순서와 담당자로 합치는가, 합친 뒤 무엇을 다시 검증하는가. 이 문서는 작업 격리 단위, 공통 실패의 분할, 파일 단위 분리가 놓치는 의미 충돌, 병합과 재검증, 동시 리뷰 한도, 공유 host 경로를 다룬다.

Git worktree는 한 저장소에서 브랜치별 작업 디렉터리를 여러 개 만드는 기능이다. OpenAI는 앱을 worktree별로 기동해 Codex가 변경마다 독립된 인스턴스를 띄우게 했다고 설명한다 [1]. Anthropic의 C compiler 실험은 worktree 대신 에이전트마다 컨테이너와 clone을 주었다 [2]. 두 방식 모두 여러 에이전트가 하나의 작업 디렉터리를 공유하지 않는다는 점은 같다.

## 핵심 개념과 결정 기준

### 1. 격리 단위

| 단위               | 격리되는 것                        | 여전히 공유되는 것                             | 맞는 경우                                                 |
| ------------------ | ---------------------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| worktree           | 작업 디렉터리와 브랜치             | git 객체 저장소, 포트, 캐시, 그 밖의 host 자원 | 같은 머신에서 짧게 도는 병렬 작업                         |
| clone과 컨테이너   | 파일, 프로세스, 대부분의 실행 상태 | 원격 upstream, 마운트한 host 경로              | 오래 도는 작업이나 실행 상태가 섞이면 안 되는 작업        |
| 원격 클라우드 세션 | 실행 환경 전체                     | 저장소 연결 권한과 secrets                     | 사람이 없는 시간의 작업 (Async_CI_and_Remote_Agents 참고) |

### 2. 공통 실패 쪼개기

Anthropic이 16개 에이전트로 Linux 커널을 컴파일할 수 있는 C compiler를 만들었을 때, 병목은 파일 충돌보다 **같은 실패를 모든 에이전트가 동시에 고치려 한 것**이었다. 커널 컴파일은 독립된 테스트 수백 개가 아니라 하나의 큰 작업이어서, 모든 에이전트가 같은 버그에 부딪히고 같은 수정을 하며 서로의 변경을 덮어썼다. 에이전트를 늘린 것은 도움이 되지 않았다 [2]. 해결책은 GCC를 known-good oracle로 두는 것이었다. 대부분의 커널 파일은 GCC로 무작위 컴파일하고, 나머지 일부 파일만 Claude의 컴파일러로 처리했다. 실패가 나면 GCC로 처리하는 파일 집합을 좁혀 원인 파일을 찾았다. 이 구조 덕분에 각 에이전트가 서로 다른 파일의 서로 다른 버그를 병렬로 고칠 수 있었다 [2].

작업 선택 충돌은 잠금 파일로 막았다. 각 에이전트는 `current_tasks/` 아래에 작업 이름의 텍스트 파일을 만들어 작업을 잠그고, 두 에이전트가 같은 잠금을 만들려 하면 git 동기화가 두 번째 에이전트에게 다른 작업을 고르게 했다 [2].

### 3. 파일이 달라도 충돌하는 API 의미

병합 도구가 충돌을 보고하지 않는다고 의미가 맞는 것은 아니다. 가상 예시다. 에이전트 A는 `calculateFee`의 단위를 원 단위 정수에서 센트 단위 정수로 바꾸고, 에이전트 B는 같은 함수를 원 단위로 호출하는 정산 모듈을 새 파일에 작성한다. 두 변경은 파일이 겹치지 않아 깨끗하게 병합되지만 수수료가 100배 차이 난다. 대응은 공유 계약(단위, 반올림, 오류 형식)을 먼저 한 작업의 산출물로 고정하고, 나머지 작업은 그 계약에 의존하게 하는 것이다. main에 넣기 전 최신 base와 합친 통합 후보에서 계약 테스트를 실행한다.

### 4. 병합 순서, 통합 담당자, 재검증

- **병합 순서**: 계약과 스키마 같은 공통 의존을 먼저 합치고, 그 위의 기능을 뒤에 합친다.
- **통합 담당자**: 병합 순서를 정하고 충돌을 해결하는 주체를 한 명(또는 한 세션)으로 둔다. 각 에이전트가 main에 직접 pull, merge, push하면 Anthropic 실험에서처럼 병합 충돌이 자주 나고 조율 비용이 커진다 [2].
- **재검증**: 검증은 그 검증을 돌린 base에 대해서만 유효하다. 병합 대상 base가 바뀌었다면 최신 base 위에서 통합 테스트를 다시 돌린다.

worktree는 파일과 브랜치를 분리하지만 셸 권한이나 네트워크 접근을 자동으로 격리하지 않는다. 권한 경계는 실행 환경에서 별도로 설정한다.

### 5. 동시 리뷰 수 제한

병렬 생성은 리뷰 대기열을 늘린다. 리뷰어가 한 번에 검토할 수 있는 PR 수를 정하고, 그 수에 닿으면 새 작업 생성을 멈춘다. 적정 값은 팀의 리뷰 용량에 따라 다르므로 이 문서는 특정 숫자를 권하지 않는다. 리뷰 절차 자체는 [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]에서 다룬다.

### 6. 공유 host 경로

격리된 컨테이너도 host 디렉터리를 bind mount하면 그 디렉터리는 공유 자원이 된다. OpenHands의 대화별 Docker 모드 문서는 각 대화를 별도 컨테이너에서 돌리고, workspace와 persistence 디렉터리를 bind mount한다고 설명한다 [3]. 두 대화가 같은 host 경로를 mount하면 파일과 persistence 상태가 함께 바뀔 수 있다. 이는 문서의 mount 구조에서 나온 추론이며, 실제 충돌을 재현하지는 않았다.

## 실패 사례와 반례

### 1. 16-agent C compiler 실험의 공통 실패

Anthropic의 기록을 요약한다 [2]. 약 2,000개의 Claude Code 세션이 2주에 걸쳐 실행됐고, 입력 토큰 20억과 출력 토큰 1억 4천만을 소비했으며, 총 API 비용은 2만 달러를 조금 밑돌았다. 결과물은 약 10만 줄의 Rust 기반 C compiler로, Linux 6.9를 x86, ARM, RISC-V에서 빌드했다. 저자는 이 프로젝트를 능력 벤치마크로 설계했다고 밝혔다. 이 수치는 Opus 4.6, 최소 감독, 커널 빌드라는 특정 조건의 값이며 다른 과제의 비용을 예측하는 데 쓰지 않는다.

이 실험은 두 가지 제약을 설계에 반영했다. 첫째, 저자는 에이전트가 시간 감각이 없어 테스트를 오래 돌리며 진척 없이 시간을 쓸 수 있다고 보고, harness가 진행 출력을 드물게 찍고 1% 또는 10% 무작위 샘플을 도는 기본 옵션을 제공하도록 했다. 둘째, 수천 바이트의 쓸모없는 출력이 컨텍스트 창을 오염시키지 않도록 핵심 결과만 화면에 찍고 나머지는 파일에 기록했다 [2]. 두 제약 모두 장기 작업에서 도구 출력의 양을 설계 대상으로 본다는 뜻이다.

### 2. 파일 분리 뒤의 계약 충돌

가상 예시다. 위 3절의 수수료 단위 사례다. 병합이 깨끗했다는 사실이 통합이 옳다는 증거가 되지 않는다. 계약 테스트 없이 병합 충돌 0건만 보고 완료로 처리하면 이 실패는 운영에서 드러난다.

### 3. 공유 bind mount

가상 예시다. 두 에이전트가 같은 host 디렉터리를 컨테이너의 `/workspace`로 mount하고, 각자 다른 브랜치에서 작업한다고 가정한다. 컨테이너가 분리되어 있어도 같은 파일을 쓰면 한쪽의 빌드 산출물이 다른 쪽 테스트에 섞인다. 대응은 작업마다 host 쪽 경로를 분리하는 것이다.

### 4. 반례: 얽힌 작업의 병렬화

작업들이 같은 모듈의 내부 구조를 함께 바꾸면 병렬화는 병합 비용과 재작업만 늘린다. 병렬화 전에 작업 간 파일과 계약의 겹침을 확인하고, 겹치면 순차 실행한다.

## 산출물 예시

가상의 통합 계획이다. 실행 검증하지 않았다.

```text
integration-plan (가상 예시)
base: main @ 7f3e9a0 (검증 시각 2026-12-20 18:00)
1. contract/fee-unit        단위 계약 테스트 추가            담당: 세션 A
2. feature/settlement       1번 계약에 의존                  담당: 세션 B (1 병합 후 시작)
3. feature/invoice-export   독립. 2번과 파일 겹침 없음       담당: 세션 C
통합 담당: 세션 D (병합 순서 결정, 충돌 해결, 최종 테스트)
병합 전 검증: 최신 base와 합친 후보에서 전체 테스트 + 계약 테스트
병합 후 확인: 배포와 운영 관측을 별도로 확인
동시 리뷰 한도: 2건 (가상 값)
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                        | 이 문서와의 관계                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------- |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent_Workbench]]                                                              | 에이전트가 쓰는 작업 환경의 구성 | 작업 환경 구성은 거기서, 병렬 작업의 병합 규칙은 여기서 다룬다        |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | 실행 격리 메커니즘               | 격리 단위를 고르는 기준은 여기서, sandbox의 보안 모델은 거기서 다룬다 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination\|Multi_Agent_Coordination]]                             | 다중 에이전트의 역할과 통신 설계 | 이 문서는 같은 저장소에 대한 충돌과 병합을 다룬다                     |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi_Agent_Topology]]                                     | 에이전트 연결 구조               | 구조 선택 대신 병합과 재검증 절차를 다룬다                            |
| [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task_Scoping_and_Delegation]]              | 작업 분할과 위임 기준            | 독립 작업을 가르는 기준은 거기서, 병합 단계는 여기서 다룬다           |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR 리뷰와 승인                   | 동시 리뷰 한도는 여기서, 리뷰 절차 자체는 거기서 다룬다               |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]] · [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]

## 출처

- **[1]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (확인일 2026-12-21)
- **[2]** Anthropic, "Building a C compiler with a team of parallel Claudes", Nicholas Carlini, 2026-02-05 — https://www.anthropic.com/engineering/building-c-compiler (확인일 2026-12-21)
- **[3]** OpenHands Docs, "Run Each Conversation in Its Own Docker Container" (페이지 최신판 기준, 버전 미기재) — https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution (확인일 2026-12-21)
