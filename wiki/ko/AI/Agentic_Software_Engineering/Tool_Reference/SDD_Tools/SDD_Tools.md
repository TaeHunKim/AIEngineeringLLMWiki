---
order: 2
title: SDD Tools
---

# SDD Tools (SDD 도구)

Spec-Driven Development(SDD)를 지원하는 도구는 같은 목적을 서로 다른 파일 구조와 명령으로 구현한다. 이 문서는 도구를 비교하기 전에 공통 산출물 모델을 정리하고, 도구별 차이를 확인일과 함께 표로 보인다. SDD의 원칙은 [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]에서 다룬다.

## 근거 범위

- 확인일: 2026-12-21.
- 개별 문서: [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/GitHub_Spec_Kit|GitHub Spec Kit]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Kiro_Specs|Kiro Specs]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/OpenSpec|OpenSpec]]. 1차 자료가 확인된 기타 접근법은 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Other_SDD_Approaches|Other SDD Approaches]]에 둔다.
- 실행 검증 범위: Spec Kit의 `init`, OpenSpec의 `init`과 `new change`·`validate`·`archive`는 임시 디렉터리에서 직접 실행했다. 나머지 명령과 Kiro는 공식 문서 기준이다.

## 공통 산출물 모델

| 산출물    | 역할                                   | 도구별 대응                                                                                                                                                              |
| --------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 원칙 문서 | 프로젝트 전역 규칙을 한 곳에 둔다      | Spec Kit: `.specify/memory/constitution.md`. Kiro: steering 파일(`.kiro/steering/`)로 대응한다고 볼 수 있음(해석). OpenSpec: 동등 파일 미확인                            |
| spec      | 시스템이 외부에서 관찰하는 동작의 계약 | Spec Kit: 기능별 spec 문서(템플릿 기준, 파일명 미확인). OpenSpec: `openspec/specs/<capability>/spec.md`. Kiro: `requirements.md`(Feature Spec), `bugfix.md`(Bugfix Spec) |
| design    | 기술 접근과 구조 결정                  | Spec Kit: plan 단계 산출물(템플릿 확인, 출력 파일명 미확인). OpenSpec: `design.md`. Kiro: `design.md`                                                                    |
| tasks     | 구현 단위와 완료 상태                  | Spec Kit: `tasks.md`. OpenSpec: `tasks.md`. Kiro: `tasks.md`                                                                                                             |
| delta     | 기존 spec에 대한 추가·수정·삭제        | OpenSpec: `changes/<id>/specs/`의 ADDED·MODIFIED·REMOVED. Spec Kit과 Kiro: 해당 형식 미확인                                                                              |
| archive   | 완료된 변경을 보존하고 spec에 병합     | OpenSpec: `changes/archive/YYYY-MM-DD-<id>/`와 delta 병합. Spec Kit과 Kiro: 미확인                                                                                       |

## 도구 비교

| 도구            | 산출물 트리                                                                                                                                                                               | 작성 순서                                                                                                                                                                                | 지원 agent                                                                                    | brownfield 지원                                                                                    | 검증·수렴 장치                                                                                                                                         | 확장 지점                                                                                                                                    | 라이선스·운영 형태                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| GitHub Spec Kit | `.specify/`(memory, templates, scripts, workflows, integrations), `.github/skills/speckit-*/SKILL.md` 9개, 기능별 `specs/<NNN>-<name>/`(스크립트 읽기 기준). (12-21 확인, init 직접 실행) | constitution → specify → clarify(선택) → plan → checklist(선택) → tasks → analyze(선택) → implement → converge. (12-21 확인, 공식 문서 기준)                                             | integrations 항목 44개(보조 항목 포함), README 예시는 Copilot. (12-21 확인, commit ef49c03)   | existing-projects how-to 문서 존재, 절차 상세 미확인. (12-21 확인)                                 | checklist(요구 품질), analyze(산출물 일관성), converge(agent의 자기 점검 후 tasks 추가). (12-21 확인)                                                  | extension, preset, workflow와 overlay, workflow step, bundle, catalog. (12-21 확인)                                                          | MIT, 오픈소스, `uv tool install specify-cli`로 설치하는 CLI. (12-21 확인)                 |
| OpenSpec        | `openspec/specs/`, `openspec/changes/<id>/`(proposal, design, tasks, specs/ delta, 선택적 `.openspec.yaml`), `openspec/changes/archive/`. (12-21 확인, init·archive 직접 실행)            | 고정 순서 없음. 의존 관계는 proposal → specs → design → tasks. (12-21 확인, 공식 문서 기준)                                                                                              | README 기준 30개 이상 도구, init 도구 목록으로 확인. (12-21 확인)                             | delta 구조가 기존 spec 수정을 기본 단위로 다룸. (12-21 확인)                                       | `openspec validate`(delta와 scenario 구조), archive 시 delta 병합, `/opsx:verify`(expanded 프로필). (12-21 확인, validate·archive 직접 실행)           | schema(`openspec/schemas/`, `schema init`·`fork`·`validate`), profile core·custom, 도구별 skill 생성. (12-21 확인)                           | MIT, 오픈소스. npm·Homebrew·설치 스크립트로 설치. Stores 기능은 beta로 표기. (12-21 확인) |
| Kiro            | 기능·버그 spec 파일(`requirements.md` 또는 `bugfix.md`, `design.md`, `tasks.md`), steering `.kiro/steering/`와 `~/.kiro/steering/`. spec 폴더 경로 미확인. (공식 문서 기준, 직접 미실행)  | Requirements-First(요구사항 → 설계 → 작업), Design-First(설계 → 요구사항 → 작업), Bugfix(분석 → 설계 → 작업), Quick Spec(승인 게이트 없이 세 산출물 생성). (공식 문서 기준, 직접 미실행) | Kiro 제품(IDE, CLI, Web, Mobile)에 한정. 다른 agent용 명령 제공 여부 미확인. (공식 문서 기준) | Bugfix Spec(현재·기대·보존 동작 분리), Design-First(기존 설계 이식). (공식 문서 기준, 직접 미실행) | EARS 요구사항, property-based test(correctness 기능은 IDE만), Analyze Requirements(IDE, CLI), hooks의 PreToolUse 게이트. (공식 문서 기준, 직접 미실행) | steering(workspace·global, inclusion mode), hooks(이벤트 트리거, shell 또는 agent prompt), MCP, custom agents. (공식 문서 기준, 직접 미실행) | 제품 라이선스 미확인. IDE 중심 제품. (공식 문서 기준)                                     |

## 선택 기준

아래 표는 공식 기능 서술에 근거한 판단 기준이며, 도구의 우열을 증명하지 않는다.

| 상황                                                                      | 우선 검토                                                                   | 근거와 주의                                                                                    |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 기존 코드베이스의 작은 변경이나 버그                                      | 도구 없이 시작: 재현 절차와 기대 동작을 한 문단으로 적고 회귀 테스트를 추가 | 산출물이 많은 방식은 작은 변경에서 문서 비용이 크다. Kiro Bugfix Spec은 세 문서를 만든다       |
| 기존 시스템에 기능을 추가하며 변경 범위를 관리                            | OpenSpec                                                                    | delta로 현재 동작과 변경을 분리하고, validate와 archive로 병합 흐름을 가진다                   |
| 신규 제품을 원칙, 명세, 계획, 작업 순으로 처음부터 설계                   | GitHub Spec Kit                                                             | constitution과 단계별 명령, 템플릿이 전 과정을 덮는다. 단계가 많아 문서량이 늘어난다           |
| 한 IDE 안에서 요구사항, 설계, 버그 수정을 함께 다루고 agent를 바꾸지 않음 | Kiro                                                                        | 워크플로가 제품 안에 통합되어 있다. 직접 실행하지 않았고 라이선스는 미확인이다                 |
| 여러 coding agent를 번갈아 쓰는 팀                                        | OpenSpec 또는 GitHub Spec Kit                                               | 두 도구 모두 여러 agent 통합을 문서화한다(OpenSpec 30개 이상, Spec Kit integrations 44개 항목) |
| 여러 저장소에 걸친 공유 spec                                              | OpenSpec Stores(beta) 검토                                                  | 공식 문서 기준. beta 기능이다                                                                  |
| 소규모 팀, 문서량 허용치가 낮음                                           | OpenSpec의 Lite 방식 또는 도구 없이 `specs/` 폴더                           | OpenSpec 공식 문서는 짧은 requirement와 acceptance check를 기본으로 권한다                     |

## 도구 없이 하는 SDD (기준선)

도구를 도입하지 않아도 같은 목적을 달성할 수 있다. 가장 작은 구성은 다음 세 가지다. 이 구성은 패턴이며, 도구 대비 검증 효과는 측정되지 않았다(미확인).

- 저장소의 `specs/<기능>/` 폴더: `spec.md`(동작 계약과 시나리오), `plan.md`(설계 결정), `tasks.md`(구현 체크리스트).
- 루트의 `AGENTS.md`: 빌드·테스트 명령, 코드 규칙, 명세 위치를 적는다. Kiro 공식 문서는 steering 지원 표에 AGENTS.md를 포함한다(공식 문서 기준).
- 테스트: 시나리오를 실행 가능한 테스트로 옮긴다. 명세가 맞는지는 이 테스트가 통과하는지로 확인한다.

## 공통 한계

- 도구별 결함 감소, 품질, 시간 절감을 같은 조건에서 비교한 통제 실험을 찾지 못했다. 이 문서는 도구 간 우열을 결론 내리지 않는다.
- 명령 이름과 산출물 경로는 버전과 agent에 따라 다르다. Spec Kit은 `/speckit-*`와 `/speckit.*` 표기가, OpenSpec은 `/opsx:*`와 `/openspec-*` 표기가 공식 문서 안에서 섞여 쓰인다.
- Kiro는 직접 실행하지 않았다. 기능 도입일(2026-02-18)과 페이지 갱신(2026-08-04) 이전의 비교 자료는 현재 기능과 다를 수 있다.
- 웹 문서 중 버전이 고정되지 않은 것이 많다. 이 경우 commit이 있는 자료(README, docs의 Markdown)를 우선 인용한다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]
