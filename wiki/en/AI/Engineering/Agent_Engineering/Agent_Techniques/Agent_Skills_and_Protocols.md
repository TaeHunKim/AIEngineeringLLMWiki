---
order: 7
---

# Agent Skills & Protocols

## Overview

For agents to be useful in the real world, two kinds of infrastructure are needed. One is Agent Skills — **reusable units of capability**; the other is Protocols that **standardize communication between agents and between agents and tools**.

```
Tool:      Simple function call → get_stock_price("005930.KS")
Skill:     Bundle of procedural knowledge → instructions (SKILL.md) + scripts + reference material
Protocol:  Agent ecosystem standard → MCP, A2A, AG-UI, A2UI, commerce protocols
```

---

## Agent Skills

### Concept

An Agent Skill is a reusable unit that packages **how** an agent performs a specific task (procedures, domain knowledge, helper scripts) into a single folder. Where a tool provides "what can be called," a skill provides "how to do this job with those tools." Anthropic introduced skills in the Claude product family in 2025-10, published them as an open standard (agentskills.io) in 2025-12, and on 2026-10-22 donated the standard to the **Agentic AI Foundation (AAIF)** under the Linux Foundation — the same home as MCP. Other agent runtimes such as OpenAI Codex read the same format.

### SKILL.md Format

A skill is a directory with one required `SKILL.md`. `SKILL.md` is YAML frontmatter + a Markdown body, optionally accompanied by scripts, reference documents and templates.

```
pdf-processing/
├── SKILL.md          # Required: frontmatter + instructions
├── scripts/          # Optional: code the agent executes
│   └── fill_form.py
├── references/       # Optional: detailed docs read only when needed
│   └── FORMS.md
└── assets/           # Optional: templates, schemas, etc.
```

```markdown
---
name: pdf-processing
description: Extract text and tables from PDFs and fill forms. Use when the user mentions PDFs, forms, or document extraction.
---

# PDF Processing

## Text extraction

Read text page by page with pdfplumber ...

## Form filling

See references/FORMS.md for the field list. Run scripts/fill_form.py to fill ...
```

`name` and `description` are the required fields. Because `description` is the only basis the agent has for deciding "when to use this skill," it should state both **what it does and when to use it**.

### Progressive Disclosure

The core design of skills is staged use of context.

| Stage           | When loaded                           | Content                             | Approximate cost                          |
| --------------- | ------------------------------------- | ----------------------------------- | ----------------------------------------- |
| 1. Metadata     | All skills, at agent startup          | `name` + `description`              | ~100 tokens per skill                     |
| 2. Instructions | When the task matches the description | `SKILL.md` body                     | A few thousand tokens or less recommended |
| 3. Resources    | Only when the body points to them     | `references/`, output of `scripts/` | As much as needed                         |

This means that even with dozens to hundreds of skills installed, the standing context cost is just a few lines of metadata. Scripts bring only their **execution output** into context, not the code itself, so moving deterministic work into scripts helps both tokens and accuracy (the same principle as [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Deterministic Task Scriptification]]).

### Skills vs Tools vs MCP

|                     | Tool (Function Calling) | MCP server                                       | Agent Skill                                               |
| ------------------- | ----------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| Provides            | One callable function   | Bundle of tools/resources for an external system | Task procedure and knowledge                              |
| Form                | JSON Schema             | Protocol server process                          | File-system directory                                     |
| Context cost        | Schema always loaded    | Tool list always loaded                          | Only metadata always; body on demand                      |
| Runtime requirement | None                    | MCP client                                       | File reading + (for scripts) a code execution environment |

The three are not competitors but different layers. An MCP server exposes the Jira API, and a skill captures "our team's bug triage procedure," telling the agent in which order to use those tools.

### Skill Design Principles

- **Single responsibility**: one skill, one task type. "Fill PDF forms" triggers more accurately than "general document processing."
- **Keep the body short, put details in references**: the longer the body, the higher the activation cost. Move rarely needed content to separate files and point to them by path from the body.
- **Script the fragile steps**: provide deterministic steps that LLMs get wrong easily — parsing, conversion, validation — as scripts.
- **Trust boundary**: skills bring both instructions and executable code, so third-party skills need review before installation. Run skills of unclear provenance only inside [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]].

---

## Protocol Standards

Key open standards for agents to communicate with the outside world:

|                | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP]] | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A\|A2A]] | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI\|AG-UI]] | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI\|A2UI]] | [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce\|Commerce protocols]] |
| -------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Target**     | LLM ↔ tools/services                                                                         | Agent ↔ agent                                                                                | Agent ↔ user UI                                                                                  | Agent → UI component generation                                                                | Agent ↔ merchant/payment systems                                                                |
| **Announced**  | Anthropic, Nov 2024                                                                          | Google, Apr 2025                                                                             | CopilotKit, Jun 2025                                                                             | Google                                                                                         | ACP (OpenAI·Stripe), UCP (Google), AP2 (Google)                                                 |
| **Governance** | AAIF / Linux Foundation (Dec 2025~)                                                          | Linux Foundation (Jun 2025~)                                                                 | ag-ui-protocol open-source org                                                                   | Open source (github.com/google/A2UI)                                                           | AP2 moved to FIDO Alliance (Apr 2026~)                                                          |
| **Role**       | Tool integration                                                                             | Delegation between agents                                                                    | Event stream / state sync                                                                        | Declarative generative UI                                                                      | Payment intent proof / checkout                                                                 |

The five layers are complementary — call tools with MCP, delegate to other agents with A2A, interact with users in real time with AG-UI, provide dynamic UI components with A2UI, and handle purchases and payments with commerce protocols.

---

## Role in AI Engineering

Agent Skills enable **modularization and reuse** of procedural knowledge, and thanks to Progressive Disclosure, adding more capabilities barely raises context cost. MCP, A2A, AG-UI, A2UI and commerce protocols secure **interoperability** across the agent ecosystem. In practice, layering "expose tools via MCP, describe procedures as skills, delegate via A2A, deliver user experience via AG-UI/A2UI" is becoming the default design.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] · [[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[en/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format]]

## Sources

- Anthropic (2025) "Equipping Agents for the Real World with Agent Skills" — [anthropic.com](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Agent Skills Specification — [agentskills.io](https://agentskills.io/specification)
- Anthropic (2026-10-22) "Donating Agent Skills to the Agentic AI Foundation" — [anthropic.com](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)
- Anthropic (2025-12) "Donating the Model Context Protocol and establishing the Agentic AI Foundation" — [anthropic.com](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation)
