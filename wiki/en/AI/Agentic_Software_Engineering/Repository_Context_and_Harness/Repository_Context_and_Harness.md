---
title: Repository Context and Harness
order: 2
---

# Repository Context and Harness

## Overview

For an agent to work well inside a repository, three things must align. First, it must be able to tell which instructions apply to the current task. Second, repeated procedures must be packaged as skills and loaded only when needed. Third, tools must check the agent's output before a human does. This chapter covers how to prepare a repository for those three things.

How the same topic looks from the model and runtime side is covered by [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]. This chapter answers "what to change in this repository, and how."

## Three Documents

- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: principles for layering instruction files, how to verify that an instruction actually applies, and the split between rules (the model reads them) and enforcement (hooks and CI).
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills and Reusable Workflows]]: SKILL.md structure, progressive disclosure, trigger, execution, token-budget, and regression evaluation, and version pinning with PR review.
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]: guides and sensors, fast local verification, structural tests, linter messages that carry the fix, per-worktree observability, and how local hooks relate to remote CI.

## Core Question

**What should an agent read in this repository, what should it reuse, and what should verify its own results?**

The three documents run from input to verification. Instructions are context read when a task starts, skills are procedures loaded during a task, and sensors judge the result after the work is done.

## Related Concepts

[[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills and Protocols]] · [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]]
