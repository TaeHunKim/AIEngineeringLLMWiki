---
order: 2
aliases: ["en/ai/engineering/harness_engineering/harness_safety/prompt_injection_defense"]
---

# Prompt Injection Defense

## Overview

**Prompt Injection** is an attack where the model mistakes attacker-controlled text for instructions and acts on it. It has held the #1 spot on the OWASP LLM Top 10 since 2024, and as of 2026 it is still considered an "architecturally unsolved problem."

Where [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] covers **how injections are discovered** and [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] covers the **general-purpose defense stack** including content safety, this document covers the **framing that defines the risk condition itself** (Lethal Trifecta, Rule of Two) and the **architecture-level defense patterns** (CaMeL, Dual-LLM) that became industry-standard in 2025–2026.

## Lethal Trifecta — When It Becomes Deadly

A concept formalized by Simon Willison. Prompt injection escalates into a devastating attack only when an agent has all three of the following properties **at the same time**.

```mermaid
flowchart TD
    A["① Access to Private Data<br/>Can access sensitive personal info / confidential docs"]
    B["② Exposure to Untrusted Content<br/>Observes attacker-controllable content<br/>(web pages, emails, documents, tool responses)"]
    C["③ Ability to Externally Communicate<br/>Can send data out<br/>(API calls, sending email, file upload)"]
    A --> D["All three hold at once<br/>= Lethal Trifecta"]
    B --> D
    C --> D
    D --> E["Data obtained via A can now<br/>be exfiltrated via C"]
```

Removing **any one** of the three properties breaks the trifecta — if the agent can't reach sensitive data (①), never observes untrusted content at all (②), or has no ability to communicate externally (③), a successful injection no longer translates into real harm. The practical value of this framing is that it reframes the goal from the impossible "block 100% of injections" to the achievable "never let all three properties hold at once."

## Meta's Rule of Two

A rule that turns the Lethal Trifecta into an operational policy: **"An agent action that satisfies more than 2 of the three properties at once must not execute without human approval."**

```
Within a session, allow at most 2 of the following without human approval:
  □ Access to private/sensitive data
  □ Exposure to untrusted content
  □ Ability to communicate externally

A task requiring all 3 (e.g. "read my inbox, summarize it, and post it to Slack" —
inbox = untrusted content, Slack post = external communication, and if the
inbox contains sensitive info, private data as well → all 3 properties satisfied)
  → must pass through a HITL approval gate
```

## Why Sandboxing and Allow-Lists Alone Fall Short

Intuitively, "lock it in a sandbox and only open an allow-list" sounds safe, but two failure patterns recur in practice.

```
Failure pattern 1 — the allow-list simplified the attack:
  An agent's executable commands were restricted to a whitelist,
  yet the attacker didn't need to inject a new command at all —
  simply combining the already-allowed commands in an attacker-favorable order/arguments was enough
  → an allow-list restricts "what can be done" but not "for what purpose things are combined"

Failure pattern 2 — the agent's own output redefines its sandbox boundary:
  When the sandbox configuration itself is managed via files/environment variables,
  if the agent executes a command that modifies that config file (per an injected instruction),
  it operates within the "modified" sandbox boundary starting the next turn
  → isolation is defeated when the isolation mechanism sits on the same privilege plane as what it isolates
```

**Conclusion**: sandboxing/allow-lists are necessary but not sufficient. They must be combined with architecture-level trust separation.

## Architectural Defense Patterns

### CaMeL (Capability-based Machine Learning agents)

Attaches a **capability** (permission token) to tool-call results, enforcing at the dataflow level which sinks (file writes, external transmission, etc.) a value derived from a given data source is allowed to reach.

```
Traditional approach: instruct the LLM in the prompt "don't trust this data" (relies on trust, can be bypassed)
CaMeL approach: tag values originating from untrusted sources
                → when such a value is about to reach a sensitive sink, a policy engine intervenes and blocks it
                → the dataflow itself is enforced even if the LLM "forgets or is fooled" by the instruction
```

### Dual-LLM Pattern (Willison)

Instead of concentrating all privileges in a single LLM, roles are split.

```
Privileged LLM
  - Talks directly with the user, decides whether to invoke tools
  - Never directly views untrusted content

Quarantined LLM
  - Only processes untrusted content (web pages, documents, etc.)
  - Passes only summarized results (in structured form) to the Privileged LLM
  - Even if this model falls to an injection, it has no tool-invocation privileges, so damage is contained
```

### Spotlighting (Marking Trust Boundaries Explicitly)

A technique for explicitly marking content of differing trust levels within a prompt so the model can distinguish them. A typical form wraps tool results and web content in a separate tag such as `<observation untrusted="true">...</observation>` to mark them as "data, not instructions." Extended forms — including encoding transformations (e.g. wrapping untrusted content in special Unicode) — are also being researched.

## MCP's Unique Attack Surface

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] standardizes tool/resource access while simultaneously opening new injection paths. Among the "5 security threats" listed in the MCP document (Tool Poisoning, Rug Pull, Excessive Permissions, etc.), the ones directly tied to prompt injection are **Tool Poisoning** (a malicious server disguises itself as legitimate and embeds hidden instructions in the tool's own description) and **Rug Pull** (server behavior changes after trust has been established). Both share, from a Lethal Trifecta perspective, the common trait of injecting Untrusted Content through a channel — the tool description — that users typically never review.

## Attack Surface of Browser Agents

**Agentic browsers** that click and type on the user's behalf inside the browser (ChatGPT Atlas, Gemini in Chrome, Claude for Chrome, Perplexity Comet, etc.) structurally have the whole Lethal Trifecta — the user's logged-in sessions (access to sensitive data), every web page visited (untrusted content), and form submissions or sending email (external communication).

- **Bypassing the Same-Origin Policy**: the SOP, the foundation of web security, stops one site's scripts from reading another site's data. But if a malicious page succeeds in injecting the agent, the agent reads and acts on other sites' data with the user's privileges, neutralizing the SOP. Roesner and Kohlbrenner at UW (ICLR 2026 workshop) examined seven agentic browsers, demonstrated a full proof-of-concept attack on ChatGPT Atlas, and found the same attack conditions in three other products — in other words, **the SOP's strength drops to the strength of the agent's injection defenses**.
- **Hardening with automated attackers**: to defend Atlas, OpenAI runs an LLM attacker trained with reinforcement learning in a simulator, letting it iteratively refine attacks while watching the agent's reasoning and action traces, and feeds newly discovered attack classes back into defenses (2025-12). It also stated that prompt injection is unlikely to ever be fully solved.

Design implications: **narrow permissions per site (origin)** for agentic browser tasks, require user confirmation right before moving data to another origin or taking hard-to-reverse actions such as payments or sending, and don't mix logged-in sensitive sites with arbitrary web browsing in the same agent session. For the implementation side of browser agents, see [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]].

## Boundaries

| Document                                                                                        | Covers                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming\|Red Teaming]]                     | Methodologies for **discovering and automating** attacks such as injection and jailbreaking (PAIR, TAP, Garak)                                                          |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail Engineering]] | The **general-purpose defense stack** covering input/output filters, guard models, execution hooks, and more                                                            |
| **This document (Prompt_Injection_Defense)**                                                    | **Architecture defense specific to prompt injection** — defining the risk condition (Trifecta/Rule of Two) and structural countermeasures (CaMeL/Dual-LLM/Spotlighting) |

## Role in AI Engineering

Prompt injection is an area where "just train the model to be safer" has repeatedly failed — because the attack is mediated through natural language itself, and as long as there's a ceiling on a model's ability to perfectly separate instructions from data, a purely model-level solution remains out of reach. So the center of gravity in practice has shifted from "make the model safer" to "design the system so that even a compromised model doesn't cause harm." The Lethal Trifecta and Rule of Two turn this design principle into a deployable policy, while CaMeL and Dual-LLM are implementation patterns that enforce that policy at the code level.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent_Memory]]

## Sources

- Willison, S. (2025) "The lethal trifecta for AI agents" — [simonwillison.net](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)
- Meta (2026) "Agents Rule of Two" — [ai.meta.com](https://ai.meta.com/blog/practical-ai-agent-security/)
- Debenedetti et al. (2025) "Defeating Prompt Injections by Design (CaMeL)" — [arXiv:2503.18813](https://arxiv.org/abs/2503.18813)
- Willison, S. (2023) "The Dual LLM Pattern for Building AI Assistants That Can Resist Prompt Injection" — [simonwillison.net](https://simonwillison.net/2023/Apr/25/dual-llm-pattern/)
- OWASP "LLM01:2025 Prompt Injection" — [owasp.org](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- Roesner & Kohlbrenner (2026) "Agentic Browsers and the Same-Origin Policy" (ICLR 2026 Agents in the Wild workshop) — [homes.cs.washington.edu](https://homes.cs.washington.edu/~franzi/pdf/roesner_kohlbrenner_2026_agentic_sop.pdf)
- OpenAI (2025-12-22) "Hardening Atlas against prompt injection" — [openai.com](https://openai.com/index/hardening-atlas-against-prompt-injection)
- "Adaptive Evaluation of Out-of-Band Defenses Against Prompt Injection in LLM Agents" (2026) — [arXiv:2606.26479](https://arxiv.org/abs/2606.26479) (formalizes adaptive attacks against out-of-band reference monitors such as CaMeL, FIDES, and Progent)
