---
order: 1
---

# A First Change, End to End

## Overview

This document follows a single small bug from issue reporting to post-deployment verification, demonstrating which stage each chapter of this track handles. The key point is that even the smallest change requires delegation decisions, specification, verification, review evidence, and post-deployment verification.

The case study is **Example A: Shipping Fee Boundary Value Bug**. If the order total is 50,000 KRW or more, shipping is free, but for an order of exactly 50,000 KRW, 3,000 KRW is charged. This case is a **hypothetical example** for educational purposes; the code and figures below have not been executed for verification.

## 1. Issue Reporting: Sentences that Reproduce the Symptom

An issue like "Shipping fee is strange" is useless. It must include reproduction conditions and an expected value.

| Item           | Content                                                       |
| -------------- | ------------------------------------------------------------- |
| Input          | Cart total 50,000 KRW, no coupon, domestic shipping           |
| Expected Value | Shipping fee 0 KRW (Requirement: Free for 50,000 KRW or more) |
| Observed Value | Shipping fee 3,000 KRW                                        |
| Out of Scope   | International shipping, remote area surcharges                |

The difference between "or more" and "exceeding" is a typical cause of this bug. If the requirement is explicitly stated as "or more," the expected value is clear. If it is not specified, a human must first decide "is exactly 50,000 KRW free," and this question must be answered by a human before being passed to the agent.

## 2. Delegation Decision: Direct Implementation vs. Delegation

This change appears to be an issue with a single comparison operator, and the expected value is clear. Therefore, **delegation of implementation** is possible. However, since it involves the payment amount, the following conditions are applied.

- Scope of modification: Only the shipping fee calculation function and its corresponding test file. Do not touch the payment authorization and coupon modules.
- Termination condition: Stop and report if the same test fails twice or if modification of files outside the scope becomes necessary.
- Completion condition: Tests for steps 3 and 4 pass, and existing tests are maintained.

The full set of decision criteria is covered in [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]].

## 3. Specification: Distinguish between changing behavior and behavior to be preserved

List the behaviors that must be preserved before modification in a table. Even if you do not write the entire specification document, at least this much is required.

| Input Total       | Expected Shipping Fee  | Category                        |
| ----------------- | ---------------------- | ------------------------------- |
| 49,999 KRW        | 3,000 KRW              | Preserve (Existing behavior)    |
| 50,000 KRW        | 0 KRW                  | Change (Bug fix)                |
| 50,001 KRW        | 0 KRW                  | Preserve (Existing behavior)    |
| 0 KRW or negative | Follow existing policy | Preserve, verification required |

Whether the basis is the amount after coupon application or before coupon application is not in this table. Leave blanks in the specification as questions so that the agent does not make assumptions. The principles of writing specifications are covered in [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]].

## 4. Fix: Write a failing test first

Have them write a reproduction test before they start implementation. A test must fail with the current code to provide evidence that the issue has been "fixed."

```text
# Expected Test (Virtual)
subtotal 49999 -> shipping 3000   (preserved)
subtotal 50000 -> shipping 0      (red: must fail in current code)
subtotal 50001 -> shipping 0      (preserved)
```

- **red**: Verify if a 50,000 KRW case fails when receiving 3,000 KRW.
- **green**: Pass with minimal changes, such as using comparison operators.
- **Prohibited**: Passing by changing the expected value of the test. Reviewers separately check if changes to test files align with the specification table.

The principle of Test-First is covered in detail in [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]].

## 5. Verification: Evidence Beyond Test Success

Passing tests is necessary but not sufficient. Check the following items and record any that were not executed.

- **Caller Verification.** Find all locations that call the shipping fee calculation function (Cart Preview, Order Confirmation, Order History Recalculation). If even one caller uses its own logic, the same order may show one amount on screen and a different amount at payment.
- **Record the results of the full existing test suite.**
- **Specify unexecuted items.** For example, if the integration tests for the coupon application path were not run, state that clearly.

## 6. PR: Evidence Package for Reviewers

A PR description should not simply say "I fixed it," but should contain information that allows a reviewer to verify the changes independently.

```text
Title: Modify free shipping threshold to 50,000 KRW or more (Virtual Case)

Change Summary:   Changed the comparison operator for shipping fee calculation from greater than (>) to greater than or equal to (>=)
Reproduction Test: Before fix 50,000 KRW case failed -> After fix passed (log attached)
Existing test: All passed (execution command and results attached)
Specification mapping: 49,999 / 50,000 / 50,001 KRW, domestic standard shipping without coupon
Unresolved policy: zero/negative totals and coupon basis require separate confirmation
Not verified: Integration test for coupon application path (not run locally)
Rollback:        Reverting this commit will return to the previous state. Order data remains unchanged.
```

The review process and approval criteria are covered in chapter [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]].

## 7. Post-Deployment Verification: Verifying Correct Operation in Real Orders

Post-deployment verification is performed on actual order data, not in a test environment. The criteria must be established before deployment.

- Search for a sample domestic standard-shipping order without a coupon with a total of exactly 50,000 KRW and verify that the shipping fee is 0 KRW.
- Verify that an order under the same conditions with a total of 49,999 KRW still incurs a 3,000 KRW shipping fee.
- Compare the number of customer inquiries regarding shipping fees with the same period before deployment.
- If the results deviate from the criteria, roll back. Rollback conditions must be documented before deployment.

Post-deployment measurement and incident attribution are covered in Chapter 7: Delivery and Outcomes.

## Step-by-Step Checklist

| Step               | Responsible Party                                                                                                                          | Question to Verify in This Step                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| 1. Issue           | [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task Scoping and Delegation]]                 | Is the expected value documented?                                    |
| 2. Delegation      | [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation\|Task Scoping and Delegation]]                 | Are there completion and termination conditions?                     |
| 3. Specification   | [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management\|Spec and Architecture Management]] | Are behaviors to be preserved and behaviors to be changed separated? |
| 4. Modification    | [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification\|Implementation and Verification]]    | Was there a failing test before the modification?                    |
| 5. Verification    | [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification\|Implementation and Verification]]    | Are callers and unexecuted items recorded?                           |
| 6. PR              | [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge\|Review, Security and Merge]]                     | Is there evidence for the reviewer to judge independently?           |
| 7. Post-deployment | Chapter 7 Delivery and Outcomes                                                                                                            | Was the rollback criterion determined before deployment?             |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]

## Source

- Since this is a virtual case study, no external sources are cited. Step-by-step reasoning follows the sources of each chapter's document. Confirmed on 2026-12-21.
