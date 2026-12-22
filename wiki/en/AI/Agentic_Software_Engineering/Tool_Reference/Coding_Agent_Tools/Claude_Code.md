---
order: 1
title: Claude Code
---

# Claude Code

Claude Code is Anthropic's coding agent product. The same agent runs in the terminal, in IDE extensions such as VS Code, in the desktop app, and on the web (claude.ai/code). This page summarizes, from the official documentation, the behavior that users can adjust through settings and permissions. Principles and decision criteria belong in the concept chapters; this page covers only what the product actually does.

- **Checked**: 2026-12-21
- **Primary sources read**: 12 Claude Code official documentation pages (Markdown versions) listed under `## Sources`, and 1 Anthropic Engineering article (2025-10-20)
- **Version notation**: Only versions stated in the documentation are carried over. v2.1.277 (direct AGENTS.md reading), v2.1.283 (built-in default auto in the terminal), v2.1.302 (default manual for `claude -p`), v2.1.349 (default concurrent subagent limit). The publication version and date of the documentation itself were not confirmed (unverified).
- **Execution status**: The product was not run and no settings files were changed. Everything below is based on the official documentation.

## ① Instruction files and discovery scope

- **CLAUDE.md**: At launch, Claude reads `CLAUDE.md`, `.claude/CLAUDE.md`, and `CLAUDE.local.md` in the working directory and in its parent directories. CLAUDE.md files in subdirectories load when Claude reads or edits files in those subdirectories. Files are concatenated rather than overriding each other: content from higher directories comes first, and content closer to the working directory comes last.
- **AGENTS.md**: By default, Claude reads AGENTS.md only when there is no CLAUDE.md or CLAUDE.local.md in the working directory or any parent directory. In the Project instructions setting (`/config`), you can choose `claude-md-or-agents-md` (default), `claude-md-and-agents-md`, `claude-md`, or `managed-only`. `AGENTS.local.md`, `AGENTS.override.md`, and files under `.agents/` are not read. If any CLAUDE.local.md exists, Claude does not read AGENTS.md, so set `claude-md-and-agents-md` to use both files together.
- **`--add-dir` directories**: CLAUDE.md files in additional directories are not loaded by default. Set `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` to load them.
- **`.claude/rules/`**: Topic-specific Markdown rules. Rules without a `paths` field load at launch; rules with a `paths` field load only when files matching that path are handled.
- **Exclusions**: `claudeMdExcludes` can exclude other teams' instruction files from ancestor directories in a monorepo, by path or glob. A managed CLAUDE.md deployed by an organization cannot be excluded.
- **Conflicts**: The documentation warns that if two instructions contradict each other, Claude may pick one arbitrarily. `/doctor prompt-audit` audits CLAUDE.md, AGENTS.md, rules, skills, and related files.

## ② Plan and read-only mode

- **Entering**: Start with `claude --permission-mode plan`, press `Shift+Tab` in a session, or prefix a prompt with `/plan`.
- **Behavior**: Claude reads files, explores with shell commands, and writes a plan. Edits made through file tools are usually blocked until the plan or edit is approved.
- **Limit**: Shell commands that run during planning can change files. Plan mode therefore must not be treated as shell-level write blocking.
- **Shell command handling** during planning depends on session state, and the first matching case applies. (a) In an interactive terminal where bypass permissions is available, commands can run with neither the classifier nor a prompt. (b) If auto mode is available and the `useAutoModeDuringPlan` setting is on (the documented default), the classifier reviews shell commands; some critical-path removals are excluded. (c) Otherwise, commands outside the built-in read-only set ask for approval.
- **Plan approval**: At the approval prompt, pressing `Shift+Tab` approves the plan, so press `Esc` first to leave.
- Principles are covered in [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]].

## ③ Permission, approval, and sandbox defaults and precedence

**Permission modes** (summarized from the documentation's mode table)

| Mode                           | Runs without a prompt                                                                      | Use case given in the documentation     |
| :----------------------------- | :----------------------------------------------------------------------------------------- | :-------------------------------------- |
| `default` (CLI alias `manual`) | Reading files inside the working directory, starting subagents, and similar                | Sensitive work, unfamiliar code         |
| `acceptEdits`                  | Reads, file edits, and common filesystem commands such as `mkdir`, `touch`, `mv`, and `cp` | Iterating on code you are reviewing     |
| `plan`                         | Reads, plus commands that the auto mode classifier reviews and approves                    | Exploring a codebase before changing it |
| `auto`                         | Everything, with background safety checks                                                  | Long tasks, reducing prompt fatigue     |
| `dontAsk`                      | Reads and pre-approved tools. Any call that would prompt is denied                         | Locked-down CI and scripts              |
| `bypassPermissions`            | Everything except a few exceptions                                                         | Isolated containers and VMs only        |

- **Starting mode order**: the `--permission-mode` flag or `--dangerously-skip-permissions` → `permissions.defaultMode` in a settings file → the built-in default. A value of `"auto"` or `"bypassPermissions"` in a project or local settings file does not take effect.
- **Built-in default** depends on how and which version you run. `claude -p` and the Agent SDK start in `default` (manual) from v2.1.302 when no mode is set, and calls that need approval are denied. In the terminal and VS Code, the built-in default is `auto` from v2.1.283; earlier versions are conditional. Do not assume the default; check your version and settings.
- **Rule evaluation order**: deny → ask → allow. The first matching rule decides, and specificity does not change the order. A broad `Bash(aws *)` deny takes precedence over the more specific allow `Bash(aws s3 ls)`.
- **Removing a tool**: A deny rule that names only a tool, such as `Bash`, removes the tool from Claude's context entirely. A deny rule with a pattern blocks only matching calls.
- **Modes and rules**: deny applies in every mode, including `bypassPermissions`. In `bypassPermissions`, allow rules have no effect.
- **Hooks and rules**: Even if a PreToolUse hook returns `allow`, deny and ask rules are still evaluated. Conversely, a hook that exits with code 2 blocks the call before allow rules are checked.
- **Sandbox**: Off by default; turn it on with `/sandbox`. There are two sandbox modes. "Sandbox commands, with regular permissions" asks for approval according to permission rules and mode. "Sandbox commands, with auto-allow" approves most sandboxed Bash commands automatically. The sandbox covers the Bash, PowerShell, and Monitor tools and the programs they start, as well as subagents. The Read, Edit, and Write file tools, command hooks, and local MCP servers run outside the sandbox. Writes are limited to the starting folder and a temporary folder, and connections to hosts that are not allowed prompt in manual mode. Supported platforms are macOS, Linux, and WSL2; native Windows requires WSL2.
- **Limits of the sandbox**: The official documentation warns that the Bash sandbox is not a security boundary. A party that can choose the commands, such as a malicious repository, can get around it. In auto mode, when the sandbox blocks a write, Claude can rerun the same command outside the sandbox without asking. To limit what Claude Code itself can reach, the documentation recommends running it in a container or VM.
- **Working directories**: The directory where you launch Claude is the default working area. You can extend it with `--add-dir`, `/add-dir`, or `additionalDirectories` in settings. Additional directories grant file access but not configuration.
- **Trust**: In an interactive session, opening an untrusted folder shows the workspace trust dialog. Allow rules in project settings and local settings are tied to this trust.
- **Untrusted content**: The security documentation recommends reviewing suggested commands before approving them, not piping untrusted content directly into Claude, verifying changes to critical files, and running scripts and tool calls that interact with external web services in a VM. The sandbox-environments documentation advises that unattended runs with `--dangerously-skip-permissions` or auto mode use a dev container, any container, a VM, or the sandbox runtime.

## ④ Skills, hooks, and MCP extension

- **Skills**: Defined as directories containing `SKILL.md` (for example `.claude/skills/<name>/` and `~/.claude/skills/<name>/`); the folder name becomes the command name. Supporting files such as scripts and reference documents load when needed. Frontmatter can set `context: fork` (run in an isolated subagent), `disable-model-invocation: true` (turn off automatic invocation by the model), and `disallowed-tools`. Claude uses a skill when it is relevant, and you can also invoke one directly with `/skill-name`.
- **Hooks**: Events include session start (`SessionStart`), prompt submission (`UserPromptSubmit`), before and after tool calls (`PreToolUse`, `PostToolUse`, `PostToolUseFailure`), permission requests (`PermissionRequest`), turn end (`Stop`), subagent end (`SubagentStop`), and before and after context compaction (`PreCompact`, `PostCompact`). `PreToolUse` can block a call. Hooks can be defined in settings files and in a plugin's hooks file.
- **MCP**: Project-scoped servers are defined in `.mcp.json`, and each server triggers an approval prompt. MCP tools marked `requiresUserInteraction` still prompt even when a hook returns `allow`. The permission-rules documentation has an entry for per-MCP-tool rules.
- **Plugin subagents**: For security reasons, subagents provided by plugins ignore the `hooks`, `mcpServers`, and `permissionMode` fields. The documentation says that if these fields are needed, copy the agent file into `.claude/agents/` or `~/.claude/agents/`.

## ⑤ Subagents, parallelism, and worktrees

- **Definition**: Subagent files go in `.claude/agents/` and similar locations. Frontmatter can set `tools`, `disallowedTools`, `model`, `permissionMode`, `mcpServers`, `hooks`, `maxTurns`, `isolation`, `background`, and others. Claude delegates automatically, or the user invokes a subagent explicitly.
- **Working directory**: By default, a subagent starts in the current working directory of the main conversation. With `isolation: worktree`, it runs its Bash and PowerShell commands in an isolated worktree of the repository.
- **Execution modes**: A foreground subagent blocks the main conversation and passes permission prompts through. A background subagent runs in parallel; when it needs permission, the prompt appears in the main session and names the subagent asking.
- **Nesting**: By default, a subagent can create its own subagents, up to three levels below the main conversation. At the depth limit, the Agent tool is removed from every subagent except a fork.
- **Concurrency limit**: From v2.1.349, the default is 64 concurrent subagents when memory is above 4 GB and 32 when it is 4 GB or less. Change it with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`.
- **Worktrees**: `claude --worktree <name>` (or `-w`) creates a worktree at `.claude/worktrees/<name>/` on a new branch named `worktree-<name>` by default. The documentation recommends adding `.claude/worktrees/` to `.gitignore`. To use `--worktree` in an untrusted folder, accept the trust dialog first.
- **Fork**: A separate fork mode runs a subagent that continues the current conversation. See the subagent documentation for details.

## ⑥ Remote, async, and CI integration

- **GitHub Actions**: Add `anthropics/claude-code-action` to a workflow. It can run from an `@claude` mention in a PR or issue comment, and also from a schedule or a skill run. Two checks run before execution. The triggering user must have write access to the repository (exceptions via `allowed_non_write_users`), and a bot actor is rejected unless listed in `allowed_bots`. Store credentials in GitHub Secrets and grant `id-token: write` in the workflow. The GitHub App requires Contents, Issues, and Pull requests permissions. The documentation advises reviewing Claude's changes before merging.
- **Headless runs**: In the default manual mode, `claude -p` and the Agent SDK deny calls that require unavailable interactive approval; behavior depends on the selected mode and approval mechanism. To approve them, use an allow rule, a hook, a `canUseTool` callback, or `--permission-prompt-tool`, or start in auto mode.
- **Cloud sessions**: They run in a cloud VM managed by Anthropic, or in a self-hosted environment of your organization. They keep running after you close your laptop, and you can check on or steer them from other devices. A cloud environment defines network access, environment variables, and setup scripts. In Anthropic-hosted environments, GitHub credentials do not enter the VM and GitHub operations go through a GitHub proxy, according to the documentation. The Default environment created during onboarding is described as having Limited network access.
- **Not verified**: the detailed list of hosts allowed at each network access level.

## ⑦ Verification and review features

- **Plan approval**: Plan mode presents a plan, gets it approved, and then moves to implementation. Details of the approval flow are in the Plan mode documentation.
- **Verification with hooks**: Check commands can be attached to events such as `PostToolUse` and `Stop`. The permissions documentation gives an example hook that blocks edits to protected files.
- **Bundled skills**: The skills documentation lists entries such as "Run your checks before each commit" and "Run and verify your app". Their contents were not checked, so details are unverified.
- **GitHub review workflow**: If you choose the review workflow during quick setup, `claude-code-review.yml` is added.
- **Instruction audit**: `/doctor prompt-audit` checks instruction files and `.claude/` configuration.
- **Distinction**: The auto mode classifier is a safety check before a command runs, not a code review. Details of any dedicated code review command are unverified.
- Principles for review and approval are covered in [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]].

## ⑧ Known limits

- The Bash sandbox is not a security boundary. Native Windows requires WSL2.
- `/sandbox` applies only to Bash-family commands. Writes by file tools such as Edit and Write are controlled only by permission rules and modes.
- Even in plan mode, shell commands can change files.
- A Bash pattern deny does not match the same program when it is invoked by path or run inside `sh -c`. Network blocking should be combined with the sandbox's network allowlist.
- If instructions contradict each other, Claude may arbitrarily choose one.
- The number of concurrent subagents has an upper limit.
- Default modes and feature availability depend on version, how you run it, settings, and server-side state. Auto mode requires model and settings conditions to be met; when they are not, the session starts in manual mode.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: general principles of plan mode
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]: principles of review and approval
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: the reference area that collects product-specific behavior

## Sources

- Claude Code official documentation, Memory: https://code.claude.com/docs/en/memory
- Claude Code official documentation, Choose a permission mode: https://code.claude.com/docs/en/permission-modes
- Claude Code official documentation, Configure permissions: https://code.claude.com/docs/en/permissions
- Claude Code official documentation, Hooks reference: https://code.claude.com/docs/en/hooks
- Claude Code official documentation, Bash sandboxing: https://code.claude.com/docs/en/sandboxing
- Claude Code official documentation, Choose a sandbox environment: https://code.claude.com/docs/en/sandbox-environments
- Claude Code official documentation, Security: https://code.claude.com/docs/en/security
- Claude Code official documentation, Create custom subagents: https://code.claude.com/docs/en/sub-agents
- Claude Code official documentation, Extend Claude with skills: https://code.claude.com/docs/en/skills
- Claude Code official documentation, Run parallel sessions with worktrees: https://code.claude.com/docs/en/worktrees
- Claude Code official documentation, GitHub Actions: https://code.claude.com/docs/en/github-actions
- Claude Code official documentation, Claude Code on the web: https://code.claude.com/docs/en/claude-code-on-the-web
- Anthropic Engineering, Making Claude Code safer with sandboxing (2025-10-20): https://www.anthropic.com/engineering/claude-code-sandboxing
