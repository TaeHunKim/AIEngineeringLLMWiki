---
aliases:
  - ai/sources/spec_driven_and_agentic_engineering_literature
---

# Spec-Driven and Agentic Engineering Literature

## 메타데이터

- **파일명**: 해당 없음 (논문·블로그·공식 문서 묶음)
- **저자**: 항목별 저자는 아래 자료 목록 참조
- **발행 시점**: 2002 (Feathers PDF 저작권 표기) ~ 2026-02-18 (Kiro 블로그). Hassan et al.은 arXiv v4 개정 2026-11-02
- **자료 유형**: 논문·블로그·공식 문서 묶음
- **관련 분야**: Agentic Software Engineering
- **확인일**: 2026-12-21
- **주제**: Spec-Driven Development와 Agentic Engineering 용어·개념의 1차 출처, 그리고 각 출처가 뒷받침하는 범위

## 요약

Spec-Driven Development(SDD)와 Agentic Engineering 용어의 출처를 모은 참조 목록이다. 각 항목에 날짜, 1차 URL, 뒷받침하는 내용, 한계를 적었다. 도구별 버전과 commit은 [[ko/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]]가 정본이므로 여기서는 반복하지 않는다. 실증 연구의 효과 측정은 [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]에서 다룬다.

## 자료 목록

### 용어와 정의

| 자료                                                                                    | 저자·날짜                                                                                                                     | 1차 URL                                            | 뒷받침하는 내용                                                                                                                                                                                        | 한계                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "vibe coding" 게시글                                                                    | Andrej Karpathy, 2025-02-02                                                                                                   | https://x.com/karpathy/status/1886192184808149383  | "vibe coding" 용어의 출처. 본문은 "fully give in to the vibes ... forget that the code even exists"라고 설명한다.                                                                                      | X 본문을 이 도구로 열지 못했다(로그인 셸만 응답). 본문은 Simon Willison의 2025-02-06 인용 글 https://simonwillison.net/2025/Feb/6/andrej-karpathy/ 에서 확인했다.                                                                              |
| agentic engineering 게시글                                                              | Andrej Karpathy, 2026-02-04                                                                                                   | https://x.com/karpathy/status/2019137879310836075  | LLM 에이전트로 프로그래밍하는 것이 전문가의 기본 워크플로가 되고 있으며 "more oversight and scrutiny"가 따른다는 입장.                                                                                 | X 본문 미열람. 인용은 Glide Blog 2026-02-06(https://glideapps.com/blog/what-is-agentic-engineering)과 Business Insider 2026-02-08(http://www.businessinsider.com/agentic-engineering-andrej-karpathy-vibe-coding-2026-2) 검색 결과로 교차했다. |
| Sequoia Ascent 2026 요약                                                                | Andrej Karpathy, 2026-04-30                                                                                                   | https://karpathy.bearblog.dev/sequoia-ascent-2026  | "Vibe coding raises the floor, agentic engineering raises the ceiling"이라는 구분. 에이전트 엔지니어는 spec을 설계하고 계획을 감독하며 diff를 검사하고 테스트·평가 루프와 권한을 관리한다는 역할 정의. | 강연 요약 글이며 본문 일부가 AI 생성 요약이라고 명시돼 있다. 용어 정의는 저자의 사용법이지 표준이 아니다.                                                                                                                                      |
| "Not all AI-assisted programming is vibe coding"                                        | Simon Willison, 2025-03-19                                                                                                    | https://simonwillison.net/2025/Mar/19/vibe-coding/ | 사람이 결과를 검토하는 AI 보조 프로그래밍과 vibe coding을 구분하는 근거.                                                                                                                               | 개인 블로그의 의견이다.                                                                                                                                                                                                                        |
| Agentic Software Engineering: Foundational Pillars and a Research Roadmap               | Ahmed E. Hassan, Hao Li, Dayi Lin, Bram Adams, Tse-Hsun Chen, Yutaro Kashiwa, Dong Qiu. arXiv 2025-09-07 (v4 개정 2026-11-02) | https://arxiv.org/abs/2509.06216                   | SE 3.0과 structured agentic software engineering(SASE)의 틀, 연구 과제 정리.                                                                                                                           | 비전·로드맵 논문이며 실증 데이터가 없다. ICSE 2026 판본(https://dl.acm.org/doi/10.1145/3774748.3776601)은 목록에서만 확인했다.                                                                                                                 |
| Toward Agentic Software Engineering Beyond Code: Framing Vision, Values, and Vocabulary | Rashina Hoda. arXiv 2025-10-22 (v2 개정 2026-02-17)                                                                           | https://arxiv.org/abs/2510.19692                   | 코드 바깥(요구·설계·가치·어휘)을 포함한 Agentic SE의 범위 정의.                                                                                                                                        | 단독 저자의 관점 논문이며 경험적 검증이 없다.                                                                                                                                                                                                  |

### SDD 도구와 방법

| 자료                                                                         | 저자·날짜                                           | 1차 URL                                                                                                                 | 뒷받침하는 내용                                                                    | 한계                                                                 |
| ---------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| GitHub Spec Kit 발표 글                                                      | Den Delimarsky, GitHub, 2025-09-02                  | https://github.blog/developer-skills/github/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ | 공개 시점 기준 spec-driven 프로세스와 Spec Kit의 정의.                             | 발표 당시의 단계 구성이며 현재 명령과 다르다(SDD Tools 자료 참조).   |
| GitHub Spec Kit 저장소                                                       | GitHub, 확인일 2026-12-21                           | https://github.com/github/spec-kit                                                                                      | 에이전트 중립 SDD 툴킷의 현재 구현.                                                | 저장소 설명 수준의 확인이다. 버전·commit은 SDD Tools 자료 참조.      |
| Kiro bugfix·design-first spec 발표                                           | Ankit Sharma (Kiro), 2026-02-18                     | https://kiro.dev/blog/specs-bugfix-and-design-first/                                                                    | 현재 동작과 기대 동작을 분리하는 bugfix spec과 design-first spec의 도입 근거.      | 제품사 블로그이며 IDE에 종속된 기능이다.                             |
| Kiro 공식 spec 문서                                                          | Kiro, 날짜 미표기 웹 문서                           | https://kiro.dev/docs/specs/                                                                                            | 구조화된 spec을 구현 계획으로 나누는 방식의 설명.                                  | 버전을 고정할 수 없고 날짜가 표기되지 않는다.                        |
| OpenSpec 저장소                                                              | Fission-AI, 확인일 2026-12-21                       | https://github.com/Fission-AI/OpenSpec                                                                                  | 기존 코드베이스 변경을 delta로 기술하는 방식(세부 형식은 SDD Tools 자료 참조).     | 저장소 설명 수준의 확인이다. 실행 결과는 SDD Tools 자료 참조.        |
| Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl" | Birgitta Böckeler, Martin Fowler 사이트, 2025-10-15 | https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html                                                     | SDD를 spec-first, spec-anchored, spec-as-source로 나누는 분류와 세 도구의 비교 틀. | 2025-10 시점의 비교이며, Tessl의 세부는 이 노트에서 검증하지 않았다. |

### 설계 기록과 기존 코드 변경

| 자료                                                 | 저자·날짜                                | 1차 URL                                                                         | 뒷받침하는 내용                                                             | 한계                                                                                                                                                                                                |
| ---------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Documenting Architecture Decisions"                 | Michael Nygard, 2011-11-15               | https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions        | 아키텍처 결정을 짧은 문서로 남겨 이후 변경의 맥락을 보존하는 ADR의 원 출처. | 2011년 블로그이며 템플릿 세부는 이 노트에서 다루지 않는다.                                                                                                                                          |
| Working Effectively with Legacy Code (2002 PDF 사본) | Michael Feathers, 2002 (PDF 저작권 표기) | http://objectmentor.com/resources/articles/WorkingEffectivelyWithLegacyCode.pdf | Characterization test: 현재 동작을 테스트로 먼저 고정한 뒤 변경하는 기법.   | PDF 본문을 이 도구로 파싱하지 못했다. "Characterization Tests" 절의 존재는 검색 색인과 사본(https://accorsi.net/docs/WorkingEffectivelyWithLegacyCode.pdf)의 제목으로 확인했다. 2004년 책은 미열람. |

## 한계

- 정의와 방법론 제안 중심 자료다. 효과의 실증은 다른 노트에서 다룬다.
- 제품사 블로그는 발표 당시 기준이다. 버전을 고정하지 못한 항목이 많다.
- X 원문 두 건은 직접 열지 못해 인용 경로로만 확인했다.

## 확인하지 못한 항목

- Hassan et al.의 ICSE 2026 판본: 목록만 확인, 본문 미열람.
- Kiro 제품 동작: IDE에 종속돼 직접 실행하지 않았다(SDD Tools 자료와 같다).
- Feathers 2004년 책: 미열람.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]]
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield and Architecture Decisions]]
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]
- [[ko/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]]
