---
order: 4
title: OpenCode
---

# OpenCode

OpenCode is an open-source coding agent available as a terminal TUI, a desktop app, a web app, and a Docker image. This page relies on the **V2 documentation only**. V1 pages and web search results were not used.

Checked on 2026-12-22.

## Sources Read and Basis

| Document             | URL                                    | Scope checked                                                                                  |
| -------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Docs home (V2 index) | https://opencode.ai/docs/              | Index and install paths. Contains "Migrate from V1" and "V1 Docs" links                        |
| Instructions         | https://opencode.ai/docs/instructions/ | AGENTS.md, CLAUDE.md fallback, discovery, order, configuration (`/docs/rules/` redirects here) |
| Permissions          | https://opencode.ai/docs/permissions/  | Rule format, evaluation order, default policy, approvals, shell scanner                        |
| Agents               | https://opencode.ai/docs/agents/       | Locations, modes, built-in agents, merging                                                     |
| Config               | https://opencode.ai/docs/config/       | Config locations and precedence, worktree, subagent depth                                      |
| Skills               | https://opencode.ai/docs/skills/       | Discovery paths, IDs, precedence, permissions                                                  |
| Plugins              | https://opencode.ai/docs/plugins/      | Load paths, disabling, CLI                                                                     |
| MCP servers          | https://opencode.ai/docs/mcp-servers/  | Local and remote servers, OAuth, configuration format                                          |

All documents were read on 2026-12-22. The docs state no product version.

The CLI reference documents an `opencode run --standalone` non-interactive GitHub Actions example.

Execution: OpenCode was not installed or run. Only documentation pages were read over HTTP. The `https://opencode.ai/docs/v2/` path returned 404, so the V2 index was confirmed from the `/docs/` home page.

## 1. Instruction Files and Discovery Scope

- Load order: the selected agent or provider system prompt → Code Mode guidance (when enabled) → MCP, reference, and skill guidance → global and project `AGENTS.md` files plus `instructions` entries → date and environment information → session instructions supplied through the API. The sources are **combined** rather than overriding one another, and the docs say conflicts are not resolved.
- `AGENTS.md` discovery: the global `~/.config/opencode/AGENTS.md`, plus every `AGENTS.md` from the current working directory up toward the home directory. For workspaces outside the home directory, discovery stops at the project root. The docs' example combines them in the order global, `packages/web`, `packages`, root (nearest first).
- Nested guidance: when the agent reads a file or lists a directory in an area, the `AGENTS.md` files between that target and the workspace load. After loading, edits to a nested file are not detected automatically; a new session applies them. Edits to global or upward-discovered `AGENTS.md` files are detected before the next model request.
- `CLAUDE.md` fallback: in a directory without `AGENTS.md`, OpenCode reads `CLAUDE.md`. Without a global `~/.config/opencode/AGENTS.md`, it reads `~/.claude/CLAUDE.md`. If a directory has both, `AGENTS.md` wins.
- Environment switches: `OPENCODE_DISABLE_PROJECT_CONFIG=1` disables only project `AGENTS.md` discovery. `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1` disables every `CLAUDE.md`. `OPENCODE_DISABLE_CLAUDE_CODE=1` disables `CLAUDE.md` and `.claude` skills. The server reads these values at startup.
- `instructions` array: accepts files, globs, `~/` paths, and `http(s)` URLs. URLs are fetched when config loads with a five-second timeout. Entries load in configured order after `AGENTS.md`.

## 2. Plan and Read-only Modes

- The default primary agent is `build`. If `default_agent` is not set, `build` is used; if that is unavailable, the first visible primary-capable agent is used.
- `plan` (primary): denies edits to normal project files and may write OpenCode plan files when asked. The docs state that **shell commands remain permission-controlled**. The name `plan` alone therefore does not block shell writes.
- `explore` (subagent): allows shell, reads, glob, grep, web fetches, web searches, and external directories, and denies the rest. Because shell is allowed, it should not be treated as read-only.
- `general` (subagent): allows broad tool access, but its default policy denies questions and subagent launches.

## 3. Permission, Approval, and Sandbox Defaults and Precedence

- A rule has three fields: `action`, `resource`, and `effect`, where `effect` is `allow`, `deny`, or `ask`. Rules are evaluated **in order**, and the **last matching rule** wins. Put broad rules first and exceptions after them.
- If no rule matches, the result is `ask`. However, every agent starts with a base policy whose first rule is `*` → `allow`, so most actions do not prompt by default. The base policy sets reads of `*.env` and `*.env.*` to `ask` and `*.env.example` to `allow`.
- When one operation checks several resources (for example, a patch touching several files), any `deny` denies the operation; otherwise any `ask` asks; otherwise it is allowed.
- Application order: rules from lower-precedence configuration load first, global rules follow, and agent rules are appended last. Agent rules do not replace the global array; they are **appended**. A custom subagent uses its own permissions, not a subset of its parent's.
- Approval replies: `once` approves only the pending request; `always` saves the tool's proposed pattern as a project-scoped allow rule; `reject` rejects every pending permission request in the session. Saved approvals never override a configured `deny`.
- Shell: the built-in scanner analyzes Bash, Zsh, POSIX sh, and PowerShell. Commands it cannot analyze, such as `eval`, fail with a scanner error when a shell deny rule applies; otherwise the whole command needs approval.
- `external_directory`: allowed by default. To prompt before access outside the project, add an `external_directory` rule with `*` → `ask`.
- `policies`: never grant access; they turn a permission result into `deny`. Global and Console-managed policies override project configuration, and system policies outrank all others.
- Sandbox: the V2 index checked has no sandbox section. The docs warn that `shell` runs with the **host user's filesystem, process, and network authority**, and that directory inference from command text is best effort.

## 4. Skills, Hooks, and MCP Extension

- Skills: `.opencode/skills/<id>/SKILL.md`, or `<id>.md` at a source root. Compatibility sources include `.claude/skills` and `.agents/skills`; global sources include `~/.config/opencode/skills`. Project sources are searched from the current directory up to the filesystem root. The skill ID comes from the file path; the frontmatter `name` is a display label.
- Skill precedence: when two sources define the same ID, the source registered later is loaded. The order is built-in, compatibility paths, global, project, then explicit `skills` config entries.
- Each step, the model sees the ID, name, and description of permitted skills that have a description. Calling the `skill` tool with an ID adds the body to the conversation. `metadata.opencode/autoinvoke: false` or `disable-model-invocation: true` hides a skill from the list only; loading it by ID still works.
- Skill permissions: `action` is `skill`, and `resource` is the skill ID.
- Plugins: add npm packages, versioned packages, or local directories to the `plugins` array, or let OpenCode load `.ts`/`.js` files and package directories from `.opencode/plugins/`. Global plugins live in `~/.config/opencode/plugins/`. The docs say plugins can add tools, hooks, integrations, commands, and agents. Disable one with `-<id>`. The CLI provides `opencode plugin add`, `list`, `check`, `update`, and `remove`.
- Hooks: provided through plugins. Declaring hooks directly in configuration was not verified (not verified).
- MCP: servers go under `mcp.servers` with a unique name. V2 does not place server names directly under `mcp`. `local` runs a stdio server from a `command` array; `remote` connects to a Streamable HTTP `url`. Remote servers use OAuth by default; set `oauth: false` to turn it off. `disabled: true` prevents connection. A higher-precedence config that defines a server with the same name replaces the whole server object. Commands: `opencode mcp add` and `opencode mcp list`.

## 5. Subagents, Parallelism, and Worktrees

- Subagents are `mode: subagent` agents or the built-in `general` and `explore`. The parent controls which agents it can launch with the `subagent` permission action. A subagent runs in a fresh child session and **always runs in the background**; when the child goes idle, the parent receives a report.
- Nesting depth: `subagent_depth` defaults to 2. The config docs say the built-in `general` can start subagents up to this limit, and `explore` cannot. The Agents and Permissions docs say `general` denies subagent launches by default. These descriptions conflict, so actual behavior is **not confirmed**.
- Worktrees: the `worktree.directory` setting sets the parent directory for new local worktrees. Relative paths resolve against the project's saved canonical checkout. The default strategy is Git; a plugin that registers a strategy becomes the default in its runtime.
- The concurrency limit on simultaneous subagents is not verified.

## 6. Remote, Async, and CI Integration

- Forms: the docs home lists the CLI, desktop app, web app, and Docker image.
- Background service: managed with `opencode service`. Environment values are saved with `opencode service set env` and applied with `opencode service restart` (per the Instructions page).
- Managed configuration: system directories (`/etc/opencode`, macOS `/Library/Application Support/opencode`, Windows `%ProgramData%\opencode`), macOS MDM profiles, and the Windows registry `Config` value take precedence over user and project settings. The docs state that settings alone cannot stop users from adding MCP servers, agents, or plugins; policies are needed for that.
- CI automation documentation was not read (not verified).

## 7. Verification and Review Features

- Formatter: runs after the `write`, `edit`, or `patch` tools change files (configuration `formatter`).
- Snapshots: filesystem snapshots support undo and revert. They can be turned off with `snapshots: false`.
- Review-specific features: the index was checked for a separate entry, but no such page was read. A reviewer agent is built in the docs as an example with `mode: subagent` and an `edit` deny rule. That is an example, not a built-in feature.

## 8. Known Limits

- Supported V1 configuration remains compatible in V2. For new V2 configuration, use native field names: `permission` becomes `permissions`, `bash` becomes `shell`, and `task` becomes `subagent`. Legacy fields such as `temperature`, `top_p`, `prompt`, `tools`, `disable`, and `maxSteps` are not used in new V2 agent configuration.
- Agent `request` header and body overlays: the V2 session runner preserves them but does not yet send them with model requests. Set active request options on the provider, model, or variant.
- `doom_loop` and `lsp` are not V2 core permission actions. V2 has no built-in `scout` agent.
- Edits to nested `AGENTS.md` files are not detected automatically during a session.
- The documents conflict about whether `general` may launch subagents (see section 5).

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: design of instruction layers and discovery scope
- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: separating planning from execution
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: permission rules and review of untrusted changes
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]: parallel subagents and worktree integration

## Sources

- https://opencode.ai/docs/
- https://opencode.ai/docs/instructions/
- https://opencode.ai/docs/permissions/
- https://opencode.ai/docs/agents/
- https://opencode.ai/docs/config/
- https://opencode.ai/docs/skills/
- https://opencode.ai/docs/plugins/
- https://opencode.ai/docs/mcp-servers/
- https://opencode.ai/docs/migrate-v1/
- https://opencode.ai/docs/cli/commands/
