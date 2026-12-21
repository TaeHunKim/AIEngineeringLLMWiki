---
order: 2
title: Codex
---

# Codex

OpenAI Codex is offered as a CLI, an IDE extension, a desktop app, and cloud tasks. This page summarizes mainly the local Codex CLI, and marks behavior that applies only to the desktop app or the cloud with that surface. Principles and decision criteria belong in the concept chapters; this page covers only what the product actually does.

- **Checked**: 2026-12-21
- **Primary sources read**: 18 OpenAI Codex official documentation pages (Markdown versions) listed under `## Sources`. The pages were read through the developers.openai.com/codex path; internal links in the documentation use the learn.chatgpt.com/docs domain.
- **Version notation**: The Codex CLI version was not confirmed in the pages read (unverified). The cloud documentation is split between "Codex Cloud (Legacy)" and current pages, so each cloud item is labeled with its surface.
- **Execution status**: The product was not run and no settings files were changed. Everything below is based on the official documentation.

## ① Instruction files and discovery scope

- **Global instructions**: In `CODEX_HOME` (default `~/.codex`), Codex reads `AGENTS.override.md` if it exists, and otherwise `AGENTS.md`. At this level only the first non-empty file is used.
- **Project instructions**: Starting from the project root (usually the Git root) down to the current directory, Codex checks each directory in this order: `AGENTS.override.md`, then `AGENTS.md`, then the alternative names listed in `project_doc_fallback_filenames`. At most one file is taken per directory.
- **Merging**: Files are concatenated from the root downward, separated by blank lines. Files closer to the current directory come later and take precedence.
- **Size limit**: `project_doc_max_bytes` caps the total amount read. The documented default is 32 KiB; once the total reaches the limit, remaining files are not read.
- **Timing**: The instruction chain is built once per run at startup. AGENTS.md files in subdirectories below the current directory are not loaded at startup. The guide explains that Codex "stops searching once it reaches your current directory."
- **No project root found**: If no project root is found, only the current directory is checked.
- **Trust**: Project `.codex/` configuration layers load only for trusted projects.
- **Not verified**: The pages read do not state whether Codex reads CLAUDE.md.

## ② Plan and read-only mode

- **Read-only sandbox**: In `read-only` mode, the agent can read files but cannot edit files or run commands without approval.
- **Switching**: The security documentation says you can switch to read-only with `/permissions` to "chat or plan without making changes."
- **`/plan`**: Switches the session to plan mode, where Codex proposes an execution plan before implementation. After planning, you can choose "Yes, clear context and implement" to start implementation in a new chat. If the plan cannot be transferred, the current chat stays open.
- **Not verified**: The pages read do not state how plan mode changes the sandbox or the approval policy. Do not treat it as enforcing read-only behavior.
- **Non-interactive runs**: `codex exec` runs in a read-only sandbox by default.
- Principles are covered in [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]].

## ③ Permission, approval, and sandbox defaults and precedence

- **Two layers**: The sandbox mode determines what commands can technically do (where they can write and whether they can use the network). The approval policy determines when Codex asks for approval.
- **Sandbox modes**: `read-only`, `workspace-write`, `danger-full-access`.
- **Approval policies**: `on-request` (work inside the sandbox runs automatically, and Codex asks when it needs to go beyond the boundary), `never` (no approval prompts), and `granular` (turn prompts on or off by category). `untrusted` is no longer supported; if it remains in a configuration, a client may fail to start. `on-failure` is deprecated.
- **Defaults (CLI and IDE)**: The documentation states that network access is off by default and that writes are limited to the active workspace. The sandbox is applied automatically under the default permissions mode.
- **Approval-policy default**: The pages read do not state the value used when the CLI has no approval policy set (unverified). The documentation uses `--sandbox workspace-write --ask-for-approval on-request` as an example, which it calls the "Auto" preset.
- **Full access**: The combination of `sandbox_mode = "danger-full-access"` and `approval_policy = "never"`.
- **Approval reviewer**: With `approvals_reviewer` set to `user` (the CLI default when configuration does not change it), you review requests yourself. With `auto_review`, a separate AI reviewer reviews them. The desktop app is described as defaulting to "Approve for me" (auto_review).
- **Scope**: The sandbox is inherited by programs started from shell commands, such as git, package managers, and test runners. It is not limited to file operations.
- **Implementation by OS**: macOS uses Seatbelt; Linux and WSL2 use bubblewrap (`bwrap` must be installed); native Windows uses the Windows sandbox from PowerShell, and WSL2 uses the Linux implementation.
- **Precedence** (highest first): CLI flags and `--config` → project `.codex/config.toml` (trusted projects only, closer files first) → profile files from `--profile` → `~/.codex/config.toml` → cloud-managed `config.toml` defaults → `/etc/codex/config.toml` → built-in defaults. Managed requirements constrain these values.
- **Network**: `sandbox_workspace_write.network_access` (boolean) enables outbound access inside workspace-write. The sandboxed-command network proxy and domain allowlist are experimental and off by default.
- **Named profiles**: `default_permissions` selects a permissions profile. The built-in profiles are `:read-only`, `:workspace`, and `:danger-full-access`. This key is not combined with `sandbox_mode` or `[sandbox_workspace_write]`.

## ④ Skills, hooks, and MCP extension

- **Skills**: A directory containing `SKILL.md` (required fields `name` and `description`) and optional scripts and reference material. Skills use progressive disclosure: at startup only the list is read, and the full `SKILL.md` is read when a skill is selected. A skill can be invoked explicitly by including it in the prompt, or implicitly when the model selects it from its description (which can be turned off). In a repository, Codex scans `.agents/skills` in each directory from the current working directory up to the repository root. The user location is `$HOME/.agents/skills`.
- **Hooks**: The `features.hooks` setting must be enabled. Locations are `/etc/codex/hooks.json` (Unix), `$CODEX_HOME/hooks.json`, and `.codex/hooks.json` in a trusted project. Hooks that are not managed must be reviewed and trusted before they run. Events are `SessionStart`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `UserPromptSubmit`, `PreCompact`, `PostCompact`, `SubagentStart`, `SubagentStop`, and `Stop`. `PreToolUse` can block a tool call with an explicit denial. Background hooks cannot block or approve anything.
- **MCP**: Configured with `mcp_servers.<id>`. `default_tools_approval_mode` and per-tool overrides set approval behavior. The configuration reference states that app (connector) traffic is not controlled by the sandboxed-command network proxy or its domain allowlist.
- **Not verified**: whether local MCP server processes run inside the sandbox.

## ⑤ Subagents, parallelism, and worktrees

- **Default state**: Current releases enable subagent workflows by default. Each subagent does its own model and tool work, so it consumes more tokens than a single-agent run. Subagent activity appears in the desktop app, the CLI, and the IDE extension.
- **Configuration keys**: `agents.enabled`; the per-session concurrency limit `agents.max_concurrent_threads_per_session` (`agents.max_threads` is a legacy alias); the default subagent model and reasoning effort (`agents.default_subagent_model`, `agents.default_subagent_reasoning_effort`); and custom roles through `agents.<name>.description` and `agents.<name>.config_file`.
- **CLI commands**: `/agents` opens the agent command center, and `/subagents` switches the active subagent thread in the current session.
- **Worktrees**: The official documentation describes worktrees as a desktop app feature. You create a worktree from a local checkout and choose the base branch. It lets independent chats in the same project run without interfering with each other, and it works only in Git repositories. Scheduled tasks run in dedicated background worktrees in Git repositories.
- **Not verified**: the maximum nesting depth of subagents, and how worktrees are created in the CLI.

## ⑥ Remote, async, and CI integration

- **Cloud tasks**: The current documentation describes starting from Work in > Cloud on the web or the desktop app. Each task has its own workspace and keeps working while your computer is asleep. You review the changed files and, when ready, commit or open a pull request.
- **Cloud environments (Legacy documentation)**: An environment defines setup scripts and, on resume, an optional maintenance script. Setup scripts have internet access. Agent internet access is off by default and can be enabled as limited or unrestricted access. If the repository has an AGENTS.md, the agent uses it to find project-specific lint and test commands.
- **Current cloud settings**: The current documentation says that when "Allow public internet access" is off in Work network access settings, commands can reach only required hostnames from a managed allowlist. This setting applies differently from the Legacy environment documentation, so check it on each surface.
- **GitHub Action**: `openai/codex-action@v1` installs the Codex CLI in an Actions job and runs `codex exec` with the permissions you specify. The main inputs are `prompt` or `prompt-file`, `codex-args`, `sandbox` (`workspace-write`, `read-only`, `danger-full-access`), `output-file`, `codex-version` (can be pinned; blank uses the latest), and `codex-home`. The default `safety-strategy` is `drop-sudo`, which removes sudo before Codex runs; this change is irreversible for the job. Windows requires `unsafe`, and the documentation advises never leaving the action in `unsafe` mode on multi-tenant runners. The action assumes a Linux or macOS runner.
- **Non-interactive `codex exec`**: The default is a read-only sandbox. To allow edits, pass `--sandbox workspace-write`. Project configuration and project-defined MCP servers load only for trusted projects, and `--trust` saves trust. It reuses saved CLI authentication, and in CI it is common to supply credentials explicitly.

## ⑦ Verification and review features

- **`/review`**: Reviews changes in the working tree. It is suggested for a second look after work is done.
- **GitHub pull request review**: Codex code review reviews the PR diff, follows repository guidance, and posts a GitHub review. Security Review, a deeper review, is available as a research preview. Settings are in Codex code review settings.
- **Review rules**: A `## Code Review Rules` section in `AGENTS.md` is used as review guidance. A rule placed in the AGENTS.md closest to the code fits that code better. The documentation recommends keeping rules short and leaving formatting and lint checks to CI.
- **Auto-review**: A separate AI reviewer checks approval requests against the request and the workspace policy. If approved, work continues; if declined, Codex looks for a safer approach or asks you. This is approval review, not code review.
- **Stop hook**: The hooks documentation gives an example of running a custom validation when a turn stops.
- **Not verified**: the detailed scope that `/review` covers.
- Principles for review and approval are covered in [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]].

## ⑧ Known limits

- The `untrusted` approval policy has been removed. Old configurations that still contain it may prevent a client from starting, so migration is required.
- **Hooks fail open**: The hooks documentation states that for `PreToolUse`, an error, a timeout, or a malformed response can let the tool run. Rules that must be enforced also need the sandbox and approval policy as backstops.
- **Distinct from Codex Security**: The security documentation describes Codex Security as a separate product that scans connected GitHub repositories. It is not the CLI sandbox and approval policy described here.
- **Safety monitoring**: On some model surfaces, safety monitoring can pause a task. The documentation says that in the Codex CLI, full findings and resume are not available, and the task ends.
- **Surface differences**: The cloud documentation is split between Legacy and current pages, and the desktop app's default approval settings differ from the CLI. Check settings on the surface you use.
- **Not verified**: the CLI default approval policy when none is set, the sandbox effect of plan mode, the maximum subagent nesting depth, and how worktrees are created in the CLI.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: general principles of plan mode
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]: principles of review and approval
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: the reference area that collects product-specific behavior

## Sources

- OpenAI Codex documentation, Sandbox: https://developers.openai.com/codex/concepts/sandboxing
- OpenAI Codex documentation, Agent approvals & security: https://developers.openai.com/codex/agent-approvals-security
- OpenAI Codex documentation, Custom instructions with AGENTS.md: https://developers.openai.com/codex/guides/agents-md
- OpenAI Codex documentation, Config basics: https://developers.openai.com/codex/config-basic
- OpenAI Codex documentation, Configuration reference: https://developers.openai.com/codex/config-reference
- OpenAI Codex documentation, Codex CLI: https://developers.openai.com/codex/cli
- OpenAI Codex documentation, Slash commands in Codex CLI: https://developers.openai.com/codex/cli/slash-commands
- OpenAI Codex documentation, Non-interactive mode: https://developers.openai.com/codex/noninteractive
- OpenAI Codex documentation, Codex GitHub Action: https://developers.openai.com/codex/github-action
- OpenAI Codex documentation, Codex Cloud: https://developers.openai.com/codex/cloud
- OpenAI Codex documentation, Codex Cloud (Legacy) environments: https://developers.openai.com/codex/cloud/environments
- OpenAI Codex documentation, Codex Cloud (Legacy) internet access: https://developers.openai.com/codex/cloud/internet-access
- OpenAI Codex documentation, Hooks: https://developers.openai.com/codex/hooks
- OpenAI Codex documentation, Subagents: https://developers.openai.com/codex/subagents
- OpenAI Codex documentation, Agent Skills: https://developers.openai.com/codex/skills
- OpenAI Codex documentation, Worktrees: https://developers.openai.com/codex/app/worktrees
- OpenAI Codex documentation, Review GitHub pull requests with Codex: https://developers.openai.com/codex/integrations/github
- OpenAI Codex documentation, Auto-review: https://developers.openai.com/codex/sandboxing/auto-review
