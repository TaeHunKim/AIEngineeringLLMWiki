---
title: Codebase Harness and Sensors
order: 3
---

# Codebase Harness and Sensors

## Overview

A harness is the set of guides and sensors that surround an agent. Böckeler distinguishes guides, which act before the agent does something and raise the chance of a good result (feedforward), from sensors, which observe results after the agent acts and help it self-correct (feedback) [1]. This document covers how to arrange both on the repository side. The harness at the model and runtime level is covered by [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], and the composition of the working surfaces is covered by [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]].

## Guides and Sensors

- **Guides**: things such as instructions, skills, templates, and architecture documents that improve the result of the first attempt.
- **Sensors**: things such as tests, linters, type checkers, and structural analysis that observe results and judge them.
- **Execution type**: computational (deterministic) sensors run in milliseconds to seconds and their results are reliable. Inferential (LLM-based) sensors are costly and non-deterministic, but add semantic judgment [1].

According to Böckeler, computational sensors reliably catch structural problems such as duplicate code, cyclomatic complexity, missing test coverage, architectural drift, and style violations. Problems such as misdiagnosis, overengineering, and misunderstood instructions are often not caught reliably by sensors [1]. A sensor is a meaningful judge only when the specification is clear.

## Fast Local Verification

Sensors must be fast enough to run with every change [1]. Böckeler recommends placing checks as far left in the lifecycle as possible, meaning before commit and before integration. Linters, fast tests, and basic structural checks go before commit; slower integration checks go in CI; and drift that accumulates over time, such as dead code and dependency staleness, runs in separate continuous sensors [1]. With this split, an agent can see and fix its own mistakes within seconds.

## Structural Tests

Structural tests pin module boundaries and dependency directions as executable tests. Böckeler gives an example of ArchUnit tests that check module-boundary violations, run from a pre-commit hook or an agent hook [1]. OpenAI's harness engineering account describes fixed layers per domain, with dependency directions validated by custom linters and structural tests [2]. The advantage is that the rule becomes executed code rather than prose. The cost is writing the rule, and Böckeler notes that agents can help draft structural tests [1].

## Linter Messages That Carry the Fix

OpenAI's account says that because its linters were custom, it wrote the error messages to include remediation instructions, which inject the fix into the agent's context [2]. Böckeler also cites linter output that includes correction instructions as a powerful sensor for agent self-correction [1].

A good message has four parts: what was violated, why it is prohibited, how to fix it, and how to verify again. In this document's assessment, when the fourth part is missing, an agent is more likely to work around the check than to fix the rule.

## Per-Worktree Observability

OpenAI's account describes making the app bootable per git worktree, so each change runs its own instance. Each worktree gets an ephemeral logs, metrics, and traces stack that is torn down when the task completes [2]. Observability data from parallel agents therefore does not mix. This is an example from OpenAI's internal setup and not a requirement for every repository. In a small repository, confirming that each worktree can be started is often enough as a first step (this document's assessment).

## Local Hook Bypass and Remote CI

A local pre-commit hook is a sensor that gives fast feedback, but it can be bypassed. According to Git's documentation, `git commit --no-verify` skips the pre-commit and commit-msg hooks [3]. An agent can run the same command, so a local hook cannot be the final judgment. Remote CI provides independent check results, and the local hook runs the same commands faster. To block a merge, configure the PR check as required in branch protection or a ruleset. If the two places run different checks, "passes locally, fails in CI" keeps recurring, so both should call the same script (this document's assessment).

## Failure Case

Hypothetical case: a team runs a linter in its pre-commit hook, but the linter prints only one line, "forbidden import." The agent cannot tell which import to change or how, so it adds a linter-exception comment and passes the check. The next day the same violation appears in another file. The cause is that the sensor judged but gave no path to a fix. The remedy is to change the message format.

## Deliverable Example

Hypothetical example: a linter error message format.

```text
[layer-boundary] billing/domain/refund.ts imports the ui/ module (hypothetical example)
Reason: the domain layer must not depend on the UI layer.
Fix: move the shared type to shared/types and change the import in this file.
Re-verify: npm run lint:arch -- billing
```

Hypothetical example: a sensor placement table.

| Stage               | Where it runs    | Example checks                  | On failure                                          |
| ------------------- | ---------------- | ------------------------------- | --------------------------------------------------- |
| Right after an edit | Agent hook       | Linter, type check              | The agent fixes it in the same turn                 |
| Before commit       | Local pre-commit | Fast tests, structural tests    | Commit blocked (can be bypassed with `--no-verify`) |
| Pull request        | CI               | Full tests, integration checks  | Merge blocked only when required by policy          |
| Periodic            | Scheduled job    | Dead code, dependency staleness | Creates a cleanup PR                                |

## Scope Definition

| Topic                             | What this document covers                   | What other documents cover                                                                                                                      |
| --------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Overall harness composition       | Guides and sensors placed in the repository | [[en/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]]                                                              |
| Working surfaces                  | How to prepare the repository               | [[en/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent Workbench]]                                                                      |
| Permissions and hook mechanics    | Judgment on placing hooks as sensors        | [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                                          |
| Verification of a specific change | The repository's own checking system        | [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]] · [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]] · [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]

## Sources

- **[1]** Birgitta Böckeler, "Harness engineering for coding agent users," martinfowler.com, 2026-04-02 — https://martinfowler.com/articles/harness-engineering.html (verified 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world," 2026-02-11 — https://openai.com/index/harness-engineering/ (verified 2026-12-21)
- **[3]** Git documentation, "git-commit," the `--no-verify` option — https://git-scm.com/docs/git-commit (verified 2026-12-21)
