---
title: What's New
order: 1
noGraph: true
---

# What's New

이 위키에 새로 추가되거나 보강된 주요 문서 내역을 최신순으로 요약합니다.

---

## 2026-11-29

### 신규 추가 문서 (New Pages)

- **[[AI/Engineering/Model_Engineering/Training_and_Tuning/Reward_Models_and_Verifiers|Reward Models & Verifiers]]** (`Model Engineering / Training & Tuning`): 규칙 verifier·Bradley-Terry RM·GenRM·PRM·rubric 보상 비교, RLVR에서 Rubrics as Rewards로의 확장, reward hacking 증상별 대응, RewardBench 2.
- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]** (`Agent Engineering / Agent Skills & Protocols`): 카탈로그 기반 선언적 생성 UI 프로토콜을 별도 문서로 분리하고 AG-UI·MCP Apps와의 경계를 정리.

### 주요 보강 문서 (Major Content Updates)

- **2026-11-22 신규 문서 보강**: [[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]에 AR 모델에서의 전환 학습·uniform state diffusion, [[AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]에 Mastercard Verifiable Intent·FIDO 작업 그룹, [[AI/Engineering/Loop_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]에 LiteRT-LM·Apple Foundation Models 플랫폼 런타임과 온디바이스 에이전트 설계를 추가.
- **[[AI/Engineering/Harness_Engineering/Harness_Safety/Red_Teaming|Red Teaming]]**: OWASP LLM Top 10을 2025판으로 정정하고 **OWASP Top 10 for Agentic Applications 2026**(ASI01~10) 매핑 표 추가, 공격자 LLM 기법(PAIR·TAP·GCG·AutoDAN) 표, ALERT 벤치마크 출처 정정.
- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]**: SKILL.md 형식(YAML frontmatter)·Progressive Disclosure·Skills vs Tools vs MCP를 재작성하고 2026-10 **AAIF 기증** 반영.
- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]**: 2026-07-28 spec 기준으로 재구성, 폐기 예정 기능(Sampling·Roots·세션 등)을 한 표로 정리, Python SDK 2.x `MCPServer` 예제.
- **[[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]]**: 벤더 중립 구성요소 표로 재편하고 **에이전트 신원 표준화 동향**(IETF WIMSE `draft-ietf-wimse-aims`, FIDO Agentic Authentication, NIST NCCoE)과 OAuth 다단계 위임의 한계 추가.
- **[[AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt Injection Defense]]**: **에이전트 브라우저의 Same-Origin Policy 우회** 연구(UW, ICLR 2026 workshop)와 OpenAI Atlas의 RL 기반 자동 공격자 방어 추가.
- **[[AI/Engineering/Harness_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]]**: **CoT Monitorability** 절 — CoT 최적화 압력과 obfuscation, 다기관 공동 권고, OpenAI monitorability 평가와 "monitorability tax".
- **[[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]**: GQA·**MLA**·**NSA/DSA** 등 KV cache를 줄이는 어텐션 비교와 서빙 시 주의점.
- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]]**: 메모리 벤치마크(LoCoMo·LongMemEval·MemoryAgentBench·LongMemEval-V2) 표, 단기 기억 서술을 LLM Memory로 위임.
- **[[AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]]**: GRPO 변형(DAPO·GSPO)과 비동기 off-policy RL 시스템. **[[AI/Engineering/Harness_Engineering/Harness_Evaluation/Benchmarking|Benchmarking]]**: GDPval. **[[AI/Engineering/Harness_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance]]**: 캘리포니아 SB 53, 워터마킹·차등 프라이버시·공정성 절 이관.
- **[[AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|System & Role Prompting]]**: Instruction Hierarchy·developer role·공급사별 상위 지시 채널 추가, 역할 프롬프팅 효과에 대한 모순된 서술 정리.

### 정리·축약 (Cleanup)

- **중복 제거**: Google 관리형 에이전트 플랫폼 설명을 [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]]로 일원화하고 7개 문서의 반복 설명·검증 불가 SDK 코드 제거. 헤딩의 날짜 태그 삭제.
- **대형 문서 다이어트**: [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI]](435→약 130줄), [[AI/Engineering/Harness_Engineering/Harness_Safety/Guardrail_Engineering|Guardrail Engineering]](오픈 guard 모델 표·프레임워크 중립 hook 패턴), [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Observability_and_Tracing|Observability & Tracing]], [[AI/Engineering/Flow_Engineering/Linear_Flow/Tool_Use_and_Function_Calling|Tool Use]], [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]], [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/AgentOps|AgentOps]], [[AI/Engineering/Loop_Engineering/Runtime_Optimization|Runtime Optimization]], [[AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format]], [[AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]](선택 가이드로 축소).
- **정확성**: LangChain v1 `create_agent`로 예제 통일, 하드코딩된 구형 모델명·가격 제거, 모든 Python 코드 블록 구문 검증, Plan-and-Solve 저자 등 인용 오류 정정, Graph Engineering 허브 축소.

## 2026-11-22

### 신규 추가 문서 (New Pages)

- **[[AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]** (`Agent Engineering / Agent Applications`): 에이전트 결제·커머스 프로토콜을 Checkout(UCP, ACP)·Authorization(AP2 Mandate)·Settlement(x402, MPP) 세 계층으로 정리하고, Bedrock AgentCore Payments(preview → GA → Marketplace x402)와 인프라 강제 지출 한도·결제 유도 prompt injection·멱등성·mandate 폐기 설계를 다룸.
- **[[AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security Agents]]** (`Agent Engineering / Agent Applications`): DARPA AIxCC·Big Sleep·Codex Security로 본 자율 취약점 발견·재현·패치 파이프라인, GTIG 2026-11-17 보고의 `exploit_agent` 패치-차분 자동 공격, CSA 패치 SLA 권고와 듀얼유즈 거버넌스.
- **[[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]** (`Model Engineering / Architecture & Efficiency`): Masked Diffusion·Block Diffusion·Fast-dLLM 원리, DiffusionGemma(26B MoE / 3.8B active, 256 토큰 블록)·Gemini Diffusion·Mercury 비교, 저동시성에서 커지고 고동시성에서 줄어드는 지연 이득.
- **[[AI/Engineering/Loop_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]** (`Loop Engineering / Serving Engineering`): SLM·4-bit 모델 선택, prefill/decode별 CPU·GPU·NPU 적합성 연구, 지속 부하 thermal throttling, 로컬+클라우드 하이브리드 라우팅.

### 주요 보강 문서 (Major Content Updates)

- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]]**: MemoryDojo·MemForm 기반 **Memory Poisoning** 절(쓰기 경로 방어 표)과 on-policy self-distillation으로 학습하는 **Weight Memory** 절 추가.
- **[[AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]**: Spec-driven 개발을 spec 엄격도 3단계와 Spec Kit·Kiro·OpenSpec 비교로 확장하고 병렬 에이전트 오케스트레이션 항목 추가.
- **[[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent Deployment]]**: 도구 호출 관문인 **Tool Gateway**(LangSmith Tool Gateway, AgentCore Gateway)와 Microsoft Entra Agent ID 추가.
- **[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]**: AP2 현황(human-not-present, FIDO 작업 그룹 표준화)과 UCP·ACP·x402·MPP 계층 연결.

---

## 2026-11-15

### 신규 추가 문서 (New Pages)

- **[[AI/Engineering/Prompt_Engineering/Test_Time_Compute_Scaling|Test-Time Compute Scaling]]** (`Prompt Engineering`): 추론 시점 연산 확장 패러다임 — Parallel Sampling(Best-of-$N$, Majority Voting), Sequential Revision(Iterative Self-Refinement, Budget Forcing `s1`), Tree Search(MCTS, Beam Search)와 Outcome/Process Reward Model(ORM vs PRM), Compute-Optimal Scaling 배분 전략을 정리.
- **[[AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Model Merging]]** (`Model Engineering / Training & Tuning`): 추가 GPU 학습 없이 복수의 파인튜닝 모델을 가중치 공간에서 결합하는 기법 — Linear/Task Arithmetic, SLERP, TIES-Merging, DARE, Frankenmerging(레이어 스태킹) 및 `mergekit` 실무 설정과 Evolutionary Model Merging을 정리.
- **[[AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding (Grammar-Guided Generation)]]** (`Loop Engineering / Serving Engineering`): 토큰 샘플링 단계에서 정규식·JSON Schema·CFG를 강제하는 서빙 엔진 내부 메커니즘 — FSM 기반 토큰 마스크 프리컴파일(Outlines), Pushdown Automaton + 비트마스크(XGrammar, llguidance), Jump-Forward Decoding(Compressed FSM)을 통한 TTFT·TPOT 가속 원리를 정리.

### 주요 보강 문서 (Major Content Updates)

- **[[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]**: Hopper/Blackwell 하드웨어 네이티브 양자화(**FP8 E4M3/E5M2**, **NVFP4 / MXFP4**), 장문 컨텍스트 서빙을 위한 **FP8 KV Cache 양자화**, **BitNet b1.58** 3진 양자화 학습(QAT)을 추가하고 `GPTQConfig` 최신 인터페이스로 예제를 갱신.
- **[[AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT — LoRA & QLoRA]]**: **DoRA**(Weight-Decomposed LoRA), **rsLoRA**, **GaLore** 등 최신 LoRA 계보 확장과 단일 베이스 모델 위에서 수백 개 어댑터를 동시 서빙하는 **Multi-LoRA 서빙(S-LoRA, Punica, vLLM)** 섹션을 추가.
- **[[AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]]**: 상용 모델 약관(ToS) 제약과 오픈웨이트 Teacher(DeepSeek-R1, Qwen, Llama) 활용 표준, 노출 편향을 완화하는 **On-Policy Distillation(GKD)**, 긴 시스템 프롬프트를 가중치로 내재화하는 **Context / Prompt Distillation**을 보강.
- **[[AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]**: 긴 에이전트 세션의 KV Cache 병목을 줄이기 위해 Mamba-2(SSD)·Linear Attention과 Full Attention을 교차 배치하는 **Hybrid SSM / Linear Attention 아키텍처**(Jamba, Nemotron-H, Qwen3-Next)를 추가.
- **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]]**: 장문 임베딩 모델로 문서 전체를 먼저 인코딩한 뒤 청크별 풀링을 수행하는 **Late Chunking** 아키텍처와 Contextual Retrieval 대비 트레이드오프 비교표를 추가.
- **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]]**: NVMe SSD 기반 대규모 그래프 인덱스인 **DiskANN / Vamana**와 프로덕션 메모리 절감을 위한 **벡터 양자화(SQ8, PQ, Binary Quantization + Rescoring)** 및 오브젝트 스토리지 네이티브 벡터 DB 지형을 추가.
- **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL/NL2SQL|NL2SQL]]** & **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/SQL_RAG/SQL_RAG|SQL RAG]]**: 엔터프라이즈 환경에서 조인 오류와 지표 불일치를 방지하는 **Semantic Layer / Text-to-Metric 연동**(dbt Semantic Layer, MetricFlow, Cube, LookML)을 추가하고 두 문서 간 역할 경계 및 공식 레퍼런스를 정비.
- **[[AI/Engineering/Harness_Engineering/Harness_Evaluation/Observability_and_Tracing|Observability & Tracing]]**: 벤더 중립 계측을 위한 **OpenTelemetry GenAI Semantic Conventions(`gen_ai.*`)** 및 **OpenInference** 표준 스펙을 추가.
- **[[AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_and_Voice_Agents|Computer Use & Voice Agents]]**: 음성 에이전트의 **Cascaded 파이프라인(ASR → LLM → TTS)** 과 **Native Speech-to-Speech(S2S)** 아키텍처 간 지연시간·운율·도구 호출·감사(Audit) 트레이드오프 비교를 추가.

### 코드·구조 현대화 (Modernization & Cleanup)

- **[[AI/Engineering/Context_Engineering/Semantic_Cache|Semantic Cache]]**: 오탐(False Positive)·교차 테넌트 캐시 격리·TTL 무효화 등 실무 주의사항 표를 추가하고 Redis 코사인 유사도 캐시 구현 및 최신 OpenAI SDK v1 호출로 예제를 정비.
- **[[AI/Engineering/Context_Engineering/Context_Compression|Context Compression]]**, **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/HyDE|HyDE]]**, **[[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]]**: 구형 LangChain 체인/메모리(`LLMChainExtractor`, `ConversationSummaryMemory`, `HypotheticalDocumentEmbedder`, `llm.generate()`) 코드를 `langchain_core`·`langchain_openai`(`trim_messages`, `llm.invoke()`) 기반 최신 패턴으로 교체.
- **인덱스 및 허브 정비**: [[AI/Engineering/Prompt_Engineering/Prompt_Engineering|Prompt Engineering]], [[AI/Engineering/Model_Engineering/Training_and_Tuning/Training_and_Tuning|Training & Tuning]], [[AI/Engineering/Loop_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]], [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]], [[AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Document Ingestion]], [[AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]], [[AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]], [[AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]], [[AI/Engineering/Loop_Engineering/Production_Operations|Production Operations]], [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/AgentOps|AgentOps]] 문서의 색인·역링크를 동기화.
