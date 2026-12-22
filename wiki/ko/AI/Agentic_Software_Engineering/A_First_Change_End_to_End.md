---
order: 1
---

# A First Change, End to End

## 개요

이 문서는 작은 버그 한 건을 이슈 접수부터 배포 후 확인까지 따라가며, 이 트랙의 각 장이 어느 단계를 맡는지 보여 준다. 가장 작은 변경에도 위임 판단, 명세, 검증, 리뷰 증거, 배포 후 확인이 모두 필요하다는 점이 핵심이다.

사례는 **예시 A: 배송비 경계값 버그**다. 주문 합계가 50,000원 이상이면 배송비가 무료인데, 정확히 50,000원인 주문에 3,000원이 부과된다. 이 사례는 교육용 **가상 사례**이며, 아래의 코드와 수치는 실행해서 검증하지 않았다.

## 1. 이슈 접수: 증상을 재현 가능한 문장으로

"배송비가 이상하다"는 이슈는 쓸모가 없다. 재현 조건과 기대값이 있어야 한다.

| 항목    | 내용                                         |
| ------- | -------------------------------------------- |
| 입력    | 장바구니 합계 50,000원, 쿠폰 없음, 국내 배송 |
| 기대값  | 배송비 0원 (요구사항: 50,000원 이상 무료)    |
| 관찰값  | 배송비 3,000원                               |
| 범위 밖 | 해외 배송, 도서산간 추가 요금                |

"이상"과 "초과"의 차이가 이 버그의 전형적인 원인이다. 요구사항이 "이상"이라고 명시되어 있으면 기대값은 분명하다. 명시되어 있지 않다면 "정확히 50,000원이 무료인가"부터 사람이 정해야 하며, 이 질문은 에이전트에게 넘기기 전에 사람이 답한다.

## 2. 위임 판단: 직접 할지, 구현을 맡길지

이 변경은 비교 연산자 한 곳의 문제로 보이고 기대값이 명확하다. 그래서 **구현 위임**이 가능하다. 다만 결제 금액에 닿으므로 조건을 붙인다.

- 수정 범위: 배송비 계산 함수와 그 테스트 파일만. 결제 승인과 쿠폰 모듈은 건드리지 않는다.
- 중단 조건: 같은 테스트가 두 번 실패하거나, 범위 밖 파일 수정이 필요해지면 멈추고 보고한다.
- 완료 조건: 3, 4단계의 테스트가 통과하고 기존 테스트가 유지된다.

판단 기준 전체는 [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]]에서 다룬다.

## 3. 명세: 바뀌는 동작과 보존할 동작을 나눈다

수정 전에 보존해야 할 동작을 표로 적는다. 명세 문서 전체를 쓰지 않더라도 이 정도는 있어야 한다.

| 입력 합계     | 기대 배송비      | 구분             |
| ------------- | ---------------- | ---------------- |
| 49,999원      | 3,000원          | 보존 (기존 동작) |
| 50,000원      | 0원              | 변경 (버그 수정) |
| 50,001원      | 0원              | 보존 (기존 동작) |
| 0원 또는 음수 | 기존 정책을 따름 | 보존, 확인 필요  |

"쿠폰 적용 후 금액 기준인가, 적용 전 금액 기준인가"는 이 표에 없다. 명세의 빈칸은 에이전트가 추측하지 않도록 질문으로 남긴다. 명세 작성의 원칙은 [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]] 장에서 다룬다.

## 4. 수정: 실패하는 테스트를 먼저 만든다

구현을 맡기기 전에 재현 테스트를 먼저 쓰게 한다. 테스트가 현재 코드에서 실패해야 "고쳤다"는 주장에 근거가 생긴다.

```text
# 기대 테스트 (가상)
subtotal 49999 -> shipping 3000   (보존)
subtotal 50000 -> shipping 0      (red: 현재 코드에서 실패해야 함)
subtotal 50001 -> shipping 0      (보존)
```

- **red**: 50,000원 케이스가 3,000원을 받아 실패하는지 확인한다.
- **green**: 비교 연산자 등 최소한의 변경으로 통과시킨다.
- **금지**: 테스트의 기대값을 바꿔서 통과시키는 것. 테스트 파일의 변경은 명세 표와 일치하는지 리뷰어가 따로 본다.

테스트 우선 원칙은 [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]] 장에서 자세히 다룬다.

## 5. 검증: 테스트 통과 이상의 증거

테스트 통과는 필요하지만 충분하지 않다. 다음 항목을 확인하고, 실행하지 않은 것은 그대로 적는다.

- **호출자 확인.** 배송비 계산 함수를 부르는 곳(장바구니 미리보기, 주문 확정, 주문 내역 재계산)을 모두 찾는다. 호출자 중 하나라도 자체 기준을 쓰면 같은 주문이 화면과 결제에서 다른 금액으로 보인다.
- **기존 테스트 전체 실행 결과**를 기록한다.
- **미실행 항목**을 명시한다. 예를 들어 쿠폰 적용 경로의 통합 테스트를 돌리지 않았다면 그렇게 쓴다.

## 6. PR: 리뷰어가 판단할 증거 패키지

PR 설명은 "수정했습니다"가 아니라, 리뷰어가 독립적으로 확인할 수 있는 정보를 담는다.

```text
제목: 배송비 무료 기준을 50,000원 이상으로 수정 (가상 사례)

변경 요약:   배송비 계산의 비교 연산자를 초과(>)에서 이상(>=)으로 변경
재현 테스트: 수정 전 50,000원 케이스 실패 -> 수정 후 통과 (로그 첨부)
기존 테스트: 전체 통과 (실행 명령과 결과 첨부)
명세 대응:   쿠폰 없는 국내 일반 배송의 49,999 / 50,000 / 50,001원 검사
미결 정책:   0원·음수와 쿠폰 적용 기준은 별도 확인 필요
확인하지 않은 것: 쿠폰 적용 경로의 통합 테스트 (로컬에서 미실행)
롤백:        이 커밋을 되돌리면 이전 동작으로 복귀. 주문 데이터는 변경하지 않음
```

리뷰 절차와 승인 기준은 [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]] 장에서 다룬다.

## 7. 배포 후 확인: 실제 주문에서 맞게 동작하는지

배포 후 확인은 테스트 환경이 아니라 실제 주문 데이터에서 이뤄진다. 기준은 배포 전에 정해 둔다.

- 배포 후 쿠폰 없는 국내 일반 배송 중 합계 정확히 50,000원인 주문을 샘플로 조회해 배송비가 0원인지 확인한다.
- 같은 조건의 합계 49,999원 주문이 여전히 3,000원인지 확인한다.
- 배송비 관련 고객 문의 건수를 배포 전 같은 기간과 비교한다.
- 기준을 벗어나면 되돌린다. 되돌림 조건은 배포 전에 문서로 정해 둔다.

배포 후 측정과 장애 귀속은 7장 Delivery and Outcomes에서 다룬다.

## 단계별 확인 질문

| 단계       | 맡는 장                                                                                                                                    | 이 단계에서 확인할 질문                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| 1. 이슈    | [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task Scoping and Delegation]]                 | 기대값이 적혀 있는가                     |
| 2. 위임    | [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task Scoping and Delegation]]                 | 완료 조건과 중단 조건이 있는가           |
| 3. 명세    | [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management\|Spec and Architecture Management]] | 보존할 동작과 바꿀 동작이 나뉘었는가     |
| 4. 수정    | [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification\|Implementation and Verification]]    | 수정 전에 실패하는 테스트가 있었는가     |
| 5. 검증    | [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification\|Implementation and Verification]]    | 호출자와 미실행 항목이 기록되었는가      |
| 6. PR      | [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge\|Review, Security and Merge]]                     | 리뷰어가 독립적으로 판단할 증거가 있는가 |
| 7. 배포 후 | 7장 Delivery and Outcomes                                                                                                                  | 되돌림 기준이 배포 전에 정해졌는가       |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]

## 출처

- 가상 사례이므로 외부 출처를 인용하지 않는다. 단계별 근거는 각 장 문서의 출처를 따른다. 확인일 2026-12-21.
