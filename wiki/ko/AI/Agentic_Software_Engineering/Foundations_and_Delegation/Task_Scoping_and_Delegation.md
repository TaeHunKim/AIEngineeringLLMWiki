---
order: 2
---

# Task Scoping and Delegation

## 개요

에이전트에게 일을 맡기는 순간 실행의 통제는 줄고, 맡긴 결과를 확인하는 부담은 사람에게 남는다. 그래서 위임 전에 세 가지를 정해야 한다. 어떤 방식으로 맡길지, 무엇을 완료로 볼지, 어디서 멈출지. 이 문서는 그 판단 절차를 다룬다.

## 세 가지 선택

| 선택      | 맞는 경우                                                                                | 맡기면 안 되는 경우                                                          | 결과물                         |
| --------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------ |
| 직접 처리 | 판단이 핵심이고 맥락이 사람의 머릿속에 있을 때. 변경이 몇 줄뿐일 때                      | 반복 작업이 많아 사람의 시간이 병목일 때는 위임을 검토                       | 사람이 쓴 변경                 |
| 조사 위임 | 읽기 전용 탐색이 길고, 요약으로 받아도 충분할 때. 예: 호출자 목록, 영향 범위             | 조사 결과로 바로 파일을 바꿔야 하는데 기준이 없을 때                         | 근거가 붙은 요약과 미확인 목록 |
| 구현 위임 | 기대 동작을 실행 가능한 검증으로 적을 수 있고, 변경 범위를 파일 단위로 제한할 수 있을 때 | 기대값이 사람마다 다르거나, 되돌리기 어려운 데이터와 외부 시스템을 건드릴 때 | 검증 증거가 붙은 변경          |

원칙은 간단하다. 조사는 쓰기 권한 없이 맡기고, 구현은 검증 기준과 함께 맡긴다. Anthropic의 Claude Code 문서도 대규모 코드베이스 탐색이 컨텍스트를 채우므로 조사를 하위 에이전트에 위임하라고 안내한다("Delegate research to subagents").

## 네 요소: Goal, Context, Constraints, Done-when

OpenAI의 Codex 가이드는 좋은 프롬프트에 네 가지를 넣으라고 한다. 목표(Goal), 맥락(Context), 제약(Constraints), 완료 조건(Done when)이다. 완료 조건은 "테스트가 통과한다", "동작이 바뀐다", "버그가 더 이상 재현되지 않는다"처럼 확인 가능한 상태로 적는다.

```text
Goal:        배송비 무료 기준을 50,000원 이상으로 수정 (가상 사례)
Context:     shipping/fee.ts 의 calcShippingFee, 테스트 shipping/fee.test.ts (가상 경로)
Constraints: 결제·쿠폰 모듈 수정 금지, 공개 함수 시그니처 유지, 새 의존성 추가 금지
Done when:   50,000원 케이스가 수정 전 실패, 수정 후 통과. 기존 테스트 전체 통과. 변경 파일 두 개 이하
```

## 실행 경계: 권한, 예산, 중단 조건

위임 카드에는 세 가지가 더 붙는다.

- **권한**: 읽기, 파일 편집, 셸 명령, 네트워크, 원격 push를 각각 허용할지 적는다. "전부 허용"으로 두지 않는다. 카드에 적은 요청은 강제가 아니므로 sandbox, 도구 정책과 자격 증명 범위에서도 같은 제한을 적용한다. 권한 모드의 구현은 제품마다 다르므로 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]의 일반 원칙을 기준으로 삼는다.
- **예산**: 시도 횟수, 시간, 토큰 상한. 숫자는 팀이 정하는 예시값이다. 예를 들어 같은 테스트가 두 번 실패하면 중단한다.
- **중단 조건**: 명세 밖 파일을 고쳐야 할 때, 데이터 삭제나 마이그레이션이 필요할 때, 외부 결제 시스템을 호출해야 할 때, 예산 상한에 닿았을 때. 중단하면 무엇을 확인했고 무엇이 막혔는지 보고하도록 요청한다.

## 실패 사례: 위임하면 안 되는 요청

"중복 주문 알아서 정리해 줘"는 위임 카드로 만들 수 없다.

- **목표가 없다.** 어떤 주문을 중복으로 볼지(같은 상품과 같은 시각인지, 같은 결제 키인지) 정해지지 않았다.
- **되돌릴 수 없는 작업이다.** 주문 취소, 결제 환불, 데이터 삭제는 외부 상태를 바꾼다.
- **완료 조건이 없다.** "정리됐다"를 무엇으로 확인하는지 적혀 있지 않다.

올바른 분해는 세 단계다. ① 조사 위임: 읽기 전용으로 중복 후보 목록과 판정 근거(결제 키 일치, 시각 차이 등)를 만든다. ② 사람이 판정 기준을 정하고 대상 목록을 승인한다. ③ 구현은 승인된 목록과 기준을 입력으로 받아, 실제 변경 없이 결과만 출력하는 드라이런부터 실행한다.

## 경계 정리

| 주제                       | 이 문서가 다루는 것                   | 다른 문서가 다루는 것                                                                                            |
| -------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 워크플로와 에이전트의 선택 | 위임 단위를 정하는 기준               | [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent Architectures]] (workflow와 agent)              |
| 권한 모드와 장기 실행      | 위임 카드의 권한과 예산 항목          | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]                |
| 권한 훅과 승인 장치        | 중단 조건을 기계적 검사로 바꾸는 판단 | [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                           |
| 구현 전 계획 합의          | 위임 전에 확정할 항목                 | [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows\|Plan and Act Workflows]] |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[ko/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]]

## 출처

- **[1]** OpenAI, "Best practices" (Codex, ChatGPT Learn) — https://developers.openai.com/codex/learn/best-practices (페이지 메타데이터상 2026-12-20 갱신, 확인일 2026-12-21)
- **[2]** Anthropic, Claude Code 문서 "Common workflows" — https://docs.anthropic.com/en/docs/claude-code/tutorials (확인일 2026-12-21)
