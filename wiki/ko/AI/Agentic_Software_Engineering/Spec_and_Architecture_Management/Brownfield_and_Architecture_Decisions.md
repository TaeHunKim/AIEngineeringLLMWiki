---
order: 3
---

# Brownfield and Architecture Decisions (기존 시스템 변경과 아키텍처 결정)

## 개요

신규 프로젝트에서는 명세가 "무엇을 만들 것인가"에 집중한다. 기존 시스템(brownfield)에서는 여기에 "무엇이 이미 동작하고 있고, 그 동작 중 무엇을 보존해야 하는가"가 더해진다. 에이전트는 기존 코드를 읽고 그 행동을 정답으로 간주하기 쉽지만, 그 행동 자체가 버그일 수도 있고 다른 시스템이 의존하는 계약일 수도 있다. 이 문서는 변경 전에 행동을 분류하고, 보존 조건을 테스트로 고정하며, 결정을 기록하는 방법을 다룬다.

## 핵심 개념

### 1. 현재·변경·보존 동작의 분리

기존 시스템의 변경 요청은 세 종류의 동작으로 나누어 적으면 경계가 선명해진다.

| 구분                  | 정의                      | 배송비 가상 예시                                    |
| --------------------- | ------------------------- | --------------------------------------------------- |
| 현재 동작 (current)   | 지금 실제로 일어나는 동작 | 49,999원: 3,000원 / 50,000원: 3,000원 (버그)        |
| 변경 동작 (changed)   | 의도적으로 바꾸는 동작    | 50,000원 이상: 0원                                  |
| 보존 동작 (preserved) | 바뀌면 안 되는 동작       | 49,999원 이하 3,000원 유지, 결제 API 응답 형식 유지 |

이 분리는 SDD 도구 일부가 버그 수정용 명세에서 채택하는 방식과 같은 발상이다. 도구별 구현은 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]를 참조한다. 여기서 중요한 것은 **보존 동작을 적지 않으면 에이전트는 변경 동작 외의 모든 것을 바꿀 자유가 있다고 해석한다**는 점이다.

### 2. Characterization test (특성화 테스트)

Feathers는 레거시 코드를 다루는 방법으로 characterization test를 소개했다. 현재 동작을 있는 그대로 기록하는 테스트다. 그 동작이 옳은지는 따지지 않는다 [1]. 배송비 예시에서 50,000원에 3,000원이 부과되는 현재 동작도 테스트로 고정할 수 있다. 그다음 변경 동작을 바꾸면서 "의도한 차이"만 실패하게 만든다.

```text
characterization (현재 동작 고정, 가상)
  subtotal=49999  -> fee=3000   (보존)
  subtotal=50000  -> fee=3000   (현재 동작: 의도 확인 필요)
  subtotal=50001  -> fee=0      (보존)
```

현재 동작이 버그인지 확인하기 전까지는 "이 테스트를 고치면 된다"고 판단하면 안 된다. 테스트 기대값을 바꾸는 것은 명세 결정이다.

### 3. 레거시 명세 복원

기존 문서가 없거나 코드와 어긋나면 명세를 역으로 복원해야 한다. 가능한 증거는 다음 순서로 신뢰도가 다르다.

1. 실행 중인 시스템의 과거 데이터(주문 기록의 실제 배송비 값)
2. 기존 테스트와 그 실패 이력
3. 코드 자체
4. 주석, 위키, 기획서

복원 결과는 "확인된 현재 동작"과 "소유자가 확인하지 않은 추정"으로 나눠 적는다. 추정을 명세로 승격시키려면 소유자의 확인이 필요하다.

### 4. OpenSpec류의 delta 발상

일부 SDD 도구는 기존 명세 전체를 다시 쓰지 않고, 변경을 현재 명세에 대한 추가·수정·삭제 차이(delta)로 기술한다. 변경이 끝나면 delta를 현재 명세에 병합하고 변경 기록을 보관한다 [2]. 이 방식의 장점은 리뷰어가 "무엇이 바뀌었는지"를 차이로 볼 수 있다는 점이다. 단점은 delta의 병합 규칙을 잘못 쓰면 기존 요구가 의도치 않게 사라진다는 점이다. 도구별 문법과 병합 규칙은 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]에서 확인한다.

### 5. 영향 분석

변경 전에 다음 항목을 표로 채우면 보존해야 할 대상이 드러난다.

| 항목                              | 확인 질문                          | 배송비 가상 예시                        |
| --------------------------------- | ---------------------------------- | --------------------------------------- |
| 기준 commit                       | 현재 동작을 고정한 시점은 언제인가 | `abc1234` 시점의 `calcShippingFee`      |
| 호출자 (callers)                  | 누가 이 함수를 호출하는가          | 주문 합계 API, 장바구니 미리보기        |
| 저장 데이터 (stored data)         | 과거 값이 DB에 저장되어 있는가     | 주문 테이블의 `shipping_fee` 컬럼       |
| 소유자 (owner)                    | 정책 결정을 누가 하는가            | 커머스 정책팀                           |
| 미확인 소비자 (unknown consumers) | 코드에 없는 읽는 쪽은 무엇인가     | 정산 배치, BI 대시보드, 외부 파트너 API |

미확인 소비자 행은 특히 중요하다. 저장소 밖의 시스템은 에이전트가 검색으로 찾을 수 없다. 이 항목은 사람이 채우고, 비어 있으면 "미확인"으로 남겨 PR 증거에 적는다.

### 6. ADR: 결정 기록

Nygard는 2011년 글에서 아키텍처 결정을 짧은 문서로 남기는 방법을 제안했다. 한 파일에 하나의 결정을 담고, 맥락(context), 결정(decision), 결과(consequences)를 적는다 [3]. 명세가 "무엇이 맞는가"를 적는다면, ADR은 "왜 그렇게 정했는가"를 적는다.

배송비 가상 예시에서 "임계값 50,000원을 설정 파일로 뺄지"는 명세가 아니라 ADR 주제다. 결정이 바뀌면 기존 ADR을 수정하지 않고 새 ADR이 이전 결정을 대체한다고 적는 방식이 일반적이다.

### 7. Branch by Abstraction

Branch by Abstraction은 큰 변경을 장기 브랜치 없이 점진적으로 적용하는 기법이다. 기존 구현 앞에 추상화를 두고, 새 구현을 그 뒤에 만들며, 전환 후 이전 구현을 제거한다 [4]. Fowler는 이 용어를 Paul Hammant가 trunk-based development를 설명하며 소개했고, 용어 자체는 Stacy Curl이 처음 붙였다고 정리했다 [4].

에이전트 작업에서 이 기법이 맞는 이유는 변경을 작은 단위로 나눠 리뷰할 수 있기 때문이다. 한 번에 수백 줄을 바꾸는 대신 추상화 도입, 새 구현 추가, 전환, 정리를 각각 작은 PR로 나눈다.

```text
1. 인터페이스 도입: ShippingFeePolicy (기존 구현을 감싼다, 동작 변화 없음)
2. 새 구현 추가: 임계값 판정을 새 구현에 둔다 (기존 경로는 그대로)
3. 전환: 플래그로 새 구현을 호출한다 (characterization test가 보존 동작을 확인)
4. 정리: 기존 구현 제거
```

## 실패 사례와 반례

**사례 1: 보존 조건 없이 변경을 맡긴 경우.** "배송비 무료 기준을 고쳐줘"라는 요청에 에이전트가 함수를 재작성하면서 반올림 규칙을 바꾸는 경우가 있다. 명세에 보존 동작이 없으면 이 변화는 감지되지 않는다.

**사례 2: 현재 동작을 정답으로 착각한 경우.** characterization test가 50,000원에서 3,000원이 나온다는 사실을 고정하면, 에이전트는 테스트가 통과하는 것을 "정상"으로 간주할 수 있다. 현재 동작이 버그인지 명세가 먼저 말해야 한다.

**반례: 모든 것을 ADR로 만들 필요는 없다.** 변수 이름 변경이나 내부 리팩터링은 ADR이 필요 없다. 외부 계약, 데이터 형식, 되돌리기 어려운 선택에 ADR을 쓴다.

**사례 3: 미확인 소비자.** 배송비 필드 값을 정산 배치가 읽고 있다면, 코드 검색에서 나오지 않는다. 영향 분석표에 "미확인"으로 남기지 않으면 배포 후 정산 불일치가 나타난다. 이는 가상 시나리오다.

## 산출물 예시

변경 요청 하나에 대한 영향 분석 및 보존 조건 기록 (가상, 교육용):

```markdown
## 변경: 배송비 무료 기준 경계 수정

- 기준 commit: abc1234 (characterization test 작성 시점)
- 현재 동작: 50,000원에서 3,000원 (버그로 추정, 정책팀 확인 대기)
- 변경 동작: 50,000원 이상 0원
- 보존 동작: 49,999원 이하 3,000원, 결제 API 응답 형식
- 호출자: 주문 합계 API, 장바구니 미리보기
- 저장 데이터: orders.shipping_fee (과거 값은 변경하지 않음, 마이그레이션 없음 — 결정 필요)
- 소유자: 커머스 정책팀
- 미확인 소비자: 정산 배치, BI 대시보드 (확인 필요)
- 관련 결정: ADR-00X (임계값 위치) — 아직 작성하지 않음
```

## 경계 정리

| 문서                                                                                                                                            | 다루는 것                     | 이 문서와의 관계                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------- |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development\|Spec_Driven_Development]]                        | 신규 명세 중심의 워크플로     | 이 문서는 기존 동작의 보존과 변경 경계를 다룬다                     |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                      | 실행 가능한 명세와 경계값     | characterization test는 현재 동작을, Gherkin은 기대 동작을 고정한다 |
| [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools\|SDD_Tools]]                                                            | 도구별 delta·bugfix 명세 구조 | 이 문서는 발상을, 도구 문서는 문법과 병합 규칙을 다룬다             |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | 패치 단위 테스트 품질 판정    | 보존 테스트가 실제로 결함을 잡는지는 그 문서가 판단한다             |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]                                                         | 코딩 에이전트 개념 허브       | 기존 저장소 작업의 맥락만 요약하고 세부는 이 문서가 맡는다          |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]

## 출처

- **[1]** Michael C. Feathers, _Working Effectively with Legacy Code_, Prentice Hall, 2004 (characterization test 개념) — https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984 (서지 정보만 확인, 확인일 2026-12-21)
- **[2]** OpenSpec 프로젝트 — https://github.com/Fission-AI/OpenSpec (delta 발상의 일반 설명만 인용, 세부 문법은 미확인, 확인일 2026-12-21)
- **[3]** Michael Nygard, "Documenting Architecture Decisions", cognitect blog, 2011-11-15 — https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions (확인일 2026-12-21)
- **[4]** Martin Fowler, "Branch By Abstraction", martinfowler.com bliki, 2014-01-07 — https://martinfowler.com/bliki/BranchByAbstraction.html (확인일 2026-12-21)
