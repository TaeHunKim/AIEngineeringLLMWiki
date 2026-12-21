---
aliases:
  - ai/sources/ai_assisted_development_empirical_studies
---

# AI-Assisted Development Empirical Studies

## 메타데이터

- **파일명**: 해당 없음 (논문·보고서 묶음)
- **저자**: 항목별 저자는 아래 자료 목록 참조
- **발행 시점**: 2025-07-10 (METR 실험 글) ~ 2026-10-05 (ESEM 2026 게재본)
- **자료 유형**: 논문·보고서 묶음 (증거 등급 표 포함)
- **관련 분야**: Agentic Software Engineering
- **확인일**: 2026-12-21
- **주제**: AI 보조·에이전트 개발의 생산성, 병합 판정, 학습, 유지보수를 측정한 실증 연구의 증거 등급과 확인 범위

## 요약

AI 보조 개발과 코딩 에이전트의 효과를 측정한 연구를 모았다. 각 연구에 증거 등급을 매기고, 직접 열어 확인한 범위와 열지 못한 범위를 구분했다. 등급은 연구 설계의 종류만 나타내며 연구의 질을 평가하지 않는다. 같은 등급이라도 표본과 과제가 다르므로 결과를 직접 비교하지 않는다.

## 증거 등급 기준

| 등급      | 기준                                                                             | 이 노트의 예                                               |
| --------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| A         | 무작위 배정 실험(randomized controlled 또는 randomized field experiment)         | METR 2025, Cui 외 (무작위 배정은 본문 미확인), Shen·Tamkin |
| B         | 관찰 실증: 저장소 기록 마이닝, 차이-의-차이 같은 전후 비교, 사람이 재심사한 노트 | METR 2026 노트, Peralta 외, Hamza 외                       |
| C         | 설문·벤더·기업 보고서: 자기보고 또는 제공사 자료, 독립적인 방법 검증 없음        | DORA 2025                                                  |
| D         | 블로그·뉴스·2차 요약: 확인 경로로만 쓰며 근거로 쓰지 않음                        | Hamza 외의 2차 요약                                        |
| 판정 보류 | 설계나 결과를 확인하지 못해 등급을 매기지 않음                                   | Borg 외                                                    |

## 자료 목록

| 연구                                                 | 저자·날짜                                                                                                                                       | 1차 URL                                                                                     | 등급                                                | 확인한 내용                                                                                                                                                                                                                                         | 한계                                                                                                                                                                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| METR 무작위 실험 (2025)                              | METR, 2025-07-10                                                                                                                                | https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/                    | A                                                   | 경력 오픈소스 개발자 16명이 자신이 기여해 온 저장소의 실제 이슈 246건을 수행했다. AI 도구를 허용했을 때 소요 시간이 19% 길었다(블로그 요약 문장 기준).                                                                                              | 표본 16명, 2025년 초의 도구. 일반화에 주의해야 한다.                                                                                                                                                                   |
| METR 재심사 노트 (2026)                              | METR (Parker Whitfill, Cheryl Wu, Joel Becker, Nate Rush), 2026-03-10                                                                           | https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ | B                                                   | SWE-bench Verified에서 테스트를 통과한 에이전트 PR의 약 절반을 메인테이너가 병합하지 않았을 것이라고 판정했다(2024년 중반~2025년 후반 에이전트).                                                                                                    | 리서치 노트이며 동료 심사 전이다. 골든 패치는 절반만 검토했다. 메인테이너 판정은 실제 병합 기록이 아니다.                                                                                                              |
| 세 개의 현장 실험 (Cui 외)                           | Kevin Zheyuan Cui, Mert Demirer, Sonia Jaffe, Leon Musolff, Sida Peng, Tobias Salz. Management Science 2026-02-27 (DOI 10.1287/mnsc.2025.00535) | https://doi.org/10.1287/mnsc.2025.00535                                                     | A (현장 실험으로 명명됨. 무작위 배정은 본문 미확인) | 소프트웨어 개발자를 대상으로 한 세 개의 현장 실험을 묶은 논문. 게재 정보는 검색 색인으로 확인했다.                                                                                                                                                  | 출판사 페이지와 SSRN 본문은 403으로 열지 못했다. 효과 크기는 기재하지 않았고, 2차 요약의 수치도 인용하지 않았다.                                                                                                       |
| 에이전트 PR 병합·거절 분석 (Peralta 외, 2026)        | Sien Reeve O. Peralta 외 10명, arXiv 2026-05-21                                                                                                 | https://arxiv.org/abs/2605.22534                                                            | B                                                   | 닫힌 에이전트 PR 11,048건 중 사람이 검토한 9,799건을 분석하고 717건을 수작업으로 검토했다. 거절된 PR 중 명확한 에이전트 실패는 35.7%였다(초록 수치).                                                                                                | 오픈소스 저장소 기반이며 거절 사유는 수작업 분류에 의존한다. MSR 2026 게재본(https://dl.acm.org/doi/full/10.1145/3793302.3793575, 2026-07-31)은 목록만 확인했다.                                                       |
| 에이전트 도입 전후 개발자 행동 (Hamza 외, ESEM 2026) | Muhammad Hamza, Dominik Siemon, Wardah Naeem Awan. ESEM 2026 게재본 2026-10-05. 동일 제목·저자의 SSRN 6996078은 검색 색인으로 확인              | https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ESEM.2026.67                     | B                                                   | 669명의 개발자, 103개 저장소, AIDev 데이터셋을 이용한 종단 연구. 차이-의-차이 설계로 에이전트 도입 전후의 코딩 노력, 테스트, 리뷰 행동을 비교했다.                                                                                                  | 결과 본문은 확인하지 못했다. 2차 요약(https://unsurrendered.org/evidence/hamza-agents-developer-habits-2026)은 테스트가 약간 늘고 PR 설명이 길어졌다고 전하나 1차 확인 전까지 근거로 쓰지 않는다. SSRN 원문은 403이다. |
| Echoes of AI: AI 보조 코드의 유지보수성 (Borg 외)    | Markus Borg, Dave Hewett 외. Empirical Software Engineering 2026-06-09 (DOI 10.1007/s10664-026-10889-1)                                         | https://doi.org/10.1007/s10664-026-10889-1                                                  | 판정 보류                                           | 다른 개발자가 AI 보조로 작성된 코드를 얼마나 쉽게 유지보수하는지 묻는 연구다. 사전 등록(preregistered)과 재현 패키지(https://github.com/codescene-research/echoes-of-ai-emse-2025)가 있음을 확인했다.                                               | 본문의 결과와 설계 세부를 추출하지 못했다. 결과 문장은 쓰지 않는다.                                                                                                                                                    |
| How AI Impacts Skill Formation                       | Judy Hanwen Shen, Alex Tamkin. arXiv 2026-01-28 (v3 개정 2026-11-23)                                                                            | https://arxiv.org/abs/2601.20245                                                            | A                                                   | 익숙하지 않은 비동기 Python 라이브러리를 AI 사용과 비사용 조건에서 학습하게 한 무작위 실험이다. 초록 기준으로 AI 사용은 개념 이해, 코드 읽기, 디버깅을 떨어뜨렸다. 과제를 완전히 위임한 참가자는 생산성 이득이 있었으나 라이브러리 학습을 희생했다. | 단기 학습 과제에 한정된다. 2차 보도는 Anthropic 연구로 소개하지만, 이 노트에서는 소속을 확인하지 못했다.                                                                                                               |
| DORA State of AI-assisted Software Development 2025  | DORA (Google Cloud), Google 블로그 요약 2025-09-23 기준                                                                                         | https://dora.dev/research/2025/dora-report/                                                 | C                                                   | 응답자의 AI 도입률이 90%이며 전년 대비 14% 증가했다(Google 블로그 요약 문구). 응답자의 65%가 소프트웨어 개발에 AI에 상당히 의존한다고 답했다(37% 보통, 20% 많이, 8% 매우 많이).                                                                     | 보고서 PDF 본문은 이 도구로 파싱하지 못했다. 수치는 Google 블로그 요약(https://blog.google/innovation-and-ai/technology/developers-tools/dora-report-2025/)에서 확인한 2차 값이다. 설문 자기보고다.                    |

## 한계

- 연구들은 2025년 초부터 2026년까지의 서로 다른 도구와 과제를 다룬다. 결과를 직접 비교하지 않는다.
- A 등급도 표본이 작거나(METR 16명) 특정 과제에 한정된다.
- C 등급 수치는 제공사·기업 자료이므로 인과 추론에 쓰지 않는다.
- B 등급의 병합 판정은 "병합됨"을 "좋은 코드"와 같다고 보지 않는다. 병합 기준은 저장소마다 다르다.

## 확인하지 못한 항목

- NBER working paper: 가리키는 대상을 특정하지 못해 항목을 만들지 않았다. 대상이 확인되면 같은 표 형식으로 추가한다.
- Cui 외의 효과 크기: 출판사와 SSRN 본문이 403이라 미확인.
- Borg 외의 결과: 본문에서 결과를 추출하지 못했다.
- Hamza 외의 결과: 1차 본문을 열지 못했다.
- DORA 2025 보고서 본문: PDF를 파싱하지 못했다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch Verification and Test Quality]]
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]]
- [[ko/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]]
