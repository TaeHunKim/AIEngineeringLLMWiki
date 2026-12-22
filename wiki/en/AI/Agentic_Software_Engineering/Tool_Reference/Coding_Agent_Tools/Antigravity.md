---
order: 3
title: Antigravity
---

# Antigravity

Antigravity is a coding agent product family made up of a desktop app, IDE extensions, the terminal CLI (`agy`), and Remote Agents, a cloud execution environment. This page summarizes how instruction discovery, permission precedence, the sandbox, hooks, and remote execution are configured, based on the official documentation. Gemini CLI and Jules are covered only as migration context, not as current product descriptions.

Checked on 2026-12-22.

## Sources Read and Basis

| Document                           | URL                                                           | Scope checked                                                   |
| ---------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| Antigravity docs index             | https://antigravity.google/docs/                              | Product structure                                               |
| Rules                              | https://antigravity.google/docs/rules/                        | Discovery paths, frontmatter, activation modes                  |
| Agent skills                       | https://antigravity.google/docs/skills/                       | SKILL.md, progressive disclosure, budgets                       |
| Agent permissions                  | https://antigravity.google/docs/permissions/                  | Rule format, presets, precedence                                |
| Terminal sandbox                   | https://antigravity.google/docs/sandbox/                      | OS-level isolation, blocked paths                               |
| Hooks                              | https://antigravity.google/docs/hooks/                        | Hook locations, CLI vs App differences                          |
| Choose an execution mode (CLI)     | https://antigravity.google/docs/cli/modes/                    | Execution modes                                                 |
| Headless mode (CLI)                | https://antigravity.google/docs/cli/headless/                 | `-p` runs, authentication                                       |
| Antigravity CLI settings           | https://antigravity.google/docs/cli/using/                    | Settings file location (partial)                                |
| Custom subagents                   | https://antigravity.google/docs/subagents/                    | Invocation, workspace options                                   |
| Remote Agents                      | https://antigravity.google/docs/remote-agents/                | Execution environment, default permissions, secret values       |
| Migrate from Jules                 | https://antigravity.google/docs/migration/jules/              | Wind-down dates, migration path                                 |
| Migration - Antigravity CLI        | https://antigravity.google/docs/cli/gcli-migration/           | Gemini CLI migration (table of contents and question list only) |
| Gemini CLI transition announcement | https://github.com/google-gemini/gemini-cli/discussions/27274 | Posted 2026-05-19; date 2026-06-18                              |

Execution: no product was installed or run. Only documentation pages were read over HTTP. Version labels printed in the docs (App 2.39.0 and 2.40.0, CLI 1.5.14 and 1.5.28, and others) are quoted as written; behavior in those versions was not verified.

## 1. Instruction Files and Discovery Scope

- Discovery scope: the workspace folder, its parent folders up to the repository root, and global settings. Rules that are found are not replaced; they are **all combined** into the prompt.
- Files checked per folder: `<dir>/AGENTS.md` or `GEMINI.md`, `<dir>/.agents/AGENTS.md` or `GEMINI.md`, and `<dir>/.agents/rules/*.md` (legacy `.agent/rules/*.md`).
- No loading from subfolders: rules in subfolders below the workspace are not loaded even when the agent reads files there. `.agents/rules/` scans only direct `.md` children; files in subfolders (for example `frontend/react.md`) must be registered explicitly in `.agents/rules.json`.
- Global: `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md`, `~/.gemini/config/AGENTS.md`, and `~/.gemini/config/GEMINI.md` are always active without frontmatter. `~/.gemini/config/rules/*.md` requires frontmatter.
- `.agents/rules/*.md` requires a `trigger` frontmatter key. Allowed values are `always_on`, `model_decision`, `glob`, and `manual`. A missing frontmatter or an invalid value (for example `alwaysOn`) causes the rule to be **silently discarded**.
- The rules budget is 20,000 tokens. A rule demoted by the budget uses its `description` as fallback context.
- In Remote Agents, `AGENTS.md` and `GEMINI.md` in the connected GitHub repository and the same files in the remote `~/.gemini` load automatically.
- Repository-level MCP servers, hooks, custom agents, and plugins depend on Workspace trust. A `.agents/hooks.json` in an untrusted workspace is blocked in Restricted Mode.

## 2. Plan and Read-only Modes

- CLI execution modes are `default`, `accept-edits`, `auto`, and `plan`, cycled with `Shift + Tab`. `default` shows a diff before file writes and asks before shell commands. The docs say `auto` automatically approves workspace edits and safe commands, and it is the default where available.
- `plan` mode is described as prepending a `/plan` instruction prefix so the agent analyzes and outlines steps before writing code. The docs do not say this mode mechanically blocks files or shell commands.
- Explicit allow, ask, and deny rules still take precedence in every execution mode.
- Not verified: whether shell writes are blocked at the permission-engine level in `plan` mode.

## 3. Permission, Approval, and Sandbox Defaults and Precedence

- Permission targets use the `action(target)` form, for example `read_file`, `write_file`, `command`, `read_url`, `execute_url`, `download_url`, and `mcp`. `command` matches by token prefix or with a `regex:` prefix.
- Precedence: **Deny > Ask > Allow**. The documented example puts `command(*)` in Ask and `command(git)` in Allow, and Ask wins.
- Presets sit below the rules, and the allow, deny, and ask rules you configure take precedence over the preset.
  - `Request Review` (default): runs commands in the sandbox when one is available, and asks before commands that go outside it. Since v2.39.0, `Default` and `Request Review` are merged into this entry.
  - `Auto`: allows commands inside the sandbox and automatically passes only safe, reversible commands outside it. The sandbox page says it is not currently available for business or enterprise accounts.
  - `Turbo`: disables the sandbox and allows commands and the full filesystem without restriction.
- Scope: global preset, then per-project override (new projects default to `Inherit Global`), then a per-conversation picker. Choosing a preset per conversation does not change the global or project default.
- Sandbox implementation: Linux uses namespaces, macOS uses `sandbox-exec` (Seatbelt), and Windows uses AppContainer. Windows requires Windows 11 24H2 or later with the August 2026 update or later. By default, `~/.ssh`, `.env`, `~/.git-credentials`, and user configuration folders are blocked, and network access is limited to approved domains.
- Running outside the sandbox: when a command needs network access or system services, the agent requests to run it outside the sandbox. Such commands run with host privileges. Under `Request Review`, they require approval unless a `command(...)` allow rule covers them.
- Remote Agents use separate settings from local use, and their default is `Always proceed (Turbo)`.

## 4. Skills, Hooks, and MCP Extension

- Skills: `.agents/skills/<name>/SKILL.md` (legacy `.agent/skills`). Frontmatter uses `name` (defaults to the folder name), `description`, and `disable-slash-command`. Each turn the agent sees only names and descriptions, and reads the body when a skill looks relevant.
- Skill budgets: one file read returns at most 800 lines or 46,080 bytes; preloaded bodies are capped at 24,000 bytes; user skills, custom subagents, workflows, and MCP tools share a 20,000-token budget.
- Remote Agents: skills under `.agents/skills` in the repository and personal skills uploaded in Customizations load automatically. Skills installed only on a local machine are not available in remote sessions.
- Hooks run before or after tool execution. Locations: `.agents/hooks.json` (workspace), `~/.gemini/config/hooks.json` (global), and the `hooks.json` of an installed plugin. Hooks in `~/.gemini/antigravity-cli/settings.json` are not loaded. In the CLI, `/hooks` lists the loaded hooks.
- Portable hooks: App v2.39.0 and later support the `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, and `Stop` events from the Agent Plugins 1.1.0 specification.
- MCP: permission targets are `mcp(server/tool)`, `mcp(server/*)`, and `mcp(*)`. The MCP configuration format was not read in this check (not verified). The extension unit is announced as "Antigravity plugins", succeeding Gemini CLI extensions. Plugin details were not verified.

## 5. Subagents, Parallelism, and Worktrees

- The parent agent starts subagents with the `invoke_subagent` tool. The docs say several can run concurrently.
- Workspace options: `inherit` (same workspace as the parent), `branch` (an isolated Git worktree), and `share` (shared directory storage).
- Subagents start in a new context without the parent's conversation history. You can send messages directly to a running or idle local subagent (remote conversations and killed subagents are excluded). In the CLI, `Alt + J` opens progress.
- Built-in subagents include `research` (codebase exploration) and `browser`. The full list was not checked.
- Not verified: the concurrency limit and how subagent permissions are inherited.

## 6. Remote, Async, and CI Integration

- Remote Agents run in an isolated cloud environment managed by Google. The docs say long-running work continues even when the browser is closed or the laptop sleeps. Sessions start from the web, App, Mobile, or the CLI (`--remote-agent`).
- On work accounts, an administrator must turn on `Hosted remote agents` in the Gemini Admin Console; it is off by default. The docs state that GitHub repository connections and OAuth marketplace plugins are not available on Remote Agents for work accounts.
- Secret values: `Network secrets` are not visible inside the remote environment; a proxy attaches them only to HTTP requests to allowed hosts (Bearer, custom header, Basic, cookie, or query). `Environment variables` are readable directly in the remote shell. The docs recommend Network secrets for API keys and advise against hardcoding secrets in `.agents/environment.json` or setup scripts. In the CLI, manage them with `/credentials`.
- The default permission on Remote Agents is `Always proceed (Turbo)`. Remote Agents do not yet support the Auto preset.
- Headless: `agy -p` (or `--print` or `--prompt`) runs one prompt and exits. The response goes to stdout and diagnostics to stderr. It uses cached credentials, so authenticate interactively first. In a CI environment without a terminal, an unauthenticated run exits with an authentication error instead of hanging. An action that cannot obtain approval may be soft-denied while the run continues. Check stderr and the actual output; exit code 0 does not establish that the requested action completed.
- Jules migration: according to the docs, Jules became read-only after 2026-11-11 and is scheduled to wind down on 2026-12-31. There is no automated importer. Users export their data with the official export script and then set up projects again in Remote Agents.

## 7. Verification and Review Features

- The index lists Review changes, Artifacts, Implementation plan, and Walkthrough, but their pages were not read. Details of those features are not verified.
- Verified: in the CLI `default` mode, file writes show an inline diff and require approval. The docs give an example of running a formatter (prettier) after file writes through a hook.

## 8. Known Limits

- Gemini CLI transition: on 2026-05-19, a maintainer announcement said the terminal experience would move to Antigravity CLI. 2026-06-18 is the date Gemini CLI stops serving requests from Google AI Pro and Ultra and free-tier users; it is not the CLI transition date itself. The announcement says some access, such as enterprise licenses, remains supported.
- Jules: scheduled to wind down on 2026-12-31 (see section 6). As of 2026-12-22, nine days remain.
- Sandbox: Windows requires a specific build, and the Auto preset is not available for business or enterprise accounts.
- Remote: no Auto preset, and work-account limits apply.
- Version sensitivity: preset names and structure changed in v2.39.0. Quotes are limited to the versions printed in the docs.
- Instructions: rules in subfolders are not loaded, and invalid frontmatter is discarded without a warning.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: design of instruction layers and discovery scope
- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: separating planning from execution
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: permissions and review of untrusted changes
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]: remote execution and CI integration

## Sources

- https://antigravity.google/docs/
- https://antigravity.google/docs/rules/
- https://antigravity.google/docs/skills/
- https://antigravity.google/docs/permissions/
- https://antigravity.google/docs/sandbox/
- https://antigravity.google/docs/hooks/
- https://antigravity.google/docs/cli/modes/
- https://antigravity.google/docs/cli/headless/
- https://antigravity.google/docs/cli/using/
- https://antigravity.google/docs/subagents/
- https://antigravity.google/docs/remote-agents/
- https://antigravity.google/docs/migration/jules/
- https://antigravity.google/docs/cli/gcli-migration/
- https://github.com/google-gemini/gemini-cli/discussions/27274
