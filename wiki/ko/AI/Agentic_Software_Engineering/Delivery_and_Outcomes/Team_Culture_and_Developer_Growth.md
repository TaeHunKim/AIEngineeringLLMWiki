---
order: 3
---

# Team Culture and Developer Growth (팀 문화와 개발자 성장)

## 개요

에이전트가 코드를 많이 쓰면 팀이 잃는 것은 속도가 아니라 이해일 수 있다. 리뷰어가 생성 코드를 설명하지 못하고, 나중에 그 코드를 고치는 사람이 작성자에게 의도를 물을 수 없고, 주니어 개발자가 코드 읽기와 디버깅 능력을 쌓지 못하는 일이 생긴다. 이 문서는 세 가지를 다룬다. 리뷰 지적을 규칙과 skill로 되돌리는 환류, 다른 개발자가 AI 보조 코드를 후속 수정할 때의 비용, 그리고 학습 효과를 측정한 실험이다. 마지막으로 코드 읽기와 설명 능력을 유지하는 실무를 정리한다.

## 핵심 개념

### 1. 리뷰 지적을 규칙과 Skill로 환류

같은 리뷰 지적이 반복되면 사람이 매번 말로 반복하지 않도록 지침, 규칙, skill로 옮긴다. 기본 절차는 다음과 같다.

1. 리뷰 지적을 유형별로 묶는다. 예: 권한 검사 누락, 테스트 assertion 약화, 에러 응답 형식 불일치.
2. 같은 유형이 반복되면 AGENTS.md 규칙, lint 규칙, 또는 [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills_and_Reusable_Workflows]]의 skill로 옮긴다.
3. 옮긴 규칙을 CI나 hook으로 강제할 수 있는지 확인한다. 설명만 있는 규칙은 모델이 따르지 않을 수 있다([[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction_Architecture]]).

Shopify의 2026년 rebuild 글은 가드레일이 문서가 아니라 워크플로에 있어야 한다고 적는다. "문서는 규칙이 왜 존재하는지 설명하고, CI가 규칙이 지켜졌는지 결정한다"는 것이다 [1]. 그러나 본 검증에서는 Shopify가 리뷰 코멘트를 skill로 옮기는 절차를 쓴 출처를 찾지 못했다. 따라서 위 절차는 실무 절차로만 다루고 특정 회사의 사례로 귀속하지 않는다.

### 2. 타인의 후속 유지보수

AI 보조로 만든 코드를 다른 개발자가 나중에 고칠 때 비용이 달라지는지가 유지보수성 질문이다. Borg 외의 "Echoes of AI" 연구(arXiv:2507.00788)는 두 단계 통제 실험이다. 1단계에서 참가자 151명(95%가 전문 개발자)이 Java 웹 애플리케이션에 기능을 추가했고, AI 사용 여부는 무작위였다. 2단계에서는 새 참가자들이 AI 없이 그 코드를 발전시켰다. 2단계에서는 완료 시간과 코드 품질에 유의한 차이가 없었다. 베이지안 분석은 AI 사용에 따른 속도나 품질 개선이 있더라도 작고 불확실하다고 보고했다. 연구자들은 측정한 과제와 척도의 범위 안에서 체계적인 유지보수 이득이나 손실을 찾지 못했다고 결론 내린다 [2]. 이 연구는 Empirical Software Engineering에 실렸다고 링크에서 확인했으나 본문은 열지 못했고, 결과는 arXiv 초록으로 확인했다. 과제 규모는 기능 추가 하나이며, 여러 변경에 걸친 장기 누적은 측정하지 않았다.

### 3. 학습 영향 실험과 교육 맥락의 반례

Shen과 Tamkin의 "How AI Impacts Skill Formation"(arXiv:2601.20245)은 새 비동기 프로그래밍 라이브러리를 배우는 개발자들을 무작위 실험했다. AI 사용은 개념 이해, 코드 읽기, 디버깅 능력을 떨어뜨렸고, 평균적으로 유의한 효율 향상은 없었다. 코딩 작업을 전부 위임한 소수 참가자는 더 빨리 끝났지만 학습 평가 점수는 낮았다. 이 상호작용 패턴은 무작위 배정된 하위 집단이 아니라 탐색적 관찰이다. 저자들은 상호작용 패턴 여섯 가지를 구분했고, 그중 세 가지(인지적 참여를 동반하는 패턴)는 AI 도움이 있어도 학습 결과를 보존했다 [3]. 이 실험은 실험 직후의 평가 중심이며 장기 효과는 확인하지 않았다. v3 본 실험은 52명이며 AI 허용과 비허용 각 26명이다.

교육 맥락의 반례로 Kazemitabaar 외의 CHI '23 연구(arXiv:2302.07427)가 있다. 10~17세 초보자 69명이 Python 과제 45개를 수행했다. Codex 접근 집단은 코드 작성 과제의 완료율이 1.15배, 점수가 1.8배 높았고, 수동 코드 수정 과제의 성능은 낮아지지 않았다. 1주 뒤 사후 검사에서는 약간 높았지만 통계적으로 유의하지 않았다. 사전 Scratch 점수가 높은 학습자는 AI 접근이 있었을 때 유지 검사에서 유의하게 좋았다 [4]. 두 연구는 과제(새 라이브러리 학습과 입문 과제 작성), 평가 시점, 학습자 집단이 다르므로 서로의 결과를 직접 반박하지 않는다.

### 4. 코드 읽기와 설명 능력을 유지하는 실무

Shen·Tamkin 연구는 코드 읽기와 디버깅 저하를 보고했고, 그 결과를 근거로 다음 실무를 팀 정책의 선택지로 제안할 수 있다. 아래 항목은 연구가 효과를 검증한 처방이 아니라 운영 제안이다.

- **설명 후 병합**: 작성자가 변경의 핵심 불변식과 검토한 대안을 PR에 한 단락으로 설명한다. AI가 생성한 설명을 그대로 붙이는 것은 인정하지 않는다.
- **AI 없이 추적하는 리뷰 세션**: 주 1회, 최근 병합된 생성 코드의 흐름을 AI 없이 따라가 보는 시간을 둔다.
- **디버깅 과제 분리**: 온보딩 단계에서 AI 없이 재현과 원인 분석을 하는 과제를 준다.
- **위임 범위 표시**: 어떤 파일이 생성 위임되었는지 PR에 표기해 리뷰어가 검토 깊이를 정하게 한다.

## 실패 사례와 반례

**사례 1: 리뷰 지적이 사람에게만 남음 (가상).** 같은 "에러 응답 형식 누락" 지적이 석 달 동안 네 번 반복되었다. 규칙이나 skill로 옮기지 않아 리뷰어가 매번 같은 말을 다시 썼다.

**사례 2: 설명 없는 승인 (가상).** 리뷰어가 AI 생성 PR을 설명 없이 승인했다. 두 주 뒤 그 코드를 고쳐야 하는 사람은 작성자에게 의도를 물을 수 없었다.

**반례: "사용 금지"와 "사용 허용"의 이분법으로는 부족하다.** Shen·Tamkin의 여섯 가지 상호작용 패턴은 같은 도구를 쓰더라도 학습 결과가 갈린다는 것을 보여준다. 두 극단만으로 정책을 세우면 인지적 참여를 유지하는 중간 패턴을 놓친다. 이 해석은 연구 결과에서 도출한 것이며, 연구가 직접 비교한 범위를 넘지 않는다.

## 산출물 예시

리뷰 지적 환류 기록 (가상 예시, 교육용):

```markdown
## 리뷰 지적 환류 기록 (가상)

| 지적 유형           | 이번 달 횟수 | 조치                        | 강제 수단                  |
| ------------------- | ------------ | --------------------------- | -------------------------- |
| 에러 응답 형식 누락 | 4            | AGENTS.md 규칙과 skill 추가 | CI 응답 스키마 테스트      |
| assertion 약화      | 2            | 리뷰 체크리스트 항목 추가   | 없음 (강제 수단 검토 필요) |
| 설명 없는 위임 변경 | 3            | PR 템플릿에 설명 필드 추가  | PR 템플릿 필수 필드        |
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                     | 이 문서와의 관계                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows\|Skills_and_Reusable_Workflows]]      | skill의 구조, 발동 조건, 평가 | 이 문서는 리뷰 지적을 skill로 옮기는 팀 학습 루프를 다룬다                   |
| [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture\|Instruction_Architecture]]                | 지침 계층과 규칙 강제 수단    | 강제 방식은 그 문서가, 팀의 환류 절차는 이 문서가 다룬다                     |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | 병합 전 리뷰와 승인 절차      | 이 문서는 리뷰 결과를 장기적으로 쓰는 방법을 다룬다                          |
| [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution\|Release_and_Incident_Attribution]]         | 장애 귀속                     | 장애 기록은 그 문서가, 이해도 저하가 장애로 이어지는 경로는 이 문서가 다룬다 |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]] · [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills_and_Reusable_Workflows]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## 출처

- **[1]** Shopify Engineering, "How we rebuilt the Shopify app in 12 weeks", 2026 (정확한 게시일 미확인) — https://shopify.engineering/shopify-app-rebuild (확인일 2026-12-21)
- **[2]** Borg, Hewett, Hagatulah, Couderc, Söderberg, Graham, Kini, Farley, "Echoes of AI: Investigating the Downstream Effects of AI Assistants on Software Maintainability", arXiv:2507.00788 — https://arxiv.org/abs/2507.00788 (확인일 2026-12-21). 게재본 URL: https://link.springer.com/article/10.1007/s10664-026-10889-1 (URL만 확인, 본문 미열람)
- **[3]** Shen, Tamkin, "How AI Impacts Skill Formation", arXiv:2601.20245 — https://arxiv.org/abs/2601.20245 (확인일 2026-12-21)
- **[4]** Kazemitabaar 외, "Studying the Effect of AI Code Generators on Supporting Novice Learners in Introductory Programming", CHI '23, arXiv:2302.07427 — https://arxiv.org/abs/2302.07427 (확인일 2026-12-21)
