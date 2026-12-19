---
order: 4
---

# Open Knowledge Format (OKF)

## Overview

**Open Knowledge Format (OKF)** is an open standard for packaging knowledge for AI agents, announced by Google Cloud on June 12, 2026. Using a directory of markdown files with YAML frontmatter, it packages organizational knowledge (table schemas, API specs, business metrics, runbooks) in a form any LLM or framework can consume predictably — its core proposition is "pay the cost of representing knowledge only once."

## Background: Why It's Needed

To be useful in practice, agents need internal organizational knowledge, yet that knowledge is scattered across metadata catalogs, internal wikis, code comments, Slack conversations and people's heads. As a result, context assembly is rebuilt from scratch for every agent, each catalog vendor reinvents the same data model, and knowledge gets locked into specific platforms. OKF turns a pattern that arose naturally in practice — "managing LLM context as a directory of markdown files (the LLM-wiki pattern)" — into a vendor-neutral standard.

## Core Structure

An OKF bundle is a directory where **one markdown file = one concept**. Nothing is needed beyond reading from the file system — no database, runtime or API key.

```
knowledge-bundle/
├── orders_table.md          # type: table
├── revenue_metric.md        # type: metric
├── payment_service_api.md   # type: api
└── db_runbook.md            # type: runbook
```

```yaml
---
type: table              # the only required field (table, metric, api, runbook, dataset, concept, service …)
title: "orders"
description: "Table storing every customer order"
resource: "bigquery://myproject.prod.orders"   # pointer to the actual resource
tags: ["ecommerce", "transactional"]
---

# orders table
Contains order ID, customer ID and payment status. See [customers](./customers_table.md) for customer data.

## Business rules
- Cancelling after `status = 'confirmed'` creates a separate refund record
- Partitioned by `created_at` — daily queries must include a partition filter
```

`type` is the only required field; everything else is optional and extensible. Markdown links between files form a concept graph that agents can follow.

## Relationship to RAG and Agent Skills

|                                                                                                   | What it covers                                | Relationship                                                                                            |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| OKF                                                                                               | **How to represent** organizational knowledge | The knowledge source                                                                                    |
| [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG\|RAG]]                       | **What to retrieve** from that knowledge      | Small bundles (tens to hundreds of files) go into context whole; large bundles are indexed and searched |
| [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent Skills]] | **How to perform** a task (procedures)        | Same "markdown + YAML frontmatter" format; OKF holds facts and definitions, skills hold procedures      |

Bundles can also be served as Resources of an [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] Server so multiple agents share them.

## Differences from JSON-LD / RDF

|                      | OKF                          | JSON-LD         | RDF/OWL                  |
| -------------------- | ---------------------------- | --------------- | ------------------------ |
| Authoring difficulty | Very low (markdown)          | Medium          | High                     |
| Required expertise   | None                         | JSON + context  | Semantic web specialist  |
| AI readability       | Natural-language based, high | Structured data | Needs a reasoning engine |
| Human readability    | High                         | Medium          | Low                      |
| Runtime/DB needed    | None                         | None            | Triple store needed      |
| Expressiveness       | Free-form markdown           | Strict schema   | Based on formal logic    |

OKF trades rigorous inference for practicality — "easy for engineers to write, readable by agents." Knowledge that needs formal reasoning belongs to [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology|Ontology]].

## Role in AI Engineering

OKF standardizes the **"organizational knowledge layer"** of Context Engineering. It removes the duplication of rewriting the same context-assembly code for every AI project, lets domain experts such as data and backend teams contribute knowledge without AI infrastructure, and lets multiple agents share the same organizational knowledge. Since it is an early standard proposed by a single vendor, the key thing to take when adopting it is the structural principle — "one file per concept, required metadata, cross-links" — more than the format itself.

## Related Concepts

[[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph|Knowledge Graph]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]

## Sources

- Google Cloud (2026-06-12) "How the Open Knowledge Format can improve data sharing" — [cloud.google.com/blog](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing/)
- Google Cloud Platform "knowledge-catalog" GitHub — [github.com/GoogleCloudPlatform/knowledge-catalog](https://github.com/GoogleCloudPlatform/knowledge-catalog)
- OKF Official Spec — [github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md)
- MindStudio "What Is the Open Knowledge Format (OKF)?" — [mindstudio.ai/blog](https://www.mindstudio.ai/blog/what-is-open-knowledge-format-okf-google-llm-wiki-standard)
- Analytics Vidhya "OKF: Redefining Knowledge Bases for AI Agents" — [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2026/07/open-knowledge-format-okf/)
