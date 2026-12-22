---
order: 5
title: Other Coding Agents
---

# Other Coding Agents

This page covers Aider, Cline, OpenHands, and the GitHub Copilot coding agent along the same eight axes. Each product is included only where its primary documentation was read directly. Axes that were not read are marked "not verified". Prices, model names, and usage limits are out of scope.

Checked on 2026-12-22.

## Sources Read and Basis

| Product        | Document                                                         | URL                                                                                    |
| -------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Aider          | Repository map                                                   | https://aider.chat/docs/repomap                                                        |
| Aider          | Linting and testing                                              | https://aider.chat/docs/usage/lint-test.html                                           |
| Cline          | Auto Approve & YOLO Mode                                         | https://docs.cline.bot/features/auto-approve                                           |
| Cline          | Plan & Act Mode                                                  | https://docs.cline.bot/core-workflows/plan-and-act                                     |
| OpenHands      | Docker Sandbox (marked legacy in the document)                   | https://docs.openhands.dev/openhands/usage/sandboxes/docker                            |
| OpenHands      | Run Each Conversation in Its Own Docker Container (Agent Canvas) | https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution |
| OpenHands      | GitHub Integration (OpenHands Cloud)                             | https://docs.openhands.dev/openhands/usage/cloud/github-installation                   |
| GitHub Copilot | Risks and mitigations for GitHub Copilot cloud agent             | https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations  |

All documents were read on 2026-12-22. Many pages show no date or version, so the reading date stands in for the version when rechecking.

Execution: none of the four products was installed or run. Only documentation pages were read over HTTP. The Copilot document uses the name "Copilot cloud agent"; this page treats it as the same product as the "Copilot coding agent".

## 1. Instruction Files and Discovery Scope

- **Aider**: the repo map lists the repository's files and key symbols (definitions, call signatures, and critical lines) and sends it with each change request. In large repositories, a graph ranking sends only the relevant portions. When the LLM asks for a file, Aider offers to add it to the chat context.
- **Cline, OpenHands, Copilot coding agent**: instruction-file discovery was not read in this check (not verified).

## 2. Plan and Read-only Modes

- **Cline**: in Plan mode, Cline can read and search the codebase and discuss strategy, but the documentation states that it **cannot modify files or execute commands**. Act mode carries out the plan.
- **Aider, OpenHands, Copilot coding agent**: planning-only modes were not checked (not verified).

## 3. Permission, Approval, and Sandbox Defaults and Precedence

- **Cline Auto Approve**: evaluated per tool call. The settings cover reading and editing project files; reading and editing files outside the workspace (active only when the base toggle is on); running safe commands; running all commands (requires the base toggle); the browser; and MCP. The docs state there is no fixed allowlist. Whether a command needs approval is decided by the **model, which attaches a `requires_approval` flag based on the command and its arguments**. The command examples in the docs are illustrative, not guarantees.
- **Cline YOLO mode**: runs most actions without approval. The docs give it a separate section covering what can go wrong and best practices. Detailed defaults are in the original page.
- **OpenHands**: the sandbox is a Docker container. In Agent Canvas's per-conversation Docker mode, Agent Canvas and the outer Agent Server stay on the host, and **each conversation runs in its own hardened Agent Server container**. The workspace and persistence directories are bind-mounted. Configuration uses `OH_CONVERSATION_RUNTIME=docker` and `OH_CONVERSATION_IMAGE`. A saved Docker default can fall back to local when the active backend does not offer Docker; verify the actual environment. The separate Docker Sandbox page carries a "legacy documentation" warning, and it describes the Docker sandbox as the default and recommended option.
- **Copilot coding agent**: the documentation says the agent cannot run `git push` or other Git commands directly. Under the protection rules, approving and merging a PR is done by a person (see sections 6 and 8).
- **Aider**: the permission model was not read (not verified).

## 4. Skills, Hooks, and MCP Extension

- None of the four products' extension mechanisms was read in this check (not verified). The Copilot documentation index lists custom agents, skills, hooks, and MCP configuration, but their content was not checked.

## 5. Subagents, Parallelism, and Worktrees

- **OpenHands**: each conversation runs in a separate container, so the conversation is the isolation unit (in per-conversation Docker mode). The limit on simultaneous conversations is not verified.
- **Aider, Cline, Copilot coding agent**: subagent and worktree features were not checked (not verified).

## 6. Remote, Async, and CI Integration

- **OpenHands Cloud GitHub integration**: users choose repository access per repository. OpenHands receives short-lived tokens that expire after 8 hours. The requested permissions are read and write for Actions, Commit statuses, Contents, Issues, Pull requests, Webhooks, and Workflows, and read-only for Metadata. A task starts when an issue gets the `openhands` label or a comment begins with `@openhands`. While working, OpenHands comments on the issue with progress and opens a PR when the issue is resolved. Repository access follows the user's GitHub permissions (owner or collaborator).
- **Copilot coding agent**: the documentation describes work that starts from an issue or PR and runs in the background, opening PRs under its own app identity. The start conditions and trigger details were not checked (not verified).
- **Aider, Cline**: centered on local CLI and IDE use. Remote or CI execution features were not checked (not verified).

## 7. Verification and Review Features

- **Aider auto-lint**: lints edited files by default. `--no-auto-lint` turns this off. `--lint-cmd` sets the command; it receives filenames, must print errors, and must exit non-zero on failure. `--lint "language: cmd"` sets a per-language command. On a non-zero exit, Aider tries to fix the errors.
- **Aider auto-test**: `--test-cmd` sets a command that runs after edits when `--auto-test` is given. The docs suggest a command that both builds and tests the project (for example `dotnet build && dotnet test`).
- **Copilot coding agent review gate**: a PR created by the agent must be reviewed and merged by a person. By default, Actions workflows do not run until a user with write access approves them.
- **Cline**: the command approval flag acts as a gate, but whether Cline runs tests automatically was not checked (not verified).

## 8. Known Limits

- **Cline**: command classification depends on the flag the model attaches. The docs state that the examples are not guarantees, so the auto-approve categories cannot be verified against a fixed command list.
- **OpenHands**: the original Docker Sandbox page is marked legacy. The per-conversation Docker mode is documented separately in the Agent Canvas pages. Default descriptions from the two pages should not be mixed.
- **Copilot coding agent**: the agent cannot approve or merge its own PRs, and the user who asked for the PR cannot approve it either. If the repository requires approvals, a PR opened under the agent's app identity needs an extra approval. This rule is on by default, and administrators can turn it off. Automations ignore events from users without write access by default.
- **Aider**: automatic fix attempts exist, but the retry limit was not verified (not verified).

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: separating planning mode from execution mode
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]: using lint and tests as sensors
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: approval and merge restrictions, review of untrusted changes
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]: background execution from issues to PRs

## Sources

- https://aider.chat/docs/repomap
- https://aider.chat/docs/usage/lint-test.html
- https://docs.cline.bot/features/auto-approve
- https://docs.cline.bot/core-workflows/plan-and-act
- https://docs.openhands.dev/openhands/usage/sandboxes/docker
- https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution
- https://docs.openhands.dev/openhands/usage/cloud/github-installation
- https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations
