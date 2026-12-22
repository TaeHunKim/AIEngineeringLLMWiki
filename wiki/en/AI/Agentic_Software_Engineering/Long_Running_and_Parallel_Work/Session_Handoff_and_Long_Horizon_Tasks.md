---
order: 1
---

# Session Handoff and Long-Horizon Tasks

## Overview

A coding agent session usually ends inside a single context window. But an app with dozens of interlocked features, or a migration that takes several days, does not fit in one session. The next session then starts without knowing what the previous one finished and what it left broken. This document covers the **handoff artifacts** that connect one session to the next, the scope of work to assign at once, the procedure for verifying an agent's "done" claim, and the limits that stop automatic retries.

Anthropic defined this problem in its long-running agent harness post as work that spans multiple context windows. It split the work into an initializer agent for the first session and a coding agent for later sessions [1]. This document carries that structure over as tool-independent principles.

## Core Concepts and Decision Criteria

### 1. Initialization Artifacts

The first session builds an environment that lets the next session start immediately, rather than implementing features. Anthropic's example includes four artifacts [1].

| Artifact                                   | Role                                                                 | What happens without it                                               |
| ------------------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Initialization script (e.g., `init.sh`)    | Starts the development server and tests with one command             | The next session spends time working out how to run the project       |
| Progress log (e.g., `claude-progress.txt`) | Records, per session, what was done, what remains, and known defects | The next session must reconstruct the state from git history and code |
| Feature list (e.g., `feature_list.json`)   | Splits the requirements into features and gives each item a status   | With no completion criterion, premature completion appears            |
| Initial commit                             | Fixes the set of files added during initialization                   | Later changes cannot be separated from the setup by diff              |

Anthropic also explained why the feature list is JSON rather than Markdown. In its observation, the model was less likely to inappropriately change or overwrite JSON files than Markdown files [1]. This is an observation from that experiment, not a law that applies to every model.

### 2. One Feature at a Time

To reduce the tendency of agents to attempt too much in one session, Anthropic assigned each session a single feature. At the end of a session, the code is left in a clean state, the progress log is updated, and the work is finished with a commit [1]. OpenAI's harness post addresses the same problem differently. It breaks large goals into smaller units such as design, code, review, and test, and boots the app per worktree so the agent can verify each change directly [2]. The progress log file is not central to the OpenAI post, so the correspondence between the two posts is partial.

### 3. Resume Procedure

Anthropic's coding agent prompt has each session start in the same order. It checks the working directory, reads the progress log and feature list, reviews recent changes with git log, starts the server with the initialization script, and runs one existing feature [1]. The purpose of this order is to surface defects that the previous session did not record before new feature work begins.

### 4. Done Criteria

Do not let the agent's own statement define completion. Anthropic observed agents marking features complete without verification. Its remedy was a feature list, with each feature changed to `passing` only after the agent had self-verified it [1]. A completion judgment should satisfy all three of the following conditions.

- The verification command for the feature was run in this session and passed.
- The result was recorded in the progress log.
- The status change is included in a commit, so the next session can review it by diff.

If the verification itself is weak, the completion judgment is weak too. Test quality checks are covered in [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]].

### 5. Stop and Handoff Limits

Long-running work needs conditions that stop it automatically. Retries add cost, and in many cases their chance of success falls with each round. Stripe's unattended coding agent, Minions, limits CI runs to at most two. CI runs consume tokens, compute, and time. After a first push, the agent fixes failing tests once more, pushes a second time, and then stops, according to Stripe [3]. This is Stripe's policy example. The limit value should be set by CI cost, the failure type (a reproducible failure or an environment problem), and the capacity for human review.

## Failure Cases and Counterexamples

### 1. Premature Completion Declaration

Hypothetical example. An agent verifies two of three features, writes "I have implemented all features," and ends the session. If the next session treats this sentence as evidence, it builds on unverified features. The safeguard is to check the `passing` status in the feature list and the execution log first, at the start of the next session.

### 2. Stale Progress Log

Hypothetical example. The progress log describes the state from three days ago, and in the meantime someone else changed the same API and merged it into main. The next session trusts the log and fixes parts that have already changed. Do not trust the log alone: reconcile it against the checkout, base, HEAD, and upstream history.

### 3. Counterexample: A Task That Finishes in One Session

Hypothetical example. Creating a new progress log and feature list to fix one typo in a configuration file makes the documentation larger than the task. For this kind of work, the commit message and the verification result are enough.

### 4. Unbounded Retries

Hypothetical example. If CI keeps failing on the same test and the agent repeats its fixes, only the cost grows. Set a limit; when it is reached, leave the failure log and hypotheses and stop. The next action is decided by a person.

## Deliverable Example

Below is a handoff record after a second session finished a hypothetical CSV export feature for payment history. It has not been execution-verified.

```text
progress.txt (hypothetical example)
[Session 2] 2026-12-20
- Done: F-02 fix CSV header order. Test export_header_order passes. commit a1b2c3
- Remaining: F-03 fix amount to two decimal places. Test fails (rounding boundary)
- Base: main@7f3e9a0; HEAD: a1b2c3; compare upstream when resuming
- Known defect: an empty payment history produces an empty file without a header
- Reproduce: pytest tests/export/test_empty.py — fails because the header is missing (hypothetical)
- Next session start: run init.sh → rerun 1 export test → begin at F-03
```

```json
{
  "id": "F-03",
  "description": "The amount column is printed with exactly two decimal places",
  "verify": "pytest tests/export/test_amount_format.py",
  "passing": false
}
```

## Boundary Definition

| Document                                                                                                                   | Subject                                        | Relationship to this document                                                                  |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Harness_Engineering/Durable_Execution\|Durable_Execution]]                                             | Runtime-level state persistence and resumption | Runtime checkpoints are covered there; human-readable handoff artifacts are covered here       |
| [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic_Context_Management]]                           | Context management within one session          | Handoff between sessions is covered here                                                       |
| [[en/AI/Engineering/Context_Engineering/LLM_Memory\|LLM_Memory]]                                                           | Long-term memory structures used by models     | A progress log is a file in the repository, not model memory                                   |
| [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task_Scoping_and_Delegation]] | Task scope and completion conditions           | Defining done-when for one feature is covered there; splitting work by session is covered here |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                             | Human approval points                          | Conditions for handing off to a person after a stop are decided there                          |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]] · [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]]

## Sources

- **[1]** Anthropic, "Effective harnesses for long-running agents", 2025-11-26 — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (Accessed 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (Accessed 2026-12-21)
- **[3]** Stripe, "Minions: Stripe's one-shot, end-to-end coding agents", 2026-02-09 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents (Accessed 2026-12-21)
