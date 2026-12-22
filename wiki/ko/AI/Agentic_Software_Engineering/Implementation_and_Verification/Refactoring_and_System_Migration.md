---
order: 3
---

# Refactoring and System Migration (리팩터링과 시스템 마이그레이션)

## 개요

리팩터링과 마이그레이션은 에이전트가 코드를 가장 많이 바꾸는 작업이지만, 무엇이 맞는지 정의하기 가장 어려운 작업이다. 리팩터링은 외부에서 관찰되는 동작을 유지한 채 내부 구조를 바꾸는 일이고, 마이그레이션은 구현 언어나 런타임을 바꾸는 일이다. 두 경우 모두 새 코드가 기존 시스템과 같은지 판정할 기준이 필요하다. 이 문서는 기존 시스템 자체를 명세로 쓰는 방법, 응답 재생과 shadow traffic으로 비교하는 방법, 그리고 로컬 테스트가 통과한 뒤에도 남는 차이를 찾는 방법을 다룬다.

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]]가 기존 시스템의 보존 동작을 식별하고 기록하는 일을 다룬다면, 이 문서는 그 보존 동작을 기준으로 대규모 재작성의 판정을 운영하는 일을 다룬다.

## 핵심 개념

### 1. 동작 보존의 범위

동작 보존은 대상 입력 집합에서 관찰 가능한 출력이 같다는 뜻이다. 관찰 가능한 출력에는 반환값만 있는 것이 아니라 응답 바이트, 로그, 외부 호출 순서, 저장 상태가 포함될 수 있다. 무엇을 관찰 가능한 출력으로 볼지가 첫 번째 결정이다.

사용자가 많은 시스템에서는 문서에 없는 동작에도 누군가 의존한다. Hyrum's Law라고 부르는 이 현상을 Shopify는 테마 렌더링에서 명시적으로 언급한다 [1].

### 2. 기존 시스템을 명세로 쓰기

재작성 전에 명세를 미리 쓰면 개발자가 믿는 시스템을 기술하게 된다. Shopify는 Storefront Renderer 재작성에서 정확성을 "같은 요청과 같은 상태에서 Ruby 렌더러와 같은 바이트를 렌더링하는 것"으로 정의했다 [1]. 기존 Ruby 테스트를 변경되지 않은 Ruby 렌더러에 실행해 각 테스트의 요청과 상태 요구사항을 기록했고, 각 검사에 원래 Ruby 파일과 줄 번호를 남겼다 [1]. 결과 명세는 언어와 무관한 JSON이어서 Ruby, Rust, 또는 어댑터를 거친 다른 구현에 같은 검사를 적용할 수 있다 [1].

이 방식의 전제는 기존 시스템을 실행할 수 있고, 요청과 상태를 재현할 수 있다는 것이다.

### 3. 응답 재생과 shadow traffic

Shadow traffic은 같은 입력을 기존 구현과 새 구현에 함께 보내 결과를 비교하는 방법이다 [2]. 모델 기반 시스템에서는 같은 입력에도 출력이 달라질 수 있으므로, 출력 차이가 곧 버그를 뜻하지 않는다. Anthropic의 Messages API Rust 마이그레이션 사례는 이 문제를 다음처럼 다뤘다. 모델을 요청당 한 번만 실행하고 그 출력을 Rust 쪽에 재생해, 두 구현이 같은 모델 출력을 받은 상태에서 입력 변환, 토큰화, 출력 분류 단계를 단계별로 비교했다 [2]. 입력 일치율과 응답 비교는 따로 측정했다 [2]. 고객 요청 내용을 직접 읽을 수 없어서 비교 방법을 제약 안에서 설계해야 했다는 점도 보고되었다 [2].

실제 요청의 복제는 부수 효과를 격리한 뒤에만 한다. shadow 구현의 데이터 쓰기·메시지 발송·외부 API 호출을 차단하거나 격리된 대역으로 보내고, 비교 실패나 지연이 사용자 응답을 막지 않도록 한다. 재생 데이터는 허용된 항목만 수집하고 민감 정보를 마스킹하며 보관 기간과 접근 권한을 정한다.

같은 글은 이 방식으로 약 70% 낮은 요청당 CPU 사용량과 약 20% 낮은 중앙값 time to first token을 보고했다. 이 수치는 해당 시스템의 결과이며 다른 시스템으로 일반화하지 않는다 [2].

### 4. 로컬 테스트가 통과해도 차이가 남는 경우

마이그레이션 테스트는 원본 테스트를 옮긴 것이어서 원본보다 적게 검사하는 경우가 있다. Anthropic은 옮긴 테스트가 원본보다 덜 검사할 수 있고, 테스트는 누군가 떠올린 조합만 다룬다고 지적했다. 20개의 이진 옵션만으로도 100만 개가 넘는 조합이 나오며, 한 모델에 대해 초당 한 번씩 실행해도 12일이 걸린다고 설명했다 [2].

| 차이 유형        | 로컬 테스트에서 보이지 않는 이유              | 확인 방법                                           |
| ---------------- | --------------------------------------------- | --------------------------------------------------- |
| 조합 누락        | 테스트가 떠올린 조합만 다룬다                 | 실제 요청을 기록해 재생하고 옵션 조합을 샘플링한다  |
| 바이트 수준 차이 | 테스트가 의미만 단언한다                      | 응답 원문을 비교한다 [1]                            |
| 상태 의존 차이   | fixture가 실제 데이터 상태와 다르다           | 고정된 baseline 위에 변경분만 patch로 얹는다 [1]    |
| 비결정성         | 차이가 버그인지 모델 변동인지 구별되지 않는다 | 모델 출력을 한 번 얻어 두 구현에 재생한다 [2]       |
| 의도된 변경      | 기존 동작을 보존할지 결정되지 않았다          | 차이 목록을 보존, 수정, 미결로 분류한다 (설계 권고) |

## 실패 사례와 반례

### 1. 사전 명세로 재작성

Shopify는 재작성 전에 명세를 미리 설계했다면 실제 렌더러가 아니라 개발자가 믿는 렌더러를 기술했을 것이라고 밝혔다 [1]. 이 명세만 믿고 구현하면 실제 동작의 차이는 배포 후에야 드러난다.

### 2. 배포 단위로만 차이를 확인하는 루프

Shopify는 먼저 코드를 생성하고, 배포하고, 기록된 요청을 재생한 뒤 다른 HTML을 분석하는 루프를 썼다. 한 번의 추측을 확인하는 데 40분 이상의 배포가 필요했다고 보고했고, 이후 로컬에서 몇 분의 1초 안에 실행되는 명세로 옮겼다 [1].

### 3. 기준 버전이 움직이는 마이그레이션

Anthropic은 마이그레이션 중에도 Python API가 계속 바뀌어 parity가 움직이는 목표였다고 설명했다 [2]. 기준 버전을 고정하거나, 기준 변경을 같은 판정 체계에 넣어야 한다.

### 4. 반례: 작은 리팩터링

이름 변경이나 함수 추출처럼 범위가 작고 공개 테스트와 타입 검사가 동작을 충분히 덮는 변경에 shadow 비교를 도입하면 비용이 판정 가치를 넘는다. 이런 변경은 기존 테스트와 타입 검사로 판정한다.

## 산출물 예시

아래는 배송비 계산 모듈을 Python에서 TypeScript로 옮기는 가상 마이그레이션의 기록 구조다. 실행 검증하지 않았다.

```text
migration/shipping-fee/
  baseline.md     # 기준 구현 commit, 고정 입력 목록, 제외 항목
  cases/*.json    # 요청, 상태, 기대 응답 (기존 구현 실행으로 생성)
  diff-report.md  # 차이 목록: 항목, 분류(보존, 수정, 미결), 근거
  decisions.md    # 보존하기로 한 기존 동작과 사유
```

```markdown
| 입력 (가상)              | 기존 응답 | 새 응답 | 분류 | 결정                           |
| ------------------------ | --------- | ------- | ---- | ------------------------------ |
| 50,000원, KRW            | 0         | 0       | 일치 | -                              |
| 50,000원, KRW, 쿠폰 중복 | 3000      | 0       | 차이 | 미결: 기존 동작 보존 여부 확인 |
```

## 경계 정리

| 문서                                                                                                                                                 | 다루는 것                                     | 이 문서와의 관계                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions\|Brownfield_and_Architecture_Decisions]] | 기존 시스템의 보존 동작 식별과 결정 기록      | 이 문서는 식별된 보존 동작을 재작성 판정의 기준으로 쓰는 절차를 다룬다                |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]]      | 패치 하나의 판정 증거                         | 재작성 PR 한 건의 증거 강도는 판정 문서가 다루고, 이 문서는 대규모 비교 체계를 다룬다 |
| Branch by Abstraction                                                                                                                                | 추상화 뒤에서 구현을 점진적으로 교체하는 기법 | 별도 문서가 없어 이름만 언급한다. 교체 단위 선택은 이 문서의 범위 밖이다              |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]

## 출처

- **[1]** Logan Martel, "Making the internet faster: Shopify's 90-day Storefront Renderer rewrite in Rust", Shopify Engineering, 2026-12-08 — https://shopify.engineering/rust (확인일 2026-12-21)
- **[2]** Anthropic, "Migrating our Messages API to Rust", 2026-11-25 — https://anthropic.com/research/migrating-api-to-rust (확인일 2026-12-21)
