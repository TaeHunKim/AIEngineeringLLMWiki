---
aliases:
  - ai/sources/kaggle_vibe_coding_day2_agent_tools_and_interoperability
---

# Kaggle Vibe Coding Day 2: Agent Tools & Interoperability

## Metadata

- **File Name**: `Agent Tools & Interoperability_Day_2.pdf`
- **Authors**: Kanchana Patlolla, Łukasz Olejniczak, Pier Paolo Ippolito — Contributors: Alan Blount, Mike Smith, Anant Nawalgaria, Lukas Geiger
- **Published**: May 2026
- **Length**: 49 pages
- **Document Type**: White Paper
- **Related Fields**: AI Engineering, Agentic Software Engineering
- **Subject**: How to consume [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] servers from a Vibe Coder's perspective, and the [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]]·[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]·AP2·UCP interoperability layers built upon them
- **Source (URL)**: https://kaggle.com/whitepaper-agent-tools-and-interoperability
- **Date Verified**: 2026-12-21

## Summary

Building upon the Factory Model from Day 1, this covers the standard layer where agents connect to tools, other agents, user UIs, and payments. The core argument is that using standard protocols instead of custom integration code for each vendor reduces technical debt, allowing developers to focus on orchestrating business logic rather than plumbing (p.47). The white paper divides this layer into MCP (Tools), A2A (Agent-to-Agent), A2UI (Agent-generated UI), and AP2 and UCP (Commerce).

## MCP Consumer Perspective (p.10–16)

- **Discovery, Configuration, Connection**(p.11–12): The three stages where a vibe coder finds, configures, and connects to an MCP server.
- **NxM Problem**(p.13): Custom integrations connecting N models and M tools require maintaining N×M integration points. The whitepaper example of 5 models and 10 tools means 50 integration points. MCP reduces these combinations using a single common protocol.
- **Debugging**(p.15): If an agent hallucinates parameters or calls the wrong tool, it is recommended to inspect the transport layer directly before fixing the system prompt. Tools include MCP Inspector for viewing JSON-RPC 2.0 packets and tool schemas, and Chrome DevTools for viewing SSE streams and latency.
- **Best practices**(p.15–16): For public servers, audit the code before connecting; for tools, load them from a registry only when needed and remove them from the context once the task is finished (to prevent distraction). Use an internal API Gateway and registry whenever possible.

## A2A: Agent-to-Agent Interoperability (p.17–31)

- **Structural Issues**(p.23–24): An agent's domain is an unbounded domain without limits. Putting this into a general tool wrapper is equivalent to putting a "GOTO" into an orchestrator. This is because the caller's control flow breaks when a collaborative agent stops to request more information. A2A explains that it allows sub-agents to pause execution, negotiate with the orchestrator, and resume without losing the conversation state.
- **Agent Card**(p.25): A machine-readable identity for an agent, containing capabilities, security and compliance policies, and interaction schemas. Public marketplaces and private enterprise registries register these to make them discoverable services (p.25).
- **Implementation**(p.26–27): Covers methods for exposing A2A agents and connecting to remote A2A agents.
- **Extension Layer**(p.28–31): Views A2A as the foundation for UI and commerce, and examines monetization methods for A2A agents.

## A2UI: Agent-Generated UI (p.32–42)

Generative UI is when an LLM creates an interface at runtime according to user intent and context. Since executing arbitrary UI code can lead to code injection, XSS, and unintended side effects, A2UI restricts this using a declarative structure and an allowed component catalog (Basic Catalog or a custom catalog) (p.32–34).

The whitepaper compares two patterns for creating A2UI (p.35–37).

1. **LLM directly outputs**: The model determines the layout and changes it according to user intent. The whitepaper cites `a2ui-agent-sdk` as the implementation tool for this pattern.
2. **Tools return fixed structures**: A single tool call returns a predefined A2UI. This does not use tokens for UI generation and the output is predictable. It is suitable when the layout is determined solely by the input.

It then covers Interactive artifacts and Canvas (p.38–39), best practices (p.40), and hybrid output that mixes LLM generation with fixed structures (p.42).

## Commerce: AP2 and UCP (p.43–46)

Beyond read operations (MCP, A2A, A2UI), agents will perform **actions** that have real financial impact. The whitepaper states that commerce protocols and robust operational harnesses are required for this (p.43).

- **UCP (Universal Commerce Protocol)**: The side where sellers disclose menus, options, and business hours in a standardized format, and agents read them to execute orders (p.45).
- **AP2 (Agent Payments Protocol)**: The side where payment authority is delegated within strict rules (p.46).

The whitepaper explains the two protocols using a food delivery analogy. This document adopts only the structure where roles are divided into "catalog/order standards" and "payment delegation," rather than the analogy itself.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] · [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] · [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]
