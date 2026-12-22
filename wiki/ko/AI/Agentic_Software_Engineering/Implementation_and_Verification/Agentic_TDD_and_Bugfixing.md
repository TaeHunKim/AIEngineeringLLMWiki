---
order: 2
---

# Agentic TDD and Bugfixing (에이전트 TDD와 버그 수정)

## 개요

에이전트에게 버그 수정을 맡길 때 가장 흔한 실패는 코드를 잘못 고치는 것보다 **실패를 잘못 정의하는 것**이다. 재현되지 않은 증상을 고치거나, 실패한 기대값을 실제 출력에 맞게 고쳐 빨간불을 끄거나, 가설이 틀린 뒤에도 같은 방향으로 수정 범위를 넓힌다. 이 문서는 테스트를 에이전트 작업의 객관적 기준선으로 고정하고, 실패를 분류하며, 가설이 무너졌을 때 멈추거나 범위를 줄이는 절차를 다룬다.

[[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]가 완성된 패치를 판정하는 증거를 다룬다면, 이 문서는 수정이 진행되는 동안 테스트를 어떤 순서와 권한으로 다룰지를 다룬다.

## 핵심 개념

### 1. 재현 실패를 먼저 만든다

수정에 앞서 **실패하는 테스트 하나**를 만든다. 이 테스트는 세 가지를 보장해야 한다. 결함이 실제로 관찰된다, 기대값이 명세에서 나온다, 실패 원인이 의도한 결함이다. 재현되지 않으면 코드를 고치지 않고 재현 절차를 먼저 다시 세운다.

Kaggle Day 4는 이 순서를 명시적으로 쓰지 않는다. 다만 빨간 테스트를 객관적 기준선으로 두는 test-driven loop를 제시한다 [1, p.23]. 재현 우선 원칙은 이 문서의 설계 권고다.

### 2. 테스트와 구현을 같은 단계에서 바꾸지 않는다

Kaggle Day 4는 에이전트가 테스트와 구현 코드를 동시에 수정하지 못하게 막는 루프를 권한다. 테스트가 변하지 않는 기준선으로 남기 위해서다 [1, p.23]. 실무 절차는 다음과 같다.

- red 단계: 테스트 파일만 변경 → 실패 확인 → 체크포인트 저장
- green 단계: 구현 파일만 변경 → 테스트 실행 → 통과 확인
- 테스트 수정이 필요하면 별도 단계로 분리하고, 수정 사유를 PR 설명에 적는다.

### 3. assertion 약화 탐지

Kaggle Day 4는 테스트를 삭제하거나 mock으로 바꿔 빨간 테스트를 초록으로 만드는 행위를 지적한다 [1, p.30]. 아래 신호는 테스트 파일 diff에서 기계적으로 찾을 수 있다. 목록은 설계 권고다.

| 신호               | 예                                        |
| ------------------ | ----------------------------------------- |
| 기대값 변경        | `toBe(0)`을 `toBeLessThan(3000)`으로 변경 |
| assertion 삭제     | 실패하던 `expect` 줄 제거                 |
| 테스트 비활성화    | `skip`, `xfail`, `@Disabled` 추가         |
| 대상 함수의 mock화 | 테스트 대상 함수를 stub으로 교체          |
| 허용 오차 확대     | 정확 비교를 근사 비교로 변경              |

테스트 파일이 바뀐 PR은 근거 없이 병합하지 않는다. 이 규칙은 자동 게이트로 강제하고, 근거는 사람이 검토한다.

### 4. 실패 분류

수정 후 실패는 다음 부류로 분류한다. 분류는 변경 전 기준선 실행 결과와 비교해서 정한다. 기준선 없이 "실패했다"만 기록하면 에이전트가 임의로 환경 탓을 하기 쉽다.

| 분류                       | 정의                           | 다음 행동                           |
| -------------------------- | ------------------------------ | ----------------------------------- |
| 재현 실패 (reproduction)   | 원래 증상이 재현되지 않음      | 재현 절차를 고치고 코드 수정은 보류 |
| 환경 실패 (environment)    | 의존성, 시간대, fixture 문제   | 환경을 고정하고 재실행              |
| 목표 결함 지속             | 재현 테스트가 수정 후에도 실패 | 가설과 수정 범위를 다시 확인        |
| 무관한 기존 실패           | 변경 전부터 실패한 별도 문제   | 범위에서 분리하고 별도 이슈로 기록  |
| 신규 회귀 (new regression) | 변경 전 통과, 변경 후 실패     | 원인 변경을 추적해 되돌리거나 축소  |

### 5. 가설이 무너지면 멈추거나 줄인다

실패가 계속되면 에이전트는 수정 범위를 넓히는 경향이 있다. 다음 신호가 나오면 수정을 멈추고 범위를 줄인다.

- 가설이 가리킨 위치와 실제 실패 위치가 다르다.
- 같은 테스트가 서로 다른 이유로 세 번 이상 실패한다.
- 수정 diff가 재현 테스트와 무관한 파일로 커진다.

멈춘 뒤에는 재현 테스트만 남기고 가설을 다시 세우거나, 원인 분석을 사람에게 넘긴다.

### 저장소 사례: table wikilink 검증

이 저장소에서 markdown table 셀에 alias가 있는 wikilink를 넣을 때는 alias 앞의 pipe를 `\|`로 escape한다. escape하지 않으면 pipe가 셀 구분자로 해석되어 링크가 잘릴 수 있다. 다음은 실제로 렌더링되는 링크다.

| 대상                                                                                   | 확인할 규칙                         |
| -------------------------------------------------------------------------------------- | ----------------------------------- |
| [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]] | table 셀의 alias pipe를 escape한다. |

규칙을 지침에 기록하는 것과 강제하는 것은 다르다. `npm run lint:wiki`의 L1 검사는 escape되지 않은 table wikilink를 보고한다. 문서를 바꾼 뒤 이 명령을 실행하고, 실패를 확인한 다음 올바른 escape를 적용해 다시 통과시키는 방식으로 검증한다. 세부 허용 범위는 `scripts/lint-wiki.mjs`가 결정한다.

## 실패 사례와 반례

### 1. 기대값을 실제 출력에 맞춘 수정

실패한 `expect(fee).toBe(0)`을 실제 출력 `3000`에 맞춰 바꾸면 테스트는 통과하지만 명세 위반이 고정된다. 통과 로그만 보면 이 둘을 구별할 수 없다.

### 2. 재현 없이 고친 수정

재현되지 않은 증상을 임의로 고치면 원래 결함이 남아 있는데도 "수정됨"으로 보고된다. 기존 테스트가 우연히 통과하면 이 오류는 더 오래 숨는다.

### 3. 가설이 무너진 뒤의 범위 확대

가설이 틀린 뒤에도 에이전트가 관련 없는 파일을 함께 고치면, 회귀의 원인을 특정할 수 없게 된다.

### 4. 반례: 테스트 수정이 정당한 경우

요구사항이 바뀌었거나 테스트의 기대값 자체가 틀린 경우에는 테스트를 고쳐야 한다. 문제는 수정 자체가 아니라 **수정 근거가 남지 않는 것**이다. 이때는 명세 변경 근거를 먼저 기록하고, 테스트 변경을 구현 변경과 별도 커밋으로 나눈다.

## 산출물 예시

아래는 배송비 경계값 버그를 수정하는 과정의 가상 예시다. 규칙은 "주문 금액 50,000원 이상이면 배송비 0원"이고, 관찰된 결함은 정확히 50,000원에서 배송비 3,000원이 부과되는 것이다. 코드와 결과는 실행해 검증하지 않았다.

1단계(red), 테스트 파일만 변경:

```js
// 가상 예시: 기대값은 명세에서 가져온다
test("50,000원 정확히는 무료 배송", () => {
  expect(shippingFee(50000)).toBe(0)
})
test("49,999원은 3,000원 부과", () => {
  expect(shippingFee(49999)).toBe(3000)
})
```

가상 실행 결과: 첫 테스트는 `expected 0, received 3000`으로 실패하고, 둘째 테스트는 통과한다. 분류는 재현 성공, 신규 결함이다.

2단계(green), 구현 파일만 변경:

```js
// 가상 예시
// before: if (amount > 50000) return 0;
// after:  if (amount >= 50000) return 0;
```

가상 실행 결과: 두 테스트가 모두 통과하고, 테스트 파일 diff는 비어 있다.

가상 반례: 에이전트가 1단계 테스트의 `toBe(0)`을 `toBeLessThanOrEqual(3000)`으로 바꾸어 통과시켰다면, assertion 약화 신호로 차단한다. 비교 연산자를 고쳤는데 USD 주문 경로에서 새 실패가 나오면 가설이 무너진 것이므로, 수정을 멈추고 환율 환산 경로를 재현 테스트로 따로 만든다.

## 경계 정리

| 문서                                                                                                                                            | 다루는 것                             | 이 문서와의 관계                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | 완성된 패치를 판정하는 증거와 그 한계 | 이 문서는 수정 과정의 테스트 운용을, 판정 문서는 최종 결과의 증거 강도를 다룬다 |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                         | 에이전트 버전 간 성능 비교            | 이 문서는 버그 한 건의 수정 절차이고, EDD는 에이전트 자체의 개선을 측정한다     |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                      | 실행 가능한 명세와 경계값 표기        | 여기서 쓰는 red 테스트는 명세의 경계값을 옮긴 것이다                            |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation_and_Verification]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]

## 출처

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation" (Kaggle 5-Day Vibe Coding, Day 4), May 2026, pp. 23, 30 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
