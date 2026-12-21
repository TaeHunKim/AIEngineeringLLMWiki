---
aliases:
  - ai/sources/coding_agent_product_docs
---

# Coding Agent Product Docs

## Metadata

- **File name**: N/A (official documentation set)
- **Authors**: The publishers of each product's official documentation (Anthropic, OpenAI, Google, OpenCode, Aider, Cline, OpenHands, GitHub)
- **Published**: Publication dates of the documents checked are mostly not stated. Only dates recorded by the product pages are carried over
- **Source type**: Official documentation set
- **Related fields**: Agentic Software Engineering
- **Date checked**: Varies by product (see each section)
- **Topic**: Facts relied on by the coding agent product pages, the date checked, execution status, and limitations

## Summary

This page condenses, product by product, the facts that the coding agent product pages actually rely on in [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]. Each section contains the date checked, the scope read, the version basis, the facts the page relies on, the execution status, and a one-line limitation. Document URLs appear once each in [[en/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]. The product pages are the authoritative source for product facts.

## Source List

### Claude Code

- **Date checked**: 2026-12-21
- **Scope read**: 12 official documents and 1 Anthropic Engineering post
- **Version basis**: Four feature-level version notations (v2.1.277, v2.1.283, v2.1.302, v2.1.349). The publication version of the documentation itself is unverified
- **Facts the page relies on**: Six permission modes and how the starting mode is determined, rule evaluation deny → ask → allow, sandbox off by default and limited to shell commands, `claude -p` refuses calls that need approval, default concurrent subagent limit
- **Execution status**: Product not installed or run, and configuration files not changed. Based on official documentation
- **Limitation**: The default mode varies with version and execution method, so the actual default must be checked in the execution environment

### Codex

- **Date checked**: 2026-12-21
- **Scope read**: 18 official documents. The cloud documentation exists in both Legacy and current versions
- **Version basis**: The Codex CLI version was not confirmed in the documents read (unverified)
- **Facts the page relies on**: Separation of sandbox mode and approval policy, network off by default, configuration precedence, `PreToolUse` hook, `drop-sudo` default in the GitHub Action, `codex exec` read-only by default, auto-review is approval review
- **Execution status**: Product not installed or run, and configuration files not changed. Based on official documentation
- **Limitation**: The CLI default approval policy, the sandbox effect of plan mode, and whether local MCP servers run inside the sandbox are not stated in the documentation checked

### Antigravity

- **Date checked**: 2026-12-22
- **Scope read**: 13 official documents and 1 Gemini CLI transition notice (GitHub Discussion)
- **Version basis**: Version notations in the documentation body (App 2.39.0 and 2.40.0, CLI 1.5.14 and 1.5.28) are cited. The behavior of those versions was not verified
- **Facts the page relies on**: The `trigger` frontmatter requirement in Rules and non-discovery of rules in subfolders, Deny > Ask > Allow with three presets, sandbox implementation per OS, hook locations, Remote Agents default of Turbo, Jules end date 2026-12-31
- **Execution status**: Product not installed or run. Only the documentation pages were read over HTTP
- **Limitation**: The body of the verification and review features and the MCP configuration format were not read, and the work-account constraints apply only to what the documentation describes

### OpenCode

- **Date checked**: 2026-12-22
- **Scope read**: 8 V2 documents. V1 documentation and web search results were not used
- **Version basis**: The documentation has no product version notation. `https://opencode.ai/docs/v2/` returned 404, so the V2 table of contents was checked on the `/docs/` home page
- **Facts the page relies on**: AGENTS.md discovery and CLAUDE.md fallback, last match wins in permissions, default permission descriptions for plan, explore, and general, skill source precedence, `mcp.servers` configuration format, default `subagent_depth` of 2
- **Execution status**: Product not installed or run. Only the documentation pages were read over HTTP
- **Limitation**: The documents conflict on the subagent execution permission of `general`; the sandbox entry and the CI automation documentation were not confirmed

### Other Coding Agents (Aider, Cline, OpenHands, GitHub Copilot)

- **Date checked**: 2026-12-22
- **Scope read**: 8 official documents (Aider 2, Cline 2, OpenHands 3, GitHub Copilot 1)
- **Version basis**: Most documents have no date or version. The OpenHands Docker Sandbox document is marked legacy
- **Facts the page relies on**: Aider's repo map and automatic lint and test, Cline's read-only restriction in Plan mode and model-flag-based auto-approval, OpenHands' per-conversation Docker containers, Copilot agent's limits on Git commands and merging
- **Execution status**: Product not installed or run. Only the documentation pages were read over HTTP
- **Limitation**: For all four products, most extension mechanisms and the permission models are unverified, and each product covers a different subset of the comparison axes

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]: product comparison matrix and selection criteria
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: verification rules and recheck criteria
- [[en/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]: list of document URLs
