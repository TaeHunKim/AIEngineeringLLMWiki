---
aliases:
  - ai/sources/coding_agent_vendor_docs
---

# Coding Agent Vendor Docs

## Metadata

- **File name**: N/A (web documentation)
- **Authors**: The publishers of each product's official documentation (Anthropic, OpenAI, Google, OpenCode, Aider, Cline, OpenHands, GitHub)
- **Published**: Recorded only where the page states a date. Anthropic Engineering post 2025-10-20; Gemini CLI transition notice 2026-05-19 (posted). Others not stated
- **Source type**: Official documentation and technical blog
- **Related fields**: Agentic Software Engineering
- **Date checked**: Claude Code and Codex 2026-12-21; Antigravity, OpenCode, and other products 2026-12-22
- **Topic**: Primary documentation list cited by the product pages of the five groups, and the scope of what was checked

## Summary

This page groups the official documentation and technical blog posts cited by the product pages in [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]], by product. Each entry notes the topic that the product page relies on in that document. Where a document does not state a date or version, it is marked "not stated". The date each product's pages were read differs by product. Limitations and execution status for each entry are in [[en/AI/sources/Coding_Agent_Product_Docs|Coding Agent Product Docs]].

## Source List

### Claude Code (date checked 2026-12-21)

- Version notations recorded by the product page: v2.1.277 (direct reading of AGENTS.md), v2.1.283 (auto as the default for the built-in terminal), v2.1.302 (`claude -p` default manual), v2.1.349 (default concurrent subagent limit). The page does not record which URL each came from. The publication version and date of the documentation itself are unverified.
- **Memory**: https://code.claude.com/docs/en/memory. Date/version: not stated. Topic: scope of discovery for CLAUDE.md, AGENTS.md, and `.claude/rules/`
- **Choose a permission mode**: https://code.claude.com/docs/en/permission-modes. Date/version: not stated. Topic: permission mode table and the order that determines the starting mode
- **Configure permissions**: https://code.claude.com/docs/en/permissions. Date/version: not stated. Topic: rule evaluation order deny → ask → allow, and tool-removal rules
- **Hooks reference**: https://code.claude.com/docs/en/hooks. Date/version: not stated. Topic: hook event list and blocking with `PreToolUse`
- **Bash sandboxing**: https://code.claude.com/docs/en/sandboxing. Date/version: not stated. Topic: `/sandbox` modes and scope of application
- **Choose a sandbox environment**: https://code.claude.com/docs/en/sandbox-environments. Date/version: not stated. Topic: choosing an isolated environment for unattended runs
- **Security**: https://code.claude.com/docs/en/security. Date/version: not stated. Topic: reviewing proposed commands and handling untrusted content
- **Create custom subagents**: https://code.claude.com/docs/en/sub-agents. Date/version: not stated. Topic: subagent definition fields, execution mode, nesting
- **Extend Claude with skills**: https://code.claude.com/docs/en/skills. Date/version: not stated. Topic: skill directory structure and frontmatter
- **Run parallel sessions with worktrees**: https://code.claude.com/docs/en/worktrees. Date/version: not stated. Topic: `--worktree` and `.claude/worktrees/`
- **GitHub Actions**: https://code.claude.com/docs/en/github-actions. Date/version: not stated. Topic: `anthropics/claude-code-action`, trigger permission checks, authentication setup
- **Claude Code on the web**: https://code.claude.com/docs/en/claude-code-on-the-web. Date/version: not stated. Topic: cloud sessions and environment settings
- **Anthropic Engineering, Making Claude Code safer with sandboxing** (technical blog): https://www.anthropic.com/engineering/claude-code-sandboxing. Date: 2025-10-20. Topic: background on sandbox design

### Codex (date checked 2026-12-21)

The product page records that the Codex CLI version was not confirmed (unverified). The cloud documentation is split between "Codex Cloud (Legacy)" and current pages.

- **Sandbox**: https://developers.openai.com/codex/concepts/sandboxing. Date/version: not stated. Topic: sandbox mode and per-OS implementation
- **Agent approvals & security**: https://developers.openai.com/codex/agent-approvals-security. Date/version: not stated. Topic: approval policy, approval flow, security guidance
- **Custom instructions with AGENTS.md**: https://developers.openai.com/codex/guides/agents-md. Date/version: not stated. Topic: discovery of AGENTS.override.md and AGENTS.md, size cap
- **Config basics**: https://developers.openai.com/codex/config-basic. Date/version: not stated. Topic: configuration file locations and profiles
- **Configuration reference**: https://developers.openai.com/codex/config-reference. Date/version: not stated. Topic: configuration keys and precedence
- **Codex CLI**: https://developers.openai.com/codex/cli. Date/version: not stated. Topic: how the CLI runs
- **Slash commands in Codex CLI**: https://developers.openai.com/codex/cli/slash-commands. Date/version: not stated. Topic: `/plan`, `/permissions`, `/agents`, `/subagents`
- **Non-interactive mode**: https://developers.openai.com/codex/noninteractive. Date/version: not stated. Topic: default sandbox for `codex exec`
- **Codex GitHub Action**: https://developers.openai.com/codex/github-action. Date/version: not stated. Topic: `openai/codex-action@v1` inputs and `drop-sudo`
- **Codex Cloud**: https://developers.openai.com/codex/cloud. Date/version: not stated. Topic: current cloud task flow
- **Codex Cloud (Legacy) environments**: https://developers.openai.com/codex/cloud/environments. Date/version: not stated. Topic: setup and maintenance scripts (Legacy)
- **Codex Cloud (Legacy) internet access**: https://developers.openai.com/codex/cloud/internet-access. Date/version: not stated. Topic: agent internet access settings (Legacy)
- **Hooks**: https://developers.openai.com/codex/hooks. Date/version: not stated. Topic: hook location, events, and behavior on failure
- **Subagents**: https://developers.openai.com/codex/subagents. Date/version: not stated. Topic: `agents.*` settings and the default subagent state
- **Agent Skills**: https://developers.openai.com/codex/skills. Date/version: not stated. Topic: `SKILL.md` structure and discovery paths
- **Worktrees**: https://developers.openai.com/codex/app/worktrees. Date/version: not stated. Topic: worktree feature in the desktop app
- **Review GitHub pull requests with Codex**: https://developers.openai.com/codex/integrations/github. Date/version: not stated. Topic: PR code review and `## Code Review Rules`
- **Auto-review**: https://developers.openai.com/codex/sandboxing/auto-review. Date/version: not stated. Topic: AI reviewer that checks approval requests (not code review)

### Antigravity (date checked 2026-12-22)

The product page cites version notations written in the documentation body (App 2.39.0 and 2.40.0, CLI 1.5.14 and 1.5.28, and others). The page does not record which URL each notation appears on, and the behavior of those versions was not verified.

- **Documentation index**: https://antigravity.google/docs/. Date/version: not stated. Topic: product structure
- **Rules**: https://antigravity.google/docs/rules/. Date/version: not stated. Topic: discovery paths, `trigger` frontmatter, activation modes
- **Agent skills**: https://antigravity.google/docs/skills/. Date/version: not stated. Topic: `SKILL.md`, progressive disclosure, budgets
- **Agent permissions**: https://antigravity.google/docs/permissions/. Date/version: not stated. Topic: rule format, presets, Deny > Ask > Allow
- **Terminal sandbox**: https://antigravity.google/docs/sandbox/. Date/version: not stated. Topic: isolation per OS, blocked paths
- **Hooks**: https://antigravity.google/docs/hooks/. Date/version: not stated. Topic: hook locations and differences between CLI and App
- **Choose an execution mode (CLI)**: https://antigravity.google/docs/cli/modes/. Date/version: not stated. Topic: CLI execution modes
- **Headless mode (CLI)**: https://antigravity.google/docs/cli/headless/. Date/version: not stated. Topic: `-p` execution and authentication
- **Antigravity CLI settings**: https://antigravity.google/docs/cli/using/. Date/version: not stated. Topic: configuration file locations (partially checked)
- **Custom subagents**: https://antigravity.google/docs/subagents/. Date/version: not stated. Topic: subagent invocation and workspace options
- **Remote Agents**: https://antigravity.google/docs/remote-agents/. Date/version: not stated. Topic: execution environment, default permissions, secret values
- **Migrate from Jules**: https://antigravity.google/docs/migration/jules/. Date/version: per the page's dates, Jules read-only from 2026-11-11 and ending 2026-12-31. Topic: end-of-service schedule and migration path
- **Migration - Antigravity CLI**: https://antigravity.google/docs/cli/gcli-migration/. Date/version: not stated. Topic: Gemini CLI migration (only the table of contents and question list were checked)
- **Gemini CLI transition notice** (GitHub Discussion): https://github.com/google-gemini/gemini-cli/discussions/27274. Date: posted 2026-05-19, date shown 2026-06-18. Topic: announcement that the terminal experience moves to Antigravity CLI

### OpenCode (date checked 2026-12-22)

The product page relied only on the V2 documentation. The path `https://opencode.ai/docs/v2/` returned 404, so the V2 table of contents was checked on the `/docs/` home page. `/docs/rules/` redirects to the instructions page. The documentation had no product version notation.

- **Documentation home (V2 table of contents)**: https://opencode.ai/docs/. Date/version: not stated. Topic: table of contents, install paths, links for migrating from V1
- **Instructions**: https://opencode.ai/docs/instructions/. Date/version: not stated. Topic: AGENTS.md discovery, CLAUDE.md fallback, `instructions` array
- **Permissions**: https://opencode.ai/docs/permissions/. Date/version: not stated. Topic: rule format, last match wins, default policy, shell scanner
- **Agents**: https://opencode.ai/docs/agents/. Date/version: not stated. Topic: agent locations, modes, built-in agents, merging
- **Config**: https://opencode.ai/docs/config/. Date/version: not stated. Topic: configuration locations and precedence, worktree, subagent depth
- **Skills**: https://opencode.ai/docs/skills/. Date/version: not stated. Topic: discovery paths, IDs, precedence, permissions
- **Plugins**: https://opencode.ai/docs/plugins/. Date/version: not stated. Topic: load paths, disabling, CLI
- **MCP servers**: https://opencode.ai/docs/mcp-servers/. Date/version: not stated. Topic: local and remote servers, OAuth, configuration format

### Other Coding Agents (date checked 2026-12-22)

Most of these documents have no date or version, so the date the page was opened stands in as the recheck point. The OpenHands Docker Sandbox document is marked "legacy documentation".

- **Aider, Repository map**: https://aider.chat/docs/repomap. Date/version: not stated. Topic: how the repo map is built and passed as context
- **Aider, Linting and testing**: https://aider.chat/docs/usage/lint-test.html. Date/version: not stated. Topic: `--lint-cmd`, `--test-cmd`, `--auto-test`
- **Cline, Auto Approve & YOLO Mode**: https://docs.cline.bot/features/auto-approve. Date/version: not stated. Topic: auto-approve categories and the `requires_approval` flag
- **Cline, Plan & Act Mode**: https://docs.cline.bot/core-workflows/plan-and-act. Date/version: not stated. Topic: read-only restriction in Plan mode
- **OpenHands, Docker Sandbox**: https://docs.openhands.dev/openhands/usage/sandboxes/docker. Date/version: not stated (marked legacy). Topic: original Docker sandbox description
- **OpenHands, Run Each Conversation in Its Own Docker Container (Agent Canvas)**: https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution. Date/version: not stated. Topic: per-conversation Docker containers and bind mounts
- **OpenHands, GitHub Integration (OpenHands Cloud)**: https://docs.openhands.dev/openhands/usage/cloud/github-installation. Date/version: not stated. Topic: repository permissions, short-lived tokens, issue label and comment triggers
- **GitHub Copilot, Risks and mitigations for GitHub Copilot cloud agent**: https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations. Date/version: not stated. Topic: Git command restrictions, approval and merge limits, approval before Actions run
