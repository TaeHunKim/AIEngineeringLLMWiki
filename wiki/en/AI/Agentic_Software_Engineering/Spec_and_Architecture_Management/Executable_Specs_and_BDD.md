---
order: 2
---

# Executable Specs and BDD

## Overview

When a specification is read only by people, an agent fills the gaps with guesses. If you write the specification as **input state, behavior, and expected result** and connect it to executable verification, the gaps surface as questions or failures. This document covers where specifications become ambiguous, the notation that exposes those points, and how to separate the authority of a specification from its executable verification.

## Core Concepts

### 1. Underspecification Gap

The author of Day 4 of the Kaggle 5-Day Vibe Coding course names the lack of a specification as the first difficulty in evaluating vibe coding agents. A prompt such as "make the dashboard faster" is not a test case, and the model fills the gaps with latent knowledge and judgment. The first task of evaluation is to check whether the agent filled these gaps correctly and **reconstructed the specification that was never stated** [1, p.29].

The same material also points out that users find it hard to verify results. The gap between what the agent believes it accomplished and what the code actually does is especially wide in this area [1, p.29]. The purpose of writing a specification is to narrow that gap.

### 2. Given / When / Then and Gherkin

Gherkin is the behavior-specification syntax used by Cucumber. It consists of `Scenario`, `Given` (initial state), `When` (action), and `Then` (expected result) [2]. Day 5 of the Kaggle course explains that this structure makes people think in terms of "state → action → result" and sharpens the specification, and it recommends that scenarios also capture good results, wrong results, and boundary cases [3, p.9].

```gherkin
Scenario: Shipping fee boundary (hypothetical example, for teaching)
  Given the order amount is 50000 KRW
  When the order total is calculated
  Then the shipping fee is 0 KRW
```

Gherkin will accept a scenario whose meaning is vague, as long as the format is correct. "Given a user exists, When they pay, Then it succeeds" is formally complete but has no amount, permission, or failure condition.

### 3. EARS

EARS (Easy Approach to Requirements Syntax) is a way to write natural-language requirements using a restricted set of patterns. Mavin et al. developed it while analyzing aviation regulations at Rolls-Royce, and presented it at the RE conference in 2009 [4]. Its core is to require conditions and responses to be written in a fixed clause order. The representative patterns are as follows [5].

| Pattern            | Form                                                  | Use                           |
| ------------------ | ----------------------------------------------------- | ----------------------------- |
| Ubiquitous         | `The <system> shall <response>.`                      | Requirements that always hold |
| Event-driven       | `WHEN <trigger>, the <system> shall <response>.`      | Reaction to an event          |
| State-driven       | `WHILE <state>, the <system> shall <response>.`       | While a state persists        |
| Unwanted behaviour | `IF <condition>, THEN the <system> shall <response>.` | Handling unwanted situations  |
| Optional feature   | `WHERE <feature>, the <system> shall <response>.`     | Optional features             |

EARS forces the comparison direction, such as "greater than or equal to (≥)" versus "greater than (>)", to be written explicitly. This matters for boundary-value specifications.

### 4. Boundary-Value Specification and Example B

**Supplementary Example B is a hypothetical case for teaching.** The original Kaggle material does not contain this amount example; it was written to illustrate specification ambiguity. Suppose an internal expense policy says the following: "Expenses of 100 USD or more require team lead approval."

This sentence does not say who approves when the amount is exactly 100.00 USD. If "or more" is read as ≥, the team lead approves; if it is read as "more than," the team member is auto-approved. The agent will pick one of the two and implement it, and unless a reviewer notices that choice, it ships as is.

```gherkin
Scenario: Expense approval boundary (hypothetical example, for teaching)
  Given the expense claim amount is 99.99 USD
  When the claim is submitted
  Then it is processed through the team member auto-approval path

Scenario: Expense approval boundary exactly 100 USD (specification decision required)
  Given the expense claim amount is 100.00 USD
  When the claim is submitted
  Then the result matches the approval path defined by the specification
```

The `Then` in the second scenario is not yet decided. Filling it in is the job of the policy owner, not the agent. The specification must be decided first before tests can be written.

**Editorial proposal (for review before application)**: If the existing tests only cover 99.99 and 100.00, the proposal is to add 100.01 USD and an input that requires rounding (for example, 99.995 USD). Whether to adopt this should be judged against the repository's actual tests; it is not a confirmed change in this document.

### 5. The Value of Clarifying Questions

Ambig-SWE built variants of SWE-Bench Verified in which specifications were deliberately made ambiguous. Models did not distinguish well between a specification that was sufficient and one that was ambiguous. However, when models could ask questions and receive answers, they performed up to 74% better than in a non-interactive setting [6]. Giving an agent "permission to ask" is one way to reduce gaps in the specification.

### 6. Specification Authority and Executable Verification Are Different Axes

| Axis                    | Question                                      | Example                                                   |
| ----------------------- | --------------------------------------------- | --------------------------------------------------------- |
| Specification authority | What is the standard for correctness?         | Policy documents, acceptance criteria, approver decisions |
| Executable verification | Does the code actually satisfy that standard? | Automated tests, boundary-value tests, contract tests     |

Even if a specification has authority, it is not confirmed without executable verification. Conversely, even if tests pass, if the tests encode the wrong standard they will judge wrong behavior as correct. The two axes must be checked separately.

## Failure Cases and Counterexamples

**Case 1: A specification that is well-formed but misses the boundary.** In the hypothetical shipping-fee case, if the specification only says "free at 50,000 KRW or more," nothing reveals that tests are needed for both 49,999 and 50,000 KRW. If the tests only check 49,999 KRW, a bug that charges 3,000 KRW at exactly 50,000 KRW will pass.

**Case 2: Over-trusting specification authority.** Even a specification written perfectly in Given/When/Then is not automatically proven to match the implementation code. If the specification and the tests share the same assumption, both can be wrong and still agree with each other.

**Counterexample: Writing less specification is sometimes better.** For a one-line bug fix, writing several Gherkin scenarios is excessive. One failing reproduction test serves the same purpose (see the application criteria in [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]).

## Example Artifact

A boundary requirement written in EARS form (hypothetical example, for teaching):

```text
WHEN the order subtotal is greater than or equal to 50000 KRW,
the system SHALL set the shipping fee to 0 KRW.

WHEN the order subtotal is less than 50000 KRW,
the system SHALL set the shipping fee to 3000 KRW.
```

The two sentences above state which side exactly 50000 belongs to. If one side is missing, the implementation and the tests may assume different standards.

## Boundary Summary

| Document                                                                                                                                        | What it covers                                 | Relationship to this document                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development\|Spec_Driven_Development]]                        | Specification-centered workflow and strictness | The overall workflow belongs to SDD; the notation and boundary values of specifications are covered here |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | Judging the test quality of a specific patch   | Whether tests derived from the specification are strong enough is judged in that document                |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                                         | Making evaluation central to development       | The procedure for repeatedly updating specifications and evaluation sets is covered in that document     |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                                                           | Evaluation using a model as the grader         | Used only for items that cannot be judged by an executable specification                                 |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM_as_a_Judge]]

## Sources

- [1] Kartakis, Eidelman, Bakkali, Subasioglu, "Vibe Coding Agent Security and Evaluation", Kaggle 5-Day Vibe Coding Day 4, May 2026, p.29 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (checked 2026-12-21)
- [2] Cucumber, "Gherkin Syntax Reference" — https://cucumber.io/docs/gherkin/reference (checked 2026-12-21)
- [3] Lee Boonstra, "Spec-Driven Production Grade Development in the Age of Vibe Coding", Kaggle 5-Day Vibe Coding Day 5, May 2026, p.9 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (checked 2026-12-21)
- [4] Alistair Mavin et al., "Easy Approach to Requirements Syntax (EARS)", IEEE RE 2009, pp.317–322, DOI 10.1109/RE.2009.9 — https://dl.acm.org/doi/10.1109/RE.2009.9 (checked 2026-12-21)
- [5] Alistair Mavin, "EARS: Easy Approach to Requirements Syntax", official guide — https://alistairmavin.com/ears/ (checked 2026-12-21)
- [6] Vijayvargiya, Zhou, Yerukola, Sap, Neubig, "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering", arXiv:2502.13069 — https://arxiv.org/abs/2502.13069 (checked 2026-12-21)
