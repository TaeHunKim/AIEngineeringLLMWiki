---
order: 1
---

# Patch Verification and Test Quality (패치 검증과 테스트 품질)

## 개요

에이전트가 만든 패치를 판정할 때 가장 흔한 근거는 "테스트가 통과했다"이다. 이 근거는 필요하지만 충분하지 않다. 테스트가 결함을 놓칠 수 있고, 과하게 구현을 고정해 올바른 변경을 실패로 만들 수도 있으며, 자동 검사를 통과한 패치가 실제 maintainer에게 merge되지 않을 수도 있다. 이 문서는 특정 패치를 판정할 때 테스트 결과를 어떻게 읽고, 어떤 증거를 더해야 하는지 다룬다.

## 핵심 개념

### 1. 검증 증거의 종류

패치 하나에 대해 얻을 수 있는 증거는 성질이 다르다. 각 증거가 무엇을 보여주고 무엇을 보여주지 못하는지 구분해야 한다.

| 증거                               | 보여주는 것                        | 한계                                             |
| ---------------------------------- | ---------------------------------- | ------------------------------------------------ |
| 재현 테스트의 전후 결과            | 수정이 원래 실패를 실제로 고쳤는지 | 재현 테스트가 원인을 충분히 잡는지는 모른다      |
| 기존 테스트 전체 실행              | 회귀가 있는지                      | 테스트가 다루지 않은 동작은 보지 않는다          |
| 경계값 테스트                      | 임계값 근처의 동작                 | 임계값 자체가 명세와 맞는지는 따로 확인해야 한다 |
| 타입·린트·정적 분석                | 형식과 명백한 오류                 | 의미상의 결함은 잡지 못한다                      |
| 실행 중 관측(화면, 로그, 트레이스) | 실제 실행에서 일어난 일            | 재현 조건과 환경에 의존한다                      |
| 사람의 독립 리뷰                   | 의도 대비 적합성                   | 시간과 주의가 든다                               |

Kaggle Day 4는 vibe coding 에이전트 평가에서 사용자가 결과를 검증하기 어렵다는 점을 강조하며, 에이전트가 성공했다고 믿는 것과 코드가 실제로 맞는 것 사이의 간격을 평가의 핵심 과제로 꼽는다 [1, p.29]. 테스트 외 증거가 필요한 이유다.

### 2. 테스트 품질의 두 방향 오류

테스트 품질은 두 방향으로 틀릴 수 있다.

- **결함 미탐 (false pass)**: 결함이 있는데 테스트가 통과한다. 예를 들어 배송비 가상 사례에서 49,999원만 검사하는 테스트는 50,000원에서 3,000원이 부과되는 버그를 잡지 못한다.
- **과잉 구현 강제 (over-constraint)**: 테스트가 동작이 아니라 구현 세부(호출 순서, 내부 함수 이름, 로그 문자열)까지 고정한다. 올바른 리팩터링이 실패로 판정되고, 에이전트는 테스트에 맞춰 구현을 비틀거나 테스트 기대값을 바꾼다.

두 오류는 방향이 반대이지만 원인은 같다. 테스트가 무엇을 보장해야 하는지 명세로 정해지지 않았다. 따라서 테스트 품질 점검은 "테스트가 명세의 어떤 문장을 검사하는가"를 대응시키는 일에서 시작한다.

### 3. 생성 테스트와 분모 문제

에이전트나 LLM이 테스트를 생성하면 "생성된 테스트 중 몇 %가 통과했는가"를 보고하기 쉽다. 그러나 분모가 무엇인지에 따라 같은 숫자가 전혀 다른 뜻을 가진다.

Meta의 TestGen-LLM은 기존 사람이 쓴 테스트를 개선하는 도구다. 생성된 테스트 클래스가 빌드되고, 안정적으로 통과하고, 커버리지를 높이는 필터를 차례로 통과해야 채택된다 [2]. 논문 상세 평가의 기존 테스트 클래스 86개 중 75%는 빌드되는 새 테스트가 하나 이상, 57%는 안정적으로 통과하는 테스트가 하나 이상, 25%는 커버리지까지 높이는 테스트가 하나 이상 있었다. 테스트-아톤(test-a-thon)에서는 적용된 클래스의 11.5%가 개선되었고, 제안의 73%가 엔지니어에 의해 production 배포용으로 수락되었다 [2].

앞의 75%·57%·25%는 같은 86개 클래스가 분모이고 조건이 점차 엄격해진다. 73% 수락률은 별도의 추천 건수를 분모로 한다. 보고할 때는 숫자와 함께 분모를 같이 옮겨야 한다. 분모 없이 "75% 성공"이라고 쓰면 독자는 최종 채택률로 오해한다.

### 4. 자동 검증 통과와 merge 가능성

METR는 2026년 3월 연구 노트에서, mid-2024부터 mid/late-2025까지 에이전트가 만든 SWE-bench Verified 패치 가운데 테스트를 통과한 패치의 약 절반이 저장소 maintainer에 의해 main에 merge되지 않을 것이라고 보고했다. 이는 maintainer 판단의 노이즈를 보정한 뒤에도 그렇다고 한다 [3]. 저자들은 에이전트가 피드백을 받아 반복 수정할 기회가 없었다는 점을 함께 밝히고, 이것이 근본적 능력 한계라고 주장하지는 않는다고 말한다 [3].

이 결과는 **출처의 주장**이며, 연구 노트는 정식 검토를 덜 거친 중간 보고다. 이 문서는 "자동 검증 통과 ≠ 리뷰 통과"라는 방향의 근거로만 인용하고, 특정 비율을 일반 사실로 옮기지 않는다.

### 5. UI·런타임 관측 증거

테스트로 잡히지 않는 결함은 실행 중 관측으로 확인해야 한다. 화면의 배송비 표시, 주문 확인 메일의 금액, 서버 로그의 계산 값이 여기에 해당한다. Kaggle Day 4는 관측 가능성을 평가의 전제 조건으로 꼽는다 [1, p.35]. 이때 관측 결과는 "확인함"과 "확인하지 않음"을 구분해 적는다. 관측하지 않은 항목을 "정상"으로 적으면 근거가 아니다.

### 6. 미실행 검사 목록

패치 보고에서 가장 자주 빠지는 것은 실행하지 않은 검사다. 에이전트가 "테스트 통과"라고 보고할 때 어떤 테스트를 돌렸는지, 어떤 검사를 못 돌렸는지 함께 적어야 한다. 환경 제약으로 실행하지 못한 검사는 그 사실과 이유를 적는다.

## 실패 사례와 반례

**사례 1: 경계값 누락 (가상, 교육용).** 배송비 정책이 "50,000원 이상 무료"인데 테스트가 49,999원만 검사한다. 패치는 테스트를 통과하지만 정확히 50,000원에서 3,000원이 부과된다. 판정 근거는 "테스트 통과"였고, 실제로는 경계값 테스트가 없었다.

**사례 2: 기대값 약화 (가상, 교육용).** 실패하던 assertion이 `fee == 3000`에서 `fee is not None`으로 바뀌어 통과한다. 이 변경은 회귀를 탐지하는 능력을 없앤다. 테스트 파일이 패치에 포함되어 있으면 diff에서 기대값 변경을 따로 확인한다.

**사례 3: 자동 검사 통과 후 merge 거절.** METR의 결과가 보여주듯 테스트가 통과해도 maintainer가 받아들이지 않는 패치가 많다 [3]. 이 경우 "통과"는 리뷰 통과를 의미하지 않는다.

**반례: 모든 패치에 UI 관측을 요구할 필요는 없다.** 내부 유틸리티 함수의 순수 계산 변경은 단위 테스트와 타입 검사로 충분할 수 있다. 관측은 사용자에게 보이는 동작이나 외부 계약이 바뀔 때 요구한다.

## 산출물 예시

패치 검증 보고의 최소 형식 (가상 예시, 교육용):

```markdown
## 검증 결과: 패치 #123 (배송비 경계값, 가상)

- 재현 테스트 test_shipping_fee_at_50000: 수정 전 실패 확인, 수정 후 통과 — 실행함
- 기존 배송비 테스트 전체: 통과 — 실행함
- 경계값 49,999 / 50,000 / 50,001: 단위 테스트로 확인 — 실행함
- 테스트 diff: 기대값 변경 없음 — 확인함
- 화면 관측 (주문 확인 화면 배송비 표시): 미확인
- 미실행: 결제 연동 통합 테스트 (로컬 샌드박스 없음)
- 판정: 단위 수준 근거 충분, 통합 근거 미비 → 리뷰어에게 미실행 항목 명시
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                                                   | 이 문서와의 관계                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                 | 에이전트나 harness 버전을 평가셋으로 비교하고 개선하는 절차 | 이 문서는 특정 패치 하나의 판정을 다룬다                         |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing\|Eval_Validity_and_Benchmark_Auditing]]       | 벤치마크 자체가 능력을 제대로 재는지 감사                   | 이 문서는 벤치마크가 아니라 패치의 증거를 다룬다                 |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]              | 명세를 실행 가능한 시나리오로 쓰는 방법                     | 테스트가 명세의 어떤 문장을 검사하는지는 그 문서의 표기를 따른다 |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR 증거 패키지와 승인 절차                                  | 이 문서의 증거 목록이 PR 증거 패키지의 입력이 된다               |

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval_Validity_and_Benchmark_Auditing]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## 출처

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, pp.29, 35 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
- **[2]** Alshahwan 외, "Automated Unit Test Improvement using Large Language Models at Meta", arXiv:2402.09171, 2024-02-14 — https://arxiv.org/abs/2402.09171 (확인일 2026-12-21)
- **[3]** Whitfill, Wu, Becker, Rush, "Many SWE-bench-Passing PRs Would Not Be Merged into Main", METR research note, 2026-03-10 — https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (확인일 2026-12-21)
