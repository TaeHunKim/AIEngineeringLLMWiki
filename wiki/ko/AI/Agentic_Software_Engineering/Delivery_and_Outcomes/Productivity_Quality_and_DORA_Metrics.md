---
order: 2
---

# Productivity, Quality and DORA Metrics (생산성, 품질과 DORA 지표)

## 개요

"AI 도입 후 생산성이 X% 올랐다"는 주장은 대개 서로 다른 단위를 비교한다. 이슈 하나를 끝내는 시간, 주간 PR 수, 릴리스 수, 장애 후 복구 시간은 같은 "생산성"이 아니다. 이 문서는 결과 단위를 먼저 구분하고, 대표 연구(METR, Cui 외, NBER 작업 논문)가 어떤 단위를 측정했고 어떤 한계가 있는지 정리한다. DORA 5지표 정의를 기준으로 안정성을 측정하는 방법, 분모에 실패와 중단을 넣는 측정 설계, 그리고 근거가 없는 영역을 명시한다.

## 핵심 개념

### 1. 결과 단위를 먼저 고정한다

| 단위                            | 예                                 | 무엇을 세는가             | 흔한 왜곡                      |
| ------------------------------- | ---------------------------------- | ------------------------- | ------------------------------ |
| 작업 단위 시간 (time per issue) | 지정된 issue를 끝내는 데 걸린 시간 | 한 작업의 완료 시간       | 작업 선택 편향, 완료 기준 차이 |
| 활동 단위 (PRs per week)        | 주간 merged PR 수                  | 생성된 변경의 개수        | PR 크기 증가, 쪼개기           |
| 산출 단위 (releases)            | 사용자에게 나간 릴리스 수          | 배포된 결과               | 릴리스 주기 정책의 영향        |
| 안정성 단위 (DORA instability)  | 변경 실패율, 배포 rework율         | 배포 후 개입이 필요했는지 | 장애 기록 방식 차이            |

Demirer, Musolff, Yang의 NBER 작업 논문은 단위를 바꾸면 결과가 달라진다는 것을 보여준다. 이 논문은 50만 명이 넘는 GitHub 개발자의 AI 사용 텔레메트리를 매칭 event study로 분석했다. 저자들은 자율형 coding agent의 누적 효과가 커밋 240%, 프로젝트 수 80%, 실제 릴리스 30%로 단계마다 줄어든다고 보고하고, 이를 인간 병목에 의한 약한 고리(weak-link) 가설로 해석한다 [2]. 이 수치는 저자들의 추정이다. 공식 초록으로 확인한 관찰 연구이며 이 수치만으로 인간 병목의 인과관계를 확정할 수 없다.

### 2. 개별 연구가 답하는 질문

**METR (2025, 2026).** 2025년 7월의 연구(arXiv:2507.09089)는 경험 많은 오픈소스 개발자 16명이 실제 issue 246개를 수행하는 과정을, AI 허용과 금지를 무작위로 배정해 측정했다. AI 허용 시 완료 시간이 19% 길었다(신뢰구간 +2%~+39%). 개발자들은 AI가 24% 빨라질 것이라 예상했고, 경험 후에도 약 20% 빨라졌다고 믿었다 [3]. 2026-02-24 후속 글에서 METR은 2025년 8월부터 새 실험을 시작했다고 밝혔다. 원래 참가자 일부의 추정은 -18%(구간 -38%~+9%), 신규 참가자는 -4%(구간 -15%~+9%)였다. METR은 AI 없이 일하지 않겠다며 떠난 참가자, 과제 선택 편향, 여러 에이전트를 동시에 쓸 때의 시간 측정 문제 때문에 이 데이터가 "매우 약한 근거"라고 밝혔다 [4]. 두 연구를 같은 질문의 시점 비교로 읽을 수 없다. 2025년 결과를 "AI는 개발자를 늦춘다"로, 2026년 추정을 "AI가 빨라졌다"로 확정하는 것은 모두 근거가 부족하다.

**Cui 외 (Management Science).** Microsoft와 Accenture 등의 현장 실험 세 건을 합쳐 개발자 4,867명을 분석했고, 도구 사용으로 주간 완료 PR 수가 26.08% 증가했다(표준오차 10.3%)는 도구변수 추정치를 보고한다 [5]. 이 값은 "완료 과제 수"라는 활동 단위이며 issue당 시간이 아니다. 실험 현장이 기업 내부 업무라 외부 타당성에는 한계가 있다. 무작위로 배정된 도구 접근을 도구 사용의 도구변수로 사용한 추정이므로 전체 개발자에 대한 효과와 같다고 단정할 수 없다. 출판사 초록과 저자 원고를 확인했다.

**DORA 2025.** DORA는 2025년 보고서에서 AI를 조직의 기존 강점과 약점을 키우는 "증폭기(amplifier)"로 요약한다 [7]. 본 검증에서는 보고서 랜딩 페이지만 열었고 본문 PDF는 확인하지 못했다. 지표 정의는 DORA 가이드를 기준으로 한다 [6].

### 3. DORA 5지표 정의

DORA는 소프트웨어 전달 성과를 다섯 지표로 나눈다 [6].

- 처리량(throughput): 변경 리드타임(change lead time), 배포 빈도(deployment frequency), 실패 배포 복구 시간(failed deployment recovery time)
- 불안정성(instability): 변경 실패율(change fail rate), 배포 rework율(deployment rework rate)

배포 rework율은 장애 대응으로 발생한 계획되지 않은 배포의 비율이다. 이 정의는 배포 단위이며, 코드 변경의 재작업량을 재지 않는다.

### 4. 같은 이름, 다른 지표: rework rate

Spotify의 2026-09-16 글은 자체 rework rate를 재정의했다. 이 지표는 변경된 코드의 나이를 가중하여, 새 작업과 오래된 코드의 재작업을 구분하려는 시도다. 글은 churn(추가량 대비 삭제량)과 구분하여 설명한다 [1]. DORA의 deployment rework rate와는 분자와 분모가 다르다. "rework rate에 변화가 없다"는 주장을 인용할 때는 어느 정의인지를 반드시 밝힌다. 이름이 같은 두 값을 비교하면 잘못된 결론이 나온다.

Spotify의 2026-06-03 글은 자체 수치로 PR 빈도 76% 증가, 주 1회 이상 AI 도구를 쓰는 엔지니어 99% 이상, 94%가 생산성 향상을 보고했다고 밝힌다 [8]. 이 값들은 회사의 자체 집계와 응답이며, 대조군이나 측정 설계가 공개되지 않았다. 따라서 생산성의 증거가 아니라 활동 단위의 관측으로만 읽는다.

### 5. 측정 설계: 분모에 실패와 중단을 넣는다

- 완료된 작업만 세면 생산성이 과대평가된다. 모집·배정 전 제외와 배정 후 미착수, 중단, 결측을 별도로 기록해야 한다. 관측되지 않은 결과를 임의로 완료 시간에 넣지 말고 사전에 정한 분석 규칙을 밝힌다. METR 2026 글은 설문 응답자의 30%~50%가 AI 없이 하기 싫어서 일부 과제를 제출하지 않았다고 답했다고 보고했다 [4]. 이는 선택 편향의 직접 증거다.
- 과제를 사전에 등록하고 AI 허용과 금지를 무작위로 배정하는 설계는 METR이 사용한 방법이다 [3][4].
- 결과 단위(issue, PR, release)를 따로 보고하고, 하나의 "생산성" 숫자로 합치지 않는다.

### 6. 근거 없는 영역 (Gaps)

본 검증에서 확인한 자료로는 아래 주장을 뒷받침할 수 없다.

- **보편적 시간 절감률**: 모든 작업과 조직에서 AI가 시간을 얼마나 줄이는지에 대한 단일 수치. METR 2025·2026 결과는 특정 저장소와 참가자에 한정되며, 2026 데이터는 저자 스스로 신뢰도가 낮다고 밝혔다.
- **리뷰어 순투입 시간의 증감**: 생성 시간이 줄어든 만큼 리뷰 시간이 늘지 않았는지. Spotify는 PR 수 증가를 보고했지만 리뷰 시간의 순증감은 공개하지 않았다.
- **AI 기여 장애의 인과적 증감**: AI가 쓴 변경이 장애율을 올리거나 내리는지. Spotify 회고는 직접 기여가 확인되지 않았다고만 보고하며 대조군 설계는 없다.
- **장기 기술 부채**: 수개월 이후의 유지보수 비용 변화. Borg 외의 연구는 다른 개발자가 후속 변경을 하는 단기 실험이며 장기 누적은 측정하지 않았다([[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]] 참조).

## 실패 사례와 반례

**사례 1: 단위 혼합 (가상).** 한 조직이 "이슈당 완료 시간 30% 감소" 실험 결과와 "주간 PR 2배"를 한 문장에 묶어 "생산성 2.3배"로 발표했다. 두 수치는 서로 다른 작업 집합에서 측정되었고, PR 수는 작업을 쪼개면 늘어난다.

**사례 2: rework rate 혼동 (가상).** 대시보드의 "rework rate" 항목이 DORA의 deployment rework rate처럼 표시되었지만 실제 계산은 코드 나이 가중 지표였다. 장애 대응 배포 비율이 낮다는 결론의 근거로 잘못 쓰였다.

**반례: 한 건의 결과를 일반화하지 않는다.** METR 2025 결과(19% 느림)를 "AI 코딩은 항상 느리다"로, Cui 외 결과(26% 증가)를 "항상 빠르다"로 바꾸면 둘 다 틀린다. 두 연구는 서로 다른 작업 단위와 모집단을 측정했다.

## 산출물 예시

측정 설계 체크시트 (가상 예시, 교육용):

```markdown
## 측정 설계 (가상)

- 결과 단위: issue 완료 시간 / 주간 merged PR 수 / 분기 release 수 (각각 따로 보고)
- 모집·배정 전: 적격 과제와 제외·미제출 사유를 기록
- 배정 후: 각 집단의 미착수, 완료, 중단, 결측을 별도 보고
- 완료 시간: 관측된 완료 건의 범위를 밝히고 결측 처리 규칙을 사전 등록
- 배정: 과제 사전 등록 후 AI 허용/금지 무작위 배정
- rework rate: 정의를 명시 (DORA deployment rework rate와 혼용 금지)
- 리뷰 시간: PR 리뷰 소요 시간을 생성 시간과 분리해 측정
- 장애: AI 기여 여부는 귀속 기록의 두 차원(결함, 용량)으로 기록
- 보고: 단위별 구간 추정치, 표본 수, 설계상 제외된 과제 목록
```

## 경계 정리

| 문서                                                                                                                                            | 다루는 것                            | 이 문서와의 관계                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------ |
| [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop_Networks_and_Anchors]]                                                     | 지표가 목표가 될 때의 왜곡(Goodhart) | 이 문서는 측정 단위와 분모를, 그 문서는 지표가 목표로 바뀌는 메커니즘을 다룬다 |
| [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution\|Release_and_Incident_Attribution]]                 | 장애 귀속과 배포 안전성              | 이 문서는 지표 정의를, 그 문서는 개별 장애의 원인 기록을 다룬다                |
| [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | 특정 패치의 판정                     | 패치 단위 판정과 조직 단위 생산성 측정은 분리한다                              |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop_Networks_and_Anchors]] · [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release_and_Incident_Attribution]] · [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]]

## 출처

- **[1]** Spotify Engineering (Tyson Singer), "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (확인일 2026-12-21)
- **[2]** Demirer, Musolff, Yang, "Writing Code vs. Shipping Code: Productivity Effects Across Generations of AI Coding Tools", NBER Working Paper 35275, 2026 — https://www.nber.org/papers/w35275 (공식 초록), https://ideas.repec.org/p/nbr/nberwo/35275.html (초록) (확인일 2026-12-21)
- **[3]** Becker, Rush, Barnes, Rein, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", arXiv:2507.09089, 2025-07-10 — https://arxiv.org/abs/2507.09089 ; https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ (확인일 2026-12-21)
- **[4]** METR, "We are Changing our Developer Productivity Experiment Design", 2026-02-24 — https://metr.org/blog/2026-02-24-uplift-update/ (확인일 2026-12-21)
- **[5]** Cui, Demirer, Jaffe, Musolff, Peng, Salz, "The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers", Management Science, DOI 10.1287/mnsc.2025.00535 — https://pubsonline.informs.org/doi/10.1287/mnsc.2025.00535 (출판사 초록과 저자 원고 https://www.mertdemirer.com/Papers/Demirer_AI_productivity.pdf 확인) (확인일 2026-12-21)
- **[6]** DORA, "DORA's software delivery performance metrics" — https://dora.dev/guides/dora-metrics/ (확인일 2026-12-21)
- **[7]** DORA, "2025 DORA State of AI-assisted Software Development" (랜딩 페이지만 확인) — https://dora.dev/research/2025/dora-report/ (확인일 2026-12-21)
- **[8]** Spotify Engineering, "Coding Is No Longer the Constraint: Scaling Developer Experience to Teams and Agents at Spotify", 2026-06-03 — https://engineering.atspotify.com/2026/6/code-with-claude-coding-is-no-longer-the-constraint (확인일 2026-12-21)
