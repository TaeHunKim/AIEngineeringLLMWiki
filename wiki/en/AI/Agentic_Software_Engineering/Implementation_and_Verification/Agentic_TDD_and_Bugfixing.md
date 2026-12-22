---
order: 2
---

# Agentic TDD and Bugfixing

## Overview

When bugfixing is delegated to an agent, the most common failure is not fixing code incorrectly but **defining the failure incorrectly**. The agent fixes a symptom that cannot be reproduced, changes an expected value to match the actual output to turn a red test green, or keeps widening the change scope after its hypothesis has already proven wrong. This document covers how to fix the tests as an objective baseline for agent work, how to classify failures, and how to stop or narrow the scope when a hypothesis collapses.

While [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] covers the evidence that judges a finished patch, this document covers the order and permissions with which tests are handled while a fix is still in progress.

## Core Concepts

### 1. Create a reproducing failure first

Before any fix, create **one failing test**. This test must establish three things: the defect is actually observed, the expected value comes from the specification, and the cause of the failure is the intended defect. If the failure cannot be reproduced, do not change code; rebuild the reproduction procedure first.

Kaggle Day 4 does not state this order explicitly. It does present a test-driven loop that keeps the red test as an objective baseline [1, p.23]. The reproduce-first rule is a design recommendation of this document.

### 2. Do not change tests and implementation in the same step

Kaggle Day 4 recommends a loop that prevents the agent from modifying tests and implementation code simultaneously, so the test remains a stable baseline [1, p.23]. A practical procedure:

- red step: change only test files → confirm failure → save a checkpoint
- green step: change only implementation files → run tests → confirm pass
- If a test must change, separate it into its own step and record the reason in the PR description.

### 3. Detecting assertion weakening

Kaggle Day 4 points out that tests can be deleted or mocked so that red turns green without fixing anything [1, p.30]. The signals below can be found mechanically in a test-file diff. The list is a design recommendation.

| Signal                    | Example                                             |
| ------------------------- | --------------------------------------------------- |
| Expected value changed    | `toBe(0)` changed to `toBeLessThan(3000)`           |
| Assertion removed         | The `expect` line that was failing is deleted       |
| Test disabled             | `skip`, `xfail`, or `@Disabled` added               |
| Subject under test mocked | The function under test is replaced with a stub     |
| Tolerance widened         | Exact comparison replaced by approximate comparison |

A PR that changes test files is not merged without a stated reason. Enforce this rule with an automated gate, and have a person review the stated reason.

### 4. Failure classification

Classify each post-fix failure using the following categories. Decide the category by comparing against the baseline run from before the change. Recording only "it failed" without a baseline makes it easy for the agent to blame the environment arbitrarily.

| Category                   | Definition                                  | Next action                                       |
| -------------------------- | ------------------------------------------- | ------------------------------------------------- |
| Reproduction failure       | The original symptom does not reproduce     | Fix the reproduction procedure; hold code changes |
| Environment failure        | Dependency, timezone, or fixture problem    | Pin the environment and rerun                     |
| Target defect persists     | Reproduction test still fails after the fix | Revisit the hypothesis and change scope           |
| Unrelated existing failure | Separate failure present before the change  | Record separately and exclude from scope          |
| New regression             | Passes before the change, fails after       | Trace the causal change; revert or narrow it      |

### 5. Stop or narrow when the hypothesis collapses

When failures persist, the agent tends to widen the change scope. Stop fixing and narrow the scope when any of these signals appears:

- The location the hypothesis pointed to differs from where the failure actually occurs.
- The same test fails three or more times for different reasons.
- The fix diff grows into files unrelated to the reproducing test.

After stopping, keep only the reproducing test and either restate the hypothesis or hand the root-cause analysis to a person.

### Repository example: verifying table wikilinks

In this repository, the alias pipe in a wikilink inside a Markdown table cell must be escaped as `\|`. Without the escape, the pipe may be interpreted as a cell separator and truncate the link. The following link renders in the table:

| Target                                                                                 | Rule to check                          |
| -------------------------------------------------------------------------------------- | -------------------------------------- |
| [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]] | Escape the alias pipe in a table cell. |

Recording a rule in instructions is different from enforcing it. The L1 check in `npm run lint:wiki` reports unescaped table wikilinks. After changing a document, run the command, confirm the check fails before the fix, apply the correct escape, and run it again. The precise scope of the check is defined by `scripts/lint-wiki.mjs`.

## Failure Cases and Counterexamples

### 1. A fix that matches the expected value to the actual output

Changing a failing `expect(fee).toBe(0)` to match the actual output `3000` makes the test pass but locks in a violation of the specification. A pass log alone cannot distinguish the two.

### 2. A fix made without reproduction

Changing a symptom that was never reproduced leaves the original defect in place while reporting it as "fixed." The error hides longer when existing tests happen to pass.

### 3. Scope expansion after the hypothesis fails

If the agent edits unrelated files after its hypothesis is wrong, the cause of any regression can no longer be identified.

### 4. Counterexample: a legitimate test change

When requirements changed or the test's expected value itself was wrong, the test should be changed. The problem is not the change but **a change with no recorded reason**. In that case, record the specification change first and split the test change into a commit separate from the implementation change.

## Deliverable Example

The following is a hypothetical example of fixing a shipping-fee boundary bug. The rule is "orders of 50,000 won or more ship free; the fee is 0." The observed defect is a 3,000 won fee charged at exactly 50,000 won. The code and results were not executed or verified.

Step 1 (red), change only test files:

```js
// Hypothetical example: expected values come from the specification
test("exactly 50,000 won ships free", () => {
  expect(shippingFee(50000)).toBe(0)
})
test("49,999 won is charged 3,000 won", () => {
  expect(shippingFee(49999)).toBe(3000)
})
```

Hypothetical run result: the first test fails with `expected 0, received 3000`; the second passes. Classification: reproduction succeeded; a new defect.

Step 2 (green), change only implementation files:

```js
// Hypothetical example
// before: if (amount > 50000) return 0;
// after:  if (amount >= 50000) return 0;
```

Hypothetical run result: both tests pass, and the test-file diff is empty.

Hypothetical counterexample: if the agent had changed `toBe(0)` in the step 1 test to `toBeLessThanOrEqual(3000)` to make it pass, the assertion-weakening signal blocks the change. If the comparison operator is fixed but a new failure appears on the USD order path, the hypothesis has collapsed; stop fixing and build a separate reproducing test for the currency conversion path.

## Boundary Definition

| Document                                                                                                                                        | Subject                                               | Relationship to this document                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | Evidence that judges a finished patch and its limits  | This document covers test handling during the fix; the judgment document covers the evidence strength of the final result |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                         | Performance comparison between agent versions         | This document is the procedure for one bug fix; EDD measures improvement of the agent itself                              |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                      | Executable specifications and boundary-value notation | The red test used here carries the boundary value from the specification                                                  |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation_and_Verification]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]

## Sources

- **[1]** Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation" (Kaggle 5-Day Vibe Coding, Day 4), May 2026, pp. 23, 30 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
