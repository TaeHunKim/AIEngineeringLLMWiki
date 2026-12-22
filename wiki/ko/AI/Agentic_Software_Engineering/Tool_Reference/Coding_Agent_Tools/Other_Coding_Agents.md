---
order: 5
title: 기타 코딩 에이전트
---

# 기타 코딩 에이전트

Aider, Cline, OpenHands, GitHub Copilot coding agent를 같은 여덟 축으로 정리한다. 각 제품은 1차 문서를 직접 읽은 항목만 싣는다. 읽지 않은 축은 "미확인"으로 표기한다. 가격, 모델명, 사용량 한도는 다루지 않는다.

확인일 2026-12-22.

## 근거와 읽은 문서

| 제품           | 문서                                                             | URL                                                                                    |
| -------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Aider          | Repository map                                                   | https://aider.chat/docs/repomap                                                        |
| Aider          | Linting and testing                                              | https://aider.chat/docs/usage/lint-test.html                                           |
| Cline          | Auto Approve & YOLO Mode                                         | https://docs.cline.bot/features/auto-approve                                           |
| Cline          | Plan & Act Mode                                                  | https://docs.cline.bot/core-workflows/plan-and-act                                     |
| OpenHands      | Docker Sandbox (문서에 legacy 표기)                              | https://docs.openhands.dev/openhands/usage/sandboxes/docker                            |
| OpenHands      | Run Each Conversation in Its Own Docker Container (Agent Canvas) | https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution |
| OpenHands      | GitHub Integration (OpenHands Cloud)                             | https://docs.openhands.dev/openhands/usage/cloud/github-installation                   |
| GitHub Copilot | Risks and mitigations for GitHub Copilot cloud agent             | https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations  |

확인 날짜는 모두 2026-12-22다. 문서에 날짜나 버전이 없는 경우가 많아, 재확인 시점은 페이지를 열어 본 날짜로 대신한다.

실행 여부: 네 제품 모두 설치하거나 실행하지 않았다. 문서 페이지만 HTTP로 읽었다. Copilot 문서 명칭은 "Copilot cloud agent"다. 이 페이지에서는 "Copilot coding agent"와 같은 제품으로 본다.

## 1. 지침 파일과 탐색 범위

- **Aider**: repo map이 저장소의 파일 목록과 주요 심볼(정의와 호출 시그니처, 핵심 줄)을 만들어 변경 요청마다 LLM에 보낸다. 큰 저장소에서는 그래프 순위로 관련 부분만 보낸다. LLM이 특정 파일을 요청하면 Aider가 채팅 문맥에 추가할지 묻는다.
- **Cline, OpenHands, Copilot coding agent**: 지침 파일 탐색은 이 조사에서 읽지 않았다(미확인).

## 2. 계획 · 읽기 전용 모드

- **Cline**: Plan 모드에서는 Cline이 코드베이스를 읽고 검색하고 전략을 논의할 수 있지만, **파일을 수정하거나 명령을 실행할 수 없다**고 문서에 명시되어 있다. Act 모드가 계획을 실행한다.
- **Aider, OpenHands, Copilot coding agent**: 계획 전용 모드는 이 조사에서 확인하지 않았다(미확인).

## 3. 권한 · 승인 · 샌드박스 기본값과 우선순위

- **Cline Auto Approve**: 도구 호출마다 평가한다. 설정 범주는 프로젝트 파일 읽기·편집, 작업공간 밖 파일 읽기·편집(기본 토글이 켜져 있어야 동작), 안전한 명령 실행, 모든 명령 실행(기본 토글 필요), 브라우저, MCP다. 문서는 고정된 허용 목록이 없다고 밝힌다. 명령이 승인을 요구하는지는 **모델이 명령과 인자를 보고 `requires_approval` 플래그를 붙여 정한다**. 문서의 명령 예시는 예시일 뿐 보장이 아니다.
- **Cline YOLO 모드**: 승인 없이 대부분의 작업을 실행하는 모드로, 위험과 모범 사례를 별도 절로 설명한다. 세부 기본값은 원문을 참조한다.
- **OpenHands**: 샌드박스는 Docker 컨테이너다. Agent Canvas의 대화별 Docker 모드에서는 Canvas와 외부 Agent Server가 호스트에 남고, **각 대화가 별도의 하드닝된 Agent Server 컨테이너**에서 돈다. 워크스페이스와 영속 디렉터리는 bind mount된다. 설정은 `OH_CONVERSATION_RUNTIME=docker`와 `OH_CONVERSATION_IMAGE`다. 활성 backend가 Docker를 제공하지 않으면 저장된 기본값이 local로 fallback할 수 있으므로 실제 실행 환경을 확인한다. 별도 문서인 Docker Sandbox 페이지는 "legacy documentation"이라는 경고가 붙어 있으며, 그 페이지는 Docker 샌드박스를 기본 권장 옵션이라고 설명한다.
- **Copilot coding agent**: agent는 `git push`를 포함한 Git 명령을 직접 실행할 수 없다고 문서에 적혀 있다. 보호 규칙에 따라 PR에 대한 승인과 merge는 사람이 한다(6장과 8장).
- **Aider**: 권한 모델은 이 조사에서 읽지 않았다(미확인).

## 4. 스킬 · hook · MCP 확장

- 네 제품 모두 이 조사에서 확장 메커니즘 본문을 읽지 않았다(미확인). Copilot 문서 목차에는 custom agent, skills, hooks, MCP 설정 항목이 있으나 내용은 확인하지 않았다.

## 5. 서브에이전트 · 병렬 · worktree

- **OpenHands**: 대화마다 별도 컨테이너에서 실행되므로 대화가 격리 단위다(대화별 Docker 모드 기준). 여러 대화를 동시에 실행하는 한도는 미확인.
- **Aider, Cline, Copilot coding agent**: 서브에이전트나 worktree 기능은 이 조사에서 확인하지 않았다(미확인).

## 6. 원격 · 비동기 · CI 연동

- **OpenHands Cloud GitHub 연동**: 사용자가 저장소별로 접근 권한을 고른다. OpenHands는 8시간 만료의 단기 토큰을 받으며, 요청 권한은 Actions, Commit statuses, Contents, Issues, Pull requests, Webhooks, Workflows 읽기·쓰기와 Metadata 읽기다. 이슈에 `openhands` 라벨을 붙이거나 `@openhands`로 시작하는 댓글을 달면 작업이 시작된다. 작업 중에는 이슈에 댓글로 진행을 알리고, 해결되면 PR을 연다. 저장소 접근은 사용자의 GitHub 권한(소유자 또는 협업자)을 따른다.
- **Copilot coding agent**: 이슈나 PR에서 시작해 백그라운드에서 작업하고 자체 앱 ID로 PR을 연다고 문서에 나온다. 작업 시작 조건과 트리거 세부는 이 조사에서 확인하지 않았다(미확인).
- **Aider, Cline**: 로컬 CLI와 IDE 중심이다. 원격·CI 실행 기능은 이 조사에서 확인하지 않았다(미확인).

## 7. 검증 · 리뷰 기능

- **Aider 자동 lint**: 기본적으로 편집된 파일을 lint한다. `--no-auto-lint`로 끌 수 있다. `--lint-cmd`로 명령을 지정하며, 명령은 파일명을 받아 오류를 출력하고 0이 아닌 종료 코드를 내야 한다. 언어별로는 `--lint "language: cmd"`를 쓴다. 종료 코드가 0이 아니면 Aider가 오류 수정을 시도한다.
- **Aider 자동 테스트**: `--test-cmd`로 지정한 명령을 `--auto-test`와 함께 편집 후 실행한다. 빌드와 테스트를 합친 명령을 지정하는 것도 문서가 권장한다(예: `dotnet build && dotnet test`).
- **Copilot coding agent 검증 게이트**: 작업으로 만든 PR은 사람이 검토하고 merge해야 하며, Actions 워크플로는 쓰기 권한이 있는 사용자가 승인하기 전에는 실행되지 않는다(기본값).
- **Cline**: 명령 승인 플래그가 검증 게이트 역할을 하지만, 테스트를 자동으로 실행하는지는 확인하지 않았다(미확인).

## 8. 알려진 한계

- **Cline**: 명령 분류는 모델이 붙이는 플래그에 의존하며, 문서는 예시가 보장이 아니라고 명시한다. 그래서 자동 승인 범주는 명령 목록으로 검증할 수 없다.
- **OpenHands**: 원 Docker Sandbox 문서는 legacy로 표기되어 있다. 대화별 Docker 모드는 Agent Canvas 문서에 따로 나온다. 두 문서의 기본값 설명을 섞어 쓰면 안 된다.
- **Copilot coding agent**: agent가 PR을 승인하거나 merge할 수 없다. PR을 요청한 사용자는 그 PR을 승인할 수 없다. 저장소가 승인 규칙을 요구하면 agent 앱이 연 PR에 추가 승인이 필요하며, 이 규칙은 기본으로 켜져 있지만 관리자가 끌 수 있다. 자동화가 쓰기 권한이 없는 사용자의 이벤트를 기본적으로 무시한다.
- **Aider**: 자동 수정 시도는 있으나 반복 횟수 한도는 이 조사에서 확인하지 않았다(미확인).

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: 계획 모드와 실행 모드의 분리
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]: lint와 테스트를 센서로 쓰는 방식
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: 승인과 merge 제한, 비신뢰 변경 심사
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]: 이슈에서 PR로 가는 백그라운드 실행

## 출처

- https://aider.chat/docs/repomap
- https://aider.chat/docs/usage/lint-test.html
- https://docs.cline.bot/features/auto-approve
- https://docs.cline.bot/core-workflows/plan-and-act
- https://docs.openhands.dev/openhands/usage/sandboxes/docker
- https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution
- https://docs.openhands.dev/openhands/usage/cloud/github-installation
- https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations
