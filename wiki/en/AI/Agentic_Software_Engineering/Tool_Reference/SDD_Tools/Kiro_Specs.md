---
order: 3
title: Kiro Specs
---

# Kiro Specs

Kiro is an IDE-centric agentic development product, and its spec functionality is a structured workflow that starts from requirements or design and extends to `tasks.md`. This document summarizes Feature Spec, Bugfix Spec, steering, and hooks based on official documentation.

> Basis: **Based on official documentation, not executed directly.** No IDE, CLI, Web, or Mobile environment was executed in this review. Confirmed on 2026-12-21.

## Evidence

| Item                      | Value                                                                                                                                                                                                                                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Official Documentation    | https://kiro.dev/docs/specs/ (Feature Specs: sub-pages of requirements-first, tech-design-first in https://kiro.dev/docs/specs/feature-specs/. Bugfix Specs: https://kiro.dev/docs/specs/bugfix-specs/. steering: https://kiro.dev/docs/steering/. hooks: https://kiro.dev/docs/hooks/) |
| Bug Page Update Indicator | "Page updated: August 4, 2026" (at the bottom of the bugfix page)                                                                                                                                                                                                                       |
| Feature Introduction Date | 2026-02-18. The blog "New spec types: fix bugs and build on top of existing apps" and the IDE 0.10 changelog introduce Design-First and Bugfix workflows on the same date                                                                                                               |
| Version Pinning           | None (web documentation). Differences in features by IDE version were not verified                                                                                                                                                                                                      |

## Feature Spec

The deliverables are `requirements.md`, `design.md`, and `tasks.md`. There are two workflows.

- **Requirements-First**: Requirements → Design → Tasks. Used when the system behavior is known and the architecture is determined during the design phase.
- **Design-First**: Design → Requirements → Tasks. Used when the architecture or low-level design comes first, and feasible requirements are derived from that design. Official documentation cites cases with strict non-functional requirements, such as performance or compliance.

Quick Spec generates all three deliverables at once without approval gates. Official documentation recommends using it for well-understood features.

## EARS Notation

The official documentation states that `requirements.md` uses EARS (Easy Approach to Requirements Syntax) notation to write testable requirements. The format used in Bugfix documents is as follows.

```text
WHEN [condition] THEN the system SHALL [expected behavior]
```

## Bugfix Spec

The deliverables are `bugfix.md`, `design.md`, and `tasks.md`.

- **Current Behavior (Defect)**: `WHEN [condition] THEN the system [incorrect behavior]`. Specifies the defect.
- **Expected Behavior (Correct)**: `... THEN the system SHALL [correct behavior]`. Specifies the expected behavior.
- **Unchanged Behavior (Regression Prevention)**: `... THEN the system SHALL CONTINUE TO [existing behavior]`. Specifies the behavior that must remain unchanged.

The design stage involves analyzing the cause and defining properties. The official documentation gives three examples: the current implementation shows incorrect behavior, the behavior is correct after the fix, and unchanged behavior continues to function. The tasks stage includes property-based testing (PBT) and is configured to reproduce the bug, verify the fix, and confirm no regressions.

## steering

Steering is a feature that allows you to define project rules in markdown files so that the same explanations do not need to be repeated in every conversation. Workspace steering is placed in `.kiro/steering/`, and global steering is placed in `~/.kiro/steering/`. The official table also indicates support for AGENTS.md. The official steering guide describes `always` (every interaction), `fileMatch` (matching file patterns), `manual` (explicit reference), and `auto` (request matches the description). Custom agents must explicitly include steering in their resources.

## hooks

Hooks automatically execute shell commands or agent prompts when an event occurs in a session. Common use cases include running linters or formatters after file changes, blocking tool execution (PreToolUse gate), generating tests for new source files, and performing checks before commits.

## tasks execution and wave

According to the official documentation, Kiro analyzes the dependencies of `tasks.md` and divides tasks into waves. Wave 1 consists of tasks without dependencies, and Wave 2 consists of tasks that become executable once Wave 1 is completed. Tasks within the same wave are executed simultaneously, while waves are executed in sequence. Optional sub-tasks marked with `*` are not included in the completion conditions.

## Platform Support (Official Table)

| Feature                              | IDE       | CLI           | Web           | Mobile        |
| ------------------------------------ | --------- | ------------- | ------------- | ------------- |
| Feature Specs                        | Supported | Supported     | Supported     | Supported     |
| Bugfix Specs                         | Supported | Supported     | Supported     | Supported     |
| Quick Spec                           | Supported | Supported     | Supported     | Supported     |
| Parallel task execution              | Supported | Supported     | Supported     | Supported     |
| Analyze Requirements                 | Supported | Supported     | Not Supported | Not Supported |
| Correctness (property-based testing) | Supported | Not Supported | Not Supported | Not Supported |

On Mobile, the spec screen only displays requirements.md, design.md, and tasks.md. The official table states that bugfix.md must be read via Web or through conversation with an agent.

## Obsolescence by Timeline

Kiro changes its features along with IDE versions. Comparison data for Kiro prior to 2026-02-18 may not include Design-First and Bugfix. The feature descriptions in this document are based on the official page read on 2026-12-21.

## Limitations

- No IDE, CLI, Web, or Mobile environment was run directly in this review. Workflow screens and actual output formats were not verified.
- Detailed behavior by license and platform was not verified.
- Pricing and plans are not included in this text.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: Principles and decision criteria
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Tool comparison
