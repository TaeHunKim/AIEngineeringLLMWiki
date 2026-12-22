---
order: 1
---

# Code Review and Approval Workflows (코드 리뷰와 승인 워크플로)

## 개요

에이전트가 PR을 대량으로 만들면 리뷰가 병목이 된다. 리뷰어가 생성 코드를 한 줄씩 읽는 방식은 시간이 부족하고, 자동 승인이나 형식적 승인이 늘면 리뷰의 실질이 사라진다. 이 문서는 리뷰어에게 무엇을 제공해야 하는지(PR 증거 패키지), 사람의 리뷰와 에이전트 사전 리뷰가 각각 무엇을 맡는지, 승인 정책을 어떤 선택지로 정할 수 있는지를 다룬다.

## 핵심 개념

### 1. PR 증거 패키지

리뷰어가 diff를 읽기 전에 판단에 필요한 정보를 PR에 묶어 제공한다. 최소 항목은 다음과 같다.

- **변경 의도**: 어떤 명세 또는 이슈를 해결하는가. 명세 링크를 붙인다 ([[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]).
- **보존 조건**: 바뀌면 안 되는 동작과 그것을 고정한 테스트 ([[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]]).
- **검증 결과**: 실행한 검사, 실패에서 통과로 바뀐 재현 테스트, 실행하지 않은 검사 목록 ([[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]).
- **위험 영역**: 외부 계약, 권한, 데이터 형식, 의존성 변경이 포함되는지.
- **재현 방법**: 리뷰어가 로컬에서 같은 결과를 얻는 명령.

증거 패키지가 있으면 리뷰어는 "무엇을 확인해야 하는가"를 먼저 정할 수 있다. 증거가 없으면 리뷰어는 diff 전체를 처음부터 읽어야 하고, 그 비용은 대부분 승인 속도를 떨어뜨린다.

### 2. 사람의 구조 리뷰와 에이전트 사전 리뷰

두 종류의 리뷰는 맡는 일이 다르다.

| 구분               | 맡는 일                                                    | 맡기지 말아야 할 일                    |
| ------------------ | ---------------------------------------------------------- | -------------------------------------- |
| 에이전트 사전 리뷰 | 형식 결함, 명백한 버그 후보, 누락된 테스트, 보안 패턴 검사 | 최종 승인, 정책 결정, 의도 적합성 판단 |
| 사람의 구조 리뷰   | 설계 적합성, 의도 대비 결과, 계약 변화, 장기 유지보수 영향 | 린트 수준의 스타일 지적                |

Kaggle Day 5 저자는 리뷰의 초점을 "폐기될 수 있는 에이전트 생성 코드의 스타일 지적"에서 "아키텍처 설계도의 무결성"으로 옮기라고 제안한다. 스타일은 자동 도구로 처리하라는 것이다 [1, p.20]. 에이전트 사전 리뷰는 이 역할 분담을 실행하는 수단이 될 수 있다. 다만 사전 리뷰 결과는 필터이지 승인이 아니다.

### 3. 리뷰 운영 모델: Managed, Hybrid, Custom

Kaggle Day 5는 지속적인 코드 리뷰 에이전트를 세 단계로 나눈다 [1, pp.22–23].

- **Tier 1 Managed**: SaaS 리뷰어를 조직 전체에 켠다. 설정 부담이 없지만, 일반적 관점의 의견만 받는다. 팀 고유의 스타일이나 규제 요구는 놓치기 쉽다.
- **Tier 2 Hybrid**: 팀이 작성한 리뷰 스킬을 CI에서 non-interactive 모드로 실행하고 결과를 PR 코멘트로 올린다. 실행 환경은 CI 제공자가, 프롬프트·모델·샌드박스·리뷰 기준은 팀이 소유한다. 자료가 권장하는 출발점이다.
- **Tier 3 Custom**: 리뷰어를 직접 구현해 관리형 런타임에 배포하고 webhook 이벤트에 연결한다. 여러 PR에 걸친 맥락 유지, 다수 하위 작업 분해가 필요할 때 맞는다. 평가, 관측성, 비용, 장애 대응의 책임도 팀이 진다.

Kaggle은 세 가지 질문으로 단계를 고르라고 제시한다. 리뷰 기준이 일반적인가 팀 고유인가, 실행 간 기억이 필요한가, 틀렸을 때 최악의 결과는 무엇인가. 최악의 결과가 병합된 회귀나 유출된 비밀이면 Tier 3와 정책 서버 같은 호출 전 검사를 권한다 [1, p.23]. 같은 자료는 팀이 Tier 1에서 시작해 특정 규제 항목을 놓치는 것을 보고 Tier 2로 옮긴 사례를 소개하지만, 이는 한 사례로서의 보고다 [1, p.24].

### 4. 승인 피로와 조건부 승인

**승인 피로(approval fatigue)**: 승인 요청이 잦으면 리뷰어가 내용을 이해하지 않고 승인한다. Kaggle Day 4는 단순한 승인 게이트가 빠르게 확인 피로(confirmation fatigue)를 일으켜, 개발자가 이해하지 못한 코드를 무비판적으로 승인하게 만든다고 지적한다 [2, p.19]. Kaggle Day 5는 AI 사용 빈도가 높은 사람의 번아웃 위험을 인용하며 같은 현상을 설명한다 [1, p.25].

팀이 다룰 수 있는 정책 선택지는 다음과 같다. 이 항목들은 자료가 제시한 운영 옵션이며, 효과가 검증된 사실로 취급하지 않는다.

- **조건부 LGTM (Conditional LGTM)**: 리뷰어가 자동 테스트 통과를 조건으로 승인하고, 통과 시 자동 병합된다. Kaggle Day 5는 시간대가 다른 팀의 지연을 줄이는 방법으로 소개한다 [1, p.20]. 이 정책은 리뷰어의 판단을 테스트 품질에 위임하므로, 테스트가 약하면 승인 기준도 약해진다. 테스트 품질 점검은 [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]를 따른다.
- **위험 등급별 승인**: 문서 변경과 내부 리팩터링은 자동 승인 경로로, 권한·데이터·외부 계약 변경은 사람 승인으로 보낸다.
- **승인 시간 제한 (quiet hours)**: 승인 요청이 밤과 주말에 몰리지 않도록 알림 시간을 제한한다 [1, p.26].

### 5. 리뷰 개입과 대조군

에이전트 도입 후 리뷰가 어떻게 바뀌는지에 대한 실측도 있다.

- Hamza, Siemon, Awan (2026)은 에이전트를 쓰는 저장소의 리뷰가 "더 빠르고, 덜 상세하고, 더 허용적으로" 바뀌었다고 보고했으며, 같은 변화가 에이전트를 쓰지 않는 대조군 개발자 228명에게서도 나타났다고 한다. 이 자료는 ESEM 2026 발표 논문이다 [3]. 이 문서는 학회 페이지의 초록에서 대조군 결과를 확인했다. 다음 점에 주목한다. 리뷰 완화를 에이전트 탓으로만 돌리면 대조군에서 같은 변화가 보이므로 인과 귀속이 흔들린다.
- Mockus 외 (2026)는 Meta에서 약 40만 개 diff를 분석해, AI 코드가 포함된 diff의 리뷰 시간이 짧고 프로덕션 장애가 적다고 보고했다. 그러나 AI 코드가 덜 중심적인 코드와 테스트 파일에 더 많이 들어간다는 교란이 있어, 이 연관을 효과로 읽기 어렵다고 저자들이 밝혔다 [4]. 이 자료도 2차 인용 기준이다.

두 연구는 "에이전트 때문에 리뷰가 나빠졌다" 또는 "좋아졌다"는 단순한 결론을 뒷받침하지 않는다. 저장소, 변경 위치, 대조군을 분리해서 측정해야 한다.

### 6. 수정 push 후 재승인과 merge 책임

승인 뒤에 작성자나 에이전트가 push로 diff를 바꾸는 경우가 많다. 세 가지 정책 선택지가 있다.

| 정책           | 내용                                   | 장점             | 비용                                           |
| -------------- | -------------------------------------- | ---------------- | ---------------------------------------------- |
| 기존 승인 유지 | 승인 후 push가 있어도 승인 상태를 유지 | 빠름             | 승인된 diff와 병합되는 diff가 달라질 수 있다   |
| 변경분 재승인  | 승인 이후 추가된 변경만 다시 본다      | 리뷰 부담이 작다 | 변경분이 기존 코드와 상호작용하면 놓칠 수 있다 |
| 전체 재승인    | 승인 이후 diff 전체를 다시 본다        | 가장 안전하다    | 긴 PR에서 비용이 크다                          |

이 문서는 변경분 재승인을 기본으로 하고, 보안·데이터·외부 계약에 닿는 변경은 전체 재승인을 권하는 것을 하나의 선택지로 제시한다. **승인과 병합 실행은 별개다.** 보호 대상 변경은 사람이 최종 diff를 승인한다. 팀 정책이 허용하면 제한된 병합 자동화가 승인된 head와 최신 base를 합친 후보의 필수 검사 통과를 확인한 뒤 실행할 수 있다. 사람 계정만 병합하도록 정한 팀은 사람이 실행한다. 승인 뒤 head가 바뀌면 정책에 따라 재승인하고, base가 바뀌면 통합 후보를 다시 검증한다. 저위험 자동 승인 경로는 별도로 정의하며, 에이전트의 자체 승인을 사람 승인으로 취급하지 않는다.

Kaggle Day 5는 승인 없이 빠르게 움직이는 에이전트(YOLO 모드)가 연쇄 행동으로 메일을 대량 발송한 사례를 든다. 원인은 URL이 지정되지 않은 상태에서 에이전트가 문맥의 문자열을 채워 넣은 것이었다 [1, p.26]. 권한과 실행 전 확인 지점을 리뷰 정책과 함께 설계해야 하는 이유다.

## 실패 사례와 반례

**사례 1: 증거 없는 승인 요청 (가상).** 배송비 PR에 설명 한 줄과 diff만 있다. 리뷰어는 계산 로직과 경계 조건, 기존 호출자를 모두 직접 확인해야 한다. 승인이 늦어지거나 형식적으로 이뤄진다.

**사례 2: 조건부 LGTM의 약한 고리 (가상).** 배송비 경계 테스트가 49,999원만 검사하는 상태에서 조건부 LGTM을 쓰면, 테스트가 통과하는 순간 버그가 자동 병합된다.

**사례 3: 수정 push 후 승인 유지 (가상).** 리뷰어가 승인한 뒤 작성자가 "쿠폰 적용 순서"를 바꾸는 커밋을 추가했다. 승인이 유지되면 리뷰어가 보지 않은 계산 순서가 main에 들어간다.

**반례: 모든 PR에 사람의 구조 리뷰가 필요하지 않다.** 문서 오탈자, 의존성 patch 버전 업데이트처럼 위험이 낮고 자동 검사로 충분히 확인되는 변경은 자동 승인 경로로 보내는 편이 합리적일 수 있다. 다만 "낮은 위험"의 기준은 팀이 명시해야 한다.

## 산출물 예시

PR 설명에 붙이는 증거 패키지 (가상 예시, 교육용):

```markdown
## 변경 의도

- 해결: 배송비 무료 기준 경계값 버그 (명세: shipping-fee/spec.md 수용 조건 2)
- 보존: 49,999원 이하 3,000원, 결제 API 응답 형식

## 검증

- 재현 테스트 test_shipping_fee_at_50000: 수정 전 실패, 수정 후 통과 (실행함)
- 기존 테스트 전체: 통과 (실행함)
- 미실행: 결제 연동 통합 테스트 (샌드박스 없음)
- 화면 확인: 미확인

## 위험 영역

- 외부 계약 변경 없음 (확인함)
- 호출자: 주문 합계 API, 장바구니 미리보기 (확인함)
- 미확인 소비자: 정산 배치 (확인 필요)

## 승인 정책

- 이 PR은 정책 파일 기준 "계산 로직 변경"이므로 사람 승인 필요
- 승인 후 push 시 추가 변경분 재승인 요청
```

## 경계 정리

| 문서                                                                                    | 다루는 것                                   | 이 문서와의 관계                                                                                        |
| --------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]  | 도구 호출의 허용·거부 규칙과 hook 실행 지점 | 이 문서는 사람이 병합을 승인하는 절차를, 그 문서는 에이전트가 도구를 실행하기 전의 기계적 검사를 다룬다 |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]              | 에이전트 실행 환경의 격리                   | 샌드박스는 실행 범위를 제한하고, 이 문서는 변경의 병합 여부를 다룬다                                    |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]          | 사람 개입 지점의 일반 설계                  | 이 문서는 PR 승인이라는 구체적 지점을 다룬다                                                            |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]] | 코딩 에이전트 개념 허브                     | 리뷰와 병합 맥락만 요약하고 세부는 이 문서가 맡는다                                                     |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## 출처

- **[1]** Lee Boonstra, "Spec-Driven Production Grade Development in the Age of Vibe Coding", Kaggle 5-Day Vibe Coding Day 5, May 2026, pp.20, 22–26 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (확인일 2026-12-21)
- **[2]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, p.19 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
- **[3]** Muhammad Hamza, Dominik Siemon, Wardah Naeem Awan, "Does Working with AI Agents Change How Developers Code, Test, and Review?", ESEM 2026 (LIPIcs vol. 394), SSRN 2026-07-18 — https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ESEM.2026.67 ; https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6996078 (학회 초록 확인, 상세 본문 미확인, 2차 요약은 John Hodge 블로그 2026-11-19 — https://john-hodge.com/blog/code-review-queue-ai-generated-code/ , 확인일 2026-12-21)
- **[4]** Mockus 외, 2026 (Meta 약 40만 diff 분석). 원문 미확인, 2차 인용만 확인 (John Hodge 블로그 2026-11-19 — https://john-hodge.com/blog/code-review-queue-ai-generated-code/ , 확인일 2026-12-21)
