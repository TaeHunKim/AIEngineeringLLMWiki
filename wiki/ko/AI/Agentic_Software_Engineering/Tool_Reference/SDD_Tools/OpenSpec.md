---
order: 4
title: OpenSpec
---

# OpenSpec

OpenSpec은 AI coding assistant를 위한 spec 기반 개발 도구다. 핵심 구조는 두 영역으로 나뉜다. `openspec/specs/`는 시스템이 지금 어떻게 동작하는지를 담고, `openspec/changes/<id>/`는 아직 병합되지 않은 변경 제안을 담는다. 변경이 끝나면 delta를 spec에 병합하고 변경 폴더를 보관한다.

확인일: 2026-12-21.

## 근거

| 항목         | 값                                                                         |
| ------------ | -------------------------------------------------------------------------- |
| 저장소       | https://github.com/Fission-AI/OpenSpec (MIT)                               |
| 읽은 commit  | `b63cc4fb9a9c57b3685d2189113107eefca8ffcb` (2026-12-19)                    |
| 최신 release | v2.4.1 (2026-12-12)                                                        |
| 문서         | commit 안의 docs/concepts.md, docs/commands.md, docs/cli.md                |
| 설치         | npm `@fission-ai/openspec` (Node.js 22.20.0 이상), Homebrew, 설치 스크립트 |

실행 여부: `openspec init`은 `npx -y @fission-ai/openspec@2.4.1`로 임시 디렉터리에서 실행했다(종료 코드 0). `new change`, `validate`, `archive --yes`는 LLM 없이 직접 실행했고 모두 종료 코드 0이었다. slash command를 agent에서 실행한 것은 직접 미실행이며 공식 문서 기준이다.

## 두 영역의 구조

```text
openspec/
├── specs/                        # 현재 동작 (source of truth)
│   └── auth/spec.md
└── changes/
    ├── add-2fa/                  # 진행 중인 변경
    │   ├── proposal.md           # 왜, 무엇을
    │   ├── design.md             # 어떻게
    │   ├── tasks.md              # 구현 체크리스트
    │   ├── .openspec.yaml        # 선택: 메타데이터
    │   └── specs/auth/spec.md    # delta
    └── archive/
        └── 2025-01-24-add-2fa/   # 병합 후 보관 (공식 문서의 예시 경로)
```

## 변경(change)의 산출물

- `proposal.md`: 의도, 범위(포함과 제외), 접근 방향.
- `specs/<capability>/spec.md`: delta. 기존 spec 대비 바뀌는 부분만 적는다.
- `design.md`: 기술 접근과 결정 기록.
- `tasks.md`: 체크박스 작업. 공식 문서는 각 작업을 어떻게 검증할지 적고, 필요한 테스트와 문서는 그 작업 묶음 안에 넣으라고 권한다.
- `.openspec.yaml`: 선택 메타데이터. `skip_specs: true`(delta가 없는 변경임을 명시), `retire_capabilities` 같은 키를 둔다.

공식 문서는 proposal → {specs, design} → tasks의 의존 관계를 설명하지만, 작성 순서를 강제하지는 않는다고 적는다.

## Delta 섹션

| 섹션                       | 의미                 | archive 시 동작                                           |
| -------------------------- | -------------------- | --------------------------------------------------------- |
| `## ADDED Requirements`    | 새 동작              | 메인 spec에 추가                                          |
| `## MODIFIED Requirements` | 바뀐 동작            | 기존 requirement를 교체                                   |
| `## REMOVED Requirements`  | 폐기된 동작          | 메인 spec에서 삭제                                        |
| `## Purpose`               | 새 capability의 목적 | 새 spec을 만들 때 Purpose로 사용. spec이 이미 있으면 무시 |

검증 메시지에는 `RENAMED Requirements` 헤더도 나온다. 공식 명세 표에는 없는 항목이다.

### MODIFIED 주의

공식 문서는 MODIFIED를 "기존 requirement를 교체한다"로 설명한다. 실험에서는 MODIFIED 블록에 requirement 제목, 본문, scenario를 모두 담았다. archive 후 메인 spec의 같은 requirement 블록이 그 내용으로 통째로 바뀌었다. 따라서 바뀐 문장 한 줄만 담으면 나머지 본문과 scenario가 보존된다고 가정하지 않는다. 일부만 담았을 때의 동작은 실험하지 않았다(미확인).

실험 세부는 다음과 같다.

- 메인 spec: `Session Expiration`, 30분, scenario 하나.
- delta: 같은 제목의 `## MODIFIED Requirements`, 15분, scenario 하나(15분 기준).
- `openspec validate add-demo`: 종료 코드 0, "Change 'add-demo' is valid".
- `openspec archive add-demo --yes`: 종료 코드 0, 요약에 "~ 1 modified".
- 결과: 메인 spec에서 30분이 15분으로, scenario도 15분 기준으로 교체.

## 검증과 archive

- `openspec validate <id>`: 변경에 delta가 하나도 없으면 실패한다. delta가 없는 변경(리팩터링, 도구 설정, 문서)은 `skip_specs: true`를 선언한다. 각 requirement에는 `#### Scenario:` 블록이 하나 이상 있어야 한다.
- `openspec archive <id> --yes`: delta를 spec에 병합하고 폴더를 `changes/archive/YYYY-MM-DD-<id>/`로 옮긴다. `--yes`는 프롬프트에 응답할 사람이 없는 agent나 CI 실행에 필요하다. `--skip-specs`는 해당 실행에서만 spec 갱신을 건너뛴다. `--no-validate`는 검증을 생략하며, 이때 capability 폐기도 일어나지 않는다.
- 명령 참조는 검증 결과에 따른 capability 폐기(retire) 흐름도 설명한다(직접 실험하지 않음).

## Brownfield 변경 관리

공식 문서는 spec을 `auth/`, `payments/`처럼 기능 영역 단위로 나누고, 변경 하나를 폴더 하나로 묶는다. 여러 변경이 같은 spec 파일을 건드려도 서로 다른 requirement를 수정하면 충돌하지 않는다고 설명한다. 기존 시스템의 변경은 delta로 바뀌는 부분만 적으므로 리뷰 범위가 좁아진다.

## agent 중립 명령

명령 표기는 도구 유형에 따라 다르다(명령 참조, 2026-12-21 확인, 예시).

| 도구 유형                                             | 표기 예             |
| ----------------------------------------------------- | ------------------- |
| 명령 파일을 쓰는 도구 (Claude Code, Gemini CLI 등)    | `/opsx:propose`     |
| 하이픈 명령 파일을 쓰는 도구 (Cursor, Copilot IDE 등) | `/opsx-propose`     |
| skill만 쓰는 도구                                     | `/openspec-propose` |
| Codex CLI                                             | `$openspec-propose` |

기본 프로필(`core`)은 propose, explore, apply, update, sync, archive를 제공한다. expanded 프로필은 new, continue, ff, verify, bulk-archive, onboard를 더한다. 공식 명령 참조는 `/opsx:*`를 정식 이름으로 쓰고, README와 skill 이름은 `/openspec-*`를 쓴다. 한 문서 안에서도 표기가 섞이므로, `openspec init`이 출력한 안내를 기준으로 삼는다.

## init 산출물 (직접 실행, commit b63cc4f, v2.4.1)

실행 명령: 빈 임시 디렉터리에서 `openspec init . --tools claude,codex --scope project --no-animation`. 종료 코드 0. 심볼릭 링크를 제외한 생성 파일은 14개다.

```text
.agents/skills/.openspec-target
.agents/skills/openspec/SKILL.md
.agents/skills/openspec/references/answers.md
.agents/skills/openspec/references/project-config.md
.agents/skills/openspec/references/where-things-stand.md
.agents/skills/openspec-apply-change/SKILL.md
.agents/skills/openspec-archive-change/SKILL.md
.agents/skills/openspec-explore/SKILL.md
.agents/skills/openspec-propose/SKILL.md
.agents/skills/openspec-sync-specs/SKILL.md
.agents/skills/openspec-update-change/SKILL.md
.claude/skills/*                 -> ../../.agents/skills/* (심볼릭 링크 7개)
openspec/config.yaml
openspec/changes/archive/.gitkeep
openspec/specs/.gitkeep
```

`.claude/skills/` 항목은 모두 `.agents/skills/` 아래 디렉터리로 가는 심볼릭 링크였다. `--scope project`는 `openspec/config.yaml`에 `skillsScope: project`를 기록했다.

## 한계

- 명령 표기는 도구와 버전에 따라 다르다.
- Stores(여러 저장소에 걸친 spec 공유)는 공식 문서에서 beta로 표기된다.
- MODIFIED 교체 방식은 전체 requirement를 담은 경우만 실험했다. 부분 교체 동작은 미확인이다.
- agent에서 slash command를 실행해 산출물을 만드는 과정은 직접 미실행이다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: 원칙과 판단 기준
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: 도구 비교

## 출처

- OpenSpec 저장소 README, docs/concepts.md, docs/commands.md, docs/cli.md (commit b63cc4fb9a9c57b3685d2189113107eefca8ffcb)
- https://github.com/Fission-AI/OpenSpec/blob/b63cc4fb9a9c57b3685d2189113107eefca8ffcb/schemas/spec-driven/schema.yaml
