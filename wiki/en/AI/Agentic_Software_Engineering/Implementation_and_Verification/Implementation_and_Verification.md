---
order: 4
---

# Implementation and Verification

## Overview

As the speed at which agents write code increases, evaluating the results becomes the bottleneck. The question at the implementation stage is not "did the agent generate code," but "does the change perform the intended behavior, avoid breaking existing functionality, and provide a rationale." This chapter covers how to evaluate a single patch.

## Document Composition

- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]: Bidirectional errors in test quality, denominator issues in generative testing, the difference between automated verification passing and mergeability, types of verification evidence, and unexecuted inspection records
- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Agentic_TDD_and_Bugfixing|Agentic_TDD_and_Bugfixing]]: red/green procedure, creating a reproducing failure first, separating test and implementation changes, detecting assertion weakening, failure classification, stopping when a hypothesis collapses
- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring_and_System_Migration]]: behaviour-preserving refactoring, using the existing system as the specification, response replay and shadow traffic, differences that remain after local tests pass

## Core Question

> What does the fact that this patch passed guarantee, and what does it not guarantee?

Passing tests means "behavior was maintained within the scope verified by the tests." Any scope not covered by the tests, defects within the tests themselves, or intentional suitability that is difficult to measure with tests must be addressed with separate evidence.

## Penetration Example

Write a **shipping cost boundary value bug** (a hypothetical case for educational purposes) like [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec_and_Architecture_Management]]. The code and figures have not been actually executed or verified.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval_Validity_and_Benchmark_Auditing]]

## Source

- Kaggle 5-Day Vibe Coding Day 4, Kartakis et al., May 2026 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
