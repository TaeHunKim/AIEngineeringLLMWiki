---
aliases:
  - ai/sources/kaggle_vibe_coding_day3_agent_skills
---

# Kaggle Vibe Coding Day 3: Agent Skills

## Metadata

- **File Name**: `Agent Skills_Day_3.pdf`
- **Authors**: Tanvi Singhal, Gabriela Hernandez Larios, Debanshu Dus, Lavi Nigam, Smitha Kolan
- **Published**: May 2026
- **Length**: 62 pages
- **Document Type**: White Paper
- **Related Fields**: AI Engineering, Agentic Software Engineering
- **Subject**: Structure, authoring, and evaluation methods for [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills]] (SKILL.md package), and production governance
- **Source (URL)**: https://kaggle.com/whitepaper-agent-skills
- **Accessed Date**: 2026-12-21

## Summary

The white paper defines a skill as a "reusable unit of packaged expertise" and covers the entire process of creating, evaluating, and deploying skills into production. The core perspective is that skills and MCP do not compete but rather combine. MCP provides the reach to access external systems, while skills provide the know-how of how to perform those tasks (p.11). The white paper views skill creation through two paths: "translating existing knowledge" and "crystallizing a task an agent has just performed."

## Skill Structure and Progressive Disclosure (p.6–13)

- **Structure**: A skill consists of its own directory and `SKILL.md` (p.7). A minimum template includes `name`, `description` containing trigger phrases and "Do NOT use for" counterexamples, `version`, `allowed-tools`, and the When to use / When NOT to use / Workflow body (Appendix A, p.43–44).
- **Three-stage Loading** (p.7): (1) Metadata (name, description) is always in the context, (2) `SKILL.md` body is loaded only when the skill is triggered, and (3) bundle resources are read only when needed. Scripts can execute without filling the context.
- **Authoring Paths** (p.8–9): Path A is translating already known knowledge, while Path B is crystallizing tasks that an agent has successfully completed. Path B leads to the meta-skill domain of creating or improving skills.
- **Difference from MCP and AGENTS.md** (p.11): MCP is reach, while a skill is know-how. AGENTS.md is always loaded for the project, whereas skills are loaded only when needed.

## Skill Evaluation (p.15–25)

- **Evaluation Toolkit**(p.17): Uses five patterns. Eval-as-Unit-Test (run on every change in CI), Golden Dataset (version-controlled representative input-output pairs; the whitepaper recommends 30 examples), LLM-as-Judge (swapping order to eliminate position bias), Adversarial/Red-team probing (negative edge cases), and Canary/Shadow deployment.
- **Triggers are the First Hurdle**(p.18): Skills that do not trigger are useless, while skills that trigger too broadly inject irrelevant context. The whitepaper cites that in one production analysis, 56% of skills expected to trigger were not called.
- **Separating Output and Tool Traces**(p.19): Test the final output (what the agent says) and the tool trace (what the agent does) separately. It recommends Evaluation-Driven Development: writing three JSON cases (input, expected tool, expected output) before writing the skill body.
- **System vs. Skill**(p.21): Evaluating the host agent and skills together makes it difficult to isolate whether failure originated from routing, instruction quality, or execution. The whitepaper recommends first calibrating with a single skill sub-agent pattern (Agent + 1 Skill vs. Base Agent).
- **Token Budget**(p.22): Production agents load 5–15 skills simultaneously. Even a body of over 5,000 tokens that worked well in isolation can cause context rot when loaded together.
- **4 Conditions for Eval Coverage**(p.24–25): Trigger failure (positive/negative cases), Execution failure (correctness across the input range), Regression (no performance degradation of existing libraries), and Token budget failure (preventing performance degradation in irrelevant turns). If even one condition fails, the skill remains in the draft stage.

## Permission Ladder: read / draft / act (Table 6)

The white paper divides what a skill can do into three levels. **Read-Only** only performs retrieval and summarization and requires domain team review. **Draft-Only** only creates drafts for human review and cannot perform sending or committing. **Action-Allowed** performs irreversible operations on actual systems and requires approval from the domain team, security/compliance, and executives. Skills created by meta-skills also start at the draft level, regardless of their reliability (p.37).

## From Prototype to Production (p.25–31)

The white paper views the most common failure of production agents not as hallucination, but as **context overflow**. This is a phenomenon where the model receives more context than it can effectively utilize, causing quality to silently degrade before the operator notices (p.28). This claim is supported by the Lost in the Middle (TACL 2024) and Context Rot (Chroma Research, 2025) studies. Therefore, the white paper uses skills as the unit of improvement (p.28–31).

## Meta-skills and Self-Improvement (p.32–35)

Meta-skills are skills used to write, evaluate, and improve other skills. The white paper divides these into four categories (p.32–35) and recommends that humans directly review the first few edit diffs in the self-improvement loop (p.37). It also describes the points where automated improvement reaches its limits (p.34).

## Composition and Packaging (p.36–39)

- **Execution Routing**(p.36): Instead of accumulating state in prompt history, it uses Directed Acyclic Graph (DAG) orchestration to exchange structured schema references.
- **Environment Packaging: Capability Profiles**(p.37): Packages skill bundles tailored to the execution environment.
- **Canonical Skill Taxonomy**(p.37), **Context Debt and Shifting Intelligence Left**(p.38): Covers skill taxonomies and context debt.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[en/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]
