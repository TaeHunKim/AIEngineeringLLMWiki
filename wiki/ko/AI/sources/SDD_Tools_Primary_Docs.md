---
aliases:
  - ai/sources/sdd_tools_primary_docs
---

# SDD Tools Primary Docs

## 메타데이터

- **파일명**: 해당 없음 (웹 문서와 저장소)
- **저자**: 각 프로젝트 공식 저장소와 공식 문서 (GitHub Spec Kit, Fission-AI OpenSpec, Kiro, BMAD-METHOD)
- **발행 시점**: 2025-09-02 (Spec Kit 발표 글), 2026-02-18 (Kiro Design-First·Bugfix 도입). 저장소는 commit 기준
- **자료 유형**: 공식 문서·오픈소스 프로젝트
- **관련 분야**: Agentic Software Engineering
- **확인일**: 2026-12-21
- **주제**: Spec-Driven Development 도구의 1차 자료 목록과 확인 범위

## 요약

Spec Kit, OpenSpec, Kiro, BMAD-METHOD의 공식 문서와 저장소를 읽은 기록이다. commit이 있는 자료는 commit으로, 웹 문서는 확인일과 페이지 갱신 표시로 기록한다. 직접 실행한 명령은 임시 디렉터리에서 LLM 없이 수행한 것만이다.

## 자료 목록

| 도구                        | 1차 자료 URL                                                                                                            | 읽은 버전·commit                                                             | 확인일     | 실행 여부                                                                             | 한계                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| GitHub Spec Kit (저장소)    | https://github.com/github/spec-kit                                                                                      | commit ef49c03881f773da55019f50bc41156a6334ec43 (2026-12-17), release v1.5.1 | 2026-12-21 | `specify init` 직접 실행, 종료 코드 0, 생성 파일 30개                                 | agent의 slash command 실행 미실행                       |
| GitHub Spec Kit (발표 글)   | https://github.blog/developer-skills/github/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ | 2025-09-02 게시 글                                                           | 2026-12-21 | 해당 없음                                                                             | 발표 당시의 네 단계 구성이며 현재 명령과 다르다         |
| GitHub Spec Kit (명령 참조) | https://github.github.io/spec-kit/reference/agentic-sdd.html                                                            | 웹 페이지, 버전 미지정                                                       | 2026-12-21 | 해당 없음                                                                             | commit을 고정할 수 없다                                 |
| OpenSpec (저장소)           | https://github.com/Fission-AI/OpenSpec                                                                                  | commit b63cc4fb9a9c57b3685d2189113107eefca8ffcb (2026-12-19), release v2.4.1 | 2026-12-21 | `init` 직접 실행, `new change`·`validate`·`archive --yes` 직접 실행(모두 종료 코드 0) | slash command 실행 미실행, 명령 표기가 문서 안에서 섞임 |
| Kiro 공식 문서              | https://kiro.dev/docs/specs/ (feature-specs, requirements-first, tech-design-first, bugfix-specs, steering, hooks)      | 웹 페이지, bugfix 페이지 "Page updated: August 4, 2026"                      | 2026-12-21 | 공식 문서 기준, 직접 미실행(IDE 종속)                                                 | 버전 고정 없음, 플랜과 가격은 기재하지 않음             |
| Kiro 도입 시점              | https://kiro.dev/blog/specs-bugfix-and-design-first/ , https://kiro.dev/changelog/ide/0-10/                             | 2026-02-18 게시 (두 페이지 날짜 일치)                                        | 2026-12-21 | 해당 없음                                                                             | 공식 페이지의 날짜 기준                                 |
| BMAD-METHOD (저장소)        | https://github.com/bmad-code-org/BMAD-METHOD                                                                            | commit 466d3822ba28eeff215d08a52500b2aa4df06cf3 (2026-12-13), release v7.2.1 | 2026-12-21 | 미실행                                                                                | 라이선스 API 판정은 NOASSERTION, README는 MIT로 표기    |
| BMAD-METHOD (문서)          | https://docs.bmad-method.org/start/how-bmad-works/                                                                      | 웹 페이지, 버전 미지정                                                       | 2026-12-21 | 해당 없음                                                                             | commit을 고정할 수 없다                                 |

## 제외한 후보

- Tessl: 공식 문서에서 SDD 산출물과 명령을 확인하지 못했다.
- GitHub Copilot의 plan·spec 모드: 시도한 공식 문서 URL이 404였다.
- Cursor의 plan 모드: 응답한 페이지가 다른 제품의 문서여서 근거로 쓰지 않았다.

## 한계

- 확인 범위는 2026-12-21 기준이다. 웹 문서는 이후 바뀔 수 있다.
- Kiro와 IDE 중심 제품은 직접 실행하지 않았다.
- 이 자료 목록은 도구 간 품질의 우열을 판단하지 않는다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]
- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
