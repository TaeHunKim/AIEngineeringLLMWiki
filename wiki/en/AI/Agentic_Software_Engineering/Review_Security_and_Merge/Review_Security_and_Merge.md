---
order: 5
---

# Review, Security and Merge

## Overview

The final hurdles for an agent-generated change to enter main are review, permission, and merge. As generation speed increases, review queues grow, and reviewers may skim code less carefully or rely too heavily on auto-approvals. This chapter covers what to provide for reviews, who approves, what permissions are required for merging, and how to define those decisions through team policies.

## Document Structure

- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]]: PR Evidence Package, roles of human review and agent pre-review, review operating model, approval fatigue and conditional approval, re-approval after push modifications and merge responsibility
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change_Security_and_Zero_Trust]]: review order for untrusted inputs and change types, Vibe Diff and human approval, execution actors, settings restoration, and later-step permissions in GitHub Actions, and testing of permission-rule transfer across products

## Core Question

> Who makes the decision that this change is ready to be merged into main, based on what evidence, and with what authority?

## Penetration Example

Follow the **shipping cost boundary value bug** (hypothetical case for educational purposes) in [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec_and_Architecture_Management]] all the way to the PR. The code and figures have not been actually executed or verified.

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation_and_Verification]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions_and_Hooks]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]

## Source

- Kaggle 5-Day Vibe Coding Day 5, Lee Boonstra, May 2026 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (Accessed 2026-12-21)
