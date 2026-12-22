---
order: 7
---

# Agentic Commerce (Agent Commerce & Payments)

## Overview

**Agentic Commerce** is the flow in which an agent finds products or services on behalf of a user or organization, builds a cart, and executes the payment. Once an agent takes the place where a person used to press the pay button, three new questions appear: **in what format does the agent exchange terms with the seller**, **how do we prove this payment really reflects the user's intent**, and **on which rail is the money settled**. In 2026 a separate open protocol settled in for each of these questions, and cloud providers began wrapping them as managed capabilities.

Where [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] covers communication protocols such as MCP, A2A, and AG-UI in general, this document covers the protocol layers specific to **actions that move money**, and the design of limits, approvals, and audit when putting them into production.

## Protocol Layer Map

| Layer                               | Question                                                                                 | Representative protocols | Led by                                      |
| ----------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------- |
| **Commerce / Checkout**             | In what format are product discovery, cart, discounts, orders, and fulfillment exchanged | UCP, ACP                 | Google + retailers / OpenAI + Stripe        |
| **Authorization / Evidence**        | What is the evidence that the user approved this purchase                                | AP2 (Mandate)            | Google → FIDO working groups                |
| **Settlement (machine-to-machine)** | How are APIs, data, and content paid for per request                                     | x402, MPP                | Coinbase → x402 Foundation / Stripe + Tempo |

These layers are **combined** rather than competing. UCP explicitly states compatibility with AP2 and supports A2A and MCP as transports [1]. Shopping where a person chooses centers on the top two layers; an agent calling a paid API centers on the bottom layer.

## Commerce / Checkout Layer

### UCP (Universal Commerce Protocol)

An open-source standard Google published on 2026-01-11, developed with Shopify, Etsy, Wayfair, Target, and Walmart and endorsed by 20+ partners including Stripe, Visa, Mastercard, and Adyen [1].

- **Discovery**: Merchants publish their supported capabilities through a `/.well-known/ucp` manifest.
- **Capability-based design**: Checkout, product discovery, discount, fulfillment, identity linking, and order management are each defined as an independent spec and schema, versioned by date (`2026-01-11`).
- **Payment separation**: Payment instruments are separated from payment handlers, and each authorization is described as backed by cryptographic proof of user consent.
- **Transports**: REST API, A2A, and MCP are all supported.

### ACP (Agentic Commerce Protocol)

A checkout protocol with OpenAI and Stripe as founding maintainers. According to its README it is still **beta**, and the latest stable spec version is `2026-04-17` (cart, feed, orders, authentication, MCP) [2]. It uses date-based versions (2025-09-29 → 2025-12-12 → 2026-01-16 → 2026-01-30 → 2026-04-17) and names a move to a neutral foundation as its long-term governance path.

Both UCP and ACP handle checkout, but UCP breaks the **entire commerce flow**, from retailer discovery to post-purchase, into capabilities, while ACP focuses on the **checkout session contract** between an agent surface (such as ChatGPT) and the merchant.

## Authorization / Evidence Layer — AP2

**AP2 (Agent Payments Protocol)** is an **authorization and evidence layer**, not a payment rail. It is designed as an extension of A2A and MCP, and records "who approved what, up to how much, until when" with a user-signed **Mandate** (Verifiable Digital Credential) [3].

- **Human-present**: The user reviews the cart and signs a Cart Mandate.
- **Human-not-present**: If the user signs conditions (price cap, deadline) in advance as an Intent Mandate, the agent purchases autonomously when the conditions are met. The reference samples provide this flow for both cards and x402 [3].
- **Governance**: Since its 2025-09-16 announcement, the project site states that standardization continues in the FIDO Alliance's Agentic Authentication and Payments technical working groups [3].

**Mastercard Verifiable Intent and FIDO standardization**: Mastercard published the specification and reference implementation of Verifiable Intent — a framework, co-developed with Google, for verifying user intent on the card-network side — in 2026-03. On 2026-04-28 the FIDO Alliance announced two working groups: the **Payments Technical Working Group**, to which Google contributed AP2 and Mastercard contributed Verifiable Intent as starting points, and the **Agentic Authentication Technical Working Group**, covering phishing-resistant authentication when users delegate actions to agents. Payment intent proof is moving from individual vendor protocols to a joint standard at the organization that standardized passkeys; as of 2026-11 no finished FIDO specification has been published [10][11].

AP2 does not solve "who the agent is (agent identity)" or "how a mandate is revoked" on its own. Those gaps are filled by the design considerations below and by the Identity and Authorization layers in [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]].

## Settlement Layer — x402 and MPP

### x402

An open standard that turns the HTTP `402 Payment Required` status code into an actual payment flow. When a request arrives without payment, the server returns 402 with payment terms, and the client retries with a proof of payment attached [4].

```
Agent ── GET /api/data ─────────────────────────▶ Seller
Agent ◀─ 402 Payment Required (price, pay-to address, scheme) ─
Agent ── execute payment → obtain proof
Agent ── GET /api/data + X-PAYMENT: <proof> ────▶ Seller
Agent ◀─ 200 OK (+ receipt) ──────────────────────
```

It was contributed by Coinbase, and on 2026-07-14 the Linux Foundation announced the operational launch of the **x402 Foundation**. At announcement 40 organizations had joined, with AWS, Google, Stripe, Visa, Mastercard, Cloudflare, Shopify, and others as premier members [5]. Because it charges per request without account or API key issuance, it fits scenarios where **an agent immediately uses a paid API it has never seen before**.

### MPP (Machine Payments Protocol)

A protocol co-authored by Stripe and Tempo that likewise follows an HTTP 402 → challenge → credential → receipt flow [6]. The core spec has been submitted to the IETF as the "Payment HTTP Authentication Scheme" draft, and per-method details are maintained by each rail owner. Stripe's documentation describes settlement in stablecoins on the Tempo network.

## Managed Implementation: Bedrock AgentCore Payments

AWS has bundled these layers into a managed capability.

| When               | What                                                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-05-07 preview | Built with Coinbase and Stripe. Connect a Coinbase CDP or Stripe Privy wallet; **session-level spending limits** enforced deterministically at the infrastructure layer. On a 402, it handles x402 negotiation, wallet authentication, payment, and proof delivery [7] |
| 2026-08-18 GA      | x402 + **MPP support added**, the x402 `upto` scheme where price depends on usage, and the Coinbase x402 Bazaar MCP server connected through AgentCore Gateway [8]                                                                                                     |
| 2026-11            | Option to **pay x402 sellers on AWS Marketplace through the AWS bill** [9]                                                                                                                                                                                             |

The key design point is that **the infrastructure, not the model's judgment, enforces the spending limit**. Telling the model "don't exceed $100" in the prompt can be bypassed, but if the payment layer rejects requests over the limit, the model cannot exceed it no matter what instructions it receives.

## Design Considerations

### 1. Put Limits and Approvals in a Deterministic Layer

| Control                                | Location                         | Example                                            |
| -------------------------------------- | -------------------------------- | -------------------------------------------------- |
| Per-session / day / transaction limits | Payment infrastructure           | AgentCore session limits, single-use virtual cards |
| Merchant / category allow-list         | Payment infrastructure / Gateway | Pay only approved merchants                        |
| Human approval                         | Orchestration                    | HITL when an amount threshold is exceeded          |
| Evidence of user intent                | Protocol                         | AP2 Mandate signature                              |

The approval gate in [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] must show the **exact amount and payee** before an irreversible action.

### 2. Prompt Injection Becomes a Payment-Steering Attack

If hidden instructions in a product page, review, or API response turn into "pay this merchant" or "increase the quantity," the result is direct financial loss. An agent with payment authority holds the "external action" leg of the Lethal Trifecta most strongly, so patterns like Dual-LLM and CaMeL that separate the payment decision from the context that read untrusted content are especially effective (→ [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).

### 3. Idempotency and Retries

So that a retry after a network failure does not become a double charge, attach an idempotency key to the payment request and record the receipt in state before moving to the next step. The side-effect tool contract in [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]] and the side-effect caveats for checkpoint/resume in [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] apply directly.

### 4. Identity, Revocation, Audit

- **Agent identity**: The audit log must show which agent paid on behalf of which user. Per-agent workload identity and a delegation chain are required (→ [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]).
- **Mandate revocation**: A pre-approved human-not-present mandate must be revocable by the user at any time, and its validity must be rechecked at payment time.
- **Audit**: Keeping the payment request, 402 response, proof, and receipt together in the trace makes reconstruction possible in a dispute (→ [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]).

## Maturity Assessment

- ACP is beta, AP2 is being standardized in FIDO working groups, and UCP is expanding to new industries after its first date-versioned spec. Public evidence of validation at large card-network volume is limited.
- x402, with foundation governance and managed cloud support, is where **machine-to-machine micropayments** reached operational use fastest.
- In practice, start with the narrow scope of "an agent buys paid APIs and data within limits," and keep a human approval gate for autonomous consumer purchases.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## Sources

- **[1]** Google Developers Blog (2026-01-11) "Under the Hood: Universal Commerce Protocol (UCP)" — [developers.googleblog.com](https://developers.googleblog.com/under-the-hood-universal-commerce-protocol-ucp/)
- **[2]** Agentic Commerce Protocol repository — [github.com/agentic-commerce-protocol](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol)
- **[3]** AP2 project site & repository — [ap2-protocol.org](https://ap2-protocol.org/), [github.com/google-agentic-commerce/AP2](https://github.com/google-agentic-commerce/AP2)
- **[4]** x402 — [x402.org](https://www.x402.org/)
- **[5]** Linux Foundation (2026-07-14) "Linux Foundation Announces Operational Launch of x402 Foundation" — [x402.org](https://x402.org/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications/)
- **[6]** Machine Payments Protocol — [mpp.dev](https://mpp.dev/), [Stripe Docs](https://docs.stripe.com/payments/machine/mpp), IETF draft [draft-httpauth-payment](https://datatracker.ietf.org/doc/draft-httpauth-payment/)
- **[7]** AWS What's New (2026-05-07) "Amazon Bedrock AgentCore now includes Payments (preview)" — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/04/amazon-bedrock-agentcore-payments-preview)
- **[8]** AWS What's New (2026-08-18) "AgentCore payments is now generally available" — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/08/bedrock-agentcore-payments-ga/)
- **[9]** AWS Machine Learning Blog "Enable AI agents to pay for AWS Marketplace x402 products with Amazon Bedrock AgentCore payments" — [aws.amazon.com](https://aws.amazon.com/blogs/machine-learning/enable-ai-agents-to-pay-for-aws-marketplace-x402-products-with-amazon-bedrock-agentcore-payments/)
- **[10]** FIDO Alliance (2026-04-28) "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- **[11]** Mastercard "Verifiable Intent" (2026) — [mastercard.com](https://www.mastercard.com/am/en/news-and-trends/stories/2026/verifiable-intent.html)
