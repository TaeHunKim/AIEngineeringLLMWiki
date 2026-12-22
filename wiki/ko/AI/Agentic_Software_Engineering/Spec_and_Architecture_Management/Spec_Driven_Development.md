---
order: 1
---

# Spec-Driven Development (SDD)

## 개요

Spec-Driven Development(SDD)는 코드를 생성하기 전에 요구사항·설계·작업 목록을 문서(spec)로 먼저 확정하고, 에이전트가 그 문서를 기준으로 구현과 검증을 수행하게 하는 개발 방식이다. 한 줄짜리 프롬프트로 시작하는 vibe coding에서 생기는 의도 누락을 줄이고, 사람이 검토할 수 있는 중간 산출물을 남긴다는 점이 핵심 가치다.

용어는 아직 정의가 고정되지 않았다. Böckeler(2025)는 SDD라는 이름의 도구들이 spec이 무엇인지부터 서로 다르다고 정리했다 [1].

## 핵심 개념

### 정의: 세 개의 축

SDD는 세 축으로 나누면 도구 간 차이가 드러난다.

| 축          | 질문                                  | 값의 예                           |
| ----------- | ------------------------------------- | --------------------------------- |
| 작성 순서   | 코드보다 spec이 먼저인가              | 구현 전에 작성 / 구현과 함께 갱신 |
| 유지 기간   | 작업이 끝난 뒤에도 spec이 살아 있는가 | 일회성 / 기능의 수명 동안 유지    |
| 실행 가능성 | spec이 코드 생성의 원본인가           | 참고 문서 / 생성 입력             |

### 세 가지 엄격도

Böckeler는 SDD 접근을 다음 세 단계로 구분했다 [1].

- **spec-first**: 작업 전에 spec을 쓰고 그 작업 동안 AI 워크플로에 사용한다. 작업이 끝나면 spec의 역할도 끝날 수 있다.
- **spec-anchored**: 작업이 끝나도 spec을 유지해 같은 기능의 이후 변경과 유지보수에 쓴다.
- **spec-as-source**: spec이 장기적인 주 원본이며, 사람은 spec만 편집하고 코드는 생성물로 다룬다.

Böckeler는 조사한 SDD 정의가 모두 spec-first였고, spec-anchored나 spec-as-source까지 지향하는 것은 일부라고 정리했다. 유지보수 전략을 정하지 않은 정의도 많았다 [1]. "SDD를 쓴다"는 말만으로는 spec이 얼마나 오래 살아남고 무엇을 대체하는지 알 수 없다.

| 엄격도         | 맞는 상황 (판단 기준)                                                 | 주의                                                 |
| -------------- | --------------------------------------------------------------------- | ---------------------------------------------------- |
| spec-first     | 단일 기능 신규 개발, 탐색적 작업                                      | 구현 후 spec이 방치되어 drift가 생긴다               |
| spec-anchored  | 같은 기능을 여러 번 바꾸는 제품                                       | spec 갱신을 PR 검사에 넣지 않으면 drift가 생긴다     |
| spec-as-source | 생성 파이프라인이 성숙하고 생성 결과를 결정적으로 검증할 수 있는 경우 | 재생성 비용, 생성 결과의 행동 동등성 검증이 필요하다 |

### 표준 워크플로

도구마다 명령과 파일명은 다르지만 공통 흐름은 비슷하다. 아래 단계명은 일반화한 것이며 특정 도구의 명령이 아니다.

1. **원칙(constitution / principles)**: 프로젝트 전역 규칙을 정한다. 테스트 요구, 의존성 정책, 금지 사항이 여기 들어간다. 저장소 지침 파일과 연결된다.
2. **specify**: 무엇을, 왜 만드는지 요구사항으로 쓴다. 사용자 시나리오, 수용 조건, 경계 조건을 포함한다.
3. **plan / design**: 구조, 데이터 모델, 인터페이스, 영향 모듈을 정한다.
4. **tasks**: 구현 단위로 쪼갠다. 각 작업은 파일 경계와 완료 조건을 가진다.
5. **implement**: 작업 단위로 구현한다. 작업마다 실패하는 테스트를 먼저 확인하면 검증 루프가 짧아진다 ([[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]).
6. **verify & converge**: 테스트, 린트, spec 대조를 수행하고, 불일치가 나면 spec과 코드 중 어느 쪽을 고칠지 정해 수렴시킨다.

6단계의 spec 대조는 에이전트 자기 점검일 수 있다. 독립적인 합격 판정은 실행 가능한 테스트와 사람의 리뷰가 맡는다.

### 언제 쓰고 언제 과한가

SDD는 작성과 검토 비용이 든다. 비용이 가치를 넘는 경우가 많다.

- **맞는 경우**: 여러 파일과 팀에 걸친 기능, 외부 계약(API)이 바뀌는 변경, 요구가 모호해 사람끼리도 합의가 필요한 작업, 여러 세션에 걸쳐 같은 기능을 이어서 바꾸는 작업.
- **과한 경우**: 한 파일 수정, 타입 오류 수정, 재현 가능한 단일 버그. 이때는 **재현 절차(reproduction)와 기대 값**만 있으면 충분하다. 실패하는 테스트 하나가 명세 역할을 한다.

판단 질문: "이 변경을 리뷰하는 사람이 코드를 읽기 전에 알아야 할 내용이 한두 문장인가?" 그렇다면 spec 문서는 과하다.

## 실패 사례와 반례

### 1. Spec drift

구현 후 코드는 고쳤는데 spec은 그대로인 경우. 다음 세션의 에이전트가 spec을 근거로 삼으면 올바른 수정을 되돌리거나 같은 결함을 다시 만든다. 이 위험은 spec-anchored 운영에서 가장 크다.

### 2. AI 문서 과잉 (documentation sprawl)

에이전트가 spec, design, tasks 문서를 대량으로 만들면 문서는 CI 테스트 같은 품질 게이트를 거치지 않은 채 쌓인다. 서로 모순되는 명세가 늘고 사람은 정리할 시간이 없다. Thoughtworks Technology Radar는 이 현상을 "AI-driven documentation sprawl" 항목으로 두고 **Caution(주의하며 진행)** 링에 올렸다. 예시 도구로 Spec-kit과 BMAD를 든다 [2].

Radar의 "Spec-driven development" 항목은 2025년 11월 edition에서 **Assess(검토할 가치 있음)** 링이었다. 이 항목은 현재 edition에 없고 페이지에 "오래된 항목일 수 있다"는 표시가 있으므로, 현재 평가로 인용하지 않는다 [3].

### 3. 명세가 검증을 대신한다는 착각

spec이 상세해도 코드가 spec을 만족한다는 증거는 아니다. spec은 "무엇을"을 고정할 뿐 정확성을 보장하지 않는다. 최종 판정은 실행 가능한 검증이다 ([[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]).

### 4. 실증 근거의 한계

SDD가 신뢰성을 얼마나 높이고 계획·검토 부담을 얼마나 늘리는지 정량적으로 보여주는 연구는 아직 근거가 제한적이다. 이 문서는 SDD 효과를 주장하는 수치를 인용하지 않는다. 대신 인접 주제에서 확인된 결과를 제시한다.

- **모호성과 질문**: Ambig-SWE는 LLM 에이전트가 명세가 모호한 지시와 충분한 지시를 잘 구별하지 못하며, 대화형으로 질문할 수 있게 하면 비대화 설정보다 최대 74% 성능이 향상된다고 보고했다 [4]. 명세 단계에서 질문이 필요하다는 근거다.
- **검증 통과와 merge 가능성**: METR는 테스트를 통과한 SWE-bench Verified 패치 가운데 약 절반이 maintainer에게 merge되지 않을 것이라는 결과를 보고했다 [5]. 자동 검증 통과와 merge 가능성은 같지 않다.

### 5. "code is disposable" 설계 철학

Kaggle 5-Day Vibe Coding Day 5 저자는 명세가 충분히 정확하면 전체 코드베이스를 반복해서 재생성할 수 있으므로 코드를 일회성 산출물로 볼 수 있다는 설계 철학을 제시한다 [6, pp.7, 20]. 이 문서는 이를 저자의 설계 입장으로만 인용한다. 재생성 결과가 기존 행동과 같은지, 장기 유지보수 비용이 어떤지는 이 주장이 다루지 않는다.

## 산출물 예시

아래는 한 기능의 spec-first 산출물 최소 구조다. 가상 예시이며 실행 검증하지 않았다.

```text
specs/shipping-fee/
  principles.md   # 프로젝트 전역 규칙: 결제 API 응답 형식 변경 금지
  spec.md         # 요구사항, 수용 조건, 경계 값
  plan.md         # 영향 모듈, 데이터 변화, 호환성
  tasks.md        # 작업 1: 임계값 판정 함수 / 작업 2: 주문 합계 연결
```

```markdown
## 수용 조건 (spec.md 발췌, 배송비 경계값 가상 예시)

- 주문 금액이 50,000원 이상이면 배송비는 0원이다.
- 주문 금액이 49,999원이면 배송비 3,000원이 부과된다.
- 결제 API 응답 형식은 바꾸지 않는다.
- 판정 기준은 "이상"이며, 50,000원 정확히는 무료 배송 대상이다.
```

## 경계 정리

| 문서                                                                                                                                                 | 다루는 것                           | 이 문서와의 관계                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]                                                              | 코딩 에이전트 전반의 개념 허브      | SDD 개요는 허브에 요약만 두고, 개념 정본은 이 문서가 맡는다                   |
| [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools\|SDD_Tools]]                                                                 | 도구별 산출물 구조, 설정, 확인일    | 개념과 선택 기준은 이 문서, 제품 동작은 도구 문서가 맡는다                    |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                           | 실행 가능한 명세와 경계값 표기      | SDD는 명세의 권위를, 이 문서는 명세를 검증 가능한 형태로 만드는 방법을 다룬다 |
| [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions\|Brownfield_and_Architecture_Decisions]] | 기존 시스템의 보존 동작과 결정 기록 | 신규 명세가 아니라 기존 행동을 고정하는 문제를 다룬다                         |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                                       | 사람의 승인 지점                    | spec 승인을 게이트로 둘지는 여기서 정한다                                     |

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## 출처

- **[1]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", martinfowler.com, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (확인일 2026-12-21)
- **[2]** Thoughtworks, "AI-driven documentation sprawl", Technology Radar, Nov 2026 (Caution) — https://www.thoughtworks.com/en-de/radar/techniques/ai-driven-documentation-sprawl (확인일 2026-12-21)
- **[3]** Thoughtworks, "Spec-driven development", Technology Radar, Nov 2025 (Assess, 현재 edition 미포함) — https://www.thoughtworks.com/en-us/radar/techniques/spec-driven-development (확인일 2026-12-21)
- **[4]** Vijayvargiya, Zhou, Yerukola, Sap, Neubig, "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering", arXiv:2502.13069 (v3, 2026-02-21 수정) — https://arxiv.org/abs/2502.13069 (확인일 2026-12-21)
- **[5]** Whitfill, Wu, Becker, Rush, "Many SWE-bench-Passing PRs Would Not Be Merged into Main", METR research note, 2026-03-10 — https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (확인일 2026-12-21)
- **[6]** Kaggle 5-Day Vibe Coding Day 5 "Spec-Driven Production Grade Development in the Age of Vibe Coding", Lee Boonstra, May 2026 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (확인일 2026-12-21)
