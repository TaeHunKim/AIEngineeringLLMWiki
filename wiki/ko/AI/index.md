---
title: Applied AI Wiki
order: 0
aliases:
  - ai
---

이 위키는 LLM 기반 AI 시스템을 설계·구축·운영하는 Engineering 지식을 정리한 공간입니다.

- **[[ko/AI/Whats_New|What's New (최근 업데이트)]]**: 새로 추가되거나 보강된 문서 요약 (최신순)

## Engineering

- [[ko/AI/Engineering/index|AI Engineering Wiki]]: AI Engineering 전체 아키텍처 — Model/Prompt/Context/Agent/Harness/Assurance/Operations/Loop 8계층

#### Model Engineering

- [[ko/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Engineering/Model_Engineering/Large_Language_Models]]: decoder-only Transformer, base/instruct/reasoning 단계 구분, open-weight vs closed API
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Engineering/Model_Engineering/Pre-training_and_Continual_Learning]]: Pre-training 기초, Chinchilla 스케일링 법칙, 재앙적 망각 대응 전략
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Engineering/Model_Engineering/Full_Fine-Tuning]]: 전체 파라미터 업데이트와 학습 objective·algorithm·reward 설계(SFT·DPO·GRPO·RLVR)의 구분
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|Engineering/Model_Engineering/PEFT_LoRA_QLoRA]]: LoRA 수학, QLoRA NF4+이중 양자화, HuggingFace 구현
- [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Engineering/Model_Engineering/Quantization]]: PTQ/GPTQ/AWQ/GGUF, 정밀도별 메모리 계산
- [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Engineering/Model_Engineering/Diffusion_Language_Models]]: Masked/Block Diffusion, DiffusionGemma·Mercury, AR 대비 지연-품질 트레이드오프
- [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Engineering/Model_Engineering/Neural_Memory_and_Test_Time_Training]]: Test-Time Training(TTT·In-Place TTT), Google Titans/MIRAS, DeepSeek Engram 조건부 메모리
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Engineering/Model_Engineering/Model_Distillation]]: Hinton 2015 기원, Teacher-Student, DistilBERT/Phi/DeepSeek-R1
- [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Engineering/Model_Engineering/Model_Architectures_and_MoE]]: Dense vs MoE(Total/Active Params), RoPE/YaRN/LongRoPE 롱컨텍스트, SLM-for-Agents
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Engineering/Model_Engineering/Synthetic_Data_and_Curation]]: Self-Instruct/Evol-Instruct, judge 필터링, dedup/decontamination, model collapse
- [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Engineering/Model_Engineering/Model_Merging]]: Task Arithmetic/TIES/DARE/SLERP, MergeKit 기반 Zero-Training 모델 병합
- [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reasoning_and_RL|Engineering/Model_Engineering/Reasoning_and_RL/Reasoning_and_RL]]: RL 학습, 보상·verifier, 환경, test-time compute의 관계
- [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training|RL Training]]: GRPO·DAPO·GSPO, 비동기 rollout, distillation
- [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Engineering/Model_Engineering/Reward_Models_and_Verifiers]]: ORM/PRM/GenRM, Rubrics as Rewards, reward hacking, RewardBench 2
- [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments]]: RLVR 훈련용 검증 가능 보상 환경, Gymnasium 계보, SWE-Gym/GEM/AgentGym, Verifier·보상 설계
- [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling]]: Parallel/Sequential/Search 스케일링, ORM vs PRM, Budget Forcing, Compute-Optimal 배분
- [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Engineering/Model_Engineering/Multimodal_Models]]: VLM 아키텍처(어댑터 결합형 vs 네이티브), 이미지 토큰화, 오디오/비디오, MMMU/DocVQA
- [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Tokenization|Engineering/Model_Engineering/Tokenization]]: BPE/WordPiece/SentencePiece, 어휘 크기 트레이드오프, 다국어·한국어 토큰 효율
- [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Engineering/Model_Engineering/Decision_Models]]: Jev 계열 System One Model, Choice/Score/Noul, calibration(ECE), 생성형 UI 구성
- [[ko/AI/Engineering/Model_Engineering/Model_Types/Embedding_Models|Engineering/Model_Engineering/Embedding_Models]]: Bi/Cross-encoder/Late Interaction(ColBERT), Matryoshka Representation Learning, InfoNCE, LLM 기반 임베더, MTEB/BEIR, 리랭커 모델
- [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Embeddings|Engineering/Model_Engineering/Multimodal_Embeddings]]: 멀티모달 임베딩 모델 — CLIP/SigLIP 정렬, modality gap, EmbeddingGemma 2·Gemini Embedding 2 비교
- [[ko/AI/Engineering/Model_Engineering/Model_Types/World_Models_and_VLA|Engineering/Model_Engineering/World_Models_and_VLA]]: VLA → World Action Models(WAM), Diffusion/Flow Matching 액션 헤드, System 1/2, Cosmos·$\pi_0$·OpenVLA

#### Prompt Engineering

- [[ko/AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|Engineering/Prompt_Engineering/System_and_Role_Prompting]]: System Prompt 구조, 역할 유형, Constitutional AI
- [[ko/AI/Engineering/Prompt_Engineering/Few_shot_Prompting|Engineering/Prompt_Engineering/Few_shot_Prompting]]: GPT-3 (Brown 2020) Zero/One/Few-shot 기원
- [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Engineering/Prompt_Engineering/Chain_of_Thought]]: Wei 2022 CoT, Yao 2023 ToT, Self-Consistency
- [[ko/AI/Engineering/Prompt_Engineering/Sampling_Controls|Engineering/Prompt_Engineering/Sampling_Controls]]: Temperature/Top-K/Top-P/Min-P/Beam Search
- [[ko/AI/Engineering/Prompt_Engineering/Structured_Output|Engineering/Prompt_Engineering/Structured_Output]]: JSON·Schema·의미 검증 구분, provider 계약과 실패 처리
- [[ko/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Engineering/Prompt_Engineering/Automatic_Prompt_Optimization]]: APE/OPRO/TextGrad·GEPA, DSPy 선택·컴파일·독립 평가

#### Context Engineering

- [[ko/AI/Engineering/Context_Engineering/LLM_Memory|Engineering/Context_Engineering/LLM_Memory]]: 저장 위치·scope·지속성, context 선택, Memory와 RAG의 관계
- [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Engineering/Context_Engineering/Prompt_Caching]]: 정적 프리픽스 설계, Cache Breakpoint/TTL, Semantic Cache와의 차이
- [[ko/AI/Engineering/Context_Engineering/Context_Compression|Engineering/Context_Engineering/Context_Compression]]: LLM Lingua, Map-Reduce, Lost in the Middle
- [[ko/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Engineering/Context_Engineering/Lost_in_the_Middle]]: Liu et al. 2023, 긴 컨텍스트 중간 활용도 저하, Query-Aware Contextualization
- [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Engineering/Context_Engineering/Open_Knowledge_Format]]: AI 에이전트용 지식 패키징 오픈 표준 (Google Cloud 2026)
- [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Engineering/Context_Engineering/Agentic_Context_Management]]: Context Rot, Write/Select/Compress/Isolate, Compaction, Sub-agent Context Isolation
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG]]: 벡터 기반 RAG 기초, 표준 파이프라인, RAGAS 평가
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion]]: 문서 파싱·OCR, OCR 경유 vs OCR-free(ColPali), 도구 지형(Unstructured/LlamaParse/Docling/Marker)
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies]]: 5가지 청킹 전략, NVIDIA 2024 벤치마크
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage]]: HNSW/FAISS/ScaNN, 7개 DB 비교표
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval]]: Cross-Encoder 리랭킹, Multi-Query, RAG Fusion
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Agentic_RAG]]: Naive/Advanced/Agentic 분류, Self-RAG, CRAG, Query Routing
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG]]: Dense+Sparse, Vector+Graph, Vector+Graph+KV 하이브리드
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG|Engineering/Context_Engineering/Retrieval_Strategies/RAG/Multimodal_RAG]]: CLIP/ColPali 공유 임베딩, 텍스트+이미지 통합 검색
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph|Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Knowledge_Graph]]: Knowledge Graph 개요, 벡터 DB와의 비교
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF|Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/LPG_and_RDF]]: Neo4j Cypher vs SPARQL, LPG/RDF 비교
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology|Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Ontology]]: OWL/Turtle, 도메인 온톨로지, LLM 통합 패턴
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction|Engineering/Context_Engineering/Retrieval_Strategies/Knowledge_Graph/Agentic_KG_Construction]]: User Intent/File-Suggestion/Schema Proposal 4단계 에이전트 파이프라인, Google ADK + Neo4j (DeepLearning.AI 2026)
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG|Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG]]: Microsoft 2024, Leiden 클러스터링, Local/Global/DRIFT Search, LazyGraphRAG/LightRAG
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL]]: Text-to-SQL 파이프라인, Spider·BIRD 벤치마크, DIN-SQL·DAIL-SQL
- [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval]]: 실시간 파일시스템·`grep`·AST/LSP 능동 탐색, Vector RAG·Compiled Knowledge 비교

#### Agent Engineering

- [[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Engineering/Agent_Engineering/Agent_Core_Pillars]]: Lilian Weng 2023 — Planning/Memory/Tools 3기둥
- [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Engineering/Agent_Engineering/Agent_Architectures]]: Single/Orchestrator/Router/Multi-Agent
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Engineering/Agent_Engineering/Anthropic_Workflow_Patterns]]: Prompt Chaining/Routing/Parallelization/Orchestrator-Workers/Evaluator-Optimizer (Anthropic 2024)
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern]]: Yao 2022, Thought-Action-Observation 루프
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Engineering/Agent_Engineering/Planning_and_Reflection]]: Plan-and-Solve, ReWOO, ToT/LATS, Reflexion, Self-Refine/CRITIC
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Engineering/Agent_Engineering/Agent_Memory]]: 기억 추출·갱신·충돌·삭제 lifecycle, provenance와 사용자 격리
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Engineering/Agent_Engineering/Multi_Agent_Coordination]]: 조정 패턴, MASFT/MAST 실패 분류 (Cemri et al. NeurIPS 2025)
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology]]: 노드/엣지 유형, LangGraph `Send()` 동적 라우팅, identity/budget/guardrail 거버넌스, Graph-of-Agents
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Engineering/Agent_Engineering/Agent_Skills_and_Protocols]]: Anthropic Skills, Google A2A Protocol 2025
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|Engineering/Agent_Engineering/Agent_Skills_and_Protocols/MCP]]: Host-Client-Server, 4 Primitives, Transports/Sampling/OAuth 2.1, Gateway/Registry 생태계
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|Engineering/Agent_Engineering/Agent_Skills_and_Protocols/A2A]]: Agent Card, 태스크 요청/응답 구조, v1.0 스펙 (Google 2025)
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|Engineering/Agent_Engineering/Agent_Skills_and_Protocols/AG_UI]]: 에이전트↔사용자 UI 실시간 양방향 스트리밍 표준 (CopilotKit 2025)
- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|Engineering/Agent_Engineering/Agent_Skills_and_Protocols/A2UI]]: 카탈로그 기반 선언적 생성 UI와 Decision Model 기반 화면 선택
- [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Engineering/Agent_Engineering/Agent_Frameworks]]: AutoGen v0.4→Microsoft Agent Framework, CrewAI, OpenAI/Claude Agent SDK, Agno/Mastra
- [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain|Engineering/Agent_Engineering/Agent_Frameworks/LangChain]]: LCEL, v1 create_agent·Middleware, legacy API 구분
- [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|Engineering/Agent_Engineering/Agent_Frameworks/LangGraph]]: StateGraph, 조건부 종료, checkpoint·재개와 side effect
- [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex|Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex]]: 5단계 파이프라인, AutoMergingRetriever
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Engineering/Agent_Engineering/Coding_Agents]]: AGENTS.md, spec-driven 개발, Plan→Edit→Verify 루프, worktree 병렬, ACI
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents|Engineering/Agent_Engineering/Deep_Research_Agents]]: Planner/Researcher/Synthesizer, bounded sub-agent, 인용 검증, BrowseComp
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Engineering/Agent_Engineering/Computer_Use_Agents]]: Claude/OpenAI CUA/Gemini GUI·브라우저 제어, Vision vs DOM 하이브리드, 샌드박스 안전
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Engineering/Agent_Engineering/Voice_Agents]]: Pipecat/LiveKit WebRTC, VAD·턴테이킹, Cascaded vs Native S2S 음성 에이전트
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Engineering/Agent_Engineering/Autonomous_Systems]]: METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, Kill Switch/HITL
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Engineering/Agent_Engineering/Background_Agents]]: 위임형·병렬형·선제형 에이전트, 트리거·승인 게이트·알림 설계
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Engineering/Agent_Engineering/Agentic_Commerce]]: UCP·ACP·AP2·x402·MPP 계층과 지출 한도·승인·감사 설계
- [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Engineering/Agent_Engineering/Security_Agents]]: 자율 취약점 발견·패치와 에이전트 기반 공격 대응, 듀얼유즈 거버넌스

#### Harness Engineering

- [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Engineering/Harness_Engineering/Harness_Engineering]]: harness의 정의와 구성요소, 관리형 harness
- [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Engineering/Harness_Engineering/Tool_Use_and_Function_Calling]]: Tool 호출·결과 계약, 권한 검증, retry·idempotency
- [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Engineering/Harness_Engineering/Permissions_and_Hooks]]: 실행 권한, 승인 정책, tool·turn hook
- [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Engineering/Harness_Engineering/Human_in_the_Loop]]: Breakpoints, Edit & Continue, Time Travel
- [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Engineering/Harness_Engineering/Agent_Sandboxes]]: container/gVisor/microVM 격리, egress 통제, 자격 증명 주입 proxy
- [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Engineering/Harness_Engineering/Durable_Execution]]: 실행 저널링·메모이제이션·zero-resource 대기, Temporal·Restate·DBOS·Inngest
- [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Engineering/Harness_Engineering/Agent_Workbench]]: 지침·상태·범위·검증·인계의 7가지 표면, Workbench Pack

#### Assurance Engineering

- [[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Engineering/Assurance_Engineering/Assurance_Engineering]]: Safety + Evaluation + Alignment·Governance, 인접 용어
- [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Engineering/Assurance_Engineering/Safety/Guardrail_Engineering]]: NeMo Guardrails, Guardrails AI, LlamaGuard, PVE 간접 인젝션 방어, 워터마킹
- [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense]]: Lethal Trifecta, Meta Rule of Two, CaMeL, Dual-LLM 패턴, Spotlighting
- [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Engineering/Assurance_Engineering/Safety/Red_Teaming]]: HarmBench, PAIR, Many-shot/ASCII Jailbreaking, Garak/PyRIT
- [[ko/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding|Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding]]: 환각 분류, Semantic Entropy, SelfCheckGPT, claim 단위 groundedness, 프로덕션 스택
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge]]: MT-Bench (Zheng 2023), RAGAS, 4가지 편향
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge]]: Trajectory 평가, DevAI 벤치마크, Critic Agent, Multi-Agent-as-Judge (Zhuge et al. ICML 2025)
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Engineering/Assurance_Engineering/Evaluation/Benchmarking]]: MMLU/HumanEval/SWE-bench/BFCL/GAIA/AgentBench, pass@k
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing]]: 평가 타당성·오염·태스크 감사
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Engineering/Assurance_Engineering/Evaluation/Human_Evaluation]]: Preference Annotation, IAA(Cohen's Kappa), Chatbot Arena
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing]]: LangSmith/Langfuse/Arize Phoenix
- [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development]]: 개발 루프 안의 eval, 3단계 평가 레이어, 머지 게이트
- [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research]]: Reward Hacking, Sleeper Agents, Agentic Misalignment, In-Context Scheming, Alignment Faking, AI Control
- [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability|Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability]]: Sparse Autoencoders, Circuit Tracing, 모델 내부 회로 분석
- [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance]]: RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act, 모델 카드

#### Operations Engineering

- [[ko/AI/Engineering/Operations_Engineering/Operations_Engineering|Engineering/Operations_Engineering/Operations_Engineering]]: LLMOps·AgentOps 계보, 서빙에서 비용까지의 층위
- [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Engineering/Operations_Engineering/Production_Operations]]: AI 게이트웨이, 배포 전략, A/B 테스트, SRE/카오스, FinOps
- [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Engineering/Operations_Engineering/Runtime_Optimization]]: API 호출 측 최적화 — Semantic Cache, Model Routing, 배칭, 스트리밍
- [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Engineering/Operations_Engineering/Agent_Deployment]]: Agent Runtime/Memory Bank/Gateway/Registry/Identity/Simulation/Optimizer, AWS Bedrock AgentCore·Azure AI Foundry 비교
- [[ko/AI/Engineering/Operations_Engineering/AgentOps|Engineering/Operations_Engineering/AgentOps]]: AgentOps 방법론 3 Pillars + Observe→Act→Evolve, agentops.ai 플랫폼, LangSmith/Langfuse/Braintrust/Latitude 도구 비교
- [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering]]: Agentic FinOps, 모델 라우팅/스크립트화/컨텍스트 감사 자율 워처
- [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing]]: FrugalGPT cascade, RouteLLM, UCCI, Budget-Aware Agentic Routing
- [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification|Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification]]: Agentic Compilation, Tool-Making, LOOP Skill Engine
- [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Context_Usage_Auditing|Engineering/Operations_Engineering/Cost_Engineering/Context_Usage_Auditing]]: RAG 청크 사용량 감사, retrieval-K 자동 조정
- [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache]]: GPTCache, Redis 구현, 카테고리 인식 캐시, 비용 절감 효과
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering]]: 서빙 엔진 내부 최적화, Prefill/Decode 2단계, TTFT/TPOT/Goodput, 엔진 선택 결정표
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals]]: KV Cache, PagedAttention, Continuous/Chunked Batching, RadixAttention, FlashAttention
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding]]: Draft/Target 모델, 수락률, SpecInfer/Medusa/EAGLE-3/n-gram
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving]]: Disaggregated Prefill/Decode, KV Cache Transfer, TP/PP/EP, Goodput 스케줄링, 콜드 스타트
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding]]: FSM/PDA 로짓 마스킹, Jump-Forward, XGrammar·Outlines·llguidance
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference]]: SLM·4-bit 온디바이스 추론, NPU 단계별 성능, thermal, 하이브리드 라우팅
- [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Hardware_and_Accelerators|Hardware and Accelerators]]: GPU, 가속기, 메모리와 배치

#### Loop Engineering

- [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Engineering/Loop_Engineering/Data_Flywheel]]: Agent-in-the-Loop, 자기 강화 데이터 수집 사이클
- [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Engineering/Loop_Engineering/Continuous_Optimization]]: 실패 수집·held-out 평가·A/B·배포·rollback 운영 루프
- [[ko/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses|Engineering/Loop_Engineering/Self_Evolving_Harnesses]]: 가중치 고정 harness 진화 루프, AHE/HarnessEvolve/RRSI/MOSS, held-out 검증
- [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Engineering/Loop_Engineering/Loop_Networks_and_Anchors]]: Work Graph vs Improvement Graph, Goodhart's Law 등 4대 실패 모드, Anchor

---

## Agentic Software Engineering

AI 에이전트로 소프트웨어 변경을 만들 때 무엇을 맡기고, 무엇으로 검증하며, 누가 책임지는지는 AI Engineering의 시스템 설계와 다른 질문이다. [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] 트랙은 이 질문을 위임, 명세, 구현 검증, 리뷰, 장기 작업, 배포 결과의 일곱 장으로 나누어 다루며, 제품 도구의 설정 동작은 그 트랙의 참조 영역에 따로 모아 두었다.

## Sources

### 백서

- [[ko/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (관련 분야: AI Engineering, Agentic Software Engineering): Agent 5단계 분류, 5단계 Problem-Solving, A2A/MCP/AP2, Self-Evolution, Co-Scientist
- [[ko/AI/sources/22365_19_Agents_v8|22365_19_Agents_v8]] (관련 분야: AI Engineering, Agentic Software Engineering): Extensions/Functions/Data Stores 비교, ReAct/CoT/ToT, LangChain quickstart, 멀티에이전트
- [[ko/AI/sources/Agent_Quality|Agent_Quality]] (관련 분야: AI Engineering, Agentic Software Engineering): Outside-In 프레임워크, 4 Pillars, 6 trajectory dimensions, Agent Quality Flywheel, ROUGE/BLEU/BERTScore
- [[ko/AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (관련 분야: AI Engineering, Agentic Software Engineering): AgentOps 계층, BFCL/τ-bench/PlanBench, 6 trajectory metrics, Contractor 패러다임
- [[ko/AI/sources/Agent_Tools_&_Interoperability_with_Model_Context_Protocol_(MCP)|Agent Tools & MCP]] (관련 분야: AI Engineering, Agentic Software Engineering): Host/Client/Server 아키텍처, JSON-RPC 2.0, primitives, 보안 위협 5가지
- [[ko/AI/sources/Context_Engineering_Sessions_&_Memory|Context Engineering Sessions & Memory]] (관련 분야: AI Engineering, Agentic Software Engineering): 3 Buckets, Session vs Memory 구분, ETL pipeline, Provenance, Memory-as-a-Tool
- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (관련 분야: AI Engineering, Agentic Software Engineering): 3-pillar AgentOps, 3-phase CI/CD funnel, A2A vs MCP, Observe-Act-Evolve, 보안 3-layer, Agent Cards
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day1_The_New_SDLC|Kaggle Vibe Coding Day 1: The New SDLC with Vibe Coding]] (관련 분야: AI Engineering, Agentic Software Engineering)
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day2_Agent_Tools_and_Interoperability|Kaggle Vibe Coding Day 2: Agent Tools & Interoperability]] (관련 분야: AI Engineering, Agentic Software Engineering)
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day3_Agent_Skills|Kaggle Vibe Coding Day 3: Agent Skills]] (관련 분야: AI Engineering, Agentic Software Engineering)
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day4_Security_and_Evaluation|Kaggle Vibe Coding Day 4: Vibe Coding Agent Security and Evaluation]] (관련 분야: AI Engineering, Agentic Software Engineering)
- [[ko/AI/sources/Kaggle_Vibe_Coding_Day5_Spec_Driven_Development|Kaggle Vibe Coding Day 5: Spec-Driven Production Grade Development]] (관련 분야: AI Engineering, Agentic Software Engineering)
- [[ko/AI/sources/22365_13_Solving_Domain-Specific_problems_using_LLMs_v7|22365_13_Solving_Domain-Specific_problems_using_LLMs_v7]] (관련 분야: AI Engineering): SecLM 3-layer+PET 어댑터, Med-PaLM 2 USMLE 86.5%, Ensemble Refinement, 임상 검증 3단계
- [[ko/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)]] (관련 분야: AI Engineering): LLMOps lifecycle, Prompted Model Component, MLOps vs LLMOps, Vertex AI 8개 기능군, Tool Registry
- [[ko/AI/sources/whitepaper_Foundational_Large_Language_models_&_text_generation_v2|whitepaper_Foundational_Large_Language_models_&_text_generation_v2]] (관련 분야: AI Engineering): Transformer 수식, GPT~DeepSeek-R1 진화, Chinchilla scaling, PEFT/LoRA, FlashAttention/Speculative Decoding
- [[ko/AI/sources/whitepaper_emebddings_vectorstores_v2|whitepaper_emebddings_vectorstores_v2]] (관련 분야: AI Engineering): Precision@k/nDCG, Word2Vec~ColPali 진화, LSH/HNSW/ScaNN, Vertex Vector Search

### 논문

- [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]] (관련 분야: Agentic Software Engineering)

### 강의

- [aiengineeringfromscratch.com](https://aiengineeringfromscratch.com/) · [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch) (관련 분야: AI Engineering (외부 강의, 메타데이터 없음)): Rohit Ghumare 외, 20 Phase 435레슨 오픈소스 커리큘럼. 이번 위키 업데이트에서는 언어모델·에이전트 엔지니어링에 해당하는 Phase 11(LLM Engineering), 13(Tools & Protocols), 14(Agent Engineering), 15(Autonomous Systems), 16(Multi-Agent & Swarms), 17(Infrastructure & Production), 18(Ethics/Safety/Alignment)을 반영. 수학 기초·ML 기본기·컴퓨터 비전·음성 신호처리 등 모델을 처음부터 만들고 학습시키는 저수준 Phase(0-10, 12)는 기존 위키의 Model Engineering보다 더 본질적인 내용이라 제외.

### 공식 문서·오픈소스 프로젝트

- [[ko/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs (코딩 에이전트 공식 문서 묶음)]] (관련 분야: Agentic Software Engineering)
- [[ko/AI/sources/Coding_Agent_Product_Docs|Coding Agent Product Docs (코딩 에이전트 제품 문서 확인 기록)]] (관련 분야: Agentic Software Engineering)
- [[ko/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]] (관련 분야: Agentic Software Engineering)

### 기술 블로그

- [[ko/AI/sources/Google_Using_Decision_Models_with_A2UI|Using Decision Models with A2UI]] (관련 분야: AI Engineering)
- [[ko/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]] (관련 분야: Agentic Software Engineering)

### 복합 묶음

- [[ko/AI/sources/Agentic_RAG|Agentic_RAG]] (관련 분야: AI Engineering): Agentic RAG Survey(2025), Self-RAG(NeurIPS 2023), CRAG 등 핵심 논문과 기술 자료 요약
- [[ko/AI/sources/Spec_Driven_and_Agentic_Engineering_Literature|Spec-Driven and Agentic Engineering Literature]] (관련 분야: Agentic Software Engineering)
