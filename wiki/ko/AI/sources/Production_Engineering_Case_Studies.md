---
aliases:
  - ai/sources/production_engineering_case_studies
---

# Production Engineering Case Studies

## 메타데이터

- **파일명**: 해당 없음 (기술 블로그 묶음)
- **저자**: 항목별 저자는 아래 사례 목록 참조
- **발행 시점**: 2025-11-06 (Spotify Honk Part 1) ~ 2026-12-08 (Shopify Storefront Renderer)
- **자료 유형**: 기술 블로그 묶음 (회사 1차 발표)
- **관련 분야**: Agentic Software Engineering
- **확인일**: 2026-12-21
- **주제**: 기업이 코딩 에이전트를 실제 제품 개발에 쓴 사례의 주장, 근거 수준, 한계

## 요약

Stripe, OpenAI, Anthropic, Shopify, Spotify가 자사 블로그에 올린 코딩 에이전트 운영 사례를 모았다. 여섯 항목 모두 제공사 또는 사용 기업 자신이 쓴 글이며, 이 노트에서 독립적으로 검증한 항목은 없다. 각 항목은 회사가 주장한 내용과 글 자체가 밝힌 한계를 구분해 적었다. 회사 수치는 회사 정의에 따른다.

## 사례 목록

| 사례                        | 날짜·저자                                                                                                                                                                  | 1차 URL                                                                                                                            | 회사가 주장한 내용                                                                                                                                                                                                                                        | 글이 밝힌 한계·비고                                                                                                                                                                                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stripe Minions              | 2026-02-09, Alistair Gray                                                                                                                                                  | https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents                                                          | 무인(unattended) 에이전트 Minions가 주당 1,000건 이상의 PR을 병합한다. 실행은 Slack 메시지로 시작해 CI를 통과한 PR로 끝나며 사람이 검토한다. Stripe의 테스트는 300만 건 이상이다.                                                                         | 병합 PR의 결함률이나 재작업률은 제시되지 않았다. "1,000건" 수치는 병합 건수 주장이다.                                                                                                                                                                                                                                             |
| OpenAI harness engineering  | 2026-02-11, Ryan Lopopolo                                                                                                                                                  | https://openai.com/index/harness-engineering/                                                                                      | 빈 git 저장소에서 시작해 수 주 만에 약 100만 줄의 코드가 나왔다고 설명한다. 저장소 구조와 검증 장치를 에이전트 루프에 맞춘 방식을 기술한다.                                                                                                               | 사람의 기여 범위와 검토 방식에 대한 정량 세부는 확인하지 못했다.                                                                                                                                                                                                                                                                  |
| Anthropic C compiler        | 2026-02-05, Nicholas Carlini. 주소는 https://www.anthropic.com/engineering/building-c-compiler 에서 https://www.anthropic.com/research/building-c-compiler 로 리다이렉트됨 | https://www.anthropic.com/research/building-c-compiler                                                                             | 16개 에이전트가 약 2,000개의 Claude Code 세션과 약 20,000 USD의 API 비용으로 약 10만 줄의 Rust 기반 C 컴파일러를 만들었고, 이 컴파일러가 Linux 6.9를 x86·ARM·RISC-V에서 빌드할 수 있다고 주장한다.                                                        | 글 자체가 한계를 밝힌다. 16비트 x86 컴파일러가 없어 실모드 부팅 단계에서 GCC를 호출하며, 기존 컴파일러의 완전한 대체가 아니고, 생성 코드가 효율적이지 않으며, 기능 수정이 기존 기능을 깨뜨린 사례가 있다. 같은 버그를 여러 에이전트가 동시에 풀면 서로 덮어쓰는 문제가 있었고 GCC를 known-good oracle로 써서 해결했다고 서술한다. |
| Shopify Storefront Renderer | 2026-12-08, Logan Martel                                                                                                                                                   | https://shopify.engineering/rust                                                                                                   | 90일 동안 AI 에이전트 함대로 수백만 줄의 Ruby 렌더러를 Rust로 다시 쓴 과정을 설명한다. 모든 변경을 기존 Ruby 렌더러의 검증된 동작과 대조하는 자동 검증 루프를 두었고, 실제 트래픽에 대해 검증했다.                                                        | 회사 블로그다. 부제에 나오는 "하루 800억 요청" 규모는 회사 측 수치이며 이 노트에서 검증하지 않았다.                                                                                                                                                                                                                               |
| Spotify Honk Part 1         | 2025-11-06                                                                                                                                                                 | https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1                                                  | 백그라운드 코딩 에이전트 Honk가 당시 1,500건 이상의 PR을 생성했다.                                                                                                                                                                                        | 병합률이나 결함 수치는 없다. 시리즈의 초기 발표다.                                                                                                                                                                                                                                                                                |
| Spotify 품질·속도 사후 분석 | 2026-09-16                                                                                                                                                                 | https://engineering.atspotify.com/2026/09/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity | 2026-06-24 장애의 원인으로 정기 배치 작업이 신규 에피소드와 경쟁한 것, 품질 개선으로 에피소드당 연산이 늘어난 것, 스케줄링 버그로 처리량이 약 10% 줄어든 것을 들었다. 에피소드 게시가 몇 시간 지연됐다. 병합된 변경 수는 전년 대비 2배 이상이라고 밝힌다. | 회사 사후 분석이다. 글은 근본 원인을 "평범한" 원인으로 설명하며 AI 생성 코드를 원인으로 지목하지 않았다. 변경량 증가와 장애의 인과는 이 글만으로 판단할 수 없다.                                                                                                                                                                  |

## 회사 주장과 독립 근거

- 여섯 항목 모두 제공사 또는 사용 기업의 자체 발표다. 독립 기관의 검증은 이 노트에서 확인하지 못했다.
- 병합과 품질의 독립 근거는 [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]의 METR 2026 재심사 노트(병합 판정)와 Peralta 외(거절 사유 분석)가 대신한다. 두 연구는 회사 사례와 측정 대상이 다르므로 수치를 직접 비교하지 않는다.

## 한계

- 사례 선택 편향이 있다. 성공 사례가 공개되는 경향이 있다.
- 회사마다 "병합", "자율", "완료"의 정의가 다르다.
- 2026년 말 시점의 글이며, 이후 도구와 정책이 바뀔 수 있다.

## 확인하지 못한 항목

- Shopify의 리뷰 기반 규칙(rules from review) 글: 검색했으나 찾지 못해 열지 않았다.
- Spotify 2026-06-03 글 "Coding Is No Longer the Constraint": 검색 결과로만 확인했고 본문은 열지 않았다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring and System Migration]]
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]
- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]
- [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]
