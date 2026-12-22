---
order: 3
---

# Plan and Act Workflows

## 개요

에이전트가 파일을 바꾸기 전에 상황을 읽고 계획에 합의하는 단계를 둘지는, 잘못된 방향의 수정이 쌓이는 비용과 직결된다. 계획 단계는 변경 범위를 미리 보이게 하고, 사람이 가정을 검증할 기회를 준다. 이 문서는 그 일반 원칙과, 모드 이름만으로 안전 속성을 추론할 때 생기는 오류를 다룬다.

## 세 단계

1. **읽기 전용 탐색.** 파일 읽기, 검색, 의존성 확인. 편집은 하지 않는다. 목적은 현재 상태와 영향 범위를 파악하는 것이다.
2. **계획 합의.** 변경 파일, 보존할 동작, 검증 명령, 미확인 가정, 롤백 방법을 계획으로 쓰고 사람이 승인한다.
3. **구현.** 승인된 범위 안에서 변경하고, 검증 명령을 실행해 결과를 계획과 대조한다.

계획 밖 파일이 필요해지면 구현을 멈추고 계획을 다시 합의한다. 계획을 조용히 넓히지 않는다.

```text
계획: 배송비 무료 기준 수정 (가상 사례)
변경 파일:     shipping/fee.ts (비교 연산자 1곳), shipping/fee.test.ts (케이스 추가)
보존 동작:     49,999원 3,000원, 50,001원 무료
검증 명령:     테스트 스위트 전체 실행 (수정 전 실패 확인 포함)
미확인 가정:   쿠폰 적용 전후 중 어느 금액 기준인지 (질문으로 남김)
롤백:          커밋 되돌리기
범위 밖:       결제, 쿠폰, 주문 DB
```

## 모드 이름으로 안전을 추론하지 않는다

"plan 모드"라는 이름은 보통 **파일 편집을 막는다**는 뜻으로 쓰이지만, 그 이상을 보장하지 않는다. 셸 명령이 막혀 있는지, 명령이 파일을 바꾸거나 네트워크로 데이터를 보낼 수 있는지, 실행 환경이 격리되어 있는지는 모드 이름에서 알 수 없다. 확인할 항목은 다음과 같다.

- **파일 쓰기**: 편집 도구가 막혀 있는가
- **셸**: 명령이 허용되는가. 허용된다면 상태를 바꾸는 명령(패키지 설치, 마이그레이션, 쓰기 모드 포매터, git push)도 막혀 있는가
- **네트워크**: 외부 호출이 가능한가
- **격리**: 샌드박스나 컨테이너의 범위가 무엇인가

## 제품별 예시

| 제품                  | 읽기 전용 모드                                                                             | 확인된 동작                                            | 남은 확인 항목                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Claude Code           | `--permission-mode plan`로 시작하거나 Shift+Tab으로 전환. 상태 표시줄에 plan mode가 표시됨 | 파일 편집은 불가. 탐색을 위해 셸 명령은 실행할 수 있음 | 셸 명령이 상태를 바꾸지 않도록 별도 권한 규칙을 둘지                                                      |
| 그 밖의 코딩 에이전트 | 제품마다 모드 이름과 정의가 다름                                                           | 이 장에서는 단정하지 않음                              | [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]]에서 제품별 항목 확인 |

## 실패 사례

1. **계획 없이 시작해 범위가 커짐.** "배송비 경계값 수정" 요청이 정책 테이블 전체의 재작성으로 번졌다. 계획 단계에서 파일 목록을 확인했다면 막을 수 있었다.
2. **읽기 전용이라고 믿고 셸 명령을 허용.** (가상 사례) 탐색 중 실행한 명령이 로컬 DB 마이그레이션을 실행했다. 모드 이름이 셸 차단을 뜻하지 않는다는 점을 보여 준다.
3. **계획 밖 파일을 조용히 수정.** 구현 중 계획에 없던 파일이 필요해졌는데 말없이 고쳤다. 리뷰어는 계획과 diff가 다르다는 사실을 알 수 없다. 대응은 중단 후 재합의다.

## 경계 정리

| 주제                   | 이 문서가 다루는 것                         | 다른 문서가 다루는 것                                                                                                                      |
| ---------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 세션 안의 동작 모드    | 계획 단계의 일반 원칙과 모드 이름 추론 금지 | [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]] (제품별 동작)                                         |
| 계획 산출물로서의 spec | 계획 문서의 최소 항목                       | [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management\|Spec and Architecture Management]] |
| 권한 모드 일반론       | 위임 카드의 권한 항목                       | [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]                                          |
| 샌드박스 메커니즘      | 격리 범위 확인 항목                         | [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                                                                 |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]

## 출처

- **[1]** Anthropic, Claude Code 문서 "Common workflows" (Plan before editing) — https://docs.anthropic.com/en/docs/claude-code/tutorials (확인일 2026-12-21)
- **[2]** Claude Academy, "The explore → plan → code → commit workflow" — https://academy.claude.com/courses/claude-code-101/the-explore-plan-code-commit-workflow (검색 발췌로 "plan mode에서도 셸 명령으로 탐색한다"는 문장을 확인. 전체 페이지는 열지 못함. 확인일 2026-12-21)
