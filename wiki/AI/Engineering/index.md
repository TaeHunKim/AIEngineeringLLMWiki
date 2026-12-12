---
order: 0
---

# AI Engineering Wiki

LLM 기반 AI 시스템을 설계, 구축, 운영하는 전 과정을 아우르는 지식 체계.  
Pre-training에서 배포 후 지속 개선 루프, 그리고 멀티에이전트/멀티루프 조직 설계까지, 실무에서 필요한 8개 Engineering 레이어를 다룬다.

---

## 목차

### 1. [[AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] — 모델 자체를 다루는 기법

- 모델 유형 — [[AI/Engineering/Model_Engineering/Model_Types/Model_Types|Model Types]]
    - [[AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]] — decoder-only Transformer, base/instruct/reasoning, open-weight vs closed API
    - [[AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]] — VLM 어댑터 결합형 vs 네이티브, 이미지 토큰화, 오디오/비디오, MMMU/DocVQA
    - [[AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Embedding Models]] — Bi/Cross-encoder/Late Interaction(ColBERT), Matryoshka, InfoNCE, LLM 기반 임베더, MTEB/BEIR, 리랭커 모델
    - [[AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Multimodal Embeddings]] — CLIP/SigLIP 정렬, modality gap, EmbeddingGemma 2 · Gemini Embedding 2
    - [[AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]] — Jev · OpenAI Decisions · Microsoft-Decision-1 등 System One Model, Choice/Score/Noul 프리미티브, logprob wrapper vs 학습형, calibration(ECE)
    - [[AI/Engineering/Model_Engineering/Model_Types/World_Models_and_VLA|World Models & VLA]] — VLA → World Action Models(WAM), Diffusion/Flow Matching 액션 헤드, System 1/2, Cosmos·$\pi_0$·OpenVLA
- 학습·조정 — [[AI/Engineering/Model_Engineering/Training_and_Tuning/Training_and_Tuning|Training and Tuning]]
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Pre-training & Continual Learning]] — 초기 학습 + 지속 적응
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]] — 전체 파라미터 업데이트와 학습 objective·algorithm·reward 설계(SFT·DPO·GRPO·RLVR)의 구분
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT / LoRA / QLoRA]] — 파라미터 효율적 미세조정
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Knowledge Distillation]] — Teacher→Student 지식 증류
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Synthetic Data & Curation]] — Self-Instruct/Evol-Instruct, judge 필터링, dedup/decontamination, model collapse
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Model Merging]] — Task Arithmetic, TIES, DARE, SLERP, MergeKit 기반 Zero-Training 모델 병합
    - [[AI/Engineering/Model_Engineering/Training_and_Tuning/Reward_Models_and_Verifiers|Reward Models & Verifiers]] — ORM/PRM/GenRM, RLVR → Rubrics as Rewards, reward hacking, RewardBench 2
- 아키텍처·효율 — [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Architecture_and_Efficiency|Architecture and Efficiency]]
    - [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Tokenization|Tokenization]] — BPE/WordPiece/SentencePiece, 어휘 크기 트레이드오프, 다국어·한국어 토큰 효율
    - [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]] — Dense vs MoE, RoPE/YaRN 롱컨텍스트, SLM-for-Agents
    - [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] — INT8/INT4, GPTQ, AWQ, GGUF
    - [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]] — Masked/Block Diffusion, DiffusionGemma·Mercury, 병렬 디노이징의 지연-품질 트레이드오프
    - [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural Memory & Test-Time Training]] — Test-Time Training(TTT·In-Place TTT), Google Titans/MIRAS, DeepSeek Engram 조건부 메모리

---

### 2. [[AI/Engineering/Prompt_Engineering/Prompt_Engineering|Prompt Engineering]] — 입출력 제어 기법

- Input Control
    - [[AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|System & Role Prompting]] — 시스템 프롬프트 & 역할 설정
    - [[AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Few-shot Prompting]] — Zero-shot / One-shot / Few-shot
    - [[AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]] — CoT / Tree of Thought / Self-Consistency
- Output Control
    - [[AI/Engineering/Prompt_Engineering/Sampling_Controls|Sampling Controls]] — Temperature, Top-K, Top-P, Min-P
    - [[AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]] — JSON·Schema·의미 검증 구분, provider 계약과 실패 처리
- [[AI/Engineering/Prompt_Engineering/Prompt_Caching|Prompt Caching]] — 정적 프리픽스 설계, Cache Breakpoint/TTL, Semantic Cache와의 차이
- [[AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Automatic Prompt Optimization]] — APE/OPRO/TextGrad·GEPA, DSPy 선택·컴파일·독립 평가
- [[AI/Engineering/Prompt_Engineering/Test_Time_Compute_Scaling|Test-Time Compute Scaling]] — Parallel/Sequential/Search 스케일링, ORM vs PRM, Budget Forcing, Compute-Optimal 배분

---

### 3. [[AI/Engineering/Context_Engineering/Context_Engineering|Context Engineering]] — 컨텍스트 구성 전략

- Memory & Caching
    - [[AI/Engineering/Context_Engineering/LLM_Memory|LLM Memory]] — 저장 위치·scope·지속성, context 선택, Memory와 RAG의 관계
    - [[AI/Engineering/Context_Engineering/Semantic_Cache|Semantic Cache]] — GPTCache, Redis, 비용 절감
- Context Optimization
    - [[AI/Engineering/Context_Engineering/Context_Compression|Context Compression]] — LLM Lingua, Map-Reduce, 비용 절감
    - [[AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]] — 긴 컨텍스트 중간 활용도 저하 및 회피 전략 (Liu et al., 2023)
    - [[AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format (OKF)]] — AI 에이전트용 지식 패키징 오픈 표준, 마크다운+YAML frontmatter 번들 (Google Cloud, 2026)
- [[AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] — Context Rot, Write/Select/Compress/Isolate, Compaction, Sub-agent Context Isolation

---

### 3-1. [[AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] — 검색 전략

- RAG (벡터 기반 비정형 문서 검색)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG 개요]] — Retrieval-Augmented Generation 기초
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Document Ingestion]] — 문서 파싱·OCR, OCR 경유 vs OCR-free(ColPali)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]] — Fixed-size, Semantic, Hierarchical
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]] — Vector DB, ANN 검색 (HNSW, FAISS)
    - Advanced Retrieval
        - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]] — Reranking, Multi-Query, RAG Fusion
        - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Agentic RAG]] — Self-RAG, CRAG, Multi-Agent RAG, Query Routing
        - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]] — ① Dense+Sparse(BM25), ② Vector+Graph, ③ Vector+Graph+Key-Value (StructRAG/RAGU)
        - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG|Multimodal RAG]] — CLIP/ColPali 공유 임베딩, 텍스트+이미지 통합 검색
- GraphRAG (구조적 관계·전역 분석)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/GraphRAG|GraphRAG]] — Microsoft 2024, Leiden 클러스터링
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/Knowledge_Graph|Knowledge Graph 개요]]
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/LPG_and_RDF|LPG & RDF]] — Neo4j Cypher vs SPARQL
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/Ontology|Ontology]] — OWL, 도메인 온톨로지, 추론
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/Agentic_KG_Construction|Agentic KG Construction]] — 멀티에이전트 KG 자동 구축, Google ADK + Neo4j (DeepLearning.AI, 2026)
- NL2SQL (정형 DB 자연어 질의)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]] — Text-to-SQL 파이프라인, Spider·BIRD 벤치마크, DIN-SQL·DAIL-SQL
- SQL RAG (정형+비정형 Hybrid)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/SQL_RAG|SQL RAG]] — SQL 기반 RAG 패턴, Hybrid 아키텍처
- Agentic Search (실시간 파일시스템·코드 탐색)
    - [[AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]] — `ripgrep`·`glob`·AST/LSP 능동 탐색, Vector RAG·Compiled Knowledge 비교

---

### 4. [[AI/Engineering/Flow_Engineering/Flow_Engineering|Flow Engineering]] — 실행 흐름 설계

- [[AI/Engineering/Flow_Engineering/Linear_Flow/Linear_Flow|Linear Flow 개요]]
    - [[AI/Engineering/Flow_Engineering/Linear_Flow/LangChain|LangChain]] — LCEL, v1 create_agent·Middleware, legacy API 구분
    - [[AI/Engineering/Flow_Engineering/Linear_Flow/LlamaIndex|LlamaIndex]] — RAG 특화 인덱싱-질의 파이프라인 (Jerry Liu, 2022)
    - [[AI/Engineering/Flow_Engineering/Linear_Flow/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] — Tool 호출·결과 계약, 권한 검증, retry·idempotency
- [[AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Graph Flow 개요]]
    - [[AI/Engineering/Flow_Engineering/Graph_Flow/LangGraph|LangGraph]] — StateGraph, 조건부 종료, checkpoint·재개와 side effect
    - [[AI/Engineering/Flow_Engineering/Graph_Flow/Cyclic_Flows|Cyclic Flows]] — Evaluate-and-Retry, Self-Correction
    - [[AI/Engineering/Flow_Engineering/Graph_Flow/ReAct_Pattern|ReAct Pattern]] — Thought-Action-Observation (Yao, 2022)
    - [[AI/Engineering/Flow_Engineering/Graph_Flow/Human_in_the_Loop|Human-in-the-Loop]] — Breakpoints, Edit & Continue, Time Travel

---

### 5. [[AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] — 자율 에이전트 설계

- [[AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] — Planning, Memory, Tools, **Deployment** (Weng, 2023 + 2026년 5월)
- [[AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] — Single / Orchestrator / Router / Multi-Agent / Long-running
- 기법 — [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]]
    - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Anthropic_Workflow_Patterns|Anthropic's Workflow Patterns]] — Prompt Chaining / Routing / Parallelization / Orchestrator-Workers / Evaluator-Optimizer (Anthropic, 2024)
    - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]] — Plan-and-Solve, ReWOO, Tree of Thoughts/LATS, Reflexion, Self-Refine/CRITIC
    - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]] — 기억 추출·갱신·충돌·삭제 lifecycle, provenance와 사용자 격리
    - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]] — 조정 패턴, 통신 프로토콜, 실패 모드 (MASFT/MAST, NeurIPS 2025)
    - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]] — Anthropic Skills + 프로토콜 개요
        - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP (Model Context Protocol)]] — LLM↔도구 통합 오픈 표준, 2026-07-28 stateless spec·Extensions, Transports/OAuth 2.1/Gateway (Anthropic, 2024)
        - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A (Agent-to-Agent Protocol)]] — 에이전트 간 통신 오픈 표준 (Google, 2025)
        - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI (Agent-User Interaction Protocol)]] — 에이전트↔사용자 UI 실시간 양방향 스트리밍 표준 (CopilotKit, 2025)
        - [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI (Agent-to-UI Protocol)]] — 카탈로그 기반 선언적 생성 UI, AG-UI·MCP Apps와의 경계
- 인프라 — [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Infrastructure|Agent Infrastructure]]
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Frameworks|Agent Frameworks]] — AutoGen v0.4, CrewAI, OpenAI Agents SDK, Claude Agent SDK, Agno/Mastra
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]] — Agent Runtime, Memory Bank, Gateway, Registry, Identity, **Agent Optimizer**
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/AgentOps|AgentOps]] — Safe Rollout 4전략, 멀티에이전트 관찰가능성, 비용·레이턴시 최적화
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Eval_Driven_Development_and_Agent_Workbench|Eval-Driven Development & Agent Workbench]] — 3단계 평가 레이어, Agent Workbench 7가지 표면
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Sandboxes|Agent Sandboxes]] — container/gVisor/microVM 격리, E2B·Kubernetes agent-sandbox, egress 통제, 자격 증명 주입 proxy
    - [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Durable_Execution|Durable Execution]] — 실행 저널링·메모이제이션·zero-resource 대기, Temporal·Restate·DBOS·Inngest
- 적용 사례 — [[AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications|Agent Applications]]
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]] — AGENTS.md, spec-driven 개발, Plan→Edit→Verify 루프, worktree 병렬, ACI
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents|Deep Research Agents]] — Planner/Researcher/Synthesizer, bounded sub-agent, 인용 검증, BrowseComp
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]] — Claude/OpenAI CUA/Gemini GUI·브라우저 조작, Vision vs DOM 하이브리드, 샌드박스 안전
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]] — Pipecat/LiveKit WebRTC, VAD·턴테이킹, Cascaded vs Native S2S 음성 에이전트
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] — METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, Kill Switch/HITL, 정지·인터럽트 준수
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]] — 위임형·병렬형·선제형, 트리거·승인 게이트·알림, GPT-6 Pro parallel agents·Claude Duet
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]] — UCP·ACP·AP2·x402·MPP 계층, AgentCore Payments, 인프라 강제 지출 한도
    - [[AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security Agents]] — 자율 취약점 발견·패치(AIxCC·Big Sleep·Codex Security), GTIG 2026-11 자동화 공격, 듀얼유즈 거버넌스

---

### 6. [[AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] — 안전·평가·운영 인프라

- Safety — [[AI/Engineering/Harness_Engineering/Harness_Safety/Harness_Safety|Harness Safety]]
    - [[AI/Engineering/Harness_Engineering/Harness_Safety/Guardrail_Engineering|Guardrail Engineering]] — NeMo, LlamaGuard, 3-Layer 보안, ADK SafetyPlugin, Agent Sandbox
    - [[AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt Injection Defense]] — Lethal Trifecta, Rule of Two, CaMeL, Dual-LLM, Spotlighting
    - [[AI/Engineering/Harness_Engineering/Harness_Safety/Red_Teaming|Red Teaming]] — HarmBench, PAIR, Many-shot Jailbreaking, ASCII Jailbreaks, OWASP LLM Top 10, Garak/PyRIT
    - [[AI/Engineering/Harness_Engineering/Harness_Safety/Hallucination_and_Grounding|Hallucination & Grounding]] — Semantic Entropy, claim 단위 groundedness, 인용 강제, 프로덕션 스택
- Evaluation & Observability — [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Harness_Evaluation|Harness Evaluation]]
    - [[AI/Engineering/Harness_Engineering/Harness_Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] — MT-Bench, RAGAS, 편향 대응
    - [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] — Trajectory 평가, Critic Agent, Multi-Agent-as-Judge, Agent Simulation *(Zhuge et al., ICML 2025)*
    - [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Benchmarking|Benchmarking]] — MMLU, HumanEval, SWE-bench(Verified), BFCL
    - [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Human_Evaluation|Human Evaluation]] — Preference Annotation, IAA, Chatbot Arena
    - [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Observability_and_Tracing|Observability & Tracing]] — LangSmith, Langfuse, Arize Phoenix, Agent Observability suite
- Alignment & Governance — [[AI/Engineering/Harness_Engineering/Alignment_and_Governance/Alignment_and_Governance|Alignment and Governance]]
    - [[AI/Engineering/Harness_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]] — Reward Hacking, Sleeper Agents, Agentic Misalignment, In-Context Scheming, Alignment Faking, AI Control, Multi-Agent Collusion
    - [[AI/Engineering/Harness_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Mechanistic Interpretability]] — Sparse Autoencoders, Circuit Tracing, 모델 내부 회로 분석
    - [[AI/Engineering/Harness_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance & Compliance]] — RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act(Digital Omnibus 일정), 모델 카드

---

### 7. [[AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]] — 지속 개선 루프

- [[AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]] — Agent-in-the-Loop, 자기 강화 데이터 사이클, Self-Evolving Flywheel
- [[AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]] — 실패 수집·held-out 평가·A/B·배포·rollback 운영 루프
- [[AI/Engineering/Loop_Engineering/Runtime_Optimization|Runtime Optimization]] — API 호출 측 최적화 — Semantic Cache, 모델 라우팅, 배칭, 스트리밍
- [[AI/Engineering/Loop_Engineering/Production_Operations|Production Operations]] — AI 게이트웨이, 배포 전략, A/B 테스트, SRE/카오스 엔지니어링, FinOps
- [[AI/Engineering/Loop_Engineering/RL_Environments|RL Environments]] — RLVR 훈련용 검증 가능 보상 환경, Gymnasium 계보, SWE-Gym/GEM/AgentGym, Verifier 설계, Modeling→Synthesis→Evaluation→Application 라이프사이클
- [[AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses|Self-Evolving Harnesses]] — 가중치 고정 harness 진화 루프, AHE/HarnessEvolve/RRSI/MOSS, 과적합과 held-out 검증
- [[AI/Engineering/Loop_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]] — Agentic FinOps, 모델 라우팅/스크립트화/컨텍스트 감사 자율 워처 (Loop Engineering의 특수화)
    - [[AI/Engineering/Loop_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]] — FrugalGPT, RouteLLM, UCCI, Budget-Aware Agentic Routing
    - [[AI/Engineering/Loop_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Deterministic Task Scriptification]] — Agentic Compilation, Tool-Making, LOOP Skill Engine
    - [[AI/Engineering/Loop_Engineering/Cost_Engineering/Context_Usage_Auditing|Context Usage Auditing]] — RAG 청크 사용량 감사, retrieval-K 자동 조정
- [[AI/Engineering/Loop_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] — 서빙 엔진 내부 최적화 (Runtime_Optimization의 인프라 층위, Loop Engineering의 특수화)
    - [[AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] — KV Cache, PagedAttention, Continuous/Chunked Batching, RadixAttention, FlashAttention
    - [[AI/Engineering/Loop_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]] — Draft 모델 기반 가속, EAGLE-3, Medusa, n-gram/Prompt Lookup
    - [[AI/Engineering/Loop_Engineering/Serving_Engineering/Distributed_Serving|Distributed Serving]] — Disaggregated Prefill/Decode, KV Cache Transfer, TP/PP/EP, 콜드 스타트
    - [[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]] — FSM/PDA 로짓 마스킹, Jump-Forward, XGrammar·Outlines·llguidance
    - [[AI/Engineering/Loop_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]] — SLM·4-bit, CPU/GPU/NPU 단계별 적합성, thermal throttling, 로컬+클라우드 하이브리드

---

### 8. [[AI/Engineering/Graph_Engineering/Graph_Engineering|Graph Engineering]] — 멀티에이전트/멀티루프 조직 설계

- [[AI/Engineering/Graph_Engineering/Multi_Agent_Topology|Multi-Agent Topology]] — 노드/엣지 유형, 동적 라우팅(LangGraph `Send()`), 거버넌스(identity/budget/guardrail hook), Graph-of-Agents
- [[AI/Engineering/Graph_Engineering/Loop_Networks_and_Anchors|Loop Networks and Anchors]] — Work Graph vs Improvement Graph, 4대 구조적 실패 모드, Anchor

---

## AI Engineering 전체 아키텍처

<img src="ai/engineering/assets/structured-llm-engineering-hierarchy.svg" alt="Structured LLM Engineering Hierarchy — 8-layer pyramid and nested-frame scope diagram">
