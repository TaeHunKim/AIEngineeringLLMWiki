---
order: 1
---

# Session Handoff and Long-Horizon Tasks (세션 인계와 장기 작업)

## 개요

코딩 에이전트의 한 세션은 보통 하나의 컨텍스트 창 안에서 끝난다. 그러나 기능 수십 개가 얽힌 앱이나 여러 날 걸리는 마이그레이션은 한 세션에 들어가지 않는다. 이때 다음 세션은 앞선 세션이 무엇을 끝냈고 무엇을 깨진 채 남겼는지 모른 채 시작한다. 이 문서는 세션과 세션 사이를 잇는 **인계 산출물**, 한 번에 맡길 범위, 에이전트의 "완료" 선언을 검증하는 절차, 자동 재시도를 멈추는 한도를 다룬다.

Anthropic은 장기 실행 에이전트 하네스 글에서 이 문제를 여러 컨텍스트 창을 가로지르는 작업으로 정의했다. 그리고 첫 세션을 맡는 초기화 에이전트와 이후 세션을 맡는 코딩 에이전트로 역할을 나눴다 [1]. 이 문서는 그 구조를 도구와 무관한 원칙으로 옮긴다.

## 핵심 개념과 결정 기준

### 1. 초기화 산출물

첫 세션은 기능을 구현하기보다 다음 세션이 바로 시작할 수 있는 환경을 만든다. Anthropic의 예시에는 다음 네 가지가 있다 [1].

| 산출물                                | 역할                                               | 없을 때 생기는 일                              |
| ------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| 초기화 스크립트 (예: `init.sh`)       | 개발 서버와 테스트를 한 명령으로 띄운다            | 다음 세션이 실행 방법을 알아내느라 시간을 쓴다 |
| 진행 기록 (예: `claude-progress.txt`) | 세션마다 한 일, 남은 일, 알려진 결함을 적는다      | git 이력과 코드를 역추적해야 한다              |
| 기능 목록 (예: `feature_list.json`)   | 요구사항을 기능 단위로 나누고 항목마다 상태를 둔다 | 완료 기준이 없어 조기 완료가 생긴다            |
| 초기 commit                           | 초기화 때 추가된 파일 범위를 고정한다              | 이후 변경 범위를 diff로 구분할 수 없다         |

기능 목록을 Markdown이 아닌 JSON으로 둔 이유도 Anthropic이 설명했다. 모델이 JSON 파일을 Markdown보다 부적절하게 바꾸거나 덮어쓰는 경우가 적었다는 관찰이다 [1]. 이는 그 실험의 관찰이며 모든 모델에 적용되는 법칙이 아니다.

### 2. 한 번에 한 기능

Anthropic은 에이전트가 한 세션에 너무 많은 일을 시도하는 경향을 줄이기 위해, 매 세션에 기능 하나만 맡겼다. 세션을 끝낼 때는 코드를 깨끗한 상태로 두고, 진행 기록을 갱신하고, commit으로 마무리한다 [1]. OpenAI의 하네스 글은 같은 문제를 다른 방식으로 다룬다. 큰 목표를 설계, 코드, 리뷰, 테스트 같은 작은 단위로 나누고, 변경마다 worktree별로 앱을 띄워 에이전트가 직접 검증하게 했다 [2]. 진행 기록 파일은 OpenAI 글의 핵심이 아니므로 두 글의 대응 관계는 부분적이다.

### 3. 재개 절차

Anthropic의 코딩 에이전트 프롬프트는 매 세션을 같은 순서로 시작하게 한다. 작업 디렉터리를 확인하고, 진행 기록과 기능 목록을 읽고, git log로 최근 변경을 보고, 초기화 스크립트로 서버를 띄운 뒤 기존 기능 하나를 실행해 본다 [1]. 이 순서의 목적은 새 기능에 들어가기 전에 앞선 세션이 기록하지 않은 결함을 드러내는 것이다.

### 4. 완료 판정 기준

완료를 에이전트의 문장으로 정하지 않는다. Anthropic은 에이전트가 기능을 검증 없이 완료로 표시하는 문제를 확인했고, 기능 목록을 두고 각 기능을 자기 검증한 뒤에만 `passing`으로 바꾸게 했다 [1]. 완료 판정은 다음 세 가지를 모두 만족해야 한다.

- 해당 기능의 검증 명령을 이 세션에서 실행했고 결과가 통과했다.
- 결과를 진행 기록에 남겼다.
- 상태 변경이 commit에 포함되어 다음 세션이 diff로 되돌아갈 수 있다.

검증 자체가 약하면 완료 판정도 약해진다. 테스트 품질 검사는 [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]에서 다룬다.

### 5. 중단과 인계 한도

장기 작업에는 자동으로 멈추는 조건이 필요하다. 재시도는 비용을 늘리지만, 회차가 거듭될수록 성공 가능성이 줄어드는 경우가 많기 때문이다. Stripe의 unattended coding agent인 Minions는 CI 실행을 최대 두 번으로 제한한다. CI 실행이 토큰, 연산, 시간을 쓰기 때문이다. 첫 push 후 실패한 테스트를 한 번 더 고쳐 두 번째 push를 하고, 그 뒤에는 작업을 끝낸다고 설명했다 [3]. 이것은 Stripe의 정책 예시다. 한도 값은 CI 비용, 실패 유형(재현되는 실패인지 환경 문제인지), 사람의 리뷰 용량에 따라 정한다.

## 실패 사례와 반례

### 1. 조기 완료 선언

가상 예시다. 기능 세 개 중 두 개만 검증한 에이전트가 "모든 기능을 구현했습니다"라고 쓰고 세션을 끝낸다. 다음 세션이 이 문장을 근거로 삼으면 미검증 기능 위에 작업을 쌓는다. 방지책은 기능 목록의 `passing` 상태와 실행 로그를 다음 세션의 시작 절차에서 먼저 확인하는 것이다.

### 2. 낡은 진행 기록

가상 예시다. 진행 기록은 사흘 전 상태를 가리키는데, 그사이 다른 사람이 같은 API를 바꿔 main에 병합했다. 다음 세션이 기록을 믿고 이미 바뀐 부분을 다시 고친다. 따라서 진행 기록만 믿지 말고 현재 checkout, base·HEAD와 upstream 이력을 대조해야 한다.

### 3. 반례: 한 세션에 끝나는 작업

가상 예시다. 설정 파일의 오타 하나를 고치는 작업에 진행 기록과 기능 목록을 새로 만들면 문서가 작업보다 커진다. 이런 작업은 commit 메시지와 검증 결과로 충분하다.

### 4. 무한 재시도

가상 예시다. CI가 같은 테스트에서 계속 실패하는데 에이전트가 수정을 반복하면 비용만 늘어난다. 한도를 두고, 한도에 닿으면 실패 로그와 가설을 남긴 채 멈춘다. 다음 행동은 사람이 정한다.

## 산출물 예시

아래는 가상의 결제 내역 CSV 내보내기 기능을 두 번째 세션이 끝낸 뒤의 인계 기록이다. 실행 검증하지 않았다.

```text
progress.txt (가상 예시)
[세션 2] 2026-12-20
- 완료: F-02 CSV 헤더 순서 고정. 테스트 export_header_order 통과. commit a1b2c3
- 미완료: F-03 금액 소수점 둘째 자리 고정. 테스트 실패 (반올림 경계)
- 기준: base main@7f3e9a0, HEAD a1b2c3; 재개 시 upstream과 대조
- 알려진 결함: 결제 내역이 0건일 때 헤더 없는 빈 파일 생성
- 재현: pytest tests/export/test_empty.py — 헤더가 없어 실패 (가상 결과)
- 다음 세션 시작: init.sh 실행 → export 테스트 1개 재실행 → F-03부터
```

```json
{
  "id": "F-03",
  "description": "금액 열은 소수점 둘째 자리까지 고정 출력한다",
  "verify": "pytest tests/export/test_amount_format.py",
  "passing": false
}
```

## 경계 정리

| 문서                                                                                                                       | 다루는 것                      | 이 문서와의 관계                                                    |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------- |
| [[ko/AI/Engineering/Harness_Engineering/Durable_Execution\|Durable_Execution]]                                             | 런타임 수준의 상태 저장과 재개 | 런타임 체크포인트는 거기서, 사람이 읽는 인계 산출물은 여기서 다룬다 |
| [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic_Context_Management]]                           | 한 세션 안의 컨텍스트 관리     | 세션 사이의 인계는 여기서 다룬다                                    |
| [[ko/AI/Engineering/Context_Engineering/LLM_Memory\|LLM_Memory]]                                                           | 모델이 쓰는 장기 기억 구조     | 진행 기록은 저장소의 파일이며 모델 메모리가 아니다                  |
| [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task_Scoping_and_Delegation]] | 작업 범위와 완료 조건 정의     | 한 기능의 done-when 정의는 거기서, 세션 단위 쪼개기는 여기서 다룬다 |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                             | 사람의 승인 지점               | 중단 후 사람에게 넘기는 조건은 거기서 정한다                        |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]] · [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]]

## 출처

- **[1]** Anthropic, "Effective harnesses for long-running agents", 2025-11-26 — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (확인일 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (확인일 2026-12-21)
- **[3]** Stripe, "Minions: Stripe's one-shot, end-to-end coding agents", 2026-02-09 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents (확인일 2026-12-21)
