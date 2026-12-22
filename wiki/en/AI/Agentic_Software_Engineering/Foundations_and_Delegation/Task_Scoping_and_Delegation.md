---
order: 2
---

# Task Scoping and Delegation

## Overview

The moment a task is assigned to an agent, control over execution decreases, while the burden of verifying the results remains with the human. Therefore, three things must be decided before delegation: how to delegate, what constitutes completion, and where to set the boundaries. This document covers the decision-making process for those elements.

## Three Choices

| Choice                  | When to use                                                                                                           | When not to use                                                                                   | Deliverable                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Handle directly         | When judgment is key and context is in your head. When changes are only a few lines.                                  | When repetitive tasks make human time a bottleneck; consider delegating.                          | Human-written changes                      |
| Delegate research       | When read-only exploration is long and a summary is sufficient. e.g., caller lists, impact scope.                     | When files must be changed immediately based on research results without established criteria.    | Summary with evidence and unverified lists |
| Delegate implementation | When expected behavior can be written as executable assertions and the change scope can be limited to specific files. | When expected values vary by person, or when dealing with irreversible data and external systems. | Changes with verification evidence         |

The principle is simple. Delegate research without write permissions, and delegate implementation along with verification criteria. Anthropic's Claude Code documentation also advises delegating research to subagents because exploring large codebases fills the context ("Delegate research to subagents").

## Four Elements: Goal, Context, Constraints, Done-when

OpenAI's Codex guide recommends including four elements in a good prompt: Goal, Context, Constraints, and Done-when. The Done-when condition should be written as a verifiable state, such as "tests pass," "behavior changes," or "the bug is no longer reproducible."

```text
Goal:        Modify free shipping threshold to 50,000 KRW or more (Virtual case)
Context:     calcShippingFee in shipping/fee.ts, tests in shipping/fee.test.ts (hypothetical paths)
Constraints: Do not modify payment/coupon modules, maintain public function signatures, do not add new dependencies
Done when:   50,000 won case failed before modification, passed after modification. All existing tests passed. Two or fewer changed files
```

## Execution Boundaries: Permissions, Budget, and Termination Conditions

Delegation cards include three additional elements.

- **Permissions**: Specify whether to allow read, file edit, shell command, network, and remote push individually. Do not set to "Allow All." The card is a request, not enforcement: apply restrictions to the sandbox, tool policies, and credentials too. Since the implementation of permission modes varies by product, use the general principles of [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] as a standard.
- **Budget**: Number of attempts, time, and token limits. The numbers are example values determined by the team. For example, stop if the same test fails twice.
- **Termination Conditions**: When files outside the specification must be modified, when data deletion or migration is required, when an external payment system must be called, or when the budget limit is reached. Request a report on what was verified and what was blocked upon termination.

## Failure Case: Requests That Should Not Be Delegated

"Clean up duplicate orders automatically" cannot be turned into a delegation card.

- **No goal.** It is not specified what constitutes a duplicate order (e.g., same product and same timestamp, or same payment key).
- **Irreversible operations.** Order cancellations, payment refunds, and data deletions change external states.
- **No definition of done.** It is not written how to verify that the orders have been "cleaned up."

Correct decomposition involves three steps: ① Delegate investigation: Create a read-only list of duplicate candidates and the reasoning for judgment (matching payment keys, time differences, etc.). ② A human defines the judgment criteria and approves the target list. ③ Implementation: Using the approved list and criteria as input, start by executing a dry run that outputs results without making actual changes.

## Scope Definition

| Topic                                    | What this document covers                                     | What other documents cover                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Choosing Workflows and Agents            | Criteria for determining delegation units                     | [[en/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent Architectures]] (workflow and agent)            |
| Permission Modes and Long-running Tasks  | Permissions and budget items for delegation cards             | [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous Systems]]                |
| Permission Hooks and Approval Mechanisms | Judgment for replacing stop conditions with mechanical checks | [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                           |
| Planning Agreement Before Implementation | Items to be finalized before delegation                       | [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows\|Plan and Act Workflows]] |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[en/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]]

## Sources

- **[1]** OpenAI, "Best practices" (Codex, ChatGPT Learn) — https://developers.openai.com/codex/learn/best-practices (Updated 2026-12-20 per page metadata, verified 2026-12-21)
- **[2]** Anthropic, Claude Code documentation "Common workflows" — https://docs.anthropic.com/en/docs/claude-code/tutorials (Verified 2026-12-21)
