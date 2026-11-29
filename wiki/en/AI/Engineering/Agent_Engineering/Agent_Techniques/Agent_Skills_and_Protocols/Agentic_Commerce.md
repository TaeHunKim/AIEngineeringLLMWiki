---
order: 5
---

# Agentic Commerce Protocols

## Overview

**Agentic Commerce** is a form of transaction in which an AI agent finds products, builds a cart and completes payment on a user's behalf. Unlike conventional e-commerce, where a person presses the pay button in a browser, merchants and payment networks need new ways to confirm "is this really the user's intent?" and "who is accountable?" Protocols addressing this appeared from several camps at once starting in the second half of 2025, and in 2026 they are settling into a stack where each covers a different layer.

## Boundaries

| Protocol | Led by | Announced | Layer covered |
|---|---|---|---|
| **ACP** (Agentic Commerce Protocol) | OpenAI · Stripe | 2025-09 | Agent ↔ merchant **checkout** — the basis of ChatGPT Instant Checkout |
| **UCP** (Universal Commerce Protocol) | Google · Shopify and ~20 other companies | 2026-01 (NRF) | **The full commerce flow**: product discovery → cart → checkout → post-purchase |
| **AP2** (Agent Payments Protocol) | Google → FIDO Alliance | 2025-09 | **Payment authorization** — proves user intent with signed Mandates |
| **Verifiable Intent** | Mastercard (co-developed with Google) | Open-sourced 2026-03 | **Intent verification** on the card-network side — designed to work with AP2 |

UCP runs over APIs, [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] and [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]], and delegates payment authorization to AP2. ACP and UCP are competing standards that overlap at the checkout layer, but a merchant can expose both.

## AP2: Mandate-Based Proof of Intent

AP2 starts from the problem that when an agent triggers a payment, there is no cryptographic way to prove "this transaction is the user's actual intent." A user-signed **Mandate** defines the scope, limits and validity period of the agent's authority, delivered as a W3C Verifiable Credential.

```
1. Intent Mandate
   Signs the user's high-level instruction and conditions.
   e.g. "Book the cheapest flight (limit ₩1M, until 2026-07)"

2. Cart Mandate
   Created when the agent finds purchase items matching the conditions.
   Within the Intent Mandate's scope, the agent may sign it automatically (human-not-present scenario).

3. Payment Mandate
   The final document passed to the payment network (card issuers, banks, stablecoins).
   States whether a human approved or the agent approved within delegated scope → accountability.
```

Each Mandate includes a digital signature, key binding and expiry timestamp. The design is payment-agnostic, supporting cards, bank transfers and stablecoins, and an **A2A x402 extension** for stablecoin payments was released alongside it.

## Standardization: Move to the FIDO Alliance

On 2026-04-28 the FIDO Alliance announced two working groups for agent interaction standards.

- **Payments Technical Working Group**: Google contributed AP2 and Mastercard contributed Verifiable Intent as starting points. It writes specifications for agent-initiated payments.
- **Agentic Authentication Technical Working Group**: covers phishing-resistant authentication when users delegate actions to agents.

In other words, payment intent proof is moving from individual vendor protocols to a joint standard at the organization that standardized passkeys. As of 2026-11, no finished FIDO specification has been published yet.

## Engineering Points for Implementation

- **Separate authority (Mandate) from judgment (agent)**: even when the agent decides "whether to buy," the payable scope is decided by the signed delegation document. Do not rely on prompt instructions alone to enforce limits.
- **Separate policy for human-not-present scenarios**: an auto-signed Cart Mandate is a path with no [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Human_in_the_Loop|Human-in-the-Loop]] approval point. Keep limits, merchant scope and expiry narrow, and keep audit logs.
- **Prompt Injection exposure**: instructions hidden in product pages or reviews can manipulate purchase decisions (OWASP ASI01 Agent Goal Hijack). Treat merchant content as untrusted input → [[en/AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt Injection Defense]].
- **Agent identity**: a merchant verifying "which agent is requesting, on whose behalf" connects to the agent identity and authorization discussion in [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]].

## Role in AI Engineering

Commerce protocols are the canonical case of an agent taking **hard-to-reverse external actions**. Three requirements — idempotency and permission contracts for tool calls ([[en/AI/Engineering/Flow_Engineering/Linear_Flow/Tool_Use_and_Function_Calling|Tool Use & Function Calling]]), cryptographic proof of delegated authority, and recording accountability — all appear in one flow, so they also serve as a reference model when designing other high-risk actions (signing contracts, transferring money, changing infrastructure).

## Related Concepts
[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Flow_Engineering/Graph_Flow/Human_in_the_Loop|Human-in-the-Loop]] · [[en/AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt Injection Defense]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]

## Sources
- Google Cloud Blog "Announcing Agent Payments Protocol (AP2)" (2025-09-16) — [cloud.google.com](https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol)
- Cloud Security Alliance "Secure Use of the Agent Payments Protocol (AP2)" — [cloudsecurityalliance.org](https://cloudsecurityalliance.org/blog/2025/10/06/secure-use-of-the-agent-payments-protocol-ap2-a-framework-for-trustworthy-ai-driven-transactions)
- Stripe "Stripe powers Instant Checkout in ChatGPT and releases Agentic Commerce Protocol" (2025-09-29) — [stripe.com](https://stripe.com/newsroom/news/stripe-openai-instant-checkout)
- Google "New tech and tools for retailers to succeed in an agentic shopping era" (UCP, 2026-01) — [blog.google](https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms)
- Google Developers Blog "Under the hood: Universal Commerce Protocol (UCP)" — [developers.googleblog.com](https://developers.googleblog.com/under-the-hood-universal-commerce-protocol-ucp/)
- FIDO Alliance "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" (2026-04-28) — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- FIDO Alliance "Building the trust layer for agentic payments with AP2 and Verifiable Intent" — [fidoalliance.org](https://fidoalliance.org/building-the-trust-layer-for-agentic-payments-with-ap2-and-verifiable-intent/)
- Mastercard "Verifiable Intent" (2026) — [mastercard.com](https://www.mastercard.com/am/en/news-and-trends/stories/2026/verifiable-intent.html)
