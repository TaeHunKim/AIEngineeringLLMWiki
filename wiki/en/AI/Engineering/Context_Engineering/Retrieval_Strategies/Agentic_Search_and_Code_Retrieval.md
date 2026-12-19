---
order: 5
---

# Agentic Search & Code Retrieval

## Overview

**Agentic Search (Filesystem / Lexical Retrieval)** replaces single-shot similarity queries against a pre-built vector index with an active, multi-step loop where the agent directly invokes native tools—`grep`/`ripgrep`, `glob`, bounded file reads, and AST/LSP symbol navigation—against a live filesystem. For codebases, technical documentation, and configuration repositories where exactness and freshness matter most, it has become the de facto retrieval strategy.

## Why Vector RAG Struggles on Code and Live Filesystems

While vector RAG remains effective for large unstructured PDF and prose corpora, four structural limitations emerge on codebases and rapidly changing file trees:

1. **Weak Exact-Identifier Matching**: Questions like "Where is `retry_budget` initialized?" are exact symbol lookups, not semantic similarity problems. Dense embeddings often retrieve conceptually similar retry helpers while missing the target identifier.
2. **Code Is a Call Graph, Not a Bag of Words**: Debugging requires traversing references across files (`API Route → Service → Repository → SQL`). Flat top-K chunk similarity breaks this execution path.
3. **Chunking Destroys Syntax Integrity**: Fixed token windows slice through class definitions, decorators, top-of-file imports, and type declarations.
4. **Stale Indexes**: In active repositories where branches switch and files change every few seconds, background vector re-indexing inevitably lags behind the working tree, inducing confident hallucinations based on outdated code.

## Agentic Search Execution Loop

```mermaid
flowchart TD
    Q["User Query / Issue"] --> MAP["1. Orient Structure<br/>Directory Tree · glob · AGENTS.md"]
    MAP --> GREP["2. Precise Lexical / Symbol Search<br/>ripgrep / AST(tree-sitter) / LSP References"]
    GREP --> READ["3. Bounded File Reads<br/>Inspect full functions & classes"]
    READ --> CHECK{"Sufficient Evidence?"}
    CHECK -->|"Follow callers / types"| GREP
    CHECK -->|"Yes"| ANS["Final Analysis / Code Edit"]
```

### Trust in Empty Results

A decisive property of agentic search is whether the agent can **trust a zero-result response**:

- **Ambiguity of Vector RAG**: When vector search returns low-scoring chunks, the agent cannot tell whether the target truly does not exist or whether the embedding model and chunk boundaries missed it.
- **Certainty of Deterministic `grep`/LSP**: When `ripgrep` returns zero hits for an exact symbol on the live working tree, the agent can trust that the literal token is absent and immediately pivot to alternative hypotheses (aliases, dynamic dispatch, config files).

## Tool Layer Roles

| Exploration Tool                          | Target                                 | Strengths                                                                | Limitations                                                            |
| ----------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| **`glob` / File Tree**                    | Paths & naming layout                  | Instant orientation to project modules and test locations                | Does not inspect file contents                                         |
| **`grep` / `ripgrep`**                    | Full text & regex                      | Live working tree, millisecond exact matching, trustworthy empty results | Struggles on abstract conceptual queries ("where is billing handled?") |
| **AST (`tree-sitter`) / LSP**             | Syntax trees, definitions & references | Exact go-to-definition, call graphs, and type signatures                 | Language-specific parser and language-server startup overhead          |
| **Lightweight Semantic Index (Optional)** | High-level conceptual descriptions     | Useful entry point for abstract natural-language queries                 | Sync overhead and lower precision on exact identifiers                 |

Production coding agents (Claude Code, Codex, Cursor Agent) center on a **compact repository guide (`AGENTS.md`) plus deterministic `grep`/`glob`/LSP traversal**, optionally layering lightweight semantic routing only for high-level conceptual discovery in large monorepos.

## Comparison of Three Knowledge Retrieval Paradigms

| Dimension           | Traditional / Vector RAG                | Agentic Filesystem Search                        | Compiled Knowledge (LLM Wiki / OKF)                               |
| ------------------- | --------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------- |
| **Preparation**     | Offline chunking & vector indexing      | **Zero indexing** (direct live traversal)        | Pre-compiled, cross-linked Markdown knowledge base                |
| **Retrieval Mode**  | Single-pass top-K similarity query      | Multi-step tool loop (`grep`, `read`, LSP)       | Structured navigation via `index.md` and explicit wikilinks       |
| **Freshness**       | Bounded by re-indexing cadence          | **Always live** (current working tree)           | Bounded by source ingest and maintenance cadence                  |
| **Best-Fit Domain** | Large unstructured PDF/document corpora | Codebases, configs, logs, rapidly mutating files | Frequently synthesized domain knowledge, research notes, runbooks |
| **Primary Cost**    | Embedding & vector DB infrastructure    | Multi-turn tool tokens and latency               | Initial compilation and ongoing maintenance loop                  |

## Production Optimization Practices

- **Bounded Tool Output**: Uncapped `grep` output returning thousands of lines rapidly triggers [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Context Rot]]. Enforce match caps (`head_limit`), file-list-first modes (`files_with_matches`), and line-range file reads as default tool contracts.
- **Sub-Agent Search Isolation**: Delegate broad repository exploration to read-only explorer sub-agents so raw search noise stays isolated and only file paths, line numbers, and concise findings return to the lead agent.
- **Prompt Cache Locality**: Keep static repository guidance (`AGENTS.md`) pinned in the prefix and append dynamic exploration results afterward to preserve [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] hit rates.

## Boundary Clarification

| Document                                                                                    | Scope                                                                                                            |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **This document (Agentic Search & Code Retrieval)**                                         | Index-free live filesystem, `grep`, and AST/LSP active search; comparison with Vector RAG and Compiled Knowledge |
| [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG\|Agentic RAG]] | Self-reflective vector RAG (Self-RAG, CRAG) and query routing over indexed stores                                |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding Agents]]     | End-to-end coding agent scaffolding (spec-driven dev, Plan→Edit→Verify, worktrees)                               |
| [[en/AI/Engineering/Context_Engineering/Open_Knowledge_Format\|Open Knowledge Format]]      | Markdown + YAML standard for pre-compiled organizational knowledge bundles                                       |

## Role in AI Engineering

Agentic Search challenges the early assumption that every external knowledge source belongs in a vector database, showing that **retrieval mechanisms must match data structure, mutation rate, and exactness requirements**. On code and live filesystems, dropping fragile embedding sync pipelines in favor of deterministic exploration tools inside the agent's reasoning loop yields higher accuracy and lower operational complexity.

## Related Concepts

[[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]] · [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[en/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] · [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]]

## Sources

- Anthropic Engineering (2025) "Effective context engineering for AI agents" — [anthropic.com/engineering/effective-context-engineering-for-ai-agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Yang et al. (2024) "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering" — [arXiv:2405.15793](https://arxiv.org/abs/2405.15793)
- LlamaIndex Blog "Agentic Document Workflows & Search" — [llamaindex.ai](https://www.llamaindex.ai/blog)
- Sourcegraph Engineering "Code Search & Context Engineering for Coding Agents" — [sourcegraph.com/blog](https://sourcegraph.com/blog)
