---
order: 8
title: Tool Reference
---

# Tool Reference

While the conceptual chapters of the Agentic Software Engineering track cover principles and decision criteria, this area records how those principles are implemented in actual tools. Frequently changing facts, such as product output structures, command names, and default behaviors, are documented only here and linked from the conceptual chapters.

## Verification Rules

All tool documentation must include the following information at the top.

- **Verification Date**: `2026-12-21 확인` format. Official documentation may have changed after this date.
- **Reference**: The URL of the official documentation read and the version or commit SHA. For open-source projects, use the commit; for products with only web documentation, use the page update indicator.
- **Execution Status**: Use one of the following three notations:
  - `직접 실행`: Executed the command and verified the results. Include the execution environment and exit code.
  - `공식 문서 기준, 직접 미실행`: Description is based on official documentation, but execution was not possible (e.g., IDE-only products, commands requiring LLM or login).
  - `미확인`: Could not find the corresponding fact in the official documentation.

Do not include pricing, model names, plan limits, or fee differences. These values change frequently and are irrelevant to the criteria for tool selection.

## When to Recheck

Recheck the document if any of the following occur:

- The major or minor version of the tool changes. Command names, output paths, and slash command notations often change together.
- The commits or releases cited as evidence change.
- Changes to the feature appear in the official changelog or page update notifications.
- The `미확인` item in the document is confirmed in the official documentation.

## Document List

- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Common output models, comparison tables, and selection criteria for Spec-Driven Development tools. Individual documents cover GitHub Spec Kit, Kiro, and OpenSpec, while other approaches with verified primary sources are kept in separate documents.
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]: Matrix and selection criteria comparing coding agent products along the same eight axes: instructions, permissions, extensions, parallel and remote execution, and verification features. Product documents are listed below.
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Claude_Code|Claude Code]]: instruction discovery, permission modes, hooks, sandbox, subagents, GitHub Actions
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Codex|Codex]]: AGENTS.md, sandbox and approval policy, hooks, subagents, GitHub Action, cloud tasks
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Antigravity|Antigravity]]: Rules, permission presets, sandbox, Remote Agents, Jules migration
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/OpenCode|OpenCode]]: instruction hierarchy, permissions, agents, skills, plugins, and MCP based on the V2 documentation
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Other_Coding_Agents|Other Coding Agents]]: Aider, Cline, OpenHands, and GitHub Copilot coding agent

The concept and principles of SDD are covered in [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]. For the overall track configuration, see [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]].

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]
