---
order: 2
---

# Change Security and Zero Trust (변경 보안과 제로 트러스트)

## 개요

에이전트가 만든 변경이 main에 닿는 경로에는 두 종류의 위험이 있다. 하나는 에이전트가 읽는 입력(이슈, 외부 PR, 댓글, 지침 파일)이 에이전트의 행동을 바꾸는 위험이고, 다른 하나는 에이전트나 자동화 단계가 가진 권한이 필요 이상으로 넓은 위험이다. 이 문서는 변경을 심사할 때 무엇을 먼저 보는지, 자동 실행 주체의 권한을 어떻게 제한하는지, 제품마다 다른 권한 규칙을 어떻게 옮겨 시험하는지를 다룬다. 인젝션 탐지, hook, 샌드박스 같은 메커니즘은 참조 문서에 맡기고, 여기서는 변경 심사의 순서와 권한 경계의 결정을 다룬다.

## 핵심 개념

### 1. 비신뢰 입력의 심사

다음 입력은 변경 내용을 보기 전에 신뢰 수준부터 분류한다.

- 외부 기여자의 PR과 포크 PR
- 외부 행위자가 작성할 수 있는 이슈 본문과 댓글
- 에이전트가 읽는 지침 파일과 설정 (CLAUDE.md, AGENTS.md, skill, `.claude/`)
- 의존성 목록의 변경 (lockfile, 패키지 매니페스트)

Kaggle Day 4는 저장소 안에 숨은 지시가 권한을 가진 에이전트를 confused deputy로 만들 수 있다고 설명한다 [1, p.18]. Zero-width 문자나 homoglyph로 숨긴 페이로드가 사람의 리뷰를 통과할 수 있다는 점도 지적한다 [1, p.21]. 존재하지 않는 패키지 이름을 에이전트가 만들어 내고, 공격자가 그 이름으로 악성 패키지를 올리는 slopsquatting은 [1, p.14]에서 다룬다.

### 2. 변경 유형별 심사 우선순위

| 변경 유형                                     | 먼저 볼 것                                 | 이유                                            |
| --------------------------------------------- | ------------------------------------------ | ----------------------------------------------- |
| lockfile, 의존성 추가                         | 새 패키지의 출처, 버전 고정, 설치 스크립트 | slopsquatting과 자동 설치 [1, p.14]             |
| 설치, 빌드 스크립트 (postinstall, build hook) | 실행되는 명령과 네트워크 호출              | 리뷰 없이 실행되는 코드                         |
| CI workflow와 권한 블록                       | permissions, secrets 접근, 트리거 이벤트   | 권한 확대의 영향이 가장 크다                    |
| 에이전트 지침과 설정 파일                     | 허용 도구, 권한 규칙, hook 등록            | 다음 실행의 행동을 바꾼다                       |
| 인증과 권한 로직                              | 기본 거부 여부, 서버 측 검사               | 클라이언트 측에 권한 판단을 두는 문제 [1, p.16] |

### 3. Vibe Diff와 사람 승인

Kaggle Day 4는 단순 승인과 거부 버튼이 확인 피로를 만들고, 사람이 이해하지 못한 코드를 승인하게 만든다고 본다. 그래서 고위험 행동 전에 생성된 코드를 평이한 언어로 요약하는 "Vibe Diff"를 제안한다. 요약은 모호한 의도가 실행 단계에 어떻게 대응하는지 보여준다 [1, pp.19–20]. 같은 자료는 물리 보안 키로 승인하는 하드웨어 MFA도 권고한다 [1, p.20]. 이 두 장치는 Kaggle 저자들의 권고이며 표준 관행으로 제시되지 않는다. 승인 지점을 어디에 둘지는 [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]에서 다룬다.

### 4. 자동화 에이전트의 GitHub Action 권한

GitHub Action으로 에이전트를 실행하면 실행 주체, 체크아웃 대상, 후속 step의 상태가 보안 경계가 된다.

- **실행 주체 제한.** Claude Code action은 이벤트를 일으킨 actor에게 저장소 write 권한이 있어야 실행되며, 포크에서 온 실행은 `allow_fork_prs`가 켜져 있지 않으면 건너뛴다 [2]. Codex action은 기본적으로 write 권한이 있는 사용자만 실행할 수 있다 [3].
- **base 기준 설정 복원.** Claude Code action은 PR 컨텍스트에서 실행 전에 `.claude/`, `CLAUDE.md`, `.mcp.json` 같은 설정 경로를 PR base 브랜치의 버전으로 되돌린다. PR이 바꾼 버전은 `.claude-pr/`에 참고용으로만 남는다 [2]. PR이 에이전트 설정을 고쳐 자신의 권한을 넓히는 경로를 막는 장치다.
- **pull_request_target의 주의.** Claude Code action 문서는 `pull_request_target`과 `workflow_run`이 base 저장소의 secrets로 실행된다고 설명한다. PR head를 워크스페이스에 체크아웃하면 action과 Claude가 그 체크아웃을 작업 디렉터리로 쓴다 [2]. 즉 신뢰할 수 없는 코드가 secrets가 있는 맥락에서 실행될 수 있다.
- **후속 step의 상태 상속.** Codex action 예제는 checkout에 `persist-credentials: false`를 두고, `id-token: write`는 Codex job에만 부여한다. 피드백을 게시하는 job은 `issues: write`와 `pull-requests: write`만 받고, 앞 job의 `final_message` output만 전달받는다 [3]. 앞 step이 남긴 credential과 권한을 뒤 step이 물려받지 않도록 job을 나눈 구조다.
- **실행 권한 자체.** Codex GitHub Action 문서는 GitHub 호스팅 러너에서 Codex가 넓은 접근 권한을 가지며, 제한하지 않으면 그대로 남는다고 설명한다. 기본 `safety-strategy`는 `drop-sudo`다 [4].

검사 상태는 **통과, 실패, 건너뜀, 미실행**을 구분한다. Action이 권한이나 fork 조건으로 건너뛴 경우 성공 상태만으로 리뷰가 실행됐다고 판단하지 않는다. 필수 보안 검토는 실행 증거를 확인하거나 독립적인 필수 통제를 둔다.

Claude Code의 base action README는 이 action이 신뢰 경계를 스스로 강제하지 않으며, 작업 디렉터리와 프롬프트가 신뢰되는지는 호출자가 책임진다고 명시한다 [5].

### 5. 권한 규칙은 제품마다 다르다

같은 "읽기 허용"이라도 제품마다 규칙 우선순위, 기본 모드, 설정 파일 탐색 범위가 다르다. 따라서 권한 정책을 다른 도구로 옮길 때는 설정 문법을 옮기는 것으로 끝나지 않는다. **읽기(read), 편집(edit), 셸(shell), 저장소 밖 경로, 네트워크(network), 푸시(push)** 여섯 축을 각 제품에서 직접 시험해야 한다. 축별 제품 동작은 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]]에서 확인한다. 아래 두 행은 원칙을 보여주는 예시이며 전체 목록이 아니다.

| 축                          | Codex GitHub Action                                                                 | Claude Code GitHub Action                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 셸 (shell)                  | `sandbox` 입력으로 `workspace-write`, `read-only`, `danger-full-access` 중 선택 [4] | `claude_args`의 `--allowedTools "Bash(git:*),Read,Glob,Grep"`처럼 도구 허용 목록으로 지정 [5] |
| 설정 파일 (지침, 설정 경로) | 공식 README에서 PR 컨텍스트의 복원 동작을 확인하지 못했다                           | PR 컨텍스트에서 base 브랜치 버전으로 복원 [2]                                                 |

### 6. 정책 서버 예시 (축약, 가상)

정책 서버를 두면 도구 호출 판정을 한곳에 모을 수 있다. 아래는 개념을 보여주기 위한 축약 예시이며 실제 제품의 문법이 아니다. 실행 검증하지 않았다.

```yaml
# 가상 축약 예시: 도구 호출 판정 규칙 (실제 제품 문법 아님)
default: deny
rules:
  - action: read
    path: "src/**"
    decision: allow
  - action: shell
    command: "npm install *"
    decision: ask # 사람 승인, Vibe Diff 요약 첨부
  - action: edit
    path: ".github/workflows/**"
    decision: ask_with_review # 별도 리뷰어 승인 필요
  - action: push
    branch: "main"
    decision: deny
```

### 저장소 사례: 규칙에서 승인 전 검사까지

table 셀의 wikilink alias pipe를 `\|`로 escape하는 규칙은 작성 지침만으로 강제되지 않는다. 이 저장소의 `npm run lint:wiki` L1은 위반을 탐지하고, 설치된 `pre-commit` hook은 staged `wiki/` 변경이 있을 때 lint 실패 시 commit을 막는다. 로컬 hook은 우회할 수 있으므로 독립적인 서버 측 검사와 구분한다. 에이전트 turn-end gate도 변경 상태에 따라 lint를 실행하지만 환경과 변경 파일의 추적 여부에 영향을 받는다.

GitHub Actions의 `.github/workflows/deploy.yml`은 `main` push와 수동 실행에서 lint를 실행한다. **이 workflow 자체는 pull request 필수 검사가 아니다.** merge 전에 같은 검사를 의무화하려면 별도의 PR workflow와 저장소의 branch protection 또는 ruleset 설정이 필요하다. 리뷰어는 검사 결과와 실제 적용된 저장소 정책을 확인한다.

## 실패 사례와 반례

### 1. 지침 파일을 통한 권한 확대

PR이 `CLAUDE.md`나 `.claude/` 설정에 허용 도구를 추가하면, 다음 자동 실행이 그 설정으로 돌아간다. base 기준 복원이 없으면 사람이 리뷰하기 전에 실행 권한이 바뀐다. 이것은 가상의 시나리오이며, 복원 장치가 이 경로를 막는 이유를 보여준다.

### 2. 클라이언트 측 권한 판단

Kaggle Day 4는 생성된 앱이 API 키, 비밀번호 검증, 세션 플래그를 클라이언트에 두는 경우를 지적한다. 개발자 도구로 값을 읽거나 바꿀 수 있다 [1, p.16]. 에이전트 변경 심사에서는 이 패턴을 인증 로직 변경의 필수 확인 항목으로 둔다.

### 3. 후속 step에 남은 credential

체크아웃 직후 credential이 저장된 상태에서 뒤의 코드 실행 step이 실행되면, 그 step이 저장소에 쓰기 권한으로 push할 수 있다. 가상의 시나리오이며, 체크아웃에 `persist-credentials: false`를 두고 쓰기 권한이 필요한 job을 분리하는 이유가 여기에 있다 [3].

### 4. 반례: 모든 변경에 승인을 요구하는 경우

모든 변경에 승인을 요구하면 승인은 형식이 되고 확인 피로가 생긴다 [1, p.19]. 승인 대상은 고위험 행동으로 좁혀야 한다.

## 산출물 예시

아래는 에이전트 변경 심사에 쓰는 체크리스트의 가상 예시다.

```markdown
## 에이전트 변경 심사 체크리스트 (가상)

- [ ] 입력의 신뢰 수준: 외부 기여, 내부, 봇
- [ ] 의존성 추가 여부, 출처, 버전 고정
- [ ] 설치 스크립트와 빌드 훅의 변경 여부
- [ ] CI 권한 블록과 secrets 접근 변화
- [ ] 에이전트 지침과 설정 파일의 base 대비 diff
- [ ] 고위험 행동의 요약(Vibe Diff) 첨부
- [ ] 제품별 여섯 축 시험 결과 링크
```

## 경계 정리

| 문서                                                                                                                                    | 다루는 것                                 | 이 문서와의 관계                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]                                   | 입력에 숨은 지시를 탐지하고 격리하는 기법 | 이 문서는 입력을 어떤 신뢰 수준으로 심사할지를 다룬다                    |
| [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions_and_Hooks]]                                                  | 도구 호출 권한 규칙과 hook 메커니즘       | 이 문서는 규칙을 팀 정책으로 정하고 제품 사이에서 시험하는 절차를 다룬다 |
| [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                              | 실행 환경의 격리                          | 이 문서는 격리 위에서 CI 권한과 secrets 경계를 다룬다                    |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                          | 승인 지점 설계                            | 이 문서는 승인 대상의 선정과 승인 근거(Vibe Diff)를 다룬다               |
| [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | 리뷰 운영과 merge 책임                    | 이 문서는 리뷰 전에 확인할 보안 경계를 다룬다                            |
| [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool_Reference]]                                                    | 제품별 권한과 설정의 실제 동작            | 제품 사실은 그곳에만 두고, 이 문서는 원칙과 시험 축을 다룬다             |

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review_Security_and_Merge]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]] · [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]]

## 출처

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation" (Kaggle 5-Day Vibe Coding, Day 4), May 2026, pp. 14, 16, 18–21 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (확인일 2026-12-21)
- **[2]** anthropics/claude-code-action, docs/security.md, main 브랜치 — https://github.com/anthropics/claude-code-action/blob/main/docs/security.md (확인일 2026-12-21)
- **[3]** openai/codex-action, README와 보안 개요, main 브랜치 — https://github.com/openai/codex-action and https://github.com/openai/codex-action/security (확인일 2026-12-21)
- **[4]** OpenAI, "Codex GitHub Action" — https://developers.openai.com/codex/github-action.md (확인일 2026-12-21)
- **[5]** anthropics/claude-code-action, base-action/README.md, main 브랜치 — https://github.com/anthropics/claude-code-action/blob/main/base-action/README.md (확인일 2026-12-21)
