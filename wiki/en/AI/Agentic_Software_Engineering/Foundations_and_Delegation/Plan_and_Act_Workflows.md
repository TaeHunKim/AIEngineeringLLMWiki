---
order: 3
---

# Plan and Act Workflows

## Overview

Whether an agent includes a step to read the context and agree on a plan before modifying files directly impacts the cost of accumulating incorrect revisions. A planning stage provides visibility into the scope of changes and gives humans an opportunity to verify assumptions. This document covers those general principles and the errors that arise when attempting to infer safety properties solely from mode names.

## Three Steps

1. **Read-only Exploration.** File reading, searching, and dependency checking. Do not edit. The goal is to understand the current state and the scope of impact.
2. **Plan Consensus.** Write down the files to be changed, actions to preserve, verification commands, unconfirmed assumptions, and rollback methods, then have a human approve them.
3. **Implementation.** Make changes within the approved scope and execute verification commands to compare the results with the plan.

If a file outside the plan becomes necessary, stop implementation and reach a new consensus on the plan. Do not silently expand the plan.

```text
Plan: Modify free shipping threshold (Virtual case)
Changed files:     shipping/fee.ts (1 comparison operator), shipping/fee.test.ts (added cases)
Preservation action:     49,999 KRW 3,000 KRW, 50,001 KRW Free
Verification command:     Run entire test suite (including checking failures before modification)
Unconfirmed assumption:   Whether it is based on the amount before or after applying the coupon (left as a question)
Rollback:          Revert commit
Out of scope:       Payment, Coupon, Order DB
```

## Do not infer safety from the mode name

The name "plan mode" usually implies that **file editing is restricted**, but it guarantees nothing more. You cannot determine from the mode name whether shell commands are blocked, whether commands can modify files or send data over the network, or whether the execution environment is isolated. The following items should be verified:

- **File Writing**: Is the editing tool restricted?
- **Shell**: Are commands allowed? If so, are commands that change state (package installation, migration, write-mode formatters, git push) also restricted?
- **Network**: Are external calls possible?
- **Isolation**: What is the scope of the sandbox or container?

## Examples by Product

| Product             | Read-only Mode                                                                                          | Confirmed Behavior                                                          | Remaining Items                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Claude Code         | Starts with `--permission-mode plan` or switch with Shift+Tab. plan mode is displayed in the status bar | File editing is not possible. Shell commands can be executed for navigation | Whether to set separate permission rules so that shell commands do not change the state                              |
| Other Coding Agents | Mode names and definitions vary by product                                                              | Not finalized in this chapter                                               | Check product-specific items in [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]] |

## Failure Cases

1. **Starting without a plan, leading to scope creep.** A request to "fix shipping fee boundary values" escalated into a complete rewrite of the entire policy table. This could have been prevented if the file list had been verified during the planning stage.
2. **Allowing shell commands under the assumption of read-only access.** (Hypothetical case) A command executed during exploration triggered a local DB migration. This demonstrates that a mode name does not necessarily imply shell blocking.
3. **Silently modifying files outside the plan.** During implementation, an unplanned file became necessary and was modified without notice. Reviewers cannot know that the diff differs from the plan. The proper response is to stop and reach a new agreement.

## Scope Definition

| Subject                            | What this document covers                                                       | What other documents cover                                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Operating modes within a session   | General principles of the planning stage and prohibition of mode name inference | [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]] (Operation by product)                                |
| Spec as a planning output          | Minimum items for planning documents                                            | [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management\|Spec and Architecture Management]] |
| General theory of permission modes | Permission items for delegation cards                                           | [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]                                          |
| Sandbox mechanism                  | Items for verifying isolation scope                                             | [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                                                                 |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]

## Sources

- **[1]** Anthropic, Claude Code documentation "Common workflows" (Plan before editing) — https://docs.anthropic.com/en/docs/claude-code/tutorials (Accessed 2026-12-21)
- **[2]** Claude Academy, "The explore → plan → code → commit workflow" — https://academy.claude.com/courses/claude-code-101/the-explore-plan-code-commit-workflow (Confirmed the sentence "explores using shell commands even in plan mode" via search snippet. Full page could not be opened. Accessed 2026-12-21)
