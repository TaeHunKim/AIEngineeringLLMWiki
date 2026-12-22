---
title: Agentic Software Engineering
order: 0
---

# Agentic Software Engineering

## Overview

The Agentic Software Engineering track covers **what to delegate to AI agents when they are placed into the process of making software changes, what to verify their results against, and who is accountable for the outcome**. Coding agents that read and edit multiple files and run tests are now common, but the criteria for deciding whether to accept the resulting changes are not as well established as model benchmark scores.

The central question of this track is one question: **what can a change made by an agent be accepted on?** The answer depends less on how strong the model is and more on whether the change satisfies the specification, whether there is evidence that shows it, and whether a person is in a position to take responsibility for the change. The seven chapters divide this question in workflow order.

If you are reading for the first time, the fastest way to understand the chapter structure is to follow one small bug from issue to post-deployment check in [[en/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change, End to End]].

## Track Map

<img src="assets/agentic-software-engineering-map.svg" alt="A software change flows from delegation through specification, implementation, verification, human review, merge and delivery, supported by repository context and parallel work">

The map follows one change while repository context and long-running or parallel work support the stages. Numbers identify chapters, not a rigid execution order.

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

### 2. [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Repository_Context_and_Harness|Repository Context and Harness]]

- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills and Reusable Workflows]]
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]

### 3. [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable Specs and BDD]]
- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield and Architecture Decisions]]

### 4. [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Implementation_and_Verification|Implementation and Verification]]

- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Agentic_TDD_and_Bugfixing|Agentic TDD and Bugfixing]]
- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring and System Migration]]
- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch Verification and Test Quality]]

### 5. [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review, Security and Merge]]

- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]

### 6. [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Long_Running_and_Parallel_Work|Long-Running and Parallel Work]]

- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session Handoff and Long-Horizon Tasks]]
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]

### 7. [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery and Outcomes]]

- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release and Incident Attribution]]
- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity, Quality and DORA Metrics]]
- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team Culture and Developer Growth]]

### Reference. [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]

- [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Claude_Code|Claude Code]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Codex|Codex]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Antigravity|Antigravity]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/OpenCode|OpenCode]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Other_Coding_Agents|Other Coding Agents]]
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/GitHub_Spec_Kit|GitHub Spec Kit]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/OpenSpec|OpenSpec]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Kiro_Specs|Kiro Specs]]
  - [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Other_SDD_Approaches|Other SDD Approaches]]

## Reading Paths

- **Individual developer**: Starting point → Chapter 1 → Chapter 4. Read Chapter 3 when you need to write a specification yourself.
- **Reviewer**: Chapter 5 → patch verification in Chapter 4 → Task Scoping in Chapter 1 (the criteria for judging whether a request has completion conditions).
- **Team lead**: Chapter 1 → Chapter 2 → Chapter 5 → Chapter 6 → Chapter 7. Organizational judgments at the level of chapters are addressed in Chapters 6 and 7.

## Reference Area

Product-specific behavior (the actual names of permission modes, the scope of instruction-file discovery, default sandbox settings, and so on) is not placed in the concept chapters. The concept chapters explain tool-neutral principles, and [[en/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]] collects product facts that carry a confirmation date. Product facts change often, so the concept chapters do not quote them and only link to them.

## Key Sources by Field

Each source note has its own summary. This list picks the sources to read first on this track and gives one reason for each.

### Terms and Definitions

- [[en/AI/sources/Spec_Driven_and_Agentic_Engineering_Literature|Spec-Driven and Agentic Engineering Literature]]: Sources for vibe coding and agentic engineering terms. Use it to check how far each claim is supported.
- [[en/AI/sources/Kaggle_Vibe_Coding_Day1_The_New_SDLC|Kaggle Vibe Coding Day 1]]: The spectrum from vibe coding to Agentic Engineering and the reshaping of the SDLC. The term axis in Chapter 1 comes from here.

### Specification and Verification

- [[en/AI/sources/Kaggle_Vibe_Coding_Day5_Spec_Driven_Development|Kaggle Vibe Coding Day 5]]: Specification, BDD, and review operation stages. Use it to compare with the practical flow in Chapters 3 and 5.
- [[en/AI/sources/Kaggle_Vibe_Coding_Day4_Security_and_Evaluation|Kaggle Vibe Coding Day 4]]: The Underspecification Gap and the security and evaluation framework. It corresponds to the judgment criteria in Chapters 4 and 5.

### Tool Capabilities

- [[en/AI/sources/Kaggle_Vibe_Coding_Day3_Agent_Skills|Kaggle Vibe Coding Day 3]]: Skill structure, progressive disclosure, and evaluation. Read it with the skills section of Chapter 2.
- [[en/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]: The primary documents that the Tool Reference product pages rely on. Check here first when verifying product facts.
- [[en/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]]: Checked versions and commit records for Spec Kit, OpenSpec, Kiro, and BMAD-METHOD.

### Empirical Studies and Cases

- [[en/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]: Productivity and merge-judgment studies sorted by evidence grade. It notes that studies of the same grade should not be compared directly.
- [[en/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]]: Six company cases of using coding agents in product development. All are written by the companies themselves, so read claims and the limits each post states separately.

### Operations and Quality

- [[en/AI/sources/Prototype_to_Production|Prototype to Production]]: Evaluation, CI/CD, and observability when moving a prototype into production. It connects to the operational questions in Chapters 6 and 7.
- [[en/AI/sources/Agent_Quality|Agent Quality]]: Trajectory evaluation of non-deterministic agents and observability-based quality management. A reference for designing the evidence package in Chapter 5.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]

## Sources

- **[1]** Addy Osmani, Shubham Saboo and Sokratis Kartakis, "The New SDLC with Vibe Coding", Kaggle Day 1, May 2026, 51 pages — https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding (accessed 2026-12-21).
- **[2]** Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (checked 2026-12-21)
- **[3]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler's site, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (checked 2026-12-21)
