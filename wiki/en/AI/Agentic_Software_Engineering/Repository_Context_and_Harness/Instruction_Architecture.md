---
title: Instruction Architecture
order: 1
---

# Instruction Architecture

## Overview

When an agent starts a task, it reads the repository's instruction files and acts on them as context. Instructions are the cheapest tool for carrying build commands, prohibitions, and team conventions. But as a repository grows, two problems appear. It becomes unclear which instructions apply to the file being edited, and as the number of sentences grows, none of them get followed reliably. This document covers principles for layering instructions, how to verify that they apply, and a criterion for separating what stays as an instruction from what is enforced mechanically.

## Layering Principles

Instruction file locations are a design clue. The AGENTS.md format site describes nearest-file precedence [1], but discovery, loading and conflict resolution vary by runtime. User instructions do not override system policy or enforced permissions. Verify the product behavior before applying the following layout.

- **Root**: what is common to the whole repository. Install, build, and test commands; commit conventions; security prohibitions.
- **Package or module**: what holds only within that boundary. The frameworks in use, layer rules, and package-specific test commands.
- **Not an instruction**: long procedures used only occasionally. These belong in a skill or a linked document.

Writing the same content at the root and in a subdirectory creates conflicts. When a runtime supports subdirectory precedence, an intended override may be appropriate, but usually one copy goes stale. Keep each fact at the root once, and reference it from subdirectories.

## How to Verify That an Instruction Applies

Asking the model whether it followed an instruction is not evidence. Verification must rest on what the runtime actually loaded. Use three methods together.

1. **List candidate files**: list instruction files present on the target path. Their existence is not evidence of loading; separately inspect runtime logs or observable behavior.
2. **Check at the first edit**: according to Claude Code's documentation, a CLAUDE.md in a parent directory is loaded at launch, while a CLAUDE.md in a subdirectory is loaded when the agent first reads or edits a file in that directory [2]. A rule that exists only in a package subdirectory may therefore not be in context at session start. Verify it in a scenario that first touches a file in that package.
3. **One-rule test task**: if an instruction says "use X in this directory," run a small task that would produce a different result if the rule were ignored. Whether the rule applied shows up in the output.

The same documentation states that imports via @ are followed to a maximum depth of four hops [2]. The more an instruction set is split into files, the more work it takes to confirm what was actually loaded.

Consult the product reference for specific discovery behavior. Candidate files, actual loading, compliance in the output, and enforced tool permissions are distinct evidence.

## Rules Versus Enforcement

An instruction sentence is a rule the model is expected to read and follow. Enforcement is a mechanism that makes violations fail. They serve different roles. Böckeler cites custom linter messages that carry fix instructions to help an agent self-correct, and describes them as a powerful approach [3]. Not every rule can be moved into a linter, however.

The criterion is one question: **can a machine judge this rule?** If yes, move it into a linter, structural test, hook, or CI check, and leave only the reason and the check that blocks it in the instructions. If no, keep it in the instructions with a completion criterion, phrased so it can be confirmed, for example "add a test for each new shared function and note its location in the PR description."

Adding capitalized emphasis such as "ALWAYS do X" usually backfires. The Day 3 whitepaper of the Kaggle 5-Day Vibe Coding course describes how accumulated commands of this kind create context debt that the model learns to ignore, and recommends explaining the reason instead of issuing the rule [4, pp. 41, 49].

## Documentation Sprawl

When agents are asked to produce many instructions and specifications, the documents pile up without passing through quality gates such as CI. Thoughtworks' Technology Radar lists this as "AI-driven documentation sprawl" and placed it in the Caution ring (November 2026 edition) [5]. As instruction files grow this way, contradictory rules appear, and none of them get checked. Keep instructions short, move long explanations behind links, and periodically remove stale entries.

## Failure Case

Hypothetical case (not a real repository): the root AGENTS.md has grown to 900 lines and includes every package's rules. The agent reads the half that is unrelated to the file it is working on, fails to find the package's own test command, and runs the entire root test suite. One package says "vitest" and the root says "jest." Nobody checks which is correct, so the agent follows whichever one it happens to read.

The fix has three steps. Move package-specific rules out of the root into their subdirectories. Resolve conflicting entries to a single answer and delete the rest. Put test commands in package scripts and name only the script in the instructions.

## Deliverable Example

Hypothetical example: an instruction-application card attached to a task's PR description.

```text
Task: edit services/billing/refund.ts (hypothetical example)
Instruction candidates: AGENTS.md (root), services/billing/AGENTS.md (nested)
Applied instructions: verify runtime loading and precedence separately
Conflict check: verify runtime precedence and team intent when commands differ
Verification: confirm in the session log that the package file loaded at the first edit
Mechanical checks: lint:arch (layer rules), test:billing (package tests)
```

## Scope Definition

| Topic                                                  | What this document covers                                    | What other documents cover                                                                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Layering of instruction files and applicability checks | Placement principles and verification methods                | [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference\|Tool Reference]]: per-product file names and discovery rules   |
| Context management in general                          | The view that instructions occupy the static part of context | [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic Context Management]]                                   |
| Overview of coding agent products                      | How the choice of instruction file affects results           | [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]                                            |
| Mechanisms that enforce rules mechanically             | The criterion for deciding what moves into enforcement       | [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                             |
| Reusable procedures                                    | The criterion for separating instructions from skills        | [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows\|Skills and Reusable Workflows]] |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]] · [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]

## Sources

- **[1]** agents.md, "AGENTS.md" format guide (closest file takes precedence; monorepo subdirectory example) — https://agents.md/ (verified 2026-12-21)
- **[2]** Anthropic, Claude Code memory documentation (how CLAUDE.md files load; @import depth) — https://docs.claude.com/en/docs/claude-code/memory (verified 2026-12-21)
- **[3]** Birgitta Böckeler, "Harness engineering for coding agent users," martinfowler.com, 2026-04-02 — https://martinfowler.com/articles/harness-engineering.html (verified 2026-12-21)
- **[4]** Kaggle 5-Day Vibe Coding, Day 3 "Agent Skills" whitepaper (May 2026); page numbers refer to the printed pages of the whitepaper — https://kaggle.com/whitepaper-agent-skills (verified 2026-12-21)
- **[5]** Thoughtworks, "AI-driven documentation sprawl," Technology Radar Vol. 35 (November 2026), Caution ring — https://www.thoughtworks.com/en-de/radar/techniques/ai-driven-documentation-sprawl (verified 2026-12-21)
