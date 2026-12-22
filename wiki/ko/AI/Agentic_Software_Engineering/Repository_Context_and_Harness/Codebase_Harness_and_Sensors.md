---
title: Codebase Harness and Sensors
order: 3
---

# Codebase Harness and Sensors

## 개요

하네스는 에이전트를 감싸는 가이드와 센서의 집합이다. Böckeler는 가이드를 에이전트가 행동하기 전에 좋은 결과의 확률을 높이는 장치(feedforward)로, 센서를 행동 뒤에 결과를 관찰해 자기 수정을 돕는 장치(feedback)로 구분한다 [1]. 이 문서는 저장소 쪽에서 둘을 어떻게 배치하는지 다룬다. 모델과 런타임 수준의 하네스 구성은 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]이, 작업대의 표면 구성은 [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]]가 담당한다.

## 가이드와 센서

- **가이드**: 지침, 스킬, 템플릿, 아키텍처 문서처럼 첫 시도의 결과를 좋게 만드는 것.
- **센서**: 테스트, 린터, 타입 검사, 구조 분석처럼 결과를 관찰하고 판정하는 것.
- **실행 방식**: 결정적(computational) 센서는 밀리초에서 수 초에 돌고 결과가 신뢰할 만하다. 추론형(inferential, LLM 기반) 센서는 비싸고 비결정적이지만 의미 판단을 더한다 [1].

Böckeler에 따르면 결정적 센서는 중복 코드, 순환 복잡도, 테스트 누락, 아키텍처 drift, 스타일 위반 같은 구조적 문제를 안정적으로 잡는다. 반면 문제 진단이 잘못되었거나, 과잉 설계를 하거나, 지시를 잘못 이해한 경우는 센서가 안정적으로 잡지 못한다 [1]. 센서는 명세가 분명할 때만 판정의 기준이 된다.

## 빠른 로컬 검증

센서는 변경마다 함께 실행할 수 있을 만큼 빨라야 한다 [1]. Böckeler는 검사를 생명주기의 왼쪽, 즉 커밋 전과 통합 전에 최대한 배치하라고 권한다. 린터와 빠른 테스트, 기본 구조 검사는 커밋 전에 두고, 느린 통합 검사는 CI에 두며, 시간이 지나며 쌓이는 drift(죽은 코드, 의존성 노후화)는 별도의 지속 센서로 돌린다 [1]. 이렇게 나누면 에이전트는 몇 초 안에 자기 실수를 보고 고칠 수 있다.

## 구조 테스트

구조 테스트는 모듈 경계와 의존 방향을 실행되는 테스트로 고정한다. Böckeler는 모듈 경계 위반을 검사하는 ArchUnit 테스트를 pre-commit 또는 에이전트 hook에서 돌리는 예를 든다 [1]. OpenAI의 하네스 엔지니어링 사례도 도메인마다 고정된 계층을 두고, 의존 방향을 커스텀 린터와 구조 테스트로 검증한다고 설명한다 [2]. 이 방식의 장점은 규칙이 문서가 아니라 실행되는 코드가 된다는 점이다. 비용은 규칙을 작성하는 일이며, Böckeler는 에이전트가 구조 테스트 초안을 쓰는 데 도움을 줄 수 있다고 설명한다 [1].

## 수정 방법을 담은 린터 메시지

OpenAI 사례는 린터가 커스텀이므로 오류 메시지를 직접 쓰고, 그 메시지에 수정 지침을 넣어 에이전트 컨텍스트에 주입한다고 설명한다 [2]. Böckeler도 에이전트의 자기 수정을 위해 수정 지시를 담은 린터 메시지를 강력한 센서의 예로 든다 [1].

메시지는 네 부분을 갖추는 것이 좋다. 무엇이 위반되었는지, 왜 금지되는지, 어떻게 고치는지, 어떻게 다시 검증하는지다. 이 문서의 판단으로는 네 번째가 빠지면 에이전트가 규칙을 고치기보다 검사를 우회하는 쪽을 택하기 쉽다.

## worktree별 관측 환경

OpenAI 사례는 앱이 git worktree마다 독립적으로 기동하도록 만들었고, 각 worktree에 임시 로그·메트릭·트레이스 스택을 붙여 작업이 끝나면 함께 정리했다 [2]. 여러 에이전트가 병렬로 일해도 관측 데이터가 섞이지 않는다. 이것은 OpenAI 내부 구성의 사례이며 모든 저장소의 요구사항은 아니다. 작은 저장소에서는 worktree별 기동이 가능한지부터 확인해도 충분한 경우가 많다(이 문서의 판단).

## 로컬 hook 우회와 원격 CI

로컬 pre-commit hook은 빠른 피드백을 주는 센서지만 우회할 수 있다. Git 문서에 따르면 `git commit --no-verify`는 pre-commit과 commit-msg hook을 건너뛴다 [3]. 에이전트도 같은 명령을 실행할 수 있으므로 로컬 hook을 최종 판정으로 삼을 수 없다. 원격 CI는 독립적인 검사 결과를 제공하고, 로컬 hook은 같은 명령을 더 빨리 돌리는 역할을 한다. CI가 병합을 막으려면 해당 PR 검사를 branch protection 또는 ruleset의 필수 검사로 설정해야 한다. 두 곳이 서로 다른 검사를 돌리면 "로컬에서는 통과, CI에서는 실패"가 반복되므로 같은 스크립트를 호출하도록 맞춘다(이 문서의 판단).

## 실패 사례

가상 사례: 한 팀은 커밋 전 hook에서 린터를 돌리지만, 린터는 "forbidden import"라는 한 줄만 출력한다. 에이전트는 어떤 import를 어떻게 바꿔야 하는지 알 수 없어 린터 예외 주석을 달아 통과시킨다. 다음 날 같은 위반이 다른 파일에서 나온다. 센서가 판정만 하고 수정 경로를 주지 않은 것이 원인이다. 수정은 메시지 형식을 바꾸는 것이다.

## 산출물 예시

가상 예시: 린터 오류 메시지 형식.

```text
[layer-boundary] billing/domain/refund.ts 가 ui/ 모듈을 import했습니다 (가상 예시)
이유: 도메인 계층은 UI 계층에 의존하면 안 됩니다.
수정: 공용 타입을 shared/types 로 옮긴 뒤 이 파일의 import를 바꾸세요.
재검증: npm run lint:arch -- billing
```

가상 예시: 센서 배치 표.

| 단계      | 실행 위치       | 검사 예                  | 실패 시                              |
| --------- | --------------- | ------------------------ | ------------------------------------ |
| 편집 직후 | 에이전트 hook   | 린터, 타입 검사          | 같은 턴에서 에이전트가 수정          |
| 커밋 전   | 로컬 pre-commit | 빠른 테스트, 구조 테스트 | 커밋 차단(`--no-verify`로 우회 가능) |
| PR        | CI              | 전체 테스트, 통합 검사   | 필수 검사 정책이 있으면 병합 차단    |
| 주기적    | 예약 작업       | 죽은 코드, 의존성 노후화 | 정리 PR 생성                         |

## 경계 정리

| 주제                 | 이 문서가 다루는 것           | 다른 문서가 다루는 것                                                                                                                           |
| -------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 하네스의 전체 구성   | 저장소에 두는 가이드와 센서   | [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]]                                                              |
| 작업대 표면          | 저장소를 정비하는 방법        | [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent Workbench]]                                                                      |
| 권한과 hook 메커니즘 | 센서로서 hook을 배치하는 판단 | [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                                          |
| 특정 변경의 검증     | 저장소 자체의 검사 체계       | [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]] · [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]

## 출처

- **[1]** Birgitta Böckeler, "Harness engineering for coding agent users", martinfowler.com, 2026-04-02 — https://martinfowler.com/articles/harness-engineering.html (확인일 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (확인일 2026-12-21)
- **[3]** Git 문서, "git-commit"의 `--no-verify` 옵션 — https://git-scm.com/docs/git-commit (확인일 2026-12-21)
