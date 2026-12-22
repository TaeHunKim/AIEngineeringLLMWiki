---
title: Applied AI Wiki (English)
order: 0
---

This wiki organizes Engineering knowledge for designing, building, and operating LLM-based AI systems.

- **[[en/AI/Whats_New|What's New (Recent Updates)]]**: Reverse-chronological summary of newly added and updated pages

## Engineering

- [[en/AI/Engineering/index|AI Engineering Wiki]]: Complete AI Engineering architecture — 8 layers: Model/Prompt/Context/Agent/Harness/Assurance/Operations/Loop

#### Model Engineering

- [[en/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]]: Decoder-only Transformer overview, base/instruct/reasoning stages, open-weight vs closed API
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Pre-training & Continual Learning]]: Pre-training basics, Chinchilla scaling laws, catastrophic forgetting strategies
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]]: Full parameter updates versus training objectives, algorithms, and reward design (SFT, DPO, GRPO, RLVR)
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT / LoRA / QLoRA]]: LoRA math, QLoRA NF4+double quantization, HuggingFace implementation
- [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]: PTQ/GPTQ/AWQ/GGUF, memory calculation by precision
- [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]: Masked/Block Diffusion, DiffusionGemma·Mercury, latency-quality tradeoff vs. AR
- [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural Memory & Test-Time Training]]: Test-Time Training (TTT, In-Place TTT), Google Titans/MIRAS, DeepSeek Engram conditional memory
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]]: Hinton 2015 origin, Teacher-Student, DistilBERT/Phi/DeepSeek-R1
- [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]: Dense vs MoE (Total/Active Params), RoPE/YaRN/LongRoPE long-context, SLM-for-Agents
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Synthetic Data & Curation]]: Self-Instruct/Evol-Instruct, judge filtering, dedup/decontamination, model collapse
- [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Model Merging]]: Task Arithmetic, TIES, DARE, SLERP, zero-training merging with MergeKit
- [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reasoning_and_RL|Reasoning and RL]]: How RL training, rewards and verifiers, environments, and test-time compute relate
- [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training|RL Training]]: GRPO, DAPO, GSPO, asynchronous rollouts and distillation
- [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward Models & Verifiers]]: ORM/PRM/GenRM, Rubrics as Rewards, reward hacking, RewardBench 2
- [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]]: Verifiable-reward environments for RLVR training, Gymnasium lineage, SWE-Gym/GEM/AgentGym, verifier & reward design
- [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]]: Parallel/Sequential/Search scaling, ORM vs PRM, Budget Forcing, compute-optimal allocation
- [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]]: VLM architecture (adapter-bridged vs. native), image tokenization, audio/video, MMMU/DocVQA
- [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Tokenization|Tokenization]]: BPE/WordPiece/SentencePiece, vocabulary-size trade-offs, multilingual/Korean token efficiency
- [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]]: Jev-style System One Models, Choice/Score/Noul primitives, calibration (ECE), generative UI composition
- [[en/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding Models]]: Bi/Cross-encoder/Late Interaction (ColBERT), Matryoshka Representation Learning, InfoNCE, LLM-based embedders, MTEB/BEIR, reranker models
- [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal Embeddings]]: Multimodal embedding models — CLIP/SigLIP alignment, modality gap, EmbeddingGemma 2 · Gemini Embedding 2 comparison
- [[en/AI/Engineering/Model_Engineering/Model_Types/World_Models_and_VLA|World Models & VLA]]: VLA → World Action Models (WAM), Diffusion/Flow Matching action heads, System 1/2, Cosmos·$\pi_0$·OpenVLA

#### Prompt Engineering

- [[en/AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|System & Role Prompting]]: System Prompt structure, role types, Constitutional AI
- [[en/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few-shot Prompting]]: GPT-3 (Brown 2020) Zero/One/Few-shot origins
- [[en/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]]: Wei 2022 CoT, Yao 2023 ToT, Self-Consistency
- [[en/AI/Engineering/Prompt_Engineering/Sampling_Controls|Sampling Controls]]: Temperature/Top-K/Top-P/Min-P/Beam Search
- [[en/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]]: JSON, schema, and semantic validation; provider contracts and failure handling
- [[en/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Automatic Prompt Optimization]]: APE/OPRO/TextGrad and GEPA; DSPy selection, compilation, and independent evaluation

#### Context Engineering

- [[en/AI/Engineering/Context_Engineering/LLM_Memory|LLM Memory]]: Storage location, scope, persistence, context selection, and the relationship between memory and RAG
- [[en/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]]: Static prefix design, cache breakpoints/TTL, how it differs from Semantic Cache
- [[en/AI/Engineering/Context_Engineering/Context_Compression|Context Compression]]: LLM Lingua, Map-Reduce, Lost in the Middle
- [[en/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]]: Liu et al. 2023, long-context middle degradation, Query-Aware Contextualization
- [[en/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format (OKF)]]: Open standard for packaging organizational knowledge for AI agents (Google Cloud 2026)
- [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]: Context Rot, Write/Select/Compress/Isolate, Compaction, Sub-agent Context Isolation
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG Overview]]: Vector-based RAG basics, standard pipeline, RAGAS evaluation
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Document Ingestion]]: Document parsing/OCR, OCR-based vs. OCR-free (ColPali), tool landscape (Unstructured/LlamaParse/Docling/Marker)
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]]: 5 chunking strategies, NVIDIA 2024 benchmark
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]]: HNSW/FAISS/ScaNN, 7 DB comparison table
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]]: Cross-Encoder reranking, Multi-Query, RAG Fusion
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]]: Naive/Advanced/Agentic taxonomy, Self-RAG, CRAG, Query Routing
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]]: Dense+Sparse, Vector+Graph, Vector+Graph+KV hybrids
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG|Multimodal RAG]]: CLIP/ColPali shared embeddings, text+image integrated retrieval
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph|Knowledge Graph]]: Knowledge graph overview, comparison with vector DBs
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF|LPG & RDF]]: Neo4j Cypher vs SPARQL, LPG/RDF comparison
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology|Ontology]]: OWL/Turtle, domain ontology, LLM integration patterns
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction|Agentic KG Construction]]: 4-stage agent pipeline (User Intent/File-Suggestion/Schema Proposal), Google ADK + Neo4j (DeepLearning.AI 2026)
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|GraphRAG]]: Microsoft 2024, Leiden clustering, Local/Global/DRIFT Search, LazyGraphRAG/LightRAG
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]: Text-to-SQL pipeline, Spider·BIRD benchmarks, DIN-SQL·DAIL-SQL
- [[en/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]]: Index-free live filesystem, `grep`, and AST/LSP search; Vector RAG & Compiled Knowledge comparison

#### Agent Engineering

- [[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]]: Lilian Weng 2023 — Planning/Memory/Tools 3 pillars
- [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]]: Single/Orchestrator/Router/Multi-Agent
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Anthropic's Workflow Patterns]]: Prompt Chaining/Routing/Parallelization/Orchestrator-Workers/Evaluator-Optimizer (Anthropic 2024)
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct Pattern]]: Yao 2022, Thought-Action-Observation loop
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]]: Plan-and-Solve, ReWOO, ToT/LATS, Reflexion, Self-Refine/CRITIC
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]]: Memory extraction, updates, conflicts, and deletion lifecycle; provenance and user isolation
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]]: Coordination patterns, MASFT/MAST failure taxonomy (Cemri et al. NeurIPS 2025)
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi-Agent Topology]]: Node/edge types, LangGraph `Send()` dynamic routing, identity/budget/guardrail governance, Graph-of-Agents
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]: Anthropic Skills, Google A2A Protocol 2025
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]: Host-Client-Server, 4 primitives, Transports/Sampling/OAuth 2.1, Gateway/Registry ecosystem
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]]: Agent Card, task request/response structure, v1.0 spec (Google 2025)
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI]]: Real-time bidirectional streaming standard for agent↔user UI (CopilotKit 2025)
- [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]: Catalog-based declarative generative UI and Decision Model-based screen selection
- [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]]: AutoGen v0.4 → Microsoft Agent Framework, CrewAI, OpenAI/Claude Agent SDK, Agno/Mastra
- [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain|LangChain]]: LCEL, v1 create_agent and middleware, and legacy API distinctions
- [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]]: StateGraph, conditional termination, checkpoints, resumption, and side effects
- [[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex|LlamaIndex]]: 5-stage pipeline, AutoMergingRetriever
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]: AGENTS.md, spec-driven development, Plan→Edit→Verify loop, worktree parallelism, ACI
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents|Deep Research Agents]]: Planner/Researcher/Synthesizer, bounded sub-agents, citation verification, BrowseComp
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]]: Claude/OpenAI CUA/Gemini GUI & browser control, Vision vs. DOM hybrid, sandbox safety
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]]: Pipecat/LiveKit WebRTC, VAD & turn-taking, Cascaded vs. Native S2S voice agents
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]: METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, Kill Switch/HITL
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]]: Delegated, parallel, and proactive agents; trigger, approval-gate, and notification design
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]: UCP·ACP·AP2·x402·MPP layers and spending-limit, approval, and audit design
- [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security Agents]]: Autonomous vulnerability discovery and patching, responding to agent-driven attacks, dual-use governance

#### Harness Engineering

- [[en/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]: Definition and components of a harness, managed harnesses
- [[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]]: Tool-call and result contracts, authorization checks, retry, and idempotency
- [[en/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]: execution permissions, approval policies, and tool and turn hooks
- [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human-in-the-Loop]]: Breakpoints, Edit & Continue, Time Travel
- [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent Sandboxes]]: container/gVisor/microVM isolation, egress control, credential-injection proxy
- [[en/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]]: Execution journaling, memoization, zero-resource wait; Temporal, Restate, DBOS, Inngest
- [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]]: Seven surfaces from instructions to handoff, Workbench Pack

#### Assurance Engineering

- [[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]]: Safety + Evaluation + Alignment & Governance, adjacent terms
- [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]]: NeMo Guardrails, Guardrails AI, LlamaGuard, PVE indirect injection defense, watermarking
- [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]]: Lethal Trifecta, Meta Rule of Two, CaMeL, Dual-LLM pattern, Spotlighting
- [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]]: HarmBench, PAIR, Many-shot/ASCII Jailbreaking, Garak/PyRIT
- [[en/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding|Hallucination & Grounding]]: hallucination taxonomy, Semantic Entropy, SelfCheckGPT, claim-level groundedness, production stack
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]]: MT-Bench (Zheng 2023), RAGAS, 4 bias types
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]]: Trajectory evaluation, DevAI benchmark, Critic Agent, Multi-Agent-as-Judge (Zhuge et al. ICML 2025)
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]: MMLU/HumanEval/SWE-bench/BFCL/GAIA/AgentBench, pass@k
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]]: evaluation validity, contamination and task auditing
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human Evaluation]]: Preference Annotation, IAA (Cohen's Kappa), Chatbot Arena
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]]: LangSmith/Langfuse/Arize Phoenix
- [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]]: Evals inside the development loop, three evaluation layers, merge gates
- [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]]: Reward Hacking, Sleeper Agents, Agentic Misalignment, In-Context Scheming, Alignment Faking, AI Control
- [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Mechanistic Interpretability]]: Sparse Autoencoders, Circuit Tracing, internal circuit analysis
- [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]]: RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act, model cards

#### Operations Engineering

- [[en/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]]: LLMOps and AgentOps lineage, layers from serving to cost
- [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]]: AI gateway, deployment strategies, A/B testing, SRE/chaos, FinOps
- [[en/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]]: API-calling-side optimization — Semantic Cache, Model Routing, batching, streaming
- [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]: Agent Runtime/Memory Bank/Gateway/Registry/Identity/Simulation/Optimizer, AWS Bedrock AgentCore·Azure AI Foundry comparison
- [[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]: AgentOps methodology 3 Pillars + Observe→Act→Evolve, tool comparison
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]]: Agentic FinOps, autonomous watcher for model routing/scriptification/context auditing
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]]: FrugalGPT cascade, RouteLLM, UCCI, Budget-Aware Agentic Routing
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Deterministic Task Scriptification]]: Agentic Compilation, Tool-Making, LOOP Skill Engine
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Context_Usage_Auditing|Context Usage Auditing]]: RAG chunk usage auditing, automatic retrieval-K tuning
- [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic Cache]]: GPTCache, Redis implementation, category-aware cache, cost savings
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]]: Serving-engine-internal optimization, Prefill/Decode two stages, TTFT/TPOT/Goodput, engine-selection decision table
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]]: KV Cache, PagedAttention, Continuous/Chunked Batching, RadixAttention, FlashAttention
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]]: Draft/Target models, acceptance rate, SpecInfer/Medusa/EAGLE-3/n-gram
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed Serving]]: Disaggregated Prefill/Decode, KV Cache Transfer, TP/PP/EP, Goodput scheduling, cold start
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]]: FSM/PDA logit masking, vocabulary indexing, Jump-Forward, XGrammar/Outlines/llguidance
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]: SLM and 4-bit on-device inference, per-stage NPU performance, thermal, hybrid routing
- [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Hardware_and_Accelerators|Hardware and Accelerators]]: GPUs, accelerators, memory and placement

#### Loop Engineering

- [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]]: Agent-in-the-Loop, self-reinforcing data collection cycle
- [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]]: Operational loop of failure collection, held-out evaluation, A/B testing, deployment, and rollback
- [[en/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses|Self-Evolving Harnesses]]: Harness evolution loops with frozen weights, AHE/HarnessEvolve/RRSI/MOSS, held-out validation
- [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop Networks and Anchors]]: Work Graph vs Improvement Graph, 4 failure modes including Goodhart's Law, Anchors

---

## Agentic Software Engineering

Deciding what to delegate to an AI agent when it makes a software change, what to verify the result against, and who takes responsibility is a different question from AI system design in AI Engineering. The [[en/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] track covers this question in seven chapters: delegation, specification, implementation and verification, review, long-running work, and delivery outcomes. Product-specific configuration behavior is collected separately in its reference section.

## Sources

### Whitepapers

- [[en/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (Related field: AI Engineering, Agentic Software Engineering): 5-level Agent taxonomy, 5-step Problem-Solving, A2A/MCP/AP2, Self-Evolution, Co-Scientist
- [[en/AI/sources/22365_19_Agents_v8|22365_19_Agents_v8]] (Related field: AI Engineering, Agentic Software Engineering): Extensions/Functions/Data Stores comparison, ReAct/CoT/ToT, LangChain quickstart, multi-agent
- [[en/AI/sources/Agent_Quality|Agent_Quality]] (Related field: AI Engineering, Agentic Software Engineering): Outside-In framework, 4 Pillars, 6 trajectory dimensions, Agent Quality Flywheel, ROUGE/BLEU/BERTScore
- [[en/AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (Related field: AI Engineering, Agentic Software Engineering): AgentOps layers, BFCL/τ-bench/PlanBench, 6 trajectory metrics, Contractor paradigm
- [[en/AI/sources/Agent_Tools_&_Interoperability_with_Model_Context_Protocol_(MCP)|Agent Tools & MCP]] (Related field: AI Engineering, Agentic Software Engineering): Host/Client/Server architecture, JSON-RPC 2.0, primitives, 5 security threats
- [[en/AI/sources/Context_Engineering_Sessions_&_Memory|Context Engineering Sessions & Memory]] (Related field: AI Engineering, Agentic Software Engineering): 3 Buckets, Session vs Memory distinction, ETL pipeline, Provenance, Memory-as-a-Tool
- [[en/AI/sources/Prototype_to_Production|Prototype_to_Production]] (Related field: AI Engineering, Agentic Software Engineering): 3-pillar AgentOps, 3-phase CI/CD funnel, A2A vs MCP, Observe-Act-Evolve, 3-layer security, Agent Cards
- [[en/AI/sources/Kaggle_Vibe_Coding_Day1_The_New_SDLC|Kaggle Vibe Coding Day 1: The New SDLC with Vibe Coding]] (Related field: AI Engineering, Agentic Software Engineering)
- [[en/AI/sources/Kaggle_Vibe_Coding_Day2_Agent_Tools_and_Interoperability|Kaggle Vibe Coding Day 2: Agent Tools & Interoperability]] (Related field: AI Engineering, Agentic Software Engineering)
- [[en/AI/sources/Kaggle_Vibe_Coding_Day3_Agent_Skills|Kaggle Vibe Coding Day 3: Agent Skills]] (Related field: AI Engineering, Agentic Software Engineering)
- [[en/AI/sources/Kaggle_Vibe_Coding_Day4_Security_and_Evaluation|Kaggle Vibe Coding Day 4: Vibe Coding Agent Security and Evaluation]] (Related field: AI Engineering, Agentic Software Engineering)
- [[en/AI/sources/Kaggle_Vibe_Coding_Day5_Spec_Driven_Development|Kaggle Vibe Coding Day 5: Spec-Driven Production Grade Development]] (Related field: AI Engineering, Agentic Software Engineering)
- [[en/AI/sources/22365_13_Solving_Domain-Specific_problems_using_LLMs_v7|22365_13_Solving_Domain-Specific_problems_using_LLMs_v7]] (Related field: AI Engineering): SecLM 3-layer + PET adapters, Med-PaLM 2 USMLE 86.5%, Ensemble Refinement, 3-stage clinical validation
- [[en/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)]] (Related field: AI Engineering): LLMOps lifecycle, Prompted Model Component, MLOps vs LLMOps, 8 Vertex AI feature groups, Tool Registry
- [[en/AI/sources/whitepaper_Foundational_Large_Language_models_&_text_generation_v2|whitepaper_Foundational_Large_Language_models_&_text_generation_v2]] (Related field: AI Engineering): Transformer equations, GPT~DeepSeek-R1 evolution, Chinchilla scaling, PEFT/LoRA, FlashAttention/Speculative Decoding
- [[en/AI/sources/whitepaper_emebddings_vectorstores_v2|whitepaper_emebddings_vectorstores_v2]] (Related field: AI Engineering): Precision@k/nDCG, Word2Vec~ColPali evolution, LSH/HNSW/ScaNN, Vertex Vector Search

### Papers

- [[en/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]] (Related field: Agentic Software Engineering)

### Courses

- [aiengineeringfromscratch.com](https://aiengineeringfromscratch.com/) · [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch) (Related field: AI Engineering (external course, no metadata block)): An open-source curriculum of 20 phases and 435 lessons by Rohit Ghumare et al. This wiki reflects the phases that correspond to language-model and agent engineering: Phase 11 (LLM Engineering), 13 (Tools & Protocols), 14 (Agent Engineering), 15 (Autonomous Systems), 16 (Multi-Agent & Swarms), 17 (Infrastructure & Production), and 18 (Ethics/Safety/Alignment). The low-level phases on building and training models from scratch (0-10, 12) — math foundations, ML basics, computer vision, speech signal processing — are more fundamental than this wiki's Model Engineering and are excluded.

### Official docs and open-source projects

- [[en/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]] (Related field: Agentic Software Engineering)
- [[en/AI/sources/Coding_Agent_Product_Docs|Coding Agent Product Docs]] (Related field: Agentic Software Engineering)
- [[en/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]] (Related field: Agentic Software Engineering)

### Tech blogs

- [[en/AI/sources/Google_Using_Decision_Models_with_A2UI|Using Decision Models with A2UI]] (Related field: AI Engineering)

- [[en/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]] (Related field: Agentic Software Engineering)

### Mixed bundles

- [[en/AI/sources/Agentic_RAG|Agentic_RAG]] (Related field: AI Engineering): Summaries of key papers and technical sources, including the Agentic RAG Survey (2025), Self-RAG (NeurIPS 2023), and CRAG
- [[en/AI/sources/Spec_Driven_and_Agentic_Engineering_Literature|Spec-Driven and Agentic Engineering Literature]] (Related field: Agentic Software Engineering)
