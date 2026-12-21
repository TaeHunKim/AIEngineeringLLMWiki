---
title: Agentic Software Engineering
order: 0
---

# Agentic Software Engineering

## Overview

The Agentic Software Engineering track covers **what to delegate to AI agents when they are placed into the process of making software changes, what to verify their results against, and who is accountable for the outcome**. Coding agents that read and edit multiple files and run tests are now common, but the criteria for deciding whether to accept the resulting changes are not as well established as model benchmark scores.

The central question of this track is one question: **what can a change made by an agent be accepted on?** The answer depends less on how strong the model is and more on whether the change satisfies the specification, whether there is evidence that shows it, and whether a person is in a position to take responsibility for the change. The seven chapters divide this question in workflow order.

If you are reading for the first time, the fastest way to understand the chapter structure is to follow one small bug from issue to post-deployment check in [[en/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]].

## Terminology

The three terms below are not standard definitions. They are **editorial working definitions** that this track uses throughout its documents.

| Term                         | Working definition in this track                                                                                                                                                                                                                                   | Main sources                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Vibe Coding                  | A development style in which generated code is accepted if its execution results look plausible, without reading or verifying it                                                                                                                                   | Karpathy post (2025-02-02), Willison commentary (2025-03-19)                            |
| Agentic Engineering          | A development style that uses agents but designs specification, automated verification, and human judgment and accountability to control the results                                                                                                               | Kaggle Day 1 material (2026-05), Karpathy's 2026 post (confirmed via secondary sources) |
| Agentic Software Engineering | The category of this track that groups the practice of Agentic Engineering at the level of a software change. It covers the whole process: requirements clarification, delegation, specification, implementation, verification, review, and post-deployment checks | Definition of this track                                                                |

The axis that moves from Vibe Coding to Agentic Engineering is not "whether AI is used" but "how much structure, verification, and human judgment surrounds the output." The Kaggle Day 1 material uses the same axis.

## Boundary with AI Engineering

| Aspect                  | AI Engineering                                                                                                                                                                      | Agentic Software Engineering                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Question                | How are AI systems designed, built, and operated?                                                                                                                                   | How is software built and verified together with agents?                                       |
| Verification target     | The behavioral quality of the AI system (e.g., comparing agent versions in [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]) | Whether a specific change satisfies the specification and did not cause regressions            |
| Outputs                 | Models, prompts, retrieval, agent runtimes, evaluation systems                                                                                                                      | Changes in the repository and their evidence (test results, review records, deployment checks) |
| Representative document | [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]] (agent components)                                                                          | Each chapter of this track                                                                     |

The same tools appear in both tracks. The internal structure of a coding agent is a topic for AI Engineering; whether to accept this change in this repository is a topic for this track.

## Table of Contents

### Starting Point

- [[en/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]] — One shipping-fee boundary bug, from issue to post-deployment check (hypothetical case)

### 1. Foundations and Delegation

- [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] — Chapter hub
  - [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]]
  - [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]]
  - [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]

### 2. Repository Context and Harness

### 3. [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

### 4. [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]]

### 5. [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]]

### 6. Long-Running and Parallel Work

### 7. Delivery and Outcomes

## Reading Paths

- **Individual developer**: Starting point → Chapter 1 → Chapter 4. Read Chapter 3 when you need to write a specification yourself.
- **Reviewer**: Chapter 5 → patch verification in Chapter 4 → Task Scoping in Chapter 1 (the criteria for judging whether a request has completion conditions).
- **Team lead**: Chapter 1 → Chapter 2 → Chapter 5 → Chapter 6 → Chapter 7. Organizational judgments at the level of chapters are addressed in Chapters 6 and 7.

## Reference Area

Product-specific behavior (the actual names of permission modes, the scope of instruction-file discovery, default sandbox settings, and so on) is not placed in the concept chapters. The concept chapters explain tool-neutral principles, and [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]] collects product facts that carry a confirmation date. Product facts change often, so the concept chapters do not quote them and only link to them.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]

## Sources

- [1] Kaggle, "The new SDLC with vibe coding" (Day 1, marked 2026-05). Based on the local copy `Day_1_v3.pdf`; no public URL was confirmed. Checked 2026-12-21.
- [2] Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (checked 2026-12-21)
- [3] Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler's site, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (checked 2026-12-21)
