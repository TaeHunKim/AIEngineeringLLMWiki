---
order: 2
---

# Executable Specs and BDD (실행 가능한 명세와 BDD)

## 개요

명세가 사람에게만 읽히면 에이전트는 빈칸을 추측으로 채운다. 명세를 **입력 상태, 행동, 기대 결과**로 쓰고 실행 가능한 검증으로 연결하면, 빈칸은 질문이나 실패로 드러난다. 이 문서는 명세가 모호해지는 지점, 그 지점을 드러내는 표기법, 그리고 명세의 권위와 실행 검증을 어떻게 나눠 볼지를 다룬다.

## 핵심 개념

### 1. Underspecification Gap

Kaggle 5-Day Vibe Coding Day 4 저자는 vibe coding 에이전트 평가의 첫 난점으로 명세가 없다는 사실을 꼽는다. "대시보드를 더 빠르게 만들어"라는 프롬프트는 테스트 케이스가 아니며, 모델은 잠재 지식과 판단으로 빈칸을 메운다. 평가의 첫 과제는 에이전트가 이 빈칸을 올바르게 메워 **말하지 않은 명세를 재구성했는지** 확인하는 것이다 [1, p.29].

같은 자료는 사용자가 결과를 검증하기 어렵다는 점도 지적한다. 에이전트가 성공했다고 믿는 것과 코드가 실제로 맞는 것 사이의 간격이 이 영역에서 특히 넓다 [1, p.29]. 명세를 쓰는 목적은 이 간격을 좁히는 것이다.

### 2. Given / When / Then과 Gherkin

Gherkin은 Cucumber가 쓰는 행동 명세 문법이다. `Scenario`, `Given`(초기 상태), `When`(행동), `Then`(기대 결과)으로 구성한다 [2]. Kaggle Day 5는 이 구조가 "상태 → 행동 → 결과"로 생각하게 만들어 명세를 구체화한다고 설명하고, 시나리오에 좋은 결과와 잘못된 결과, 경계 사례를 함께 적도록 권한다 [3, p.9].

```gherkin
Scenario: 배송비 경계값 (가상 예시, 교육용)
  Given 주문 금액이 50000원이다
  When 주문 합계를 계산한다
  Then 배송비는 0원이다
```

Gherkin은 형식만 맞추면 의미가 모호한 시나리오도 통과한다. "Given 사용자가 있다, When 결제한다, Then 성공한다"는 형식상 완벽하지만 금액, 권한, 실패 조건이 없다.

### 3. EARS

EARS(Easy Approach to Requirements Syntax)는 자연어 요구사항을 제한된 패턴으로 쓰는 방법이다. Mavin 외가 Rolls-Royce의 항공 규제 분석 과정에서 개발했고, 2009년 RE 학회에서 발표했다 [4]. 핵심은 조건과 응답을 정해진 절(clause) 순서로 쓰게 하는 것이다. 대표 패턴은 다음과 같다 [5].

| 패턴               | 형태                                                  | 용도                 |
| ------------------ | ----------------------------------------------------- | -------------------- |
| Ubiquitous         | `The <system> shall <response>.`                      | 항상 참인 요구       |
| Event-driven       | `WHEN <trigger>, the <system> shall <response>.`      | 사건에 대한 반응     |
| State-driven       | `WHILE <state>, the <system> shall <response>.`       | 상태가 유지되는 동안 |
| Unwanted behaviour | `IF <condition>, THEN the <system> shall <response>.` | 원치 않는 상황 처리  |
| Optional feature   | `WHERE <feature>, the <system> shall <response>.`     | 선택 기능            |

EARS는 조건과 반응을 구조화하지만 비교 방향을 자동으로 결정하지 않는다. 작성자가 "이상(≥)"과 "초과(>)"를 명시하고 경계값을 검증해야 한다.

### 4. 경계값 명세와 예시 B

**보조 예시 B는 교육용 가상 사례다.** 경비 정책에 "100 USD 기준으로 팀장 승인을 받는다"라고만 적혀 있다면 정확히 100 USD를 포함하는지 모호하다. 정책 소유자가 **100 USD 이상**으로 결정했다고 가정하면 다음 값이 명확하다.

```gherkin
Scenario Outline: 경비 승인 경계 (명세 예시)
  Given 경비 청구 금액이 <금액> USD이다
  When 청구를 제출한다
  Then <경로>로 처리된다

  Examples:
    | 금액   | 경로      |
    | 99.99  | 자동 승인 |
    | 100.00 | 팀장 승인 |
    | 100.01 | 팀장 승인 |
```

이 Gherkin은 실행 설정이 없는 명세 예시다. 반올림이나 통화 변환은 별도 정책 확인이 필요하다. 배송비 사례의 실행 가능한 JavaScript 예제는 `scripts/fixtures/agentic-shipping.test.mjs`다. `node --test scripts/fixtures/agentic-shipping.test.mjs`는 수정 후 경계 세 건을 검사하고, `SHIPPING_BASELINE=1 node --test scripts/fixtures/agentic-shipping.test.mjs`는 수정 전 50,000원 사례에서 실패한다. 이 코드는 실서비스가 아닌 독립적인 교육용 예제다.

### 5. 모호성 질문의 가치

Ambig-SWE는 SWE-Bench Verified를 기반으로 명세를 일부러 모호하게 만든 변형을 만들었다. 모델은 명세가 충분한지와 모호한지를 잘 구별하지 못했다. 하지만 모델이 질문하고 응답을 받을 수 있을 때 비대화 설정보다 최대 74% 높은 성능을 보였다 [6]. 에이전트에게 "질문할 권한"을 주는 것이 명세의 빈칸을 줄이는 한 방법이다.

### 6. 명세 권위와 실행 검증은 다른 축이다

| 축        | 질문                               | 예                                      |
| --------- | ---------------------------------- | --------------------------------------- |
| 명세 권위 | 무엇이 정답의 기준인가             | 정책 문서, 수용 조건, 승인자 결정       |
| 실행 검증 | 코드가 그 기준을 실제로 만족하는가 | 자동 테스트, 경계값 테스트, 계약 테스트 |

명세가 권위를 가져도 실행 검증이 없으면 확인되지 않는다. 반대로 테스트가 통과해도 테스트가 잘못된 기준을 담고 있으면 틀린 것을 맞다고 판정한다. 두 축을 따로 점검해야 한다.

## 실패 사례와 반례

**사례 1: 형식은 맞지만 경계가 빠진 명세.** 배송비 가상 사례에서 명세가 "50,000원 이상이면 무료"라고만 쓰면 49,999원과 50,000원 테스트가 모두 필요하다는 점이 드러나지 않는다. 테스트가 49,999원만 검사하면 정확히 50,000원에서 3,000원이 부과되는 버그가 통과한다.

**사례 2: 명세 권위의 과신.** Given/When/Then을 완벽히 쓴 명세도 구현 코드와 맞는지 자동으로 증명되지 않는다. 명세와 테스트가 같은 가정을 공유하면, 둘 다 틀린 상태로 일치할 수 있다.

**반례: 명세를 줄이는 쪽이 낫다.** 한 줄 버그 수정에 Gherkin 시나리오를 여러 개 쓰는 것은 과하다. 실패하는 재현 테스트 하나가 같은 역할을 한다 ([[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]의 적용 기준 참조).

## 산출물 예시

EARS 형식으로 쓴 경계 요구사항 (가상 예시, 교육용):

```text
WHEN the order subtotal is greater than or equal to 50000 KRW,
the system SHALL set the shipping fee to 0 KRW.

WHEN the order subtotal is less than 50000 KRW,
the system SHALL set the shipping fee to 3000 KRW.
```

위 두 문장은 50000 정확히를 어느 쪽에 넣을지 명시한다. 한쪽이 빠지면 구현과 테스트가 서로 다른 기준을 가정할 수 있다.

## 경계 정리

| 문서                                                                                                                                            | 다루는 것                          | 이 문서와의 관계                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development\|Spec_Driven_Development]]                        | 명세를 중심에 둔 워크플로와 엄격도 | 워크플로 전체는 SDD가, 명세의 표기와 경계값은 이 문서가 다룬다 |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | 특정 패치의 테스트 품질 판정       | 명세에서 나온 테스트가 충분히 강한지는 그 문서가 판단한다      |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                         | 평가를 개발의 중심에 두는 방법     | 명세와 평가셋을 반복 갱신하는 절차는 그 문서가 다룬다          |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                                                           | 모델을 채점자로 쓰는 평가          | 실행 가능한 명세로 판정할 수 없는 항목에만 쓴다                |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]]

## 출처

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, p.29 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
- **[2]** Cucumber, "Gherkin Syntax Reference" — https://cucumber.io/docs/gherkin/reference (확인일 2026-12-21)
- **[3]** Lee Boonstra, "Spec-Driven Production Grade Development in the Age of Vibe Coding", Kaggle 5-Day Vibe Coding Day 5, May 2026, p.9 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (확인일 2026-12-21)
- **[4]** Alistair Mavin 외, "Easy Approach to Requirements Syntax (EARS)", IEEE RE 2009, pp.317–322, DOI 10.1109/RE.2009.9 — https://dl.acm.org/doi/10.1109/RE.2009.9 (확인일 2026-12-21)
- **[5]** Alistair Mavin, "EARS: Easy Approach to Requirements Syntax", 공식 안내 — https://alistairmavin.com/ears/ (확인일 2026-12-21)
- **[6]** Vijayvargiya, Zhou, Yerukola, Sap, Neubig, "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering", arXiv:2502.13069 — https://arxiv.org/abs/2502.13069 (확인일 2026-12-21)
