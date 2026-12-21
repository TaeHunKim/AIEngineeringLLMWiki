---
aliases:
  - ai/sources/kaggle_vibe_coding_day4_security_and_evaluation
---

# Kaggle Vibe Coding Day 4: Vibe Coding Agent Security and Evaluation

## Metadata

- **File name**: `Vibe Coding Agent Security and Evaluation_Day_4.pdf`
- **Authors**: Sokratis Kartakis, Aron Eidelman, Wafae Bakkali, Meltem Subasioglu — contributors Priya Pandey, Antonio Gulli, Reah Miyara, Sita Lakshmi Sangameswaran
- **Published**: May 2026
- **Length**: 41 pages
- **Source type**: Whitepaper
- **Related fields**: AI Engineering, Agentic Software Engineering
- **Topic**: 7-Pillar security architecture for vibe coding agents, runtime threat controls, 7-dimension evaluation framework
- **Source (URL)**: https://kaggle.com/whitepaper-vibe-coding-agent-security-and-evaluation
- **Date checked**: 2026-12-21

## Summary

The whitepaper argues that agents and code built with vibe coding differ from traditional software in three ways. There is no specification, generated code is produced and discarded quickly, and agents call tools autonomously. Security is therefore covered through seven pillars, and evaluation through seven dimensions. The key sentence on observability is "you cannot secure what you cannot see" (p.24).

## What Makes Vibe Coding Special: Underspecification Gap (p.28)

Traditional testing assumes that a complete, rigid specification exists first. Vibe coding is the opposite. A user's natural-language prompt is inherently incomplete. "Make the dashboard load faster" is not a test case, and the model fills the blanks with latent knowledge and judgment. The whitepaper calls this the Underspecification Gap and uses it as the starting point for evaluation.

## 7-Pillar Security Architecture (p.9–12)

| Pillar                          | Main concerns                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------- |
| 1. Infrastructure & Networking  | Foundational environment, such as upstream contamination and container escape |
| 2. Data                         | Sensitive information leakage through the context window, poisoned RAG data   |
| 3. Model                        | Semantic attacks that neutralize model instructions                           |
| 4. Application & Runtime        | Autonomous agent execution and tool use, sandboxing, supply chain             |
| 5. Identity & Access Management | Verifying who is interacting, least privilege                                 |
| 6. Observability & Security Ops | "invisible failures", for example detecting endless reasoning loops           |
| 7. Governance                   | Whether autonomous decisions meet regulatory standards                        |

## Key Threats and Controls (p.13–25)

- **Sandboxes and supply chain** (p.13–14): Covers ephemeral sandboxes that live briefly and are discarded, plus state management; countermeasures for hallucinated packages that models generate; and egress control and non-interactive access management.
- **Application vulnerabilities and MCP** (p.15–17): Notes that vibe coding prioritizes features that work immediately over secure design, so generated apps have many vulnerabilities. Also covers the balance between IDE friction and CI/CD enforcement, MCP Spoofing, and context-based authorization.
- **Identity and high-risk actions** (p.18–19): Explains the Confused Deputy problem, the distinction between delegated identity and agent identity, Zero Ambient Authority, and JIT downscoping. It argues that high-risk actions such as modifying production databases, financial transfers, and IAM changes cannot be stopped by a simple approve/deny button, because approval fatigue leads developers to approve code they do not understand. The whitepaper addresses this with structured elicitation and a "Vibe Diff" item (see the original p.19 for the detailed definition).
- **Red, Blue, and Green teams** (p.20–23): Red is an agent attacker that injects adversarial prompts, Blue is an agent that defends through behavioral analysis, and Green is an agent that isolates suspicious code and refactors it automatically. Repository contamination and invisible payloads are also covered in this chapter. The whitepaper recommends forcing small batch sizes to keep the feedback loops of the three teams short.
- **Observability and trust decay** (p.24–25): Tracks the "vibe trajectory" and scans content. Measures intent drift and trust decay, and since static SBOMs go stale quickly, suggests monitoring a runtime Agent Bill of Materials (AgBOM). Also includes checkpoints and a stateful circuit breaker.

## Evaluation: Seven Dimensions (p.28–30)

The whitepaper divides evaluation dimensions into those users experience directly and those internal to the agent, and treats safety and responsible AI as cross-cutting dimensions that span all of them (p.29).

| Dimension                             | Question                                                             |
| ------------------------------------- | -------------------------------------------------------------------- |
| 1. Intent satisfaction                | Did it build what was intended rather than what was said?            |
| 2. Functional correctness             | Do build, run, and tests pass? (a floor, not a ceiling)              |
| 3. Visual & behavioural correctness   | Does the rendered result look and behave correctly?                  |
| 4. Cost & efficiency                  | Tokens, latency, number of tool calls, number of correction requests |
| 5. Code quality & convention matching | Does it match the project's conventions and style?                   |
| 6. Trajectory quality                 | Did it take a reasonable path, such as reading relevant files first? |
| 7. Self-repair behaviour              | Does it recover after a build failure or user correction?            |

The whitepaper holds that the dimensions are not independent. Good trajectory quality tends to lead to better functional correctness, which in turn is a prerequisite for intent satisfaction (p.30).

## Evaluation Methods (p.31–35)

- **Automated functional tests**: Run pytest, jest, eslint, and mypy in CI. This is the cheapest and fastest signal.
- **Security and safety evaluation**: Checks refusal behavior with static scanners such as Snyk and Semgrep, git-secrets, and automated red-team suites.
- **LLM-as-judge and Agent-as-judge**: Scores intent satisfaction, code style, and trajectory quality against rubrics, for things that are hard to catch with rules.
- **Browser-based testing**: Verifies UI outputs with Playwright scripts and screenshot comparison.
- **Trajectory inspection**: Traces tool calls and skill invocations from OpenTelemetry traces. The whitepaper holds that observability is a prerequisite for evaluation (p.35).

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation|Evaluation]]
