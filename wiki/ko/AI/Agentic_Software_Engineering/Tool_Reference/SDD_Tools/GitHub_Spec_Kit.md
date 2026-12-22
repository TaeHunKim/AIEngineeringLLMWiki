---
order: 1
title: GitHub Spec Kit
---

# GitHub Spec Kit

GitHub Spec Kit은 coding agent에 구조화된 절차, 재사용 가능한 템플릿, 기록 가능한 산출물을 제공하는 오픈소스 툴킷이다. `specify` CLI가 프로젝트에 템플릿과 agent별 명령 파일을 설치하고, agent 채팅 안에서 `constitution → specify → plan → tasks → implement → converge` 흐름을 실행한다.

확인일: 2026-12-21.

## 근거와 읽은 버전

| 항목         | 값                                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 저장소       | https://github.com/github/spec-kit (MIT)                                                                                                  |
| 읽은 commit  | `ef49c03881f773da55019f50bc41156a6334ec43` (2026-12-17)                                                                                   |
| 최신 release | v1.5.1 (2026-12-15). 읽은 commit의 skill 메타데이터는 1.5.2.dev0                                                                          |
| README       | 위 commit의 README.md                                                                                                                     |
| 명령 참조    | https://github.github.io/spec-kit/reference/agentic-sdd.html (웹 페이지, commit 미지정)                                                   |
| 발표 글      | https://github.blog/developer-skills/github/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ (2025-09-02 게시) |
| 설치 문서    | https://github.github.io/spec-kit/installation.html                                                                                       |

실행 여부: `specify init`은 임시 디렉터리에서 직접 실행했다(종료 코드 0). slash command 실행은 agent와 LLM이 필요해 직접 미실행이며 공식 문서 기준이다.

## 발표 글과 현재 구성

2025-09-02 발표 글은 Specify, Plan, Tasks, Implement의 네 단계로 설명했다. 현재 README와 명령 참조는 여기에 clarify, checklist, analyze, converge를 더하고, bug fixing과 idea assessment를 독립 진입점으로 제공한다. 발표 당시의 명령 구조를 현재 명령의 근거로 쓰지 않는다.

## 구성 요소

- **`specify` CLI**: `uv tool install specify-cli`로 설치하고 `specify init`으로 프로젝트를 초기화한다. 공식 문서는 Python 3.11 이상과 uv를 요구한다.
- **constitution**: 프로젝트 원칙이다. `.specify/memory/constitution.md`에 있으며 `/speckit-constitution`으로 만들거나 갱신한다. 명령 참조는 의존 템플릿을 함께 맞춘다고 설명한다.
- **템플릿**: `.specify/templates/`에 constitution, spec, plan, tasks, checklist 템플릿이 있다.
- **slash command 흐름**: 명령 참조가 제시하는 순서는 constitution → specify → clarify → plan → checklist → tasks → analyze → implement → converge다. 명령 참조는 specify만 plan 전에 필수라고 설명하고, clarify·checklist·analyze는 선택 품질 게이트다.
- **integration**: agent별 설치 모듈이다. 저장소의 `src/specify_cli/integrations/` 아래에 항목이 있다.

## 명령 역할

| 명령         | 역할                                | 쓰기 범위 (명령 참조 기준)                        |
| ------------ | ----------------------------------- | ------------------------------------------------- |
| constitution | 원칙 작성·갱신                      | 원칙 문서와 의존 템플릿                           |
| specify      | 사용자 관점의 요구사항과 user story | 기능 spec (필요 시 요구 품질 체크리스트)          |
| plan         | 기술 구현 계획                      | plan 산출물                                       |
| tasks        | 실행 가능한 작업 분해               | `tasks.md`                                        |
| implement    | `tasks.md` 실행                     | 코드와 작업 상태. 체크리스트 표시는 변경하지 않음 |
| converge     | 구현을 spec·plan·tasks와 대조       | `tasks.md`에 새 작업만 추가(append-only)          |

## converge의 의미

명령 참조에 따르면 converge는 spec, plan, tasks에 비추어 빠진 작업이 없는지 **점검**한다. 코드와 파일을 수정하거나 삭제하지 않고, 쓸 수 있는 것은 `tasks.md`의 Convergence 섹션에 추가되는 작업뿐이다. 결과는 `Converged`(tasks.md 변경 없음)이거나 작업 추가다. 작업이 추가되면 implement를 다시 실행하고 converge를 반복한다.

따라서 `Converged`는 agent가 자기 점검에서 공백을 찾지 못했다는 뜻이다. 독립된 합격 판정이 아니므로, 테스트 결과나 리뷰 같은 외부 증거를 대신하지 않는다(해석).

## 기능 단위 디렉터리와 브랜치

`.specify/scripts/bash/create-new-feature.sh`를 읽은 결과, 기능마다 저장소 루트의 `specs/` 아래에 `<번호>-<짧은 이름>` 디렉터리를 만든다. 번호는 기존 디렉터리를 기준으로 계산하며 생성한 이름은 길이 제한에 맞춰진다. 이 스크립트는 기능 디렉터리와 spec을 준비한다. Git 브랜치 생성은 선택적 Git extension의 별도 스크립트가 맡는다. 스크립트는 읽기만 했고 실행하지 않았다(직접 미실행).

## 초기화 산출물 (직접 실행, commit ef49c03)

실행 명령: 빈 임시 디렉터리에서 `uvx --from git+https://github.com/github/spec-kit@ef49c03881f773da55019f50bc41156a6334ec43 specify init . --integration copilot --non-interactive --force`. 종료 코드 0, 생성 파일 30개.

```text
.github/skills/speckit-analyze/SKILL.md
.github/skills/speckit-checklist/SKILL.md
.github/skills/speckit-clarify/SKILL.md
.github/skills/speckit-constitution/SKILL.md
.github/skills/speckit-converge/SKILL.md
.github/skills/speckit-implement/SKILL.md
.github/skills/speckit-plan/SKILL.md
.github/skills/speckit-specify/SKILL.md
.github/skills/speckit-tasks/SKILL.md
.specify/.gitignore
.specify/init-options.json
.specify/integration.json
.specify/integrations/copilot.manifest.json
.specify/integrations/speckit.manifest.json
.specify/memory/.constitution-template.json
.specify/memory/constitution.md
.specify/scripts/bash/check-prerequisites.sh
.specify/scripts/bash/common.sh
.specify/scripts/bash/create-new-feature.sh
.specify/scripts/bash/markdown_sections.py
.specify/scripts/bash/resolve-template.sh
.specify/scripts/bash/setup-plan.sh
.specify/scripts/bash/setup-tasks.sh
.specify/templates/checklist-template.md
.specify/templates/constitution-template.md
.specify/templates/plan-template.md
.specify/templates/spec-template.md
.specify/templates/tasks-template.md
.specify/workflows/speckit/workflow.yml
.specify/workflows/workflow-registry.json
```

## agent 명령 표기

명령 참조는 `/speckit.*`로 표기하고, Copilot의 기본 skills 모드는 `/speckit-*`, Codex와 ZCode는 `$speckit-*`, Kimi는 `/skill:speckit-*`를 쓴다고 설명한다. `init --integration-options="--skills"`로 skills 모드를 고를 수 있는 agent도 있다. 표기는 agent와 버전에 따라 다르므로, 실제 명령은 `specify init`이 만든 파일을 기준으로 확인한다.

## 지원 agent

`src/specify_cli/integrations/` 아래 항목은 44개다(catalog, none 같은 보조 항목 포함). README 예시는 GitHub Copilot이다. 지원 agent의 정확한 목록과 각 agent의 명령 형식은 integrations 문서(https://github.github.io/spec-kit/integrations/index.html)에서 확인한다. 이 목록 페이지는 열어 보지 않았다(미확인).

## 확장 지점

- **extension**: 명령을 추가한다. 예: `specify extension add bug`(bug fixing), `specify extension add assess`(idea assessment).
- **preset**: 템플릿과 용어를 조정한다. 예: 규제 추적성 요구를 plan에 넣기.
- **workflow, workflow overlay, workflow step**: 명령과 검사를 자동화하고, 설치된 workflow를 포크 없이 수정한다.
- **bundle, catalog**: 구성 묶음과 커뮤니티 목록. README는 카탈로그 등재가 감사나 보증이 아니므로 설치 전 소스 코드를 검토하라고 적는다.

## 한계

- 명령 표기와 산출물 구조가 버전과 agent에 따라 다르다.
- 직접 실행한 것은 `init`에 한정된다. `implement`와 `converge`가 실제 코드에 미치는 영향은 확인하지 않았다.
- 기능 단위 디렉터리의 번호 부여와 브랜치 계산은 스크립트 읽기 기준이다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: 원칙과 판단 기준
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: 도구 비교

## 출처

- GitHub Spec Kit README (commit ef49c03881f773da55019f50bc41156a6334ec43)
- GitHub Blog, Spec-driven development with AI: Get started with a new open source toolkit (2025-09-02)
- Spec Kit 명령 참조, https://github.github.io/spec-kit/reference/agentic-sdd.html
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/scripts/bash/create-new-feature.sh
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/scripts/bash/setup-plan.sh
- https://github.com/github/spec-kit/blob/ef49c03881f773da55019f50bc41156a6334ec43/extensions/git/scripts/bash/create-new-feature-branch.sh
