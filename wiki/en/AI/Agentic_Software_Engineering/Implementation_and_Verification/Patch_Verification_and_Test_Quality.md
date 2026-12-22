---
order: 1
---

# Patch Verification and Test Quality

## Overview

The most common justification for judging an agent-generated patch is that "the tests passed." While this justification is necessary, it is not sufficient. Tests can miss defects, they can over-constrain an implementation and cause a correct change to fail, and a patch that passes automated checks may still not be merged by an actual maintainer. This document covers how to interpret test results and what additional evidence to provide when judging a specific patch.

## Core Concepts

### 1. Types of Verification Evidence

The evidence obtained for a single patch varies in nature. It is necessary to distinguish what each piece of evidence demonstrates and what it fails to demonstrate.

| Evidence                                   | What it shows                                       | Limitations                                                                        |
| ------------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Before/after results of reproduction tests | Whether the fix actually fixed the original failure | It does not guarantee the reproduction test captures the root cause                |
| Running the entire existing test suite     | Whether regressions exist                           | It does not observe behaviors not covered by the tests                             |
| Boundary value testing                     | Behavior near threshold values                      | Whether the threshold itself matches the specification must be verified separately |
| Type, Lint, and Static Analysis            | Syntax and obvious errors                           | It cannot catch semantic flaws                                                     |
| Runtime observation (Screen, Log, Trace)   | What actually occurred during execution             | It depends on the reproduction conditions and environment                          |
| Independent human review                   | Suitability relative to intent                      | It requires time and attention                                                     |

Kaggle Day 4 emphasizes that it is difficult for users to verify results in vibe coding agent evaluation, identifying the gap between an agent's belief of success and the code's actual correctness as a core challenge of evaluation [1, p.29]. This is why evidence beyond testing is required.

### 2. Two Directions of Test Quality Errors

Test quality can fail in two directions.

- **False pass**: A defect exists, but the test passes. For example, in a shipping fee scenario, a test that only checks for 49,999 KRW will fail to catch a bug where 3,000 KRW is incorrectly charged at 50,000 KRW.
- **Over-constraint**: The test fixes implementation details (call order, internal function names, log strings) rather than behavior. Correct refactoring is flagged as a failure, causing the agent to twist the implementation or change the test expectations to satisfy the test.

The two errors have opposite directions but share the same cause. The specification does not define what the test must guarantee. Therefore, checking test quality begins with mapping "which sentence of the specification the test is verifying."

### 3. Generated Tests and the Denominator Problem

When an agent or LLM generates tests, it is easy to report "what percentage of the generated tests passed." However, the same number can have entirely different meanings depending on what the denominator is.

Meta's TestGen-LLM is a tool for improving existing human-written tests. A generated test class is only adopted if it passes through a series of filters: it must build, pass reliably, and increase coverage [2]. The detailed evaluation reports that, among 86 existing test classes, 75% had at least one new test that built, 57% had one that passed reliably, and 25% had one that also increased coverage. In a test-a-thon, 11.5% of the applied classes were improved, and 73% of the suggestions were accepted by engineers for production deployment [2].

The 75%, 57%, and 25% use the same denominator of 86 classes and increasingly strict criteria. The 73% acceptance rate uses the separately counted recommendations. When reporting, include the denominator alongside each number. If you write "75% success" without the denominator, readers will mistake it for the final adoption rate.

### 4. Automatic Verification Pass and Merge Probability

In a March 2026 research note, METR reported that among the SWE-bench Verified patches created by agents from mid-2024 to mid/late-2025, approximately half of the patches that passed tests would not be merged into the main branch by repository maintainers. This holds true even after correcting for noise in maintainer judgment [3]. The authors also noted that agents lacked the opportunity to iteratively revise based on feedback, and they state that they are not claiming this as a fundamental capability limitation [3].

These results are **claims from a source**, and the research note is an interim report that has undergone less formal review. This document cites this only as evidence for the direction that "Automatic Verification Pass ≠ Review Pass" and does not transfer specific ratios as general facts.

### 5. UI·Runtime Observability Evidence

Defects that are not caught by tests must be verified through runtime observation. Examples include the shipping fee displayed on the screen, the amount in the order confirmation email, and the calculated values in the server logs. Kaggle Day 4 cites observability as a prerequisite for evaluation [1, p.35]. In this case, observation results should be recorded as "Verified" or "Not Verified." Marking an unobserved item as "Normal" does not constitute evidence.

### 6. Unexecuted Test List

The most common omission in patch reports is unexecuted tests. When an agent reports "test passed," it must also specify which tests were run and which tests were not run. For tests that could not be executed due to environmental constraints, the fact and the reason must be documented.

## Failure Cases and Counterexamples

**Case 1: Missing Boundary Values (Hypothetical, for educational purposes).** The shipping policy is "Free for orders of 50,000 KRW or more," but the test only checks 49,999 KRW. The patch passes the test, but exactly 50,000 KRW incurs a 3,000 KRW charge. The reasoning for approval was "test passed," but in reality, there was no boundary value testing.

**Case 2: Weakening Expected Values (Hypothetical, for educational purposes).** An assertion that was failing is changed from `fee == 3000` to `fee is not None` to pass. This change eliminates the ability to detect regressions. If the test file is included in the patch, the change in expected values is checked separately in the diff.

**Case 3: Merge Rejection after Automatic Check Pass.** As METR's results show, many patches are not accepted by maintainers even if the tests pass [3]. In this case, "pass" does not mean passing the review.

**Counterexample: Not all patches require UI observation.** Pure computational changes in internal utility functions may be sufficient with unit tests and type checking. Observation is required when user-visible behavior or external contracts change.

## Deliverable Example

Minimum format for patch verification report (Virtual example, for educational purposes):

```markdown
## Verification Result: Patch #123 (Shipping Fee Boundary Value, Virtual)

- Reproduction test test_shipping_fee_at_50000: confirm failure before fix, pass after fix — executed
- Existing shipping fee test all: Passed — Executed
- Boundary values 49,999 / 50,000 / 50,001: Verified via unit test — Executed
- Test diff: No change in expected value — Confirmed
- Screen Observation (Order Confirmation Screen Shipping Fee Display): Unconfirmed
- Not executed: Payment integration integrated test (No local sandbox)
- Judgment: Sufficient evidence at the unit level, insufficient evidence for integration → Specify unexecuted items to the reviewer
```

## Boundary Definition

| Document                                                                                                                                | Subject                                                                                  | Relation to this document                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                 | Procedure for comparing and improving agents or harness versions against evaluation sets | This document deals with the judgment of a specific patch                                 |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing\|Eval_Validity_and_Benchmark_Auditing]]       | Auditing whether the benchmark itself measures capabilities correctly                    | This document deals with evidence of a patch, not the benchmark itself                    |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]              | How to write specifications into executable scenarios                                    | Which sentence of the specification the test checks follows the notation of that document |
| [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | PR evidence package and approval procedure                                               | The evidence list in this document serves as input for the PR evidence package            |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval_Validity_and_Benchmark_Auditing]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]

## Sources

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, pp.29, 35 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
- **[2]** Alshahwan et al., "Automated Unit Test Improvement using Large Language Models at Meta", arXiv:2402.09171, 2024-02-14 — https://arxiv.org/abs/2402.09171 (Accessed 2026-12-21)
- **[3]** Whitfill, Wu, Becker, Rush, "Many SWE-bench-Passing PRs Would Not Be Merged into Main", METR research note, 2026-03-10 — https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (Accessed 2026-12-21)
