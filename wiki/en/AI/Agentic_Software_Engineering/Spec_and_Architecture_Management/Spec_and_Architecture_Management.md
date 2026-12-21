---
order: 3
---

# Spec and Architecture Management

## Overview

As the tasks assigned to coding agents grow, two questions become increasingly important. First, **what must be true** in this change (specification). Second, **what must remain the same** in the existing system (preservation). Since agents fill in the blanks plausibly, if specification and preservation conditions are not fixed in documentation, the results will quietly drift from human intent. This chapter covers how to fix those conditions and how to modify the existing system.

## Document Structure

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec_Driven_Development]]: Definition of SDD, three levels of rigor, standard workflow, and application criteria
- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]: Ambiguity, boundary values, notations such as Given/When/Then and EARS, and the relationship between specification authority and execution verification
- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]]: Separation of current, changed, and preserved behaviors, characterization tests, impact analysis, and Architecture Decision Records (ADR)

The output structure and configuration for each tool are covered in [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]], not in this chapter. This chapter only covers concepts and selection criteria independent of specific tools.

## Core Questions

> What must be true in this change, what must remain unchanged, and who approves that decision and based on what evidence?

The specification fixes "what" to change, and the preservation condition fixes "what" must not be touched. If only one of these is present, the agent will make assumptions to fill the gaps.

## Penetration Example

The **shipping fee boundary value bug** is used throughout this chapter. This is a hypothetical case for educational purposes. Assume that if the order amount is 50,000 KRW or more, the shipping fee should be 0 KRW, but 3,000 KRW is charged when the amount is exactly 50,000 KRW. The code and figures have not been actually executed or verified. This case follows the sequence of Specification → Preservation Condition → Test → Review Evidence.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD_Tools]]

## Sources

- Birgitta Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl", martinfowler.com, 2025-10-15 — https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html (Accessed 2026-12-21)
- Kaggle 5-Day Vibe Coding Day 4 "Vibe Coding Agent Security and Evaluation", Kartakis et al., May 2026 — https://www.kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation (Accessed 2026-12-21)
