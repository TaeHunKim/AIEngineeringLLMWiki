---
order: 3
---

# Async CI and Remote Agents (비동기 CI와 원격 에이전트)

## 개요

사람이 터미널 앞에 없는 동안 에이전트가 이슈를 받아 브랜치를 만들고 PR을 여는 흐름이 제품으로 나와 있다. 이 흐름은 작업 시간을 사람의 대기 시간에서 떼어 놓는다. 대신 실행이 사람의 감시 밖에서 일어나므로, 무엇이 자동으로 시작되는지, 실행 환경이 어떤 credential과 저장소 권한에 닿는지를 먼저 확인해야 한다. 이 문서는 비동기 흐름의 구조, 트리거 제한, 원격 실행의 자동 실행 범위와 credential 점검, 계획 승인 대기를 다룬다. 제품별 기본값과 설정 항목은 도구 레퍼런스에서 확인한다.

## 핵심 개념과 결정 기준

### 1. 비동기 흐름의 구조

흐름은 네 단계다. 작업 요청, 클라우드나 원격 환경에서의 에이전트 실행, 브랜치와 PR 생성, 사람의 리뷰와 merge. 사람이 개입하는 지점은 시작과 끝에 몰려 있다. 공개 제품 문서가 설명하는 방식은 다음과 같다.

| 제품                       | 시작 방식                                                               | 실행과 결과                                                                        | 근거     |
| -------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------- |
| GitHub Copilot cloud agent | 이슈, PR 댓글, Agents UI, API, CLI, MCP, 자동화(일정이나 저장소 이벤트) | 저장소를 조사하고 코드를 바꿔 pull request를 만들어 리뷰를 요청한다                | [1]      |
| OpenHands Cloud            | 웹에서 GitHub 등의 저장소를 연결해 대화를 시작한다                      | 호스팅된 OpenHands 환경에서 작업한다                                               | [2]      |
| Antigravity Remote Agents  | 웹, App, CLI에서 시작한다                                               | Google 관리 클라우드 환경에서 실행하며, 브라우저를 닫아도 계속 실행된다            | [3]      |
| Symphony                   | Linear 같은 이슈 보드의 열린 작업                                       | 열린 작업마다 에이전트를 배정하고 사람이 결과를 리뷰한다. Apache-2.0 공개 저장소다 | [4], [5] |

### 2. 트리거 제한

자동 트리거는 실행 범위를 결정한다. Copilot의 자동화는 일정, 저장소 이벤트, API로 cloud agent를 시작할 수 있다 [1]. 이런 경로가 많을수록 누가, 어떤 입력으로, 어떤 저장소에서 실행을 시작할 수 있는지 목록으로 적어야 한다. 원칙은 다음과 같다. 자동 시작은 신뢰된 작성자와 명시적 라벨로 한정하고, 사람이 시작한 실행과 자동으로 시작된 실행을 기록에서 구분한다. 이 원칙은 이 문서의 권고이며 제품 문서의 주장이 아니다.

### 3. 자동 실행 범위와 credential 노출

원격 실행을 승인하기 전에 다음을 확인한다.

- 실행을 시작할 수 있는 주체: 이슈 작성자, 댓글 작성자, 외부 기여자 포함 여부
- 실행 환경이 접근하는 저장소 목록과 권한: 읽기, 쓰기, push, 워크플로 파일 수정 가능 여부
- secrets와 환경 변수가 어느 단계에 주입되는지
- 네트워크 송신 범위: 방화벽이나 허용 목록 설정 여부. Copilot 문서에는 방화벽과 private network 연결 설정 항목이 있다 [1]
- 결과가 사람의 승인 없이 merge될 수 있는지

Antigravity Remote Agents 문서는 한 프로젝트에 연결하는 비공개 저장소가 같은 GitHub 사용자 또는 조직 소유자에 속해야 한다고 설명한다. 업무 계정에서는 GitHub 저장소 연결이 Remote Agents에서 제공되지 않는다고도 명시한다 [3]. 계정 종류와 소유 구조에 따라 연결 가능한 범위가 달라지므로, 범위는 도입 전에 실제 계정에서 확인해야 한다.

### 4. 계획 승인 대기

원격 실행이 계획 승인을 기다리는 동안 승인 제한 시간이 있는지, 시간이 지나면 실행이 취소되는지는 이번 조사에서 확인하지 못했다. 이 문서는 제한 시간의 값을 쓰지 않는다. 도입 전에 제품의 승인 대기 정책을 직접 확인한다.

## 실패 사례와 반례

### 1. 외부 입력이 자동 실행을 시작

가상 예시다. 공개 저장소에서 누구나 이슈를 열 수 있고, 모든 이슈에 자동 트리거가 걸려 있다고 가정한다. 외부인이 에이전트에게 특정 파일을 바꾸라는 지시를 이슈 본문에 넣으면, 에이전트가 그 지시를 작업 요청으로 받아들일 수 있다. 대응은 트리거를 신뢰된 작성자와 라벨로 한정하고, 외부 입력의 지시 주입 방어를 실행 전 단계에 두는 것이다 ([[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).

### 2. 원격 실행의 권한 상속

가상 예시다. 원격 실행이 개인 토큰을 그대로 받아 저장소 쓰기 권한과 배포 secret을 모두 가진 상태로 돈다고 가정한다. 에이전트가 만든 PR이 자동 merge 설정과 결합하면 사람의 승인 없이 배포까지 이어질 수 있다. 대응은 실행용 토큰을 작업 단위로 따로 발급해 쓰기 범위를 좁히고, 배포 secret은 원격 실행 환경에 주입하지 않는 것이다.

### 3. 반례: 동기 세션이 맞는 작업

탐색적 조사나 설계 결정이 필요한 작업은 사람이 중간에 방향을 바꿔야 하므로 비동기 실행이 맞지 않는다. 비동기 실행은 완료 조건이 명확하고 실패 시 되돌리기 쉬운 작업에 맞춘다.

## 산출물 예시

가상의 팀 정책 초안이다. 값은 예시이며 실제 제품에서 검증하지 않았다.

```text
remote-run-policy (가상 예시)
trigger:      저장소 쓰기 권한이 있는 작성자의 이슈 중 라벨 "agent-ok"가 붙은 것만 시작
scope:        대상 저장소 1개. 브랜치 생성과 PR 생성만 허용. merge와 워크플로 파일 수정 금지
credentials:  배포 키 제외. 테스트용 토큰만 주입. 작업 단위로 발급
network:      패키지 레지스트리와 내부 테스트 엔드포인트만 허용
review:       PR에 "agent-generated" 라벨. 사람 승인 1명 이상 후에만 merge
stop:         CI 실패 2회 후 중단하고 실패 로그를 PR 댓글에 남긴다
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                             | 이 문서와의 관계                                               |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background_Agents]]                                         | 백그라운드 에이전트의 개념            | 이 문서는 이슈에서 PR까지 이어지는 운영의 점검 항목을 다룬다   |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | 실행 격리 메커니즘                    | 원격 환경의 격리 모델은 거기서, 권한 범위 점검은 여기서 다룬다 |
| [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]                                                  | 권한 규칙과 hook                      | 원격 실행 정책을 규칙으로 쓰는 방법은 거기서 다룬다            |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]                                   | 외부 입력이 지시를 바꾸는 공격과 방어 | 신뢰되지 않은 이슈 입력의 방어는 거기서 다룬다                 |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                          | 사람의 승인 지점                      | 계획 승인과 merge 승인의 위치를 정할 때 참고한다               |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR 리뷰와 승인                        | 원격이 만든 PR을 리뷰하는 절차는 거기서 다룬다                 |
| [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool_Reference]]                                                    | 제품별 기본값과 설정 항목             | 제품의 기본 설정은 거기서 확인한다                             |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]] · [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## 출처

- **[1]** GitHub, "GitHub Copilot cloud agent", GitHub Docs — https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent (확인일 2026-12-21)
- **[2]** OpenHands, "Getting started with OpenHands Cloud", OpenHands Docs — https://docs.openhands.dev/openhands/usage/cloud/openhands-cloud (확인일 2026-12-21)
- **[3]** Google, "Remote Agents", Antigravity Docs — https://antigravity.google/docs/remote-agents/ (확인일 2026-12-21)
- **[4]** OpenAI, "An open-source spec for Codex orchestration: Symphony", 2026-04-27 — https://openai.com/index/open-source-codex-orchestration-symphony/ (확인일 2026-12-21)
- **[5]** openai/symphony, GitHub 저장소 (Apache-2.0 표기) — https://github.com/openai/symphony (확인일 2026-12-21)
