---
title: AI Engineering
order: 0
---

# AI Engineering Wiki

A comprehensive knowledge base covering the entire lifecycle of designing, building, and operating LLM-based AI systems.
From pre-training to post-deployment continuous improvement loops, and on to multi-agent organizational design — covering 8 Engineering layers needed in practice.

**Sister track**: The [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] track covers the same agents at the level of a single software change. Where these Engineering layers describe system components, that track covers how a specific change is delegated, verified, and held accountable.

---

## Table of Contents

### 1. [[en/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] — Techniques for Handling the Model Itself

- Model Types — [[en/AI/Engineering/Model_Engineering/Model_Types/Model_Types|Model Types]]
  - [[en/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]] — decoder-only Transformer, base/instruct/reasoning, open-weight vs closed API
  - [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]] — VLM Adapter Fusion vs Native, Image Tokenization, Audio/Video, MMMU/DocVQA
  - [[en/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding Models]] — Bi/Cross-encoder/Late Interaction(ColBERT), Matryoshka, InfoNCE, LLM-based Embedder, MTEB/BEIR, Reranker Model
  - [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal Embeddings]] — CLIP/SigLIP Alignment, modality gap, EmbeddingGemma 2 · Gemini Embedding 2
  - [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]] — System One Models such as Jev · OpenAI Decisions · Microsoft-Decision-1, Choice/Score/Noul Primitives, logprob wrapper vs trainable, calibration(ECE)
  - [[en/AI/Engineering/Model_Engineering/Model_Types/World_Models_and_VLA|World Models & VLA]] — VLA → World Action Models (WAM), Diffusion/Flow Matching action heads, System 1/2, Cosmos·$\pi_0$·OpenVLA
- Training & Tuning — [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Training_and_Tuning|Training and Tuning]]
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Pre-training & Continual Learning]] — Initial Training + Continuous Adaptation
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]] — Full parameter updates versus training objectives, algorithms, and reward design (SFT, DPO, GRPO, RLVR)
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT / LoRA / QLoRA]] — Parameter-Efficient Fine-tuning
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Knowledge Distillation]] — Teacher→Student Knowledge Distillation
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Synthetic Data & Curation]] — Self-Instruct/Evol-Instruct, judge filtering, dedup/decontamination, model collapse
  - [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Model Merging]] — Task Arithmetic, TIES, DARE, SLERP, zero-training merging with MergeKit
- Reasoning & RL — [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reasoning_and_RL|Reasoning and RL]]
  - [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training|RL Training]] — GRPO, DAPO, GSPO, asynchronous rollouts and distillation
  - [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward Models & Verifiers]] — ORM/PRM/GenRM, RLVR → Rubrics as Rewards, reward hacking, RewardBench 2
  - [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]] — Verifiable-reward environments for RLVR training, Gymnasium lineage, SWE-Gym/GEM/AgentGym, verifier design, Modeling→Synthesis→Evaluation→Application lifecycle
  - [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]] — Parallel/Sequential/Search scaling, ORM vs PRM, Budget Forcing, compute-optimal allocation
- Architecture & Efficiency — [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Architecture_and_Efficiency|Architecture and Efficiency]]
  - [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Tokenization|Tokenization]] — BPE/WordPiece/SentencePiece, vocabulary size trade-off, multilingual/Korean token efficiency
  - [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]] — Dense vs MoE, RoPE/YaRN Long Context, SLM-for-Agents
  - [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] — INT8/INT4, GPTQ, AWQ, GGUF
  - [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]] — Masked/Block Diffusion, DiffusionGemma·Mercury, latency-quality tradeoff of parallel denoising
  - [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural Memory & Test-Time Training]] — Test-Time Training (TTT, In-Place TTT), Google Titans/MIRAS, DeepSeek Engram conditional memory

---

### 2. [[en/AI/Engineering/Prompt_Engineering/Prompt_Engineering|Prompt Engineering]] — Input/output control techniques

- Input Control
  - [[en/AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|System & Role Prompting]] — System prompt & role setup
  - [[en/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few-shot Prompting]] — Zero-shot / One-shot / Few-shot
  - [[en/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]] — CoT / Tree of Thought / Self-Consistency
- Output Control
  - [[en/AI/Engineering/Prompt_Engineering/Sampling_Controls|Sampling Controls]] — Temperature, Top-K, Top-P, Min-P
  - [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]] — JSON, schema, and semantic validation; provider contracts and failure handling
- [[en/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Automatic Prompt Optimization]] — APE/OPRO/TextGrad and GEPA; DSPy selection, compilation, and independent evaluation

---

### 3. [[en/AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] — Context composition strategies

- Memory & Caching
  - [[en/AI/Engineering/Context_Engineering/LLM_Memory|LLM Memory]] — Storage location, scope, persistence, context selection, and the relationship between memory and RAG
  - [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] — Static prefix design, cache breakpoints/TTL, how it differs from Semantic Cache
- Context Optimization
  - [[en/AI/Engineering/Context_Engineering/Context_Compression|Context Compression]] — LLM Lingua, Map-Reduce, cost reduction
  - [[en/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]] — Long context middle degradation and avoidance strategies (Liu et al., 2023)
  - [[en/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format (OKF)]] — Open standard for packaging organizational knowledge for AI agents, markdown+YAML frontmatter bundle (Google Cloud, 2026)
- [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] — Context Rot, Write/Select/Compress/Isolate, Compaction, Sub-agent Context Isolation

---

### 3-1. [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] — Search Strategies

- RAG (Vector-based Unstructured Document Retrieval)
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG (Retrieval-Augmented Generation)]] — Retrieval-Augmented Generation Fundamentals
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Document Ingestion]] — Document Parsing/OCR, OCR-mediated vs OCR-free (ColPali)
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]] — Fixed-size, Semantic, Hierarchical
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]] — Vector DB, ANN Search (HNSW, FAISS)
  - Advanced Retrieval
    - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]] — Reranking, Multi-Query, RAG Fusion
    - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]] — Self-RAG, CRAG, Multi-Agent RAG, Query Routing
    - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]] — ① Dense+Sparse (BM25), ② Vector+Graph, ③ Vector+Graph+Key-Value (StructRAG/RAGU)
    - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG|Multimodal RAG]] — CLIP/ColPali Shared Embedding, Text+Image Integrated Search
- GraphRAG (Structural Relationship & Global Analysis)
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]] — Microsoft 2024, Leiden Clustering
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph|Knowledge Graph]]
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF|LPG & RDF]] — Neo4j Cypher vs SPARQL
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology|Ontology]] — OWL, Domain Ontology, Inference
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction|Agentic KG Construction]] — Multi-Agent KG Automatic Construction, Google ADK + Neo4j (DeepLearning.AI, 2026)
- NL2SQL (Natural Language Query for Structured DB)
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]] — Text-to-SQL Pipeline, Spider·BIRD Benchmarks, DIN-SQL·DAIL-SQL
- Agentic Search (Live Filesystem & Code Exploration)
  - [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]] — Index-free `ripgrep`/`glob`/AST/LSP active search, Vector RAG & Compiled Knowledge comparison

---

### 4. [[en/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] — Autonomous agent design

- Foundations
  - [[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] — Planning, Memory, Tools, **Deployment** (Weng, 2023 + Deployment)
  - [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] — Single / Orchestrator / Router / Multi-Agent / Long-running
- Techniques — [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]]
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic's Workflow Patterns]] — Prompt Chaining / Routing / Parallelization / Orchestrator-Workers / Evaluator-Optimizer (Anthropic, 2024)
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct Pattern]] — Thought-Action-Observation (Yao, 2022)
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]] — Plan-and-Solve, ReWOO, Tree of Thoughts/LATS, Reflexion, Self-Refine/CRITIC
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]] — Memory extraction, updates, conflicts, and deletion lifecycle; provenance and user isolation
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] — Coordination patterns, communication protocols, failure modes (MASFT/MAST, NeurIPS 2025)
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi-Agent Topology]] — Node/edge types, dynamic routing (LangGraph `Send()`), governance (identity/budget/guardrail hooks), Graph-of-Agents
  - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] — Anthropic Skills + protocol overview
    - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP (Model Context Protocol)]] — Open standard for LLM↔tool integration, 2026-07-28 stateless spec & extensions, Transports/OAuth 2.1/Gateway (Anthropic, 2024)
    - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A (Agent-to-Agent Protocol)]] — Open standard for inter-agent communication (Google, 2025)
    - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI (Agent-User Interaction Protocol)]] — Real-time bidirectional streaming standard for agent↔user UI (CopilotKit, 2025)
    - [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI (Agent-to-UI Protocol)]] — Catalog-based declarative generative UI, Decision Model-based screen selection, boundaries with AG-UI and MCP Apps
- [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]] — AutoGen v0.4, CrewAI, OpenAI Agents SDK, Claude Agent SDK, Agno/Mastra
  - [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain|LangChain]] — LCEL, v1 create_agent and middleware, and legacy API distinctions
  - [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] — StateGraph, conditional termination, checkpoints, resumption, and side effects
  - [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex|LlamaIndex]] — RAG-specialized indexing-query pipeline (Jerry Liu, 2022)
- Applications — [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications|Agent Applications]]
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] — AGENTS.md, spec-driven development, Plan→Edit→Verify loop, worktree parallelism, ACI
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents|Deep Research Agents]] — Planner/Researcher/Synthesizer, bounded sub-agents, citation verification, BrowseComp
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]] — Claude/OpenAI CUA/Gemini GUI & browser control, Vision vs. DOM hybrid, sandbox safety
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]] — Pipecat/LiveKit WebRTC, VAD & turn-taking, Cascaded vs. Native S2S voice agents
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] — METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, Kill Switch/HITL, stop/interrupt compliance
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]] — Delegated, parallel, and proactive agents; triggers, approval gates, notifications; GPT-6 Pro parallel agents, Claude Duet
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]] — UCP·ACP·AP2·x402·MPP layers, AgentCore Payments, infrastructure-enforced spending limits
  - [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security Agents]] — Autonomous vulnerability discovery and patching (AIxCC, Big Sleep, Codex Security), GTIG 2026-11 automated attacks, dual-use governance

---

### 5. [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] — The execution scaffold around a model

- [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] — Tool-call and result contracts, authorization checks, retry, and idempotency
- [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]] — execution permissions, approval policies, and tool and turn hooks
- [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]] — Breakpoints, Edit & Continue, Time Travel
- [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]] — container/gVisor/microVM isolation, E2B and Kubernetes agent-sandbox, egress control, credential-injection proxy
- [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]] — Execution journaling, memoization, zero-resource wait; Temporal, Restate, DBOS, Inngest
- [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]] — Seven surfaces: instructions, state, scope, feedback, verification, review, handoff

---

### 6. [[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]] — Safety, evaluation, and governance

- Safety — [[en/AI/Engineering/Assurance_Engineering/Safety/Safety|Safety]]
  - [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] — NeMo, LlamaGuard, 3-Layer security, ADK SafetyPlugin, Agent Sandbox
  - [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]] — Lethal Trifecta, Rule of Two, CaMeL, Dual-LLM, Spotlighting
  - [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] — HarmBench, PAIR, Many-shot Jailbreaking, ASCII Jailbreaks, OWASP LLM Top 10, Garak/PyRIT
  - [[en/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding|Hallucination & Grounding]] — Semantic Entropy, claim-level groundedness, mandatory citation, production stack
- Evaluation & Observability — [[en/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation|Evaluation]]
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] — MT-Bench, RAGAS, bias mitigation
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] — Trajectory evaluation, Critic Agent, Multi-Agent-as-Judge (Zhuge et al., ICML 2025)
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] — MMLU, HumanEval, SWE-bench, BFCL
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]] — validity, contamination and task auditing
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human Evaluation]] — Preference Annotation, IAA, Chatbot Arena
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] — LangSmith, Langfuse, Arize Phoenix, Agent Observability suite
  - [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] — Evals inside the development loop, three evaluation layers, merge gates
- Alignment & Governance — [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance|Alignment and Governance]]
  - [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]] — Reward Hacking, Sleeper Agents, Agentic Misalignment, In-Context Scheming, Alignment Faking, AI Control, Multi-Agent Collusion
  - [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Mechanistic Interpretability]] — Sparse Autoencoders, Circuit Tracing, internal circuit analysis
  - [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]] — RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act (Digital Omnibus timeline), model cards

---

### 7. [[en/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]] — Serving, deployment, operations, and cost (LLMOps)

- [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] — AI gateway, deployment strategies, A/B testing, SRE/chaos engineering, FinOps
- [[en/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]] — API-calling-side optimization — Semantic Cache, model routing, batching, streaming
- [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] — Agent Runtime, Memory Bank, Gateway, Registry, Identity, **Agent Optimizer**
- [[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] — Safe Rollout 4 strategies, multi-agent observability, cost & latency optimization
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]] — Agentic FinOps, autonomous watcher for model routing/scriptification/context auditing
  - [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]] — FrugalGPT, RouteLLM, UCCI, Budget-Aware Agentic Routing
  - [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Deterministic Task Scriptification]] — Agentic Compilation, Tool-Making, LOOP Skill Engine
  - [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Context_Usage_Auditing|Context Usage Auditing]] — RAG chunk usage auditing, automatic retrieval-K tuning
  - [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic Cache]] — GPTCache, Redis, cost reduction
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] — Serving-engine-internal optimization (the infrastructure layer beneath Runtime Optimization)
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] — KV Cache, PagedAttention, Continuous/Chunked Batching, RadixAttention, FlashAttention
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]] — Draft-model-based acceleration, EAGLE-3, Medusa, n-gram/Prompt Lookup
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed Serving]] — Disaggregated Prefill/Decode, KV Cache Transfer, TP/PP/EP, cold start
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]] — FSM/PDA logit masking, Jump-Forward, XGrammar/Outlines/llguidance
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]] — SLMs and 4-bit, per-stage CPU/GPU/NPU fit, thermal throttling, local + cloud hybrid
  - [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Hardware_and_Accelerators|Hardware and Accelerators]] — GPUs, accelerators, memory and placement

---

### 8. [[en/AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]] — Continuous improvement loops

- [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]] — Agent-in-the-Loop, self-reinforcing data cycle, Self-Evolving Flywheel
- [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]] — Operational loop of failure collection, held-out evaluation, A/B testing, deployment, and rollback
- [[en/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses|Self-Evolving Harnesses]] — Harness evolution loops with frozen weights, AHE/HarnessEvolve/RRSI/MOSS, overfitting and held-out validation
- [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop Networks and Anchors]] — Work Graph vs Improvement Graph, 4 structural failure modes, Anchors

---

## AI Engineering Overall Architecture

<img src="en/ai/engineering/assets/structured-llm-engineering-hierarchy.svg" alt="Structured LLM Engineering Hierarchy — 8-layer pyramid and nested-frame scope diagram">
