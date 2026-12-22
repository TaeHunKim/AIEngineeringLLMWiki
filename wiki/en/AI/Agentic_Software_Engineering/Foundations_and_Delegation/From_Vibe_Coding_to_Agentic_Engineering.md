---
order: 1
---

# From Vibe Coding to Agentic Engineering

## Overview

Vibe Coding is a term proposed by Andrej Karpathy in February 2025. As it rapidly gained popularity, it expanded to refer to "any way of writing code with AI," which has consequently blurred the distinction of what the term specifically categorizes. This document organizes how the term was defined and from which sources, and explains its positioning centered around the criteria used in later chapters: **verification and responsibility**.

## Definition by Source

### Karpathy (2025-02-02): Original Definition

Simon Willison's 2025-03-19 post quotes the full text of Karpathy's post. The core sentence is: "There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists."

- Verification Status: X The original page did not open in this environment (script disabled response). The quote was cross-verified with Willison's post and phrases from secondary blogs.
- Date Note: Willison's post writes the date the term originated from Karpathy as "February 6th," but other sources list it as 2025-02-02. This document uses 2025-02-02.

### Willison (2025-03-19): Narrowing the definition to whether it is reviewed

Willison narrows vibe coding to "creating software with an LLM without reviewing the code written by the LLM." The original intent is as follows: if you can review, test, and explain the working principles of the generated code to others, it is software development rather than vibe coding, even if the code was written by an AI. In other words, the criterion for judgment is not the tool, but **whether it is reviewed**.

### Karpathy (2026): Proposing Agentic Engineering

Secondary sources report that in early 2026, Karpathy proposed "agentic engineering" in an X post and explained it during the Sequoia AI Ascent presentation in April of the same year. The original source could not be accessed. Kaggle Day 1 materials also cite the same concept as being from 2026. This document does not establish a detailed definition but only contrasts the two terms.

### Böckeler (2025-10-15): Three Levels of SDD

Birgitta Böckeler categorized spec-driven development (SDD) into three levels on Martin Fowler's site. **spec-first** is a method where the spec is written before implementation and used only for that task. **spec-anchored** is a method where the spec is maintained and updated even after the task is completed. **spec-as-source** is a method where the spec is the single source of truth and humans only edit the spec. This classification is a distinction at the terminology level; the SDD procedure itself is covered in the spec-driven section of [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] and Chapter 3.

### Kaggle Day 1 (2026-05): Spectrum

The Kaggle Day 1 materials view Vibe Coding and Agentic Engineering not as a dichotomy, but as two ends of a spectrum. Structured AI-Assisted Coding is positioned in the middle. Table 1 (PDF p.13) compares them across six dimensions, and the table below summarizes the content. Note that the original expressions were not translated literally.

| Dimension              | Vibe Coding                             | Structured AI-Assisted                         | Agentic Engineering                                                    |
| ---------------------- | --------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| Intent Specification   | Short natural language prompts          | Detailed prompts with examples and constraints | Formal specifications, architecture documents, memory files            |
| Verification           | Checking if it seems to work            | Manual testing and sample verification         | Automated testing, CI gates, LLM review                                |
| Codebase Understanding | May not read the generated code         | Reviewing selected core paths                  | Full architecture review, implementation details handled by AI         |
| Error Handling         | Pasting error messages back             | Developer diagnoses the cause and AI fixes it  | Agent self-diagnoses within defined scope, humans handle design issues |
| Suitable Scope         | Prototypes, personal projects           | Features within existing codebases             | Production systems, team-scale development                             |
| Risk Profile           | High, suitable only for disposable code | Medium, human judgment at critical points      | Low, systematic verification at every stage                            |

The Kaggle materials identify the biggest difference between the two ends as the verification method (PDF p.14). Testing verifies deterministic parts, while eval verifies non-deterministic parts (agent paths, tool selection, quality of final response). This position is the definition used in the Kaggle materials. Other definitions might consider structured development based solely on specification and review.

## Core Concepts

### 1. The axes of the spectrum are structure and verification

Kaggle materials state, "The key difference is not whether AI is used, but how much structure, verification, and human judgment surround the AI output" (PDF p.12). Even when using the same agent, where it falls on either end of the spectrum is determined by how intentionally the harness (instructions, tools, verification mechanisms) is configured (PDF p.31).

### 2. Measuring Position with Three Questions

This track adds the **Responsibility** axis, which is missing from the Kaggle table, to measure the position of a task using three questions.

| Method                 | Who understands?                                                                    | Who verifies?                                                                    | Who is responsible?                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Vibe Coding            | Knows only the intent and may not read the generated code                           | A human judges based on execution results, but no basis for judgment is recorded | Nominally a human, but can be deployed without verification evidence                      |
| Structured AI-Assisted | A human reads the core paths                                                        | Human review and some automated tests                                            | A human approves by unit of change                                                        |
| Agentic Engineering    | Humans handle architecture and specifications, agents handle implementation details | Deterministic tests and eval, combined with human review                         | The team designs the specifications and verification system and leaves an approval record |

### 3. Role Shift: conductor and orchestrator

Kaggle resources suggest that developers work by switching between two modes (PDF p.31–33). The **conductor** works in real-time with the agent within an IDE, providing granular instructions for every change. This is suitable for complex logic or unfamiliar codebases, but throughput improvement is limited if the developer must direct every input manually. The **orchestrator** sets goals and assigns them to agents, then reviews the results of the agents' asynchronous parallel tasks. This mode requires the ability to write specifications, decompose tasks, evaluate results, and design constraints, tests, and feedback loops (PDF p.33–34).

## Failure Cases or Counterexamples

1. **A senior engineer implementing well-specified features using AI.** According to Willison, if there is review and testing, it is not vibe coding. According to Kaggle, if there is no automated verification, it remains in the Structured category. Since the same action is classified differently under these two standards, we must define the criteria first rather than arguing over terminology.
2. **A repository with specification files but no tests.** Kaggle materials state that if both tests and evaluation are missing, it is always considered vibe coding, no matter how sophisticated the prompt is. Whether a case with only specifications and no verification is viewed as Structured is determined by the team.
3. **Reusing prototype outputs in payment logic.** This is a case where the appropriate scope does not match. Kaggle materials state that while a weekend prototype may be pure vibe coding, a production API handling financial transactions requires Agentic Engineering (PDF p.14).

## Deliverable Example: Task Location Checklist

This checklist represents the recommended editing standards for this track and is not an external standard.

```text
[ ] Can a human read the generated changes and explain them to others?   (Willison criterion)
[ ] Is the expected behavior expressed as an executable test or eval?    (Based on Kaggle)
[ ] Has the rollback path and the person in charge been determined in case of failure?
[ ] Is the scope of influence the prototype, or production data, payments, and permissions?

Use the first two answers to classify review and verification practices. Separately, do not approve a change when the verification, owner, or rollback route required by its risk level is missing; other answers cannot offset a missing requirement.
```

## Scope

| Topic                                    | What this document covers                   | What other documents cover                                                                                              |
| ---------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| spec-driven workflow (spec, plan, tasks) | Distinction of the three levels of spec     | Section 3 of [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]'s spec-driven part |
| Agent design (vs. loop, tool, workflow)  | Terminology distinction                     | [[en/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent Architectures]]                                        |
| Evaluation system                        | eval as an element of the verification axis | [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]                 |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Foundations_and_Delegation|Foundations and Delegation]] · [[en/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_and_Architecture_Management|Spec and Architecture Management]]

## Sources

- **[1]** Andrej Karpathy, post dated 2025-02-02 ("vibe coding"). Original X post could not be opened. Quotes were cross-referenced with [2] and secondary source https://questera.ai/blogs/history-of-vibe-coding-karpathy-tweet. Accessed 2026-12-21.
- **[2]** Simon Willison, "Not all AI-assisted programming is vibe coding (but vibe coding rocks)", 2025-03-19 — https://simonwillison.net/2025/Mar/19/vibe-coding (Accessed 2026-12-21)
- **[3]** Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", Martin Fowler's site, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (Accessed 2026-12-21)
- **[4]** Karpathy, early 2026 "agentic engineering" X post. Original post could not be opened; followed the 2026-02-04 notation from secondary source https://elevatex.de/blog/ai/what-is-agentic-engineering/. Accessed 2026-12-21.
- **[5]** Addy Osmani, Shubham Saboo and Sokratis Kartakis, "The New SDLC with Vibe Coding", Kaggle Day 1, May 2026, 51 pages, pp. 12–15, 31–34 — https://kaggle.com/whitepaper-the-new-SDLC-with-vibe-coding (accessed 2026-12-21).
