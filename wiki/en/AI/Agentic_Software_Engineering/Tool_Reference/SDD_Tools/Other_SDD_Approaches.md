---
order: 5
title: Other SDD Approaches
---

# Other SDD Approaches

This document covers **only the items for which primary sources were directly verified** among SDD approaches other than Spec Kit, Kiro, and OpenSpec. Items that could not be verified have been excluded. Verification date: 2026-12-21.

## Included Items

### BMAD-METHOD

- Repository: https://github.com/bmad-code-org/BMAD-METHOD. Last commit read is `466d3822ba28eeff215d08a52500b2aa4df06cf3`(2026-12-13), latest release is v7.2.1(2026-12-07).
- Documentation: https://docs.bmad-method.org/start/how-bmad-works/ (Web page, version unspecified).
- License: README states MIT. Since GitHub API license detection is NOASSERTION, the exact wording of the LICENSE file is unverified.
- Execution Status: Not executed (based on official documentation).

Approach: The README explains that small changes are handled in a single step, while large tasks are expanded into shared spec, UX, architecture, and tickets as needed. The documentation table of contents consists of four stages (Clarify, Plan, Build and Verify, Learn and Adjust) and role agents (Business Analyst, Product Manager, Product Owner, UX Designer, System Architect, Developer). The official documentation explains that at each level, the ticket serves as the spec for that level.

Compared to Spec Kit or OpenSpec, the focus is on the division of labor among role agents and the step-by-step ticket structure rather than output files (interpretation).

## Excluded Items

- **Tessl**: Although the official documentation (https://docs.tessl.io/) was reviewed, the confirmed content focused on skill, plugin, and factory. It was excluded because the SDD artifact structure and commands could not be identified in the official documentation.
- **GitHub Copilot Plan mode**: Official documentation describes read-only IDE research and approval of the plan. This establishes a planning workflow, not a dedicated SDD artifact lifecycle. It was not run directly.
- **Cursor's plan mode**: The attempted URL returned documentation for a different product. It is not used as evidence.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]: Principles and decision criteria
- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Tool comparison

## Source

- BMAD-METHOD README (commit 466d3822ba28eeff215d08a52500b2aa4df06cf3)
- BMAD-METHOD Documentation, How BMad Works (https://docs.bmad-method.org/start/how-bmad-works/)
- https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/use-copilot-agents/use-plan-mode
