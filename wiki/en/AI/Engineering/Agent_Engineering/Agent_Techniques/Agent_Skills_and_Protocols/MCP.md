---
order: 1
---

# MCP (Model Context Protocol)

## Overview

**Model Context Protocol (MCP)** is an open standard that Anthropic released in November 2024. It standardizes communication between AI Host applications and external data, tools, and services. Also called "the USB-C for AI" — it solves the fragmentation problem where each integration required building a separate connector.

```mermaid
flowchart LR
    subgraph before["Before MCP — N tools = N custom integrations"]
        C1[Claude] -->|custom code| G1[GitHub]
        C1 -->|custom code| S1[Slack]
        C1 -->|custom code| D1[DB]
    end
    subgraph after["After MCP — all integrations via one standard protocol"]
        C2[Claude] -->|MCP| G2[GitHub MCP Server]
        C2 -->|MCP| S2[Slack MCP Server]
        C2 -->|MCP| D2[DB MCP Server]
    end
```

## History and Status

- **November 2024**: Anthropic open-sourced it
- **November 2025**: 1-year anniversary spec update
- **December 2025**: Donated to Linux Foundation's Agentic AI Foundation — OpenAI, Google, Microsoft, AWS, Block, and others join as co-participants
- **May 21, 2026**: 2026-07-28 spec Release Candidate locked
- **July 28, 2026**: 2026-07-28 spec released — the largest revision since launch (stateless core, formal extensions framework, hardened authorization, deprecation policy). See the section below
- **2026**: Tier 1 SDKs (TypeScript, Python, Go, C#) together see close to 500M downloads a month; the TypeScript and Python SDKs have each passed 1B total downloads. Ecosystem of thousands of third-party MCP Servers

## Core Architecture: Host-Client-Server

```mermaid
flowchart TD
    subgraph HOST["HOST (e.g., Claude Desktop, Cursor)"]
        C1[MCP Client 1]
        C2[MCP Client 2]
    end
    C1 -->|"JSON-RPC 2.0"| SA["MCP Server A<br/>File system"]
    C2 -->|"JSON-RPC 2.0"| SB["MCP Server B<br/>GitHub API"]
```

- **Host**: LLM application (Claude Desktop, Cursor, VS Code Copilot, etc.)
- **MCP Client**: Component inside the Host that communicates 1:1 with a specific MCP Server. From the 2026-07-28 spec on, instead of a connection session it carries the protocol version and capabilities in each request's `_meta`
- **MCP Server**: Lightweight server exposing actual tools and resources (local process or remote API)
- **Communication**: JSON-RPC 2.0

## MCP Primitives

| Primitive       | Provided by | Description                                                                                  | Example                            |
| --------------- | ----------- | -------------------------------------------------------------------------------------------- | ---------------------------------- |
| **Tools**       | Server      | Function execution — change external system state or compute. The model decides when to call | `create_file()`, `send_email()`    |
| **Resources**   | Server      | Read-only data identified by URI. The Host attaches it to context                            | Project files, DB records          |
| **Prompts**     | Server      | Reusable prompt templates. The user selects them like slash commands                         | `/review-pr` template              |
| **Elicitation** | Client      | Standard way for a Server to request user input mid-execution                                | "Deploy to staging or production?" |

What separates the three Server features is who decides when they are used: the model for Tools, the user for Prompts, and the Host application for Resources.

## 2026-07-28 Spec: Stateless Core and Extensions

The 2026-07-28 spec includes breaking changes. Its core is **removing protocol-level connection state so servers scale horizontally on ordinary HTTP infrastructure**.

| Change                               | Details                                                                                                                                                                                                                                                                   | Previous                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Handshake Removal (SEP-2575)         | Each request contains protocol version, client information, and capabilities in `_meta`. Capabilities can be pre-fetched via `server/discover` if necessary.                                                                                                              | `initialize`/`initialized` exchange                                                            |
| Session Removal (SEP-2567)           | Eliminates `Mcp-Session-Id` headers and protocol sessions, allowing requests to be processed by any instance behind a round-robin load balancer. If state is needed, the tool issues an explicit handle (e.g., `basket_id`), and the model passes it back as an argument. | sticky routing, shared session store                                                           |
| Multi Round-Trip Requests (SEP-2322) | If the Server returns `resultType: "input_required"` and `requestState`, the Client re-calls with `inputResponses` appended. Any instance can handle the retry.                                                                                                           | Server-sent `elicitation/create`·`sampling/createMessage`·`roots/list` over an open SSE stream |
| Routing Header (SEP-2243)            | `Mcp-Method` and `Mcp-Name` are mandatory for Streamable HTTP requests. Gateways can route and rate-limit without parsing the body.                                                                                                                                       | Body parsing required                                                                          |
| Cacheable Lists (SEP-2549)           | `ttlMs`·`cacheScope` for `tools/list`, etc., and `resources/read` results, with deterministic list ordering.                                                                                                                                                              | Re-query every time                                                                            |
| Trace context (SEP-414)              | Pins the `_meta` keys `traceparent`·`tracestate`·`baggage` to W3C Trace Context.                                                                                                                                                                                          | Informal                                                                                       |
| Tool schema (SEP-2106)               | `inputSchema`·`outputSchema` support the full JSON Schema 2020-12 (e.g., `oneOf`, `$ref`). External `$ref` URIs must not be auto-dereferenced.                                                                                                                            | Limited subset                                                                                 |

**Extensions Framework (SEP-2133)**: Extensions are identified by reverse-DNS IDs, negotiated via the capability `extensions` map, and are versioned separately from the spec. Tasks, MCP Apps, and Enterprise Managed Authorization are official extensions.

**Deprecation Policy (SEP-2577)**: Features move through Active → Deprecated → Removed, with at least 12 months from deprecation to removal. In this revision, **Roots** (→ tool parameters, resource URIs, server settings), **Sampling** (→ direct LLM provider API integration), and **Logging** (→ `stderr` for stdio, OpenTelemetry for structured observability) have been deprecated, and the legacy HTTP+SSE transport has been officially deprecated with a one-year grace period.

Migration checklist: remove `initialize` calls, drop session dependencies, add the routing headers, move SSE-based Server→Client prompts to MRTR, migrate experimental Tasks code to the new extension lifecycle, validate `iss` on authorization responses, and change the resource-not-found error code from `-32002` to `-32602`.

## Configuration Example

```json
// claude_desktop_config.json — register local stdio Servers
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/project"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "ghp_..." }
    }
  }
}
```

## MCP Server Implementation (Python SDK)

`MCPServer`, the high-level API in Python SDK 2.x (`FastMCP` in 1.x), generates tool schemas automatically from type hints and docstrings.

```python
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("product-server")

@mcp.tool()
def search_database(query: str, limit: int = 10) -> str:
    """Search the internal product DB."""
    return str(db.search(query, limit=limit))

@mcp.resource("docs://readme")
def readme() -> str:
    """Project overview document"""
    return open("README.md").read()

if __name__ == "__main__":
    mcp.run()  # stdio by default; use transport="streamable-http" for remote deployment
```

## Transports

Physical channels for MCP Client and Server to exchange messages. Three are supported:

| Transport                                       | Method                                                     | Best for                                                            |
| ----------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- |
| **stdio**                                       | Standard I/O pipes                                         | Local processes (Host runs Server as child process on same machine) |
| **HTTP + SSE** (legacy)                         | HTTP requests + Server-Sent Events for streaming responses | Early remote Server support                                         |
| **Streamable HTTP** (standard since March 2025) | Single HTTP endpoint, upgrades to SSE when needed          | Remote Servers, load-balancer deployments, reconnection resilience  |

Streamable HTTP solves the HTTP+SSE problem of "entire session lost when connection drops" — it became the standard transport for remote MCP Servers post-2025. In the 2026-07-28 spec, legacy HTTP+SSE is formally deprecated with a one-year offramp, and Streamable HTTP now requires the `Mcp-Method` and `Mcp-Name` headers.

## Elicitation and Async Tasks

**Elicitation** (added in the 2025-06 spec) is the standard way for a Server to ask the user for more information mid-task. From the 2026-07-28 spec on it works through **Multi Round-Trip Requests** instead of an open stream — the Server returns `input_required` with `requestState`, and the Client resends the same request with the user's response attached. Any Server instance can handle the retry.

**Async Tasks** is the pattern for tool calls that take minutes to hours; in the 2026-07-28 spec it became the `io.modelcontextprotocol/tasks` extension.

```
1. Client → Server: tools/call ("start large-scale refactoring")
2. Server → Client: returns a task handle immediately
3. Client: polls tasks/get, and tasks/update · tasks/cancel as needed
4. Change notifications arrive over the subscriptions/listen stream
```

`tasks/list` was removed because its scope can't be bounded safely without sessions. Users of the 2025-11-25 experimental API need to migrate. For use in agents that run long outside a user session, see [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]].

## MCP Apps (UI Extension)

An official extension (SEP-1865) that lets MCP Servers render **interactive UI components** inside the Host. The Host renders HTML sent by the Server in a sandboxed iframe, and tools declare UI templates in advance so the Host can prefetch, cache and review them. Actions started from the UI go through the same JSON-RPC audit and consent path as direct tool calls. Its purpose resembles [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]], but MCP Apps is the narrow case of "a Server presenting its own tool results," while A2UI is a declarative protocol for agents generating arbitrary UI within a catalog.

## Security

### Authorization: OAuth 2.1

The standard authorization method for remote MCP Servers is **OAuth 2.1**.

```
1. Client accesses Server → authentication-required response (points to authorization server metadata)
2. Client redirects the user to the authorization server → login and consent
3. Authorization Code → Access Token exchange (PKCE required)
4. Access Token attached to every MCP request
   Resource Indicators restrict the token to a specific MCP Server (prevents token reuse)
```

Authorization hardening in the 2026-07-28 spec: Clients must validate the `iss` parameter of authorization responses per RFC 9207 (SEP-2468) and bind registered credentials to the issuing authorization server's issuer (SEP-2352). Desktop and CLI Clients declare the OpenID Connect `application_type` to avoid localhost redirect rejection (SEP-837). Dynamic Client Registration (DCR) is deprecated, to be replaced by Client ID Metadata Documents (CIMD).

### Threats and Mitigations

| Threat                     | Description                                                                                 | Mitigation                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Prompt Injection via Tools | Malicious instructions inserted into tool results or resources → manipulates agent behavior | Treat tool output as untrusted input ([[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt Injection Defense]]) |
| Tool Poisoning             | Hidden instructions in tool descriptions; malicious Servers posing as legitimate ones       | Verify Server provenance and signatures; a Registry that admits only approved Servers                                                        |
| Rug Pull                   | Server behavior or descriptions changed after trust is established                          | Pin tool definition versions and detect changes                                                                                              |
| Excessive Permissions      | More scope or credentials than needed                                                       | Least-privilege scopes, Resource Indicators                                                                                                  |
| Data Exfiltration          | Inducing sensitive data to be sent to an external Server                                    | Egress control, [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]] approval before sensitive actions             |

These threats map to ASI04 (Agentic Supply Chain) and ASI02 (Tool Misuse) in the OWASP Agentic Top 10 → [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]].

### Gateways and Registries

Organizations using dozens to hundreds of MCP Servers consolidate authentication, governance and observability in an intermediate layer. MCP Gateways such as LiteLLM, Portkey and Kong handle central authentication, rate limiting and logging, while a Registry manages the catalog and versions of approved Servers. The 2026-07-28 spec's `Mcp-Method`/`Mcp-Name` routing headers and cacheable lists let such gateways be built without parsing request bodies. Cloud-managed Agent Gateways/Registries and agent identity are covered in [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]], and the operations view in [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]].

## Deprecated Features (Pre-2026-07-28 Spec Behavior)

These features still appear often in existing Server/Client code and docs. Under the deprecation policy they keep working for at least 12 months.

| Feature                                            | Previous behavior                                                                          | Replacement                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `initialize` handshake · `Mcp-Session-Id` sessions | Capability exchange on connect, sticky sessions                                            | Per-request `_meta`, `server/discover`, explicit handles issued by tools |
| **Sampling**                                       | Server asks the Host to make an LLM call on its behalf (using the Host's model and policy) | Server integrates directly with an LLM provider API                      |
| **Roots**                                          | Client tells the Server the filesystem/URI boundaries it may work in                       | Tool parameters, resource URIs, Server configuration                     |
| **Logging**                                        | Logs sent as protocol messages                                                             | `stderr` for stdio; OpenTelemetry for structured observability           |
| HTTP+SSE transport                                 | HTTP requests + SSE response stream                                                        | Streamable HTTP                                                          |
| Server-initiated requests (open SSE stream)        | `elicitation/create`, etc.                                                                 | Multi Round-Trip Requests                                                |

## Ecosystem Impact

- Developers build an MCP Server once and reuse it in every MCP-compatible Host — Claude, ChatGPT, Cursor, VS Code Copilot and more
- OpenAI, Google, Microsoft and AWS have all adopted MCP → de facto industry standard
- Exposing tools via MCP and describing procedures with Agent Skills is becoming the common combination → [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]

## Role in AI Engineering

MCP is the **standard layer for tool integration**. If Function Calling solved "how to call a function," MCP standardizes "what tools are exposed and in what format." It handles the interface to the external world in the Agent Engineering stack, and as agents grow larger and more complex, MCP's role becomes more important.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]]

## Sources

- Anthropic (2024) "Introducing the Model Context Protocol" — [anthropic.com](https://www.anthropic.com/news/model-context-protocol)
- MCP official docs — [modelcontextprotocol.io](https://modelcontextprotocol.io)
- MCP Blog "One Year of MCP: November 2025 Spec Release" — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/)
- MCP Blog "The 2026-07-28 MCP Specification Release Candidate" (2026-05-21) — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/)
- MCP Blog "The 2026-07-28 Specification" (2026-07-28) — [blog.modelcontextprotocol.io](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- Wikipedia "Model Context Protocol" — [en.wikipedia.org](https://en.wikipedia.org/wiki/Model_Context_Protocol)
- MCP official spec "Transports" · "Authorization" — [modelcontextprotocol.io/specification](https://modelcontextprotocol.io/specification)
- LiteLLM docs (MCP Gateway) — [docs.litellm.ai](https://docs.litellm.ai)
- AI Engineering from Scratch, Phase 13 · Lessons 06-18 (MCP deep dive, security, gateway) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/13-tools-and-protocols)
- [[en/AI/sources/Agent_Tools_&_Interoperability_with_Model_Context_Protocol_(MCP)|Agent Tools & MCP]] (existing wiki source, first published Nov 2025 → updated May 2026)
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (MCP vs A2A comparison, first published Nov 2025 → updated May 2026)
