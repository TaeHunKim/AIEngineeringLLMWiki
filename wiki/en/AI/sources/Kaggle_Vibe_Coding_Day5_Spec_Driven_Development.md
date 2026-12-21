---
aliases:
  - ai/sources/kaggle_vibe_coding_day5_spec_driven_development
---

# Kaggle Vibe Coding Day 5: Spec-Driven Production Grade Development

## Metadata

- **File name**: `Day_5_v3.pdf`
- **Author**: Lee Boonstra — content contributions and review by Elia Secchi, Antonio Gulli
- **Published**: May 2026
- **Length**: 38 pages
- **Source type**: Whitepaper
- **Related fields**: AI Engineering, Agentic Software Engineering
- **Topic**: Spec-Driven Development (SDD) and BDD, three-tier code review operating models, Zero-Trust guardrails, Policy Server
- **Source (URL)**: https://kaggle.com/whitepaper-spec-driven-production-grade-development-in-the-age-of-vibe-coding
- **Date checked**: 2026-12-21

## Summary

The whitepaper starts from the distinction that "Vibe Coding" is not "Vibe in Production" (p.5). Writing code is no longer the bottleneck; the bottleneck has moved to specification, review, and integration. The whitepaper proposes writing the specification first, binding the agent to that specification, and stacking review, testing, and security controls in layers. Because code an agent writes quickly can also introduce latent defects quickly, it takes the position that controlled execution takes priority over speed.

## Spec-Driven Development (SDD) (p.7–11)

- **A good specification** (p.8): Not a one-line prompt ("build a login page") but a document containing components such as requirements, technical design, database schema, and APIs.
- **Where specifications live** (p.7–8): Pasting a 100-page design document into the chat window exhausts the context budget, increases latency, and fragments context. The whitepaper describes keeping specifications in several places, such as the chat (session-scoped orchestration) and spec files inside the repository.
- **Behavior-Driven Development** (p.9–10): Describes system behavior first from the user's perspective, using the Gherkin Scenario / Given / When / Then structure. The whitepaper holds that this structure forces State → Action → Outcome reasoning and keeps the agent on a strict track.
- **Instruction placement and prompts per use case** (p.11–12): Organizes where instructions should go and which prompt to use for which task.
- **MCP integration** (p.15–18): Once an MCP server is built, it can be used across multiple frameworks (p.16). How to connect clients is covered on p.18.

## Team Culture and Code Review (p.18–25)

The whitepaper addresses how to scale review when AI-generated PRs arrive in large volumes. The review operating model is a spectrum of three tiers (p.19–22).

- **Tier 1 — Managed**: Turn on a SaaS PR reviewer for the organization (for example, Gemini Code Assist connected to GitHub). Setup and operation are easy, but the review criteria are set by the vendor, so team-specific rules or domain risks (for example, HIPAA, PCI) may be missed.
- **Tier 2 — Hybrid**: A GitHub Action calls a coding agent CLI, with the team's review criteria written as a skill and attached. The whitepaper recommends this as the starting point for most teams.
- **Tier 3 — Custom**: Runs a custom Code Review Runtime. A graph database handles code structure, a vector store handles semantic search, and a sub-agent pipeline handles decomposition. This is needed because flat text context cannot cope with legacy codebases at the scale of hundreds of millions of lines (p.22–23).

The whitepaper gives an example. A fintech platform team started at Tier 1, but a compliance reviewer commented on boilerplate the auditor had already approved and missed unmasked PII that remained in logs. After connecting a 40-line compliance-check skill to a GitHub Action (Tier 2), false-positive comments reportedly dropped significantly within a week (p.22–23). The sustainability question is covered on p.25.

## Zero-Trust Development and Guardrails (p.26–32)

The whitepaper uses an example of what happens when an agent acts without safeguards: a built-in browser tool was able to operate without guardrails in auto-approve (YOLO) mode (p.26). In response, it proposes the following controls.

- **Sandboxing** (p.28): Runs agent work in ephemeral, low-privilege containers so that generated code cannot reach the host.
- **Human-in-the-loop** (p.28): Requires human confirmation before risky actions.
- **AI-generated test coverage and Evaluation** (p.29): Has the agent write tests to raise confidence, while also reviewing those tests themselves.
- **Policy Server** (p.30–31): A hybrid server that intercepts actions just before a tool call. It operates in two layers. **Structural gating** is deterministic rules based on role and environment; for example, the viewer role cannot use the `send_email` tool. **Semantic gating** uses an auxiliary LLM to check the intent and content of an action against natural-language privacy guidelines. For example, an admin may be able to use `send_email`, but must not send unmasked PII or API keys. The whitepaper's argument is that structural rules cannot catch this difference.
- **Context hygiene and prompt sanitization** (p.32): Cleans up input context to reduce injection risk and noise.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]]
