---
order: 3
---

# Brownfield and Architecture Decisions

## Overview

In new projects, specifications focus on "what to build." In existing systems (brownfield), this is supplemented by "what is already working and what behavior must be preserved." Agents often find it easy to read existing code and treat its behavior as the correct answer, but that behavior itself might be a bug or a contract that other systems depend on. This document covers how to classify behavior before making changes, freeze preservation requirements as tests, and record decisions.

## Core Concepts

### 1. Separation of Current, Changed, and Preserved Behaviors

The boundaries become clearer when change requests for existing systems are divided into three types of behaviors.

| Category                       | Definition                      | Shipping Fee Virtual Example                                                    |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------- |
| Current behavior (current)     | Behavior actually occurring now | 49,999 KRW: 3,000 KRW / 50,000 KRW: 3,000 KRW (bug)                             |
| Changed behavior (changed)     | Behavior intended to be changed | 50,000 KRW or more: 0 KRW                                                       |
| Preserved behavior (preserved) | Behavior that must not change   | Maintain 3,000 KRW for 49,999 KRW or less, maintain payment API response format |

This separation follows the same logic used by some SDD tools in specifications for bug fixes. Refer to [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]] for specific tool implementations. The key point here is that **if you do not specify preserved behaviors, the agent interprets it as having the freedom to change everything except the changed behaviors.**

### 2. Characterization test

Feathers introduced characterization tests as a way to deal with legacy code. It is a test that records the current behavior exactly as it is. It does not judge whether that behavior is correct [1]. In the shipping fee example, the current behavior where 3,000 KRW is charged for a 50,000 KRW item can be fixed as a test. Then, as you change the behavior, you make it so that only the "intended difference" fails.

```text
characterization (current action fixed, virtual)
  subtotal=49999  -> fee=3000   (preserved)
  subtotal=50000  -> fee=3000   (current behavior: check intention required)
  subtotal=50001  -> fee=3000   (current behavior: need to verify intention)
```

Do not conclude that "fixing this test is the solution" until you have confirmed whether the current behavior is a bug. Changing the test expected value is a specification decision.

### 3. Restoring Legacy Specifications

If existing documentation is missing or inconsistent with the code, specifications must be reverse-engineered. Available evidence varies in reliability in the following order:

1. Historical data from the running system (e.g., actual shipping fee values in order records)
2. Existing tests and their failure history
3. The code itself
4. Comments, wikis, and planning documents

The restoration results should be categorized into "Confirmed Current Behavior" and "Estimates Not Verified by Owner." To promote an estimate to a specification, verification from the owner is required.

### 4. Delta-based approach of OpenSpec types

Some SDD tools do not rewrite the entire existing specification, but instead describe changes as additions, modifications, or deletions (deltas) relative to the current specification. Once the changes are complete, the deltas are merged into the current specification, and the change history is preserved [2]. The advantage of this method is that reviewers can see "what has changed" through the differences. The disadvantage is that if the delta merge rules are incorrectly defined, existing requirements may unintentionally disappear. Check the syntax and merge rules for each tool in [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]].

### 5. Impact Analysis

Fill out the following table before making changes to identify targets that must be preserved.

| Item              | Verification Question                         | Shipping Fee Virtual Example                         |
| ----------------- | --------------------------------------------- | ---------------------------------------------------- |
| Base commit       | When was the current behavior frozen?         | `calcShippingFee` of `abc1234`                       |
| Callers           | Who calls this function?                      | Order Total API, Cart Preview                        |
| Stored data       | Are past values stored in the DB?             | `shipping_fee` column in the Order table             |
| Owner             | Who makes the policy decisions?               | Commerce Policy Team                                 |
| Unknown consumers | What are the readers not present in the code? | Settlement batch, BI dashboard, External partner API |

The "Unknown consumers" row is particularly important. Systems outside the repository cannot be found by agents through searching. This item must be filled in by a human; if left empty, mark it as "Unknown" in the PR evidence.

### 6. ADR: Architecture Decision Record

In a 2011 post, Nygard proposed a method for capturing architectural decisions in short documents. Each file contains a single decision, documenting the context, decision, and consequences [3]. While specifications describe "what is correct," ADRs describe "why it was decided that way."

In the shipping fee virtual example, whether to "move the 50,000 KRW threshold to a configuration file" is an ADR topic, not a specification. When a decision changes, the common practice is to not modify the existing ADR, but to create a new ADR stating that it supersedes the previous decision.

### 7. Branch by Abstraction

Branch by Abstraction is a technique for applying large changes incrementally without using long-lived branches. An abstraction is placed in front of the existing implementation, a new implementation is created behind it, and the old implementation is removed after the switch [4]. Fowler notes that Paul Hammant introduced the term while explaining trunk-based development, and that Stacy Curl originally coined it [4].

This technique is suitable for agent tasks because it allows changes to be reviewed in small units. Instead of changing hundreds of lines at once, the process is divided into small PRs: introducing the abstraction, adding the new implementation, switching, and cleanup.

```text
1. Introduction of Interface: ShippingFeePolicy (wraps existing implementation, no change in behavior)
2. Add new implementation: Place threshold determination in the new implementation (keep existing path as is)
3. Switch: Call the new implementation with a flag (characterization test verifies preserved behavior)
4. Cleanup: Remove existing implementation
```

## Failure Cases and Counterexamples

**Case 1: Entrusting changes without preservation conditions.** When requested to "fix the free shipping threshold," an agent might rewrite a function and inadvertently change the rounding rules. If the specification does not include preservation behavior, this change will go undetected.

**Case 2: Mistaking current behavior for the correct answer.** If a characterization test fixes the fact that 50,000 KRW results in 3,000 KRW, the agent may consider the test passing as "normal." The specification must first define whether the current behavior is a bug or intended.

**Counterexample: Not everything needs to be an ADR.** Variable renaming or internal refactoring does not require an ADR. Use ADRs for external contracts, data formats, and irreversible decisions.

**Case 3: Unidentified consumers.** If a settlement batch reads the shipping fee field value, it will not appear in a code search. If it is not recorded as "unidentified" in the impact analysis table, settlement discrepancies may appear after deployment. This is a hypothetical scenario.

## Deliverable Example

Impact analysis and preservation conditions for a single change request (Virtual, for educational purposes):

```markdown
## Change: Update free shipping threshold boundary

- Reference commit: abc1234 (at the time of writing characterization test)
- Current operation: 50,000 won to 3,000 won (suspected bug, awaiting confirmation from policy team)
- Change operation: 50,000 KRW or more to 0 KRW
- Preservation action: 3,000 KRW for 49,999 KRW or less, Payment API response format
- Caller: Order Total API, Cart Preview
- Stored data: orders.shipping_fee (Do not change past values, no migration — decision required)
- Owner: Commerce Policy Team
- Unidentified Consumers: Settlement Batch, BI Dashboard (Verification required)
- Related Decision: ADR-00X (Threshold Location) — Not yet written
```

## Boundary Definition

| Document                                                                                                                                        | Subject                                       | Relation to this Document                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development\|Spec_Driven_Development]]                        | Workflow centered on new specifications       | This document covers preservation of existing behavior and change boundaries          |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                      | Executable specifications and boundary values | Characterization tests fix current behavior, while Gherkin fixes expected behavior    |
| [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools\|SDD_Tools]]                                                            | Delta·bugfix specification structure by tool  | This document covers the concept, while tool documents cover syntax and merge rules   |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | Quality assessment for patch-level testing    | The respective document determines if preservation tests actually catch defects       |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]                                                         | Concept hub for coding agents                 | This document handles details, while existing repository tasks only summarize context |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]

## Sources

- [1] Michael C. Feathers, _Working Effectively with Legacy Code_, Prentice Hall, 2004 (characterization test concept) — https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984 (Bibliographic information only, verified 2026-12-21)
- [2] OpenSpec project — https://github.com/Fission-AI/OpenSpec (General explanation of delta concept only, detailed syntax unverified, verified 2026-12-21)
- [3] Michael Nygard, "Documenting Architecture Decisions", cognitect blog, 2011-11-15 — https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions (Verified 2026-12-21)
- [4] Martin Fowler, "Branch By Abstraction", martinfowler.com bliki, 2014-01-07 — https://martinfowler.com/bliki/BranchByAbstraction.html (Verified 2026-12-21)
