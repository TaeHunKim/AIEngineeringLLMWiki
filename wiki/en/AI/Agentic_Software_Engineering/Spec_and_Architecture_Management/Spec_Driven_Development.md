---
order: 1
---

# Spec-Driven Development (SDD)

## Overview

Spec-Driven Development (SDD) is a development methodology where requirements, design, and task lists are first finalized in a document (spec) before generating code, allowing an agent to perform implementation and verification based on that document. Its core value lies in reducing the loss of intent that occurs in "vibe coding"—which starts with a single-line prompt—and leaving behind intermediate artifacts that humans can review.

Terminology has not yet been fixed. Böckeler (2025) noted that tools named SDD differ from each other starting from their definition of what a spec is [1].

## Core Concepts

### Definition: Three Axes

When divided into three axes, the differences between tools become apparent.

| Axis             | Question                                         | Examples of Values                                               |
| ---------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| Order of Writing | Does the spec come before the code?              | Written before implementation / Updated alongside implementation |
| Duration         | Does the spec remain after the task is finished? | One-off / Maintained for the lifetime of the feature             |
| Executability    | Is the spec the source for code generation?      | Reference document / Generation input                            |

### Three Levels of Rigor

Böckeler categorized the SDD approach into the following three stages [1].

- **spec-first**: Write the spec before the task and use it within the AI workflow during the task. Once the task is finished, the spec's role may also end.
- **spec-anchored**: Maintain the spec even after the task is finished to use it for subsequent changes and maintenance of the same feature.
- **spec-as-source**: The spec is the long-term primary source of truth; humans only edit the spec, and the code is treated as a generated artifact.

Böckeler concluded that all investigated SDD definitions were spec-first, while only a few aimed for spec-anchored or spec-as-source. Many definitions did not specify a maintenance strategy [1]. Simply saying "using SDD" does not reveal how long the spec survives or what it replaces.

| Rigor          | Suitable Scenario (Criteria)                                                                    | Caution                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| spec-first     | New development of a single feature, exploratory tasks                                          | The spec is neglected after implementation, causing drift                                    |
| spec-anchored  | Products where the same feature is changed multiple times                                       | Drift occurs if spec updates are not included in PR checks                                   |
| spec-as-source | When the generation pipeline is mature and generation results can be deterministically verified | Requires regeneration costs and verification of behavioral equivalence of generation results |

### Standard Workflow

Commands and filenames vary by tool, but the common flow is similar. The stage names below are generalized and are not specific commands for any particular tool.

1. **Principles (constitution / principles)**: Define project-wide rules. This includes testing requirements, dependency policies, and prohibitions. It links to the repository guidelines file.
2. **Specify**: Write requirements for what to build and why. This includes user scenarios, acceptance criteria, and edge cases.
3. **Plan / Design**: Determine the structure, data models, interfaces, and affected modules.
4. **Tasks**: Break down into implementation units. Each task has file boundaries and completion criteria.
5. **Implement**: Implement by task unit. Checking failing tests first for each task shortens the verification loop ([[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]).
6. **Verify & Converge**: Perform tests, linting, and spec comparisons; if inconsistencies arise, decide whether to fix the spec or the code to achieve convergence.

The step 6 spec comparison may be an agent self-check. Independent pass/fail decisions are handled by executable tests and human review.

### When to use and when it is overkill

SDD incurs costs for writing and reviewing. Often, the cost exceeds the value.

- **Appropriate cases**: Features spanning multiple files and teams, changes involving external contracts (APIs), tasks with ambiguous requirements requiring human consensus, and tasks involving continuous changes to the same feature across multiple sessions.
- **Overkill cases**: Modifying a single file, fixing type errors, or a single reproducible bug. In these cases, a **reproduction procedure and expected value** are sufficient. A single failing test serves as the specification.

Judgment question: "Is the information a reviewer needs to know before reading the code just one or two sentences?" If so, a spec document is overkill.

## Failure Cases and Counterexamples

### 1. Spec drift

The code was modified after implementation, but the spec remains unchanged. If the agent in the next session uses the spec as a reference, it may revert correct fixes or recreate the same defects. This risk is greatest in spec-anchored operations.

### 2. AI documentation sprawl

As agents generate massive amounts of spec, design, and task documents, they accumulate without passing quality gates like CI tests. Contradictory specifications increase, and humans lack the time to organize them. Thoughtworks Technology Radar has categorized this phenomenon as "AI-driven documentation sprawl" and placed it in the **Caution** ring. Spec-kit and BMAD are cited as example tools [2].

The "Spec-driven development" item in the Radar was in the **Assess** ring in the November 2025 edition. Since this item is not in the current edition and the page indicates it "may be an outdated item," it is not cited as a current assessment [3].

### 3. The Illusion that Specifications Replace Verification

Even if a spec is detailed, it is not evidence that the code satisfies the spec. A spec only fixes "what" to do; it does not guarantee correctness. The final judgment is executable verification ([[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]).

### 4. Limitations of Empirical Evidence

Research quantitatively demonstrating how much SDD increases reliability and how much it increases planning/review overhead remains limited. This document does not cite specific figures claiming SDD effectiveness. Instead, it presents results identified in adjacent topics.

- **Ambiguity and Questioning**: Ambig-SWE reported that LLM agents fail to distinguish between ambiguous instructions and sufficient instructions, and that allowing interactive questioning can improve performance by up to 74% compared to non-interactive settings [4]. This provides evidence that questioning is necessary during the specification stage.
- **Test Pass vs. Merge Probability**: METR reported that approximately half of the SWE-bench Verified patches that passed tests would not be merged by maintainers [5]. Passing automated verification is not equivalent to merge probability.

### 5. "code is disposable" Design Philosophy

The author of Kaggle 5-Day Vibe Coding Day 5 proposes a design philosophy that code can be viewed as a disposable artifact, as the entire codebase can be regenerated repeatedly if the specifications are sufficiently accurate [6, pp.7, 20]. This document cites this only as the author's design stance. Whether the regeneration results match existing behavior or what the long-term maintenance costs are is not addressed by this claim.

## Deliverable Example

Below is the minimum structure of a spec-first deliverable for a single feature. This is a hypothetical example and has not been execution-verified.

```text
specs/shipping-fee/
  principles.md   # Project global rules: Do not change the payment API response format
  spec.md         # requirements, acceptance criteria, boundary values
  plan.md         # Impact module, data changes, compatibility
  tasks.md        # Task 1: Threshold determination function / Task 2: Connect order total
```

```markdown
## Acceptance Conditions (Excerpt from spec.md, hypothetical example for shipping cost boundary values)

- If the order amount is 50,000 won or more, the shipping fee is 0 won.
- If the order amount is 49,999 won, a shipping fee of 3,000 won is charged.
- Do not change the payment API response format.
- The judgment criterion is "or more," and exactly 50,000 won is eligible for free shipping.
```

## Boundary Definition

| Document                                                                                                                                             | Subject                                                     | Relationship to this document                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]                                                              | Conceptual hub for the entire coding agent                  | SDD provides a summary in the hub, while this document serves as the authoritative conceptual source           |
| [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools\|SDD_Tools]]                                                                 | Artifact structure, configuration, and verification by tool | This document covers concepts and selection criteria, while tool documents cover product behavior              |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD\|Executable_Specs_and_BDD]]                           | Executable specifications and boundary notation             | SDD holds the authority of the specification, while this document covers how to make specifications verifiable |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions\|Brownfield_and_Architecture_Decisions]] | Preservation behavior and decision logs of existing systems | Deals with fixing existing behaviors rather than defining new specifications                                   |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                                       | Human approval points                                       | This is where it is decided whether to use spec approval as a gate                                             |

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## Sources

- **[1]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", martinfowler.com, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (Accessed 2026-12-21)
- **[2]** Thoughtworks, "AI-driven documentation sprawl", Technology Radar, Nov 2026 (Caution) — https://www.thoughtworks.com/en-de/radar/techniques/ai-driven-documentation-sprawl (Accessed 2026-12-21)
- **[3]** Thoughtworks, "Spec-driven development", Technology Radar, Nov 2025 (Assess, not included in current edition) — https://www.thoughtworks.com/en-us/radar/techniques/spec-driven-development (Accessed 2026-12-21)
- **[4]** Vijayvargiya, Zhou, Yerukola, Sap, Neubig, "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering", arXiv:2502.13069 (v3, revised 2026-02-21) — https://arxiv.org/abs/2502.13069 (Accessed 2026-12-21)
- **[5]** Whitfill, Wu, Becker, Rush, "Many SWE-bench-Passing PRs Would Not Be Merged into Main", METR research note, 2026-03-10 — https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ (Accessed 2026-12-21)
- **[6]** Kaggle 5-Day Vibe Coding Day 5 "Spec-Driven Production Grade Development in the Age of Vibe Coding", Lee Boonstra, May 2026 — https://www.kaggle.com/learn-guide/5-day-agents-vibecoding (Accessed 2026-12-21)
