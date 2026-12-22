# AI Wiki Log

문서 인제스트 및 업데이트 기록을 시간순으로 추적합니다.

## [2026-05-02] ingest | 22365_19_Agents_v8.pdf

## [2026-05-02] ingest | Agent Quality.pdf

## [2026-05-02] ingest | Introduction to Agents.pdf

## [2026-05-02] ingest | Agents_Companion_v2 (3).pdf

## [2026-05-02] ingest | Agent Tools & Interoperability with Model Context Protocol (MCP).pdf

## [2026-05-02] ingest | Context Engineering\_ Sessions & Memory.pdf

## [2026-05-02] ingest | whitepaper_emebddings_vectorstores_v2.pdf

## [2026-05-02] ingest | whitepaper_Foundational Large Language models & text generation_v2.pdf

## [2026-05-02] ingest | 22365_13_Solving Domain-Specific problems using LLMs_v7.pdf

## [2026-05-02] ingest | 22365_14_Operationalizing Generative AI on Vertex AI_v7 (1).pdf

## [2026-05-02] ingest | Prototype to Production.pdf

## [2026-05-02] enrich | sources/ — 7개 보강 (Introduction_to_Agents, 22365_19_Agents_v8, Agent_Quality, Agents_Companion_v2, Agent_Tools_MCP, Context_Engineering_Sessions_Memory, whitepaper_embeddings_vectorstores, whitepaper_Foundational_LLMs)

## [2026-05-02] enrich | sources/ — 3개 보강 (22365_13_Domain-Specific, 22365_14_Vertex_AI_MLOps, Prototype_to_Production)

## [2026-05-02] enrich | concepts/ — 19개 전체 보강 (Agents, Reasoning, Tool_Use, Memory, Model_Context_Protocol, Evaluation, Context_Engineering, Session_Management, Embeddings, Vectorstore, RAG, Foundational_Models, LLM, Text_Generation, Fine-Tuning, Domain-Specific_LLMs, LLMOps, MLOps, Vertex_AI, Production)

## [2026-05-02] update | index.md — 모든 concepts·sources 한 줄 요약 디테일 업데이트

## [2026-06-13] create | Engineering/ — AI Engineering 섹션 신설 (35개 파일)

### Model Engineering (5)

- Pre-training_and_Continual_Learning.md — Chinchilla 스케일링, EWC, Replay, MixOut
- Full_Fine-Tuning.md — SFT, RLHF(PPO), DPO, GPU 메모리 계산
- PEFT_LoRA_QLoRA.md — Hu 2021 LoRA, Dettmers 2023 QLoRA, NF4, 이중 양자화
- Quantization.md — PTQ/GPTQ/AWQ/GGUF, INT8/INT4 메모리 계산
- Model_Distillation.md — Hinton 2015, Teacher-Student, DistilBERT/Phi/DeepSeek-R1

### Prompt Engineering (5)

- System_and_Role_Prompting.md — System Prompt 구성, 역할 유형, Constitutional AI
- Few_shot_Prompting.md — Brown 2020 GPT-3, Zero/One/Few-shot
- Chain_of_Thought.md — Wei 2022 CoT, Yao 2023 ToT, Self-Consistency
- Sampling_Controls.md — Temperature/Top-K/Top-P/Min-P/Beam Search 수식
- Structured_Output.md — JSON Mode, Pydantic, Instructor 라이브러리

### Context Engineering (9)

- RAG/Chunking_Strategies.md — 5가지 청킹 전략, NVIDIA 2024 벤치마크
- RAG/Vector_Storage.md — HNSW/FAISS/ScaNN, 7개 DB 비교
- RAG/Advanced_Retrieval.md — Cross-Encoder 리랭킹, Multi-Query, RRF
- RAG/HyDE.md — Gao 2022, 가상 문서 임베딩
- Knowledge_Graph/LPG_and_RDF.md — Neo4j Cypher vs SPARQL
- Knowledge_Graph/Ontology.md — OWL/Turtle, 도메인 온톨로지
- Knowledge_Graph/Graph_RAG.md — Microsoft 2024, Leiden, Local/Global Search
- Memory_and_Semantic_Cache.md — GPTCache, Redis 시맨틱 캐시
- Context_Compression.md — LLM Lingua, Map-Reduce, Lost in the Middle

### Flow Engineering (7)

- Linear_Flow/LangChain.md — LCEL, Memory, LangSmith (Harrison Chase 2022)
- Linear_Flow/LlamaIndex.md — 5단계 파이프라인, AutoMergingRetriever (Jerry Liu 2022)
- Linear_Flow/Tool_Use_and_Function_Calling.md — OpenAI/Anthropic Function Calling
- Graph_Flow/LangGraph.md — StateGraph, ReAct Agent, Checkpointing (LangChain AI 2024)
- Graph_Flow/Cyclic_Flows.md — Evaluate-and-Retry, Self-Correction, Orchestrator-Worker
- Graph_Flow/ReAct_Pattern.md — Yao 2022, Thought-Action-Observation
- Graph_Flow/Human_in_the_Loop.md — Breakpoints, Edit & Continue, Time Travel

### Agent Engineering (5)

- Agent_Core_Pillars.md — Lilian Weng 2023, Planning/Memory/Tools
- Agent_Architectures.md — Single/Orchestrator/Router/Multi-Agent
- Planning_and_Reflection.md — Plan-and-Solve, Reflexion (NeurIPS 2023)
- Agent_Memory.md — Short/Long-term, ConversationSummaryBufferMemory
- Agent_Skills_and_Protocols.md — Anthropic Skills, Google A2A 2025, MCP

### Harness Engineering (6)

- Guardrail_Engineering.md — NeMo Guardrails, Guardrails AI, LlamaGuard
- LLM_as_a_Judge.md — Zheng 2023 MT-Bench, RAGAS, 4가지 편향
- Benchmarking.md — MMLU/HumanEval/SWE-bench/BFCL, pass@k
- Human_Evaluation.md — Preference Annotation, IAA, Chatbot Arena, RLHF 파이프라인
- Observability_and_Tracing.md — LangSmith/Langfuse/Arize Phoenix, OpenTelemetry
- Red_Teaming.md — HarmBench 2024, PAIR, Many-shot Jailbreaking (Anthropic 2024)

### Loop Engineering (3)

- Data_Flywheel.md — Agent-in-the-Loop, 자기 강화 데이터 사이클
- Continuous_Optimization.md — DSPy/MIPROv2 (Khattab 2023), A/B 테스트
- Runtime_Optimization.md — GPTCache 시맨틱 캐시, Model Routing, 비용 제어 루프

## [2026-06-13] update | index.md — Engineering 섹션 추가 (35개 문서 링크)

## [2026-06-15] refactor | Agent_Skills_and_Protocols — MCP·A2A 독립 문서 분리

- Agent_Skills_and_Protocols.md → overview로 재작성 (Agent Skills + 프로토콜 비교표)
- Agent_Skills_and_Protocols/MCP.md 신설 — Host-Client-Server 아키텍처, 4 Primitives, 보안 위협 5가지, 2026 현황 (Linux Foundation 기증, 주간 다운로드 2천만+)
- Agent_Skills_and_Protocols/A2A.md 신설 — Agent Card, 태스크 요청/응답 구조, v1.0 스펙, 150개+ 조직 지지 현황
- Tool_Use_and_Function_Calling.md — 말미에 MCP 섹션 추가 (FC → MCP 진화 맥락 + `[[Agent_Skills_and_Protocols/MCP]]` 링크)
- Engineering/index.md — Agent Skills & Protocols 아래 MCP·A2A 서브항목 추가

## [2026-07-11] ingest | AI Engineering from Scratch (aiengineeringfromscratch.com, GitHub: rohitg00/ai-engineering-from-scratch)

강의 시리즈(20 Phase, 435레슨) 중 언어모델·에이전트 엔지니어링에 해당하는 Phase 11·13·14·15·16·17·18을 반영. 수학 기초·ML 기본기·딥러닝 코어·컴퓨터 비전·음성처리·RL·LLM 사전학습(Phase 0-10, 12)은 기존 Model Engineering보다 더 본질적인 내용이라 제외.

### Agent Engineering (6개 신규 + 2개 확장)

- Anthropic_Workflow_Patterns.md 신설 — 5가지 워크플로 패턴, Workflow vs Agent 구분 (Schluntz & Zhang, Anthropic 2024)
- Agent_Frameworks.md 신설 — AutoGen v0.4(액터 모델), CrewAI, OpenAI Agents SDK, Claude Agent SDK, Agno/Mastra
- Multi_Agent_Coordination.md 신설 — 조정 패턴, 통신 프로토콜, MASFT/MAST 실패 분류 (Cemri et al. NeurIPS 2025), Groupthink 계열
- Computer_Use_and_Voice_Agents.md 신설 — Claude/OpenAI CUA/Gemini 컴퓨터 사용, Pipecat/LiveKit 음성 에이전트
- Autonomous_Systems.md 신설 — METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, kill switch/HITL/checkpoint
- Eval_Driven_Development_and_Agent_Workbench.md 신설 — 3단계 평가 레이어, Agent Workbench 7 Surfaces
- Planning_and_Reflection.md 확장 — ReWOO, Tree of Thoughts/LATS, Self-Refine/CRITIC 추가
- Agent_Memory.md 확장 — MemGPT, Sleep-time Compute, Mem0(하이브리드 메모리), Voyager 스킬 라이브러리 추가
- Agent_Skills_and_Protocols/MCP.md 확장 — Transports, Resources/Prompts/Sampling 심화, Roots/Elicitation, Async Tasks, MCP Apps, OAuth 2.1, Gateway/Registry 생태계 추가

### Harness Engineering (2개 신규 + 2개 확장)

- Alignment_Research.md 신설 — Reward Hacking, Sycophancy, Mesa-Optimization, Sleeper Agents, In-Context Scheming, Alignment Faking, AI Control, Scalable Oversight
- AI_Governance_and_Compliance.md 신설 — RSP v3.0/Preparedness Framework/FSF, METR 외부평가, CAIS/CAISI, EU AI Act/한국 AI 기본법, 모델 카드, WMDP
- Guardrail_Engineering.md 확장 — 간접 프롬프트 인젝션 방어(PVE), 워터마킹(SynthID/Stable Signature/C2PA), 차등 프라이버시, 편향/공정성, 모더레이션 추가
- Red_Teaming.md 확장 — ASCII Art/Visual Jailbreaks, Garak/PyRIT 툴링 추가
- Benchmarking.md 확장 — GAIA, AgentBench 상세 추가

### Loop Engineering (1개 신규 + 1개 확장)

- Production_Operations.md 신설 — AI 게이트웨이(LiteLLM/Portkey/Kong), 배포 전략, A/B 테스트(GrowthBook/Statsig), 부하 테스트, SRE/카오스 엔지니어링, FinOps, 관리형 LLM 플랫폼
- Runtime_Optimization.md 확장 — vLLM PagedAttention/연속 배칭, SGLang RadixAttention, TensorRT-LLM FP8/NVFP4, Disaggregated Prefill/Decode, 셀프호스팅 서빙 비교 추가

### 인덱스 업데이트

- AI/index.md — Sources에 AI Engineering from Scratch 항목 추가, Agent/Harness/Loop Engineering 섹션 링크 갱신
- Engineering/index.md — 목차에 신규 9개 문서 반영, order/nav_order 프론트매터 정합성 유지
- Agent_Engineering.md, Harness_Engineering.md, Loop_Engineering.md — 하위 문서 표 갱신

## [2026-07-20] ingest | Open Knowledge Format (OKF)

- 출처: Google Cloud Blog (2026-06-12), GoogleCloudPlatform/knowledge-catalog GitHub
- 신규 문서: Context_Engineering/Open_Knowledge_Format.md (order: 6)
- 영어 버전: en/AI/Engineering/Context_Engineering/Open_Knowledge_Format.md
- 위치 선정 이유: OKF는 AI 에이전트에게 제공할 조직 지식의 구조화 표준 → Context Engineering 소속
- 관련 링크: Retrieval_Strategies, RAG, Knowledge_Graph, MCP

## [2026-07-26] ingest | Graph Engineering

- 출처: LangChain "3 Years of Graph Engineering with LangGraph" (2026), TrueFoundry "Graph Engineering for Multi-Agent Systems" (2026), Eigent "Graph Engineering for AI Agents" (2026), Carlos E. Perez/Intuition Machine "Is Graph Engineering Here?" (2026), arXiv:2604.17148 (Graph-of-Agents)
- 신규 챕터: `Engineering/Graph_Engineering/` (order:0, nav_order:90) — Model/Prompt/Context/Flow/Agent/Harness/Loop 7계층 → 8계층으로 확장
  - Graph_Engineering.md — 챕터 개요, 명명 계보(prompt→context→harness→loop→graph), 기존 Graph_Flow/GraphRAG와의 관계 구분
  - Multi_Agent_Topology.md (order:1) — 노드/엣지 유형, LangGraph `Send()` 동적 라우팅, identity/budget/guardrail 거버넌스, Graph-of-Agents 학술 근거
  - Loop_Networks_and_Anchors.md (order:2) — Work Graph vs Improvement Graph, Goodhart's Law/Upward Blindness/Inter-loop Conflict/Measurement Decay, Anchor
- 영어 버전: `en/AI/Engineering/Graph_Engineering/` 동일 구조로 생성
- 위치 선정 이유: 업계에서 Loop Engineering의 다음 단계로 프레이밍되는 상위 개념(멀티에이전트 조직 토폴로지 + 거버넌스, loop-of-loops)이며, 기존 Flow_Engineering/Graph_Flow(구현 메커니즘)나 Context_Engineering/GraphRAG(데이터 그래프)와는 다른 층위라 신규 최상위 챕터로 분리
- 인덱스 업데이트: `Engineering/index.md`, `AI/index.md` (KO+EN 4개 파일)에 8번째 챕터 등록, `SCHEMA.md`의 "7계층" 표기를 "8계층"으로 갱신
- 관련 링크 보강: `Loop_Engineering.md`, `Flow_Engineering/Graph_Flow/Graph_Flow.md`, `Agent_Engineering/Multi_Agent_Coordination.md`, `Harness_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance.md` (KO+EN)에 신규 챕터로의 역링크 추가
- 참고: "Andrew Ng이 'From Loop Engineering to Graph Engineering' PDF를 작성했다"는 SNS(X) 발 주장은 1차 출처를 확인할 수 없어 인용하지 않음

## [2026-07-26] ingest | Agentic Knowledge Graph Construction

- 출처: DeepLearning.AI 강좌 "Agentic Knowledge Graph Construction" (Andreas Kollegger, Neo4j GenAI Innovation Lead, 2026) — [deeplearning.ai/courses/agentic-knowledge-graph-construction](https://www.deeplearning.ai/courses/agentic-knowledge-graph-construction)
- 신규 문서: `Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/Agentic_KG_Construction.md` (order:3) — User Intent Agent → File-Suggestion Agent → Schema Proposal Agents(정형 루프/비정형 순차) → Graph Construction 4단계 파이프라인, Google ADK + Neo4j
- 영어 버전: `en/AI/.../Knowledge_Graph/Agentic_KG_Construction.md` 동일 구조로 생성
- 위치 선정 이유: KG를 "무엇인가/어떻게 저장하는가"가 아니라 "에이전트가 어떻게 자동으로 구축하는가"를 다루는 새 각도 → 새 최상위 챕터가 아니라 기존 Knowledge_Graph/ 하위 문서로 편입 (사용자 명시적 요청)
- 갱신: `Knowledge_Graph.md`(KO+EN) 하위 문서 표에 행 추가, `Engineering/index.md`·`AI/index.md`(KO+EN 4개 파일)의 GraphRAG 관련 목록에 항목 추가
- 관련 링크: Knowledge_Graph, Ontology, LPG_and_RDF, Multi_Agent_Coordination, Agent_Frameworks, Graph_Engineering/Multi_Agent_Topology

## [2026-07-26] update | Structured LLM Engineering Hierarchy 다이어그램 8티어 반영

- 배경: Graph Engineering 챕터 추가로 7계층 → 8계층이 됐는데, `Engineering/index.md`(KO+EN)에 임베드된 `structured-llm-engineering-hierarchy.png`(피라미드+동심원 인포그래픽)는 여전히 7계층이었음. 이미지 생성 AI로 두 차례 갱신 시도했으나 티어 누락(Loop Engineering 통째로 빠짐)·라벨 오기 등 세밀한 텍스트 통제가 안 되는 문제가 반복돼, 직접 SVG로 제작하는 방식으로 전환
- 신규 파일: `Engineering/assets/structured-llm-engineering-hierarchy.svg` (KO), `en/AI/Engineering/assets/structured-llm-engineering-hierarchy.svg` (EN, 동일 내용 복제 — 아래 이유로 상대경로를 언어별로 자기완결시키기 위함)
- 8개 티어 반영: ① Model ② Prompt ③ Context ④ Flow ⑤ **Agent**(기존 PNG "Agentic Engineering" 오기 수정) ⑥ Harness ⑦ **Loop**(기존 PNG에서 6번과 라벨이 중복돼 있던 오류 수정) ⑧ **Graph**(신규) Engineering — 아이콘·설명·번호 배지 모두 8단계로 확장
- 오른쪽 다이어그램은 동심원+곡선 텍스트(`<textPath>`) 대신 **중첩 사각형(nested frame)** 방식으로 설계 — 로컬 렌더링 테스트(sharp/librsvg)에서 `<textPath>` 텍스트가 전혀 표시되지 않는 신뢰성 문제가 발견됐고(실제 브라우저 재현 확인이 불가능한 환경), 별도 범례도 사용자 피드백상 한눈에 스캔하기 어려워 각 프레임 자체에 라벨을 바로 붙이는 방식으로 최종 확정. 왼쪽 축 라벨도 사용자 피드백 반영해 화살촉 마커 제거, "Macro-/(Macro-scopic)" 2줄 중복을 "Macro-scopic" 1줄로 단순화, 부제목도 "Structured LLM Engineering Hierarchy: " 중복 프리픽스 제거
- 임베드 방식: `![[...]]` wikilink SVG embed(`<object>` 태그로 변환됨)는 crawl-links의 상대경로 재작성 로직을 타지 않아 페이지 위치에 따라 깨지는 것을 발견(EN 페이지에서 기존 PNG도 사실 계속 깨져 있었음) → 대신 raw `<img src="ai/engineering/assets/...">` / `en/ai/engineering/assets/...` (콘텐츠 루트 기준 전체 경로, crawl-links의 `transformLink` 폴백 로직으로 정확히 상대경로 계산됨을 로컬 빌드로 확인) 사용. `<img>`이므로 사이트 공통 `img{max-width:100%}` CSS도 자동 적용됨
- 기존 PNG(`structured-llm-engineering-hierarchy.png`, KO assets)는 더 이상 어디서도 참조되지 않아 삭제 (사용자 승인)

## [2026-08-02] update | GraphRAG.md 보강

- 배경: `Context_Engineering/Retrieval_Strategies/GraphRAG/GraphRAG.md`가 2024년 4월 원 논문(Edge et al.) 시점 내용에 머물러 있어, 그 이후 발전 사항과 실무 한계를 웹 검색으로 사실관계 확인 후 보강
- 추가 내용: DRIFT Search(Local+Global 하이브리드 쿼리 모드), LazyGraphRAG(2024-11, 인덱싱 비용 벡터RAG 수준·쿼리 비용 700배 절감, Microsoft Discovery/Azure 통합), LightRAG(HKUDS, arXiv:2410.05779, dual-level retrieval 오픈소스 대안), 실무 고려사항(엔티티 해상도, `graphrag update` 증분 인덱싱, 쿼리 지연시간·초선형 확장성)
- 갱신: KO+EN 동일 구조로 반영, 출처 3건 추가(LazyGraphRAG 블로그, LightRAG 논문, HKUDS/LightRAG 저장소), 단어수 ~650→~1150 (Hybrid_RAG/Agentic_RAG급 분량으로 확장)

## [2026-08-02] update | Agent/Harness Engineering 보강 + Mechanistic Interpretability 신설

- 배경: Agent/Harness/Loop Engineering 세 챕터(총 27개 문서)를 전수 조사한 결과 Loop Engineering은 비교적 최신 상태였으나, Harness Engineering의 `LLM_as_a_Judge`(2023년 원 논문에서 정체)·`Benchmarking`(2023년 이후 벤치마크 없음)·`Alignment_Research`(2024년에서 정체)와 Agent Engineering의 `Agent_Deployment`(Google 단일 벤더 편중)에 뚜렷한 공백 발견. 웹 검색으로 실재·주류화 여부를 검증한 소재만 반영("아직 본격적이지 않은 것"은 배제)
- Harness Engineering 기존 문서 보강:
  - `Guardrail_Engineering.md` — Constitutional Classifiers(Anthropic 2025, arXiv:2501.18837) 서브섹션 추가, 기존 Constitutional AI(학습 단계)와 구분
  - `LLM_as_a_Judge.md` — G-Eval(Liu et al. 2023, arXiv:2303.16634) 정식 인용 추가, Prometheus/Prometheus 2(오픈소스 평가 LLM) 신규 서술
  - `Benchmarking.md` — SWE-bench Verified(OpenAI 2024, 사람 검증 500문제 서브셋) 추가
  - `Red_Teaming.md` — OWASP Top 10 for LLM Applications(2024-11)·MITRE ATLAS 표준 프레임워크 섹션 신설
  - `Alignment_Research.md` — Agentic Misalignment(Anthropic 2025, arXiv:2510.05179, 16개 모델 인사이더 위협 스트레스 테스트) 섹션 추가
  - `AI_Governance_and_Compliance.md` — NIST AI RMF·ISO/IEC 42001 "기업 실무 표준" 섹션 신설, `order: 9 → 10`으로 조정
- Harness Engineering 신규 문서: `Mechanistic_Interpretability.md` (order: 9) — Polysemanticity/Superposition 배경, Sparse Autoencoders(Towards/Scaling Monosemanticity), Circuit Tracing(Anthropic 2025-03, Cross-Layer Transcoder, 2025-05 시각화 도구 오픈소스), "Open Problems in Mechanistic Interpretability"(2025-01)·MIT Technology Review 2026 Breakthrough Technology로 분야 인정 서술. Alignment_Research·Guardrail_Engineering과 상호 링크
- Agent Engineering: `Agent_Deployment.md` — "다른 클라우드의 에이전트 배포 플랫폼" 섹션 추가 (AWS Bedrock AgentCore 2025-10 GA, Azure AI Foundry Agent Service GA, Google Gemini Enterprise 포함 3사 비교표)
- 부수 수정: `Harness_Engineering.md` 챕터 인덱스 표에 기존에 누락되어 있던 `Agent_as_a_Judge` 행을 함께 보충
- 갱신: KO+EN 동일 구조로 반영, `Engineering/index.md`·`AI/index.md`(KO+EN 4개 파일)에 Mechanistic_Interpretability 링크 및 갱신된 항목 설명 반영
- 적용 제외: Loop Engineering 전체(뚜렷한 공백 미발견), `Planning_and_Reflection.md`·`Human_Evaluation.md`의 인용 정체(대체할 확실히 주류화된 소재 못 찾음), RL 기반 에이전트 학습·임베디드 에이전트(기존 log.md에 이미 "Model Engineering보다 본질적"이라는 이유로 명시적 제외된 영역)

## [2026-08-02] update | Graph Engineering 챕터 보강

- 배경: 사용자가 원래 요청한 것은 GraphRAG가 아니라 Graph Engineering(8번째 최상위 챕터)이었음을 뒤늦게 확인. 이 챕터(`Graph_Engineering.md`·`Multi_Agent_Topology.md`·`Loop_Networks_and_Anchors.md`, 2026-07-26 신설)는 지난 Agent/Harness/Loop 전수 감사(위 항목) 때도 스코프에서 빠져 한 번도 공백 점검을 받지 못한 상태였음을 확인 후 별도 조사·보강 진행
- 확인된 공백: 3개 문서의 출처 5개가 전부 2026년 업계 블로그(LangChain/TrueFoundry/Eigent/Carlos E. Perez)뿐이었고, 학술 근거는 `Multi_Agent_Topology.md`의 Graph-of-Agents(2026) 논문 1편이 유일. `Loop_Networks_and_Anchors.md`는 Goodhart's Law를 인용 없이 블로그 프레이밍으로만 서술. `Multi_Agent_Topology.md`의 추상 노드/엣지 모델이 이 위키가 이미 다루는 `Agent_Frameworks.md`(AutoGen/CrewAI/OpenAI Agents SDK/ADK)·`MCP.md`(Gateway/Registry)와 연결되지 않음
- `Graph_Engineering.md`(챕터 인덱스) — "명명 계보" 섹션에 Horling & Lesser (2005) "A Survey of Multi-agent Organizational Paradigms"(Knowledge Engineering Review 19(4)) 추가. "그래프 엔지니어링이 정말 새로운가"라는 기존 LangChain vs Sydney Runkle 논쟁에, "조직 토폴로지를 1급 설계 대상으로 다루는 문제의식 자체는 이 용어보다 20년 앞선 확립된 MAS 연구 분야"라는 학술적 근거를 추가
- `Multi_Agent_Topology.md` — 학술적 근거 섹션에 Horling & Lesser(2005) 추가(hierarchy/holarchy/coalition/federation 등 조직 패러다임과의 대응), 신규 섹션 "프레임워크별 토폴로지 구현"(AutoGen 액터 모델/CrewAI Process/OpenAI Agents SDK Handoff/Google ADK를 이 문서의 노드·엣지 모델에 매핑, `Agent_Frameworks.md`로 링크), Tool 노드 한 줄 설명을 MCP Gateway/Registry 신뢰 경계로 확장
- `Loop_Networks_and_Anchors.md` — "4대 구조적 실패 모드" 표의 Goodhart's Law 항목에 Goodhart(1975)·Strathern(1997) 정식 출처 추가
- 역링크 보강: `Loop_Engineering/Data_Flywheel.md`·`Loop_Engineering/Continuous_Optimization.md`(KO+EN)의 관련 개념에 `Graph_Engineering/Loop_Networks_and_Anchors` 추가 — 기존에 `Multi_Agent_Topology`는 외부 역링크 4건이 있었으나 `Loop_Networks_and_Anchors`는 0건이었던 비대칭 해소
- 적용 제외: GoAgent(arXiv:2603.19677)·OFA-MAS(arXiv:2601.12996) 등 2026년 초 극최신 토폴로지 자동생성 논문(아직 인용 축적 없음), `Graph_Engineering.md`에 6번째 블로그 출처 추가(기존 5개와 논조 중복), 신규 하위 문서 신설(기존 2문서 구조로 충분)

## [2026-08-22] create+update | Model/Prompt/Flow/Context/Loop Engineering 갭 보강

- 배경: 사용자 요청으로 AI Engineering 전 챕터 유지보수 이력을 감사한 결과, 2026-08-02 감사가 Agent/Harness/Loop 27개 문서만 대상으로 했고 **Model·Prompt·Flow Engineering, RAG/Retrieval Strategies는 2026-06-13 최초 생성 이후 한 번도 내용 감사를 받지 못한 것**을 확인(link/wikilink 일괄 치환 커밋만 존재). 동시에 웹 검색으로 grep 0건인 공백(Context Rot/Compaction/Sub-agent Isolation, LangChain·LangGraph 1.0/LlamaIndex Workflows 1.0, Reasoning model 프롬프팅, MoE/롱컨텍스트 아키텍처, RL 학습 환경)을 확인 후 반영
- 9번째 최상위 챕터 신설은 기각: 업계의 "Environment Engineering"이 사실상 기존 Harness Engineering과 동의어로 쓰이고 있어 중복으로 판단. RL 학습·평가 환경이라는 별도 의미만 Loop Engineering 하위 단일 문서로 편입

### Context Engineering (1개 신규)

- `Agentic_Context_Management.md`(order:7) 신설 — Context Rot(Chroma 2025 기술 리포트) vs Lost in the Middle 구분표, Write/Select/Compress/Isolate 4대 전략(Lance Martin/LangChain, Anthropic 2025), Compaction, Sub-agent Context Isolation, Governance Decay(arXiv:2606.22528) 위험
- 갱신: `Context_Engineering.md`·`Context_Compression.md`·`Lost_in_the_Middle.md`·`LLM_Memory.md`(KO+EN) 및 `Agent_Engineering/Agent_Memory.md`·`Multi_Agent_Coordination.md`·`Graph_Engineering/Multi_Agent_Topology.md`·`Harness_Engineering/Harness_Safety/Guardrail_Engineering.md`·`Loop_Engineering/Cost_Engineering/Context_Usage_Auditing.md`(KO+EN)에 역링크 추가

### Prompt Engineering (1개 신규 + 1개 확장)

- `Prompt_Caching.md`(order:6) 신설 — KV Cache 재사용 원리, 정적 프리픽스 우선 배치, Anthropic vs OpenAI Cache Breakpoint/TTL/비용 비교표, Semantic Cache와의 층위 차이, 장기 에이전트 루프에서 Compaction과의 상쇄 관계(arXiv:2601.06007)
- `Chain_of_Thought.md`(KO+EN) 확장 — Least-to-Most(Zhou 2022)·Self-Ask(Press 2022)·Program-of-Thought(Chen 2022) 추가, "Reasoning 모델 시대의 CoT" 섹션(내장 추론/thinking budget/thinking block 미재사용/적응형 모드, 명시적 CoT가 여전히 유효한 경우) 신설
- `Prompt_Engineering.md`(KO+EN) 하위 문서 표·실무 순서 서술 갱신
- 적용 제외: `System_and_Role_Prompting.md`는 2026-07-24에 이미 보강되어 스코프 제외

### Flow Engineering (3개 문서 확장 + 1개 신규 섹션)

- `LangChain.md`(KO+EN) — v1.0: `create_agent`, Middleware, Content Blocks, "2.0까지 breaking change 없음" 반영
- `LangGraph.md`(KO+EN) — v1.0 및 2026 Q2: TimeoutPolicy, 노드 단위 에러 핸들러(Saga/보상 트랜잭션), Cooperative Graceful Shutdown, DeltaChannel, v2 Streaming API(`StreamPart`)
- `LlamaIndex.md`(KO+EN) — Workflows 1.0(2026-06-22): 이벤트 기반 오케스트레이션, Python+TS, 데이터 인프라 회사로의 포지셔닝 이동
- `Tool_Use_and_Function_Calling.md`(KO+EN) — "Code Execution with MCP / Progressive Tool Disclosure" 섹션 신설: 도구 스키마 팽창 문제, Anthropic Code Execution(최대 78.5% 토큰 절감 사례), Cloudflare Code Mode, Tool Search 3자 비교
- `Flow_Engineering.md`(KO+EN) — Microsoft Agent Framework 1.0(2026-04-03 GA, Semantic Kernel+AutoGen 통합) 반영
- `Agent_Frameworks.md`(KO+EN) — AutoGen 섹션에 "2026년 현황: Microsoft Agent Framework로 통합, 유지보수 모드 전환" 추가

### Model Engineering (1개 신규 + 1개 확장)

- `Model_Architectures_and_MoE.md`(order:6) 신설 — Dense vs MoE(Total/Active Params 분리와 에이전트 서빙 비용), RoPE 외삽 한계→Position Interpolation→NTK-aware→YaRN(2024~2026 표준)→LongRoPE, SLM-for-Agents(Belcak et al. NVIDIA 2025, arXiv:2506.02153), Runtime_Optimization과의 경계(무엇을 서빙 vs 어떻게 서빙)
- `Full_Fine-Tuning.md`(KO+EN) — "계보의 다음 단계: GRPO/RLVR" 절 추가(상세는 Continuous_Optimization으로 위임, 여기서는 가중치 갱신 기법 계보 관점만)
- `Model_Engineering.md`(KO+EN) 하위 문서 표·다이어그램·선택 결정 트리 갱신

### Loop Engineering (1개 신규)

- `RL_Environments.md`(order:5) 신설 — RLVR이 요구하는 "검증 가능한 보상을 어디서 얻는가"를 Continuous_Optimization("어떻게 훈련하는가")과 구분. Gymnasium API 계보, 2025-2026 지형(SWE-Gym/GEM/RAGEN/AgentGym/verifiers/SkyRL/OpenEnv/WebArena/OSWorld/ToolBench), Verifier 3유형(프로그램적/모델 기반/HITL), "보상 시점이 내용보다 중요" 관찰, 자동 환경 생성, Benchmarking/Agent-as-a-Judge/Data_Flywheel과의 경계표(Cost_Engineering.md의 "특수화" 패턴 준용)
- 갱신: `Loop_Engineering.md` 하위 문서 표에 Cost_Engineering 자식 3개(기존 누락) + RL_Environments 추가, `Continuous_Optimization.md`·`Data_Flywheel.md`·`Benchmarking.md`·`Agent_as_a_Judge.md`(KO+EN)에 역링크

### 인덱스·정합성 갱신

- `Engineering/index.md`·`AI/index.md`(KO+EN 4파일)에 신규 4개 문서 전체 등록
- `AI/index.md`(KO+EN)에 기존에 존재했으나 목록 누락 상태였던 페이지 약 20개 추가(Agent_Deployment, Agent_as_a_Judge, LLM_Memory, Semantic_Cache, Lost_in_the_Middle, Open_Knowledge_Format, RAG, Agentic_RAG, Hybrid_RAG, Multimodal_RAG, NL2SQL, SQL_RAG, Knowledge_Graph, MCP/A2A/AG_UI, Cost_Engineering 자식 3개, `sources/Agentic_RAG`)
- `Retrieval_Strategies.md`(KO+EN) 하위 문서 표에 누락돼 있던 Hybrid_RAG·Multimodal_RAG·Agentic_KG_Construction 행 추가
- 기존 결함 수정: `wiki/en/AI/Engineering/Agent_Engineering/Agent_Engineering.md`에 `nav_order: 60` 누락 보완(87개 파일 중 유일한 KO/EN 프론트매터 불일치였음), `CLAUDE.md`의 dangling reference `llm-wiki.md` → `llm_wiki.md` 수정, `Harness_Engineering/Harness_Evaluation/Agent_as_a_Judge.md`(KO+EN) 관련 개념의 `LLM_as_a_Judge` 중복 링크 제거
- 적용 제외: 출처 헤딩 표기(`## 출처`/`## References`/`## 참고 문헌`) 통일은 이번에 건드린 파일에 한해서만 맞추고 전수 리팩터는 보류. `wiki/en/AI/`에 `SCHEMA.md`·`log.md`·index.md의 `## Sources` 섹션이 없는 구조적 비대칭은 이번 스코프 밖으로 유지(대규모 EN 구조 변경이라 별도 작업으로 분리)

## [2026-08-06] create | Loop_Engineering/Cost_Engineering 신설

- 배경: 사용자와의 대화에서 "8계층 명명 계보(Model→...→Graph)가 인간 조직 발전 과정과 유사하다"는 관점을 논의하다, "그 다음 단계는 비용 절감을 자동으로 판단·수행하는 AI 에이전트가 아닐까"라는 아이디어로 이어짐. 웹 검색으로 개별 기법(모델 캐스케이드/라우팅, 반복 작업 자동 스크립트화, RAG 컨텍스트 프루닝)과 "그걸 자율적으로 감시·판단·실행하는 에이전트" 상위 개념(**Agentic FinOps**, Finout Agents/Frugal ACE/Mavvrik 등 실제 상용 제품 존재) 둘 다 실재함을 확인. 다만 이는 명명 계보의 9번째 새 계층이 아니라 **Loop Engineering의 특수화**(새 통제 대상 도입이 아니라 기존 루프의 목표 지표를 비용으로 바꾼 것)라는 결론에 사용자와 함께 도달, 하위 문서로 추가하기로 합의
- 사용자가 제안한 4가지 분류(경량 모델 전환/스크립트화/입출력 최적화/최적화 에이전트 자체 모니터링) 중, 처음 3개는 뒷받침할 연구가 충분해 각각 독립 문서로 분리하고 4번째(자체 모니터링)는 예상 분량이 300~500단어로 얇아 개요 문서의 한 섹션으로 통합(사용자 확인)
- 신규 챕터: `Loop_Engineering/Cost_Engineering/` (KO+EN, `GraphRAG/Knowledge_Graph/`·`Agent_Skills_and_Protocols/`와 같은 서브폴더 패턴)
  - `Cost_Engineering.md`(order:0) — "새 계층이 아니라 특수화"라는 위치 정의, Agentic FinOps 현황(Finout Agents 2026-06-07 출시, Frugal ACE/Frugalbot, Mavvrik, Google Cloud FinOps AI Explainability Agent — 완전 자율보다는 diff 승인형 human-in-the-loop가 실무 표준이라는 뉘앙스 포함), 워처 자신의 비용 모니터링 섹션, Runtime/Continuous/Production_Operations와의 관계 구분표
  - `Complexity_Aware_Model_Routing.md`(order:1) — FrugalGPT cascade(Chen et al. 2023, arXiv:2305.05176), RouteLLM(기존 인용과 교차 참조), UCCI(arXiv:2605.18796), Budget-Aware Agentic Routing(arXiv:2602.21227), SWE-Router(arXiv:2607.00053), 태스크 분해 후 라우팅, Shadow/Canary 검증 기간
  - `Deterministic_Task_Scriptification.md`(order:2) — Agentic Compilation(arXiv:2604.09718), Tool-Making and Self-Evolving LLM Agents(arXiv:2607.08010), LOOP Skill Engine(arXiv:2605.14237), Voyager/DSPy와의 관계, 스키마 드리프트 시 LLM 폴백, Agent Sandbox 연결
  - `Context_Usage_Auditing.md`(order:3) — 기존 `Context_Compression.md`와 겹치지 않는 "검색됐지만 안 쓰인 RAG 청크 감사" 관점, AdaGReS(arXiv:2512.25052), retrieval-K 자동 조정, 멀티에이전트 입출력 형식 엄수의 실용성 우선순위
- 갱신: `Loop_Engineering.md` 하위 문서 표, `Runtime_Optimization.md`·`Continuous_Optimization.md`·`Production_Operations.md`·`Guardrail_Engineering.md`(KO+EN 8파일)에 역링크, `Engineering/index.md`·`AI/index.md`(KO+EN 4파일)에 하위 문서 3개 포함 링크 반영

## [2026-09-13] create+update | AI Engineering 콘텐츠 공백 7건 + 구조 결함 5건 보강

- 배경: 사용자 요청("새로운 엔지니어링 기법 카테고리든 기존 카테고리의 확장이든 업데이트할 만한 게 있는지 조사")으로 전체 위키(90 KO + 90 EN 파일, 15,539줄) 감사 진행. 방법: (1) 전체 디렉토리 트리·분량(`wc -l`) 감사, (2) 후보 주제별 grep 검증(공백은 0건 확인 후에만 신규 문서화), (3) 2026년 최신 기법 웹 리서치(GEPA/ICLR 2026, Lethal Trifecta/Rule of Two, Matryoshka Embedding, Terminal-Bench 2.0/ARC-AGI-2 등).
- **9번째 최상위 계층 신설은 재기각**: Serving/Environment/Data/Security Engineering 후보 모두 검토했으나 새 "통제 대상"을 도입하지 않음이 확인됨. Environment Engineering은 `[2026-08-22]` 항목에서 이미 한 차례 기각된 판단(Harness Engineering과 동의어)을 재확인. Serving은 Loop Engineering 하위 서브폴더로, Data는 Model Engineering 하위 문서로, Security는 Harness Engineering 하위 문서로 각각 흡수.
- **제외한 항목** (이미 충분히 커버됨을 grep으로 확인 후 신규 작성 보류): Reasoning 모델 프롬프팅(`Chain_of_Thought.md`에 이미 20줄 서술 존재), RLVR/GRPO(`Continuous_Optimization.md`+`RL_Environments.md`), 기존 에이전트 벤치마크(GAIA/SWE-bench/OSWorld/WebArena/τ-bench는 `Benchmarking.md`에 이미 존재 — 신규 3종만 추가).

### Harness Engineering (1개 신규 + 2개 확장)

- `Prompt_Injection_Defense.md`(order:11) 신설 — `lethal trifecta|rule of two|CaMeL|dual-LLM` grep 0건 확인 후 작성. Lethal Trifecta(Willison), Meta Rule of Two, Sandbox/allow-list 단독 방어 실패 사례 2건, CaMeL(capability 기반, arXiv:2503.18813), Dual-LLM 패턴(Willison 2023), Spotlighting, MCP 고유 공격면(Tool Poisoning/Rug Pull)과의 연결. `Red_Teaming.md`(공격 발견)·`Guardrail_Engineering.md`(범용 방어 스택)과의 경계표 포함
- `Benchmarking.md`(KO+EN) — Terminal-Bench 2.0, ARC-AGI-2, SWE-Bench Pro 3종 추가, τ-bench를 τ²-bench까지 확장
- `Harness_Engineering.md`(KO+EN) — "명명 충돌: Agent Harness와의 구분" 절 신설. 2026년 업계 일부(LangChain/Anthropic)가 "agent harness"를 실행 스캐폴딩(runtime/context/capability/governance/protocol adapter 5계층) 의미로 쓰기 시작한 것과, 이 위키의 좁은 정의(Guardrails+Evaluation+Observability)가 다름을 `Cost_Engineering.md`의 "특수화" 명시 선례를 따라 명문화

### Model Engineering (3개 신규)

- `Synthetic_Data_and_Curation.md`(order:7) 신설 — `self-instruct|evol-instruct|model collapse|decontamination` grep 0건 확인 후 작성. Self-Instruct(arXiv:2212.10560)/Evol-Instruct(WizardLM), judge 필터링이 최대 레버라는 관찰, dedup/decontamination/PII 위생, Constitutional AI 데이터, model collapse(Shumailov et al. 2024, Nature) 위험, 라이선스 추적. `Data_Flywheel.md`(운영 피드백)·`Model_Distillation.md`(가중치 증류)와 경계표
- `Multimodal_Models.md`(order:8) 신설 — VLM 어댑터 결합형(LLaVA 계보) vs 네이티브 멀티모달 사전학습 2계보, 이미지 토큰화·해상도 타일링, 오디오(cascade vs native speech-to-speech), 비디오 프레임 샘플링, MMMU/MathVista/DocVQA. `Multimodal_RAG.md`(검색)·`Computer_Use_and_Voice_Agents.md`(행동공간)와 경계표
- `Tokenization.md`(order:9) 신설 — `tokeniz|BPE` grep 부수적 1건만 확인 후 작성. BPE/WordPiece/SentencePiece/Unigram, 어휘 크기 트레이드오프, **다국어·한국어 토큰 효율 불이익**(같은 의미에 더 많은 토큰 소비 → 비용·컨텍스트 예산 불이익), 숫자/코드 토큰화가 산술·코딩 성능에 미치는 영향, tokenizer 불일치 실무. `Cost_Engineering/`·`Prompt_Caching.md`와 경계표

### Prompt Engineering (1개 신규)

- `Automatic_Prompt_Optimization.md`(order:7) 신설 — "프롬프트를 사람이 안 쓴다" 패러다임 전환. APE(arXiv:2211.01910)/OPRO(arXiv:2309.03409)/TextGrad(arXiv:2406.07496), GEPA(ICLR 2026, arXiv:2507.19457 — GRPO 대비 rollout 35배 절감 + 20% 성능 향상) 상세, DSPy 옵티마이저 계보(BootstrapFewShot→COPRO→MIPROv2→GEPA) 선택 가이드. 상세 파이프라인·운영 루프는 `Continuous_Optimization.md`에 위임(`Full_Fine-Tuning.md`가 GRPO/RLVR 상세를 위임한 선례 준용)

### Context Engineering — Retrieval Strategies (2개 신규 + RAG 폴더 재번호)

- `Embedding_Models.md`(order:5, `Retrieval_Strategies/` 직속) 신설 — 전용 문서 0개, `sources/whitepaper_emebddings_vectorstores_v2.md`(Google, 2025-02) 미증류 확인 후 작성. Bi-encoder/Cross-encoder/Late Interaction(ColBERT/XTR/ColPali) 3분류, Matryoshka Representation Learning(Kusupati 2022, 3072→1024차원 시 저장 1/3·품질 하락 ~2%), MTEB/BEIR와 그 한계, 도메인 파인튜닝(hard negative mining), 한국어 임베딩 고려사항, 리랭커 모델 비교. 미증류 소스를 출처로 연결
- `RAG/Document_Ingestion.md`(order:1) 신설 — RAG 챕터가 청킹부터 시작해 파싱 단계가 빠져 있던 공백. PDF/표/수식 파싱, OCR 경유 vs OCR-free(ColPali/ColQwen), 도구 지형(Unstructured.io/LlamaParse/Docling/Marker), 메타데이터·구조 보존, 증분 인덱싱. **`RAG/` 폴더 기존 order 1~7을 2~8로 재번호**(Chunking_Strategies·Vector_Storage·Advanced_Retrieval·HyDE·Agentic_RAG·Hybrid_RAG·Multimodal_RAG, KO+EN 14파일 프론트매터만 기계적 수정)

### Loop Engineering — Serving_Engineering 신설 (Runtime_Optimization 분리)

- `Runtime_Optimization.md`(418줄, 위키 전체 최대 분량)를 `Cost_Engineering/` 선례(인덱스+자식, "특수화" 명시)를 따라 분리. 새 서브폴더 `Loop_Engineering/Serving_Engineering/`(KO+EN 8파일):
  - `Serving_Engineering.md`(order:0) — "새 계층이 아니라 Runtime_Optimization의 인프라 층위" 위치 정의, Prefill/Decode 2단계 구조, TTFT/TPOT/Goodput 지표, 엔진 선택 결정표(vLLM/SGLang/TensorRT-LLM/llama.cpp/Ollama/TGI)
  - `Inference_Internals.md`(order:1) — KV Cache 병목, PagedAttention(vLLM), Continuous Batching, Chunked Prefill(SARATHI, arXiv:2308.16369), RadixAttention(SGLang), FlashAttention(arXiv:2205.14135), TensorRT-LLM FP8/NVFP4
  - `Speculative_Decoding.md`(order:2) — 작동 원리, **수락률(acceptance rate)이 성능을 좌우한다**는 관찰, SpecInfer/Medusa/EAGLE/EAGLE-3(arXiv:2503.01840)/n-gram Prompt Lookup 비교표
  - `Distributed_Serving.md`(order:3) — Disaggregated Prefill/Decode(NVIDIA Dynamo/llm-d), KV Cache Transfer 비용, **TP/PP/EP 병렬화**(Megatron-LM/GPipe 신규 인용) 신규 서술, Goodput 스케줄링, 콜드 스타트·멀티 리전
- `Runtime_Optimization.md`(KO+EN) 418→약 150줄로 축소 — Semantic Cache·모델 라우팅 절은 요약+링크로 대체(내용은 삭제 없이 `Semantic_Cache.md`·`Complexity_Aware_Model_Routing.md`로 이관 확인 후 대체), Speculative Decoding·서빙 엔진 내부 절은 전량 `Serving_Engineering/`으로 이관. 배칭/스트리밍/비용 제어 루프는 "애플리케이션 레이어"로 재정의해 유지
- `RL_Environments.md`(KO+EN) — Agentic Environment Engineering 서베이(arXiv:2606.12191)의 Modeling→Synthesis→Evaluation→Application 라이프사이클 프레이밍 절 추가

### 구조적 결함 수정

- `quartz.ts` `FOLDER_ORDER` — `graph_engineering`(8번째 최상위 계층)·`cost_engineering`·`serving_engineering`이 누락되어 기본값(99)으로 폴백, 사이드바 최하단에 정렬되던 버그 수정
- EN `Engineering/` 트리의 `[[AI/sources/...]]` 인용 25건이 EN 대응 문서에서 전부 누락(`en/AI/sources/` 링크 0건)되어 있던 것을 확인 후 13개 파일에 `[[en/AI/sources/...]]` 인용 복원(`LLM_as_a_Judge`·`Observability_and_Tracing`·`Agent_as_a_Judge`·`Guardrail_Engineering`·`Vector_Storage`·`Tool_Use_and_Function_Calling`·`AgentOps`·`Agent_Deployment`·`Agent_Architectures`·`Agent_Core_Pillars`·`Agent_Memory`·`A2A`·`MCP`). `AgentOps.md`(EN)는 인용 복원 과정에서 KO에는 있으나 EN에서 통째로 누락돼 있던 가격·성능 오버헤드 소절과 참고문헌 번호 각주까지 함께 보강
- EN `Agent_Skills_and_Protocols.md`(162→273줄) — KO(293줄) 대비 누락돼 있던 Claude Code Plugins/Skills, Skill Registry, A2UI 멀티플랫폼 렌더러 표, Gemini Enterprise 통합, MCP UI/AG-UI/A2UI 비교, AP2 Mandate 상세·현황 절 보강
- KO/EN `## 관련 개념`/`## Related Concepts` 링크 드리프트 25쌍 중 우선순위 6개 파일(`Autonomous_Systems`·`Multi_Agent_Coordination`·`AgentOps`·`Guardrail_Engineering`·`Agent_Memory`·`Agent_Frameworks`) 동기화. 나머지 19쌍은 이번 스코프 밖으로 유지
- `SCHEMA.md`에 "이중 언어 미러 규칙" 절 신설 — KO/EN 동시 작성, `order:` 동일, `en/` wikilink 접두, 표 안 파이프 이스케이프, 신규 폴더 생성 시 `quartz.ts` `FOLDER_ORDER` 등록 필요성을 명문화(기존에는 `CLAUDE.md`에만 있던 규칙)

### 인덱스 갱신

- `Engineering/index.md`·`AI/index.md`(KO+EN 4파일)에 신규 문서 10개(Prompt_Injection_Defense, Synthetic_Data_and_Curation, Multimodal_Models, Tokenization, Automatic_Prompt_Optimization, Embedding_Models, Document_Ingestion, Serving_Engineering 자식 3개) 전체 등록, Retrieval_Strategies.md 하위 문서 표 갱신
- 적용 제외: KO/EN 링크 드리프트 19쌍, EN `SCHEMA.md`/`log.md` 부재라는 구조적 비대칭(기존에도 스코프 밖으로 유지되던 항목) — 이번에도 그대로 보류

## [2026-09-14] fix | 깨진 링크 83건 복구 + 자기참조 서술 정리 + 위키 린터 도입

- 배경: 직전 `[2026-09-13]` 작업 결과를 사용자가 검토하며 두 가지를 지적. (1) "이 위키에는 ~에 대한 내용이 없다" 같은 **자기참조 서술**이 위키를 처음부터 읽는 독자에게 어색하다, (2) 신규 문서에 **문법이 잘려 링크로 인식조차 안 되는** 것들이 있다. 이어서 "문서만 고치지 말고 편집 지침도 고쳐 재발을 막으라"는 요구가 추가됨.

### 깨진 링크 83건 (두 가지 유형)

- **표 셀 파이프 미이스케이프 54건 / 20파일** — 표 행 안 `[[경로|별칭]]`의 파이프가 셀을 끝내버려 링크가 중간에 잘림. 커밋 `d56ac62`가 고쳤던 것과 **동일한 버그의 3번째 재발**. 44건은 `[2026-09-13]` 세션에 유입, 10건(`Model_Architectures_and_MoE`, `RL_Environments` 각 KO+EN)은 `d56ac62`가 놓친 기존 결함
- **코드 펜스 안 wikilink 29건 / 15파일** — ASCII 다이어그램·체크리스트 블록 안의 `[[...]]`는 렌더링되지 않고 `[[AI/Engineering/...|별칭]]` raw 텍스트로 그대로 노출됨. 4건은 이번 세션 유입, 25건은 그 이전부터 존재. 블록 안에서는 별칭 텍스트만 남기고, 사라진 링크 1건(`Multi_Agent_Coordination` → `Planning_and_Reflection`)은 `## 관련 개념`에 추가해 도달성 유지
- 검증: 빌드된 519개 HTML 전체에서 리터럴 `[[` **0건** 확인(수정 전에는 raw 노출 다수)

### 자기참조·결핍 서술 정리 (7문서 KO+EN)

`Prompt_Injection_Defense`·`Multimodal_Models`·`Tokenization`·`Automatic_Prompt_Optimization`·`Embedding_Models`·`Serving_Engineering`·`Harness_Engineering`의 개요를 **주제 기반 위치 설정**으로 재작성. "이 위키에는 X가 없었다 / 본 문서가 그 공백을 채운다 / 이 챕터의 앞선 6개 문서는 / 418줄이라 분리했다 / A.md가 스스로 정의했듯"을 제거하고, 첫 문장을 "주제가 무엇이고 왜 중요한가"로 시작하도록 변경. 유지한 것: 특정 형제 문서 상호참조, 출처 표기("이 위키의 기존 소스"), Serving Engineering의 "새 계층이 아니라 인프라 층위" 위치 규정과 Harness Engineering의 용어 범위 선언(둘 다 독자에게 실제로 필요한 정보).

### 재발 방지 — `scripts/lint-wiki.mjs` + `npm run lint:wiki` 신설

L1 표 셀 파이프 이스케이프 / L2 dead link / L3 KO·EN 파일 집합 대응 / L4 `order:` 일치 / L5 EN 문서의 `en/` 접두사 / L6 자기참조 서술 / L7 코드 펜스 안 wikilink. 위반 시 파일·행 번호 출력 후 비-0 종료. 일곱 규칙 모두 위반을 주입해 탐지·종료코드를 자가 검증함. `<!-- lint-ignore: L5,L6 -->` 주석으로 예외 표기 가능.

- `CLAUDE.md` 교정 — 기존 wikilink 예시가 **이스케이프 없는 형태**(`[[...|Display Name]]`)만 제시해 표 안 규칙을 가르치지 않고 있었음. 표 안/밖 두 형태 병기, 코드 펜스 금지, 산문 스타일 규칙, 커밋 전 `npm run lint:wiki` 의무를 추가
- `SCHEMA.md` 보강 — "문서 작성 스타일" 절 신설(❌/✅ 예시 + 모범 사례 문서 3개 지목), Lint 절을 L1~L7 표 기반으로 재작성
- **이번 작업의 핵심 교훈**: L1 규칙은 `[2026-09-13]` 세션에 이미 `SCHEMA.md`에 **직접 추가해놓고도 같은 세션에서 54번 위반**했다. `SCHEMA.md`는 에이전트가 찾아 읽어야만 컨텍스트에 들어오는 반면 `CLAUDE.md`는 매 세션 자동 로드된다 — **저작 시점에 필요한 규칙은 자동 로드되는 곳에 두고, 기계적 검증을 붙여야 지켜진다.** 규칙 문장을 늘리는 것만으로는 재발을 막지 못한다.
- 부수 발견: 직전 세션의 링크 검사 스크립트가 `\|`를 `|`로 정규화한 **뒤** 분리해 이스케이프 여부를 구별하지 못했고, 그래서 54건을 전부 정상으로 오판했다. 링크 검사를 즉석에서 짜지 말고 `npm run lint:wiki`를 쓸 것(이 주의사항도 `SCHEMA.md`에 명시).

## [2026-10-04] update | Decision Models (Jev 계열 System One Model)

TypeSafe AI의 Jev(2026-09-15 공개)와 오픈웨이트 재현 흐름(학습형 / logprob wrapper / 고전 zero-shot 분류기 / structured output 라이브러리)을 `Model_Engineering/Decision_Models` 신규 문서(KO+EN, `order: 10`)로 정리.

- **배치 판단**: 핵심 산출물이 "텍스트를 생성하지 않는 판정형 모델 클래스"이고 wrapper도 "LLM을 discriminative 모델로 쓰는 법"이므로 Model Engineering에 단일 허브로 배치. 사용처(Judge·Guardrail·Routing)와 출력 제어(Structured_Output)는 교차참조로 연결. 하위 폴더 분리는 생태계가 안정될 때까지 보류.
- **교차참조 추가(KO+EN)**: `Structured_Output`, `LLM_as_a_Judge`, `Complexity_Aware_Model_Routing`, `Guardrail_Engineering`, `Model_Engineering` 개요 표, 두 `index.md`
- **출처 주의**: 검색 결과 다수가 큐레이션·SEO 성격 사이트라 1차 출처(arXiv:2609.37647, Arize, Glean)만 인용. 벤더 성능 수치는 "자사 보고"로, 오픈 프로젝트 목록은 2026-10 시점 스냅샷으로 명시. 개별 프로젝트 수치는 각 repo 재확인 필요.

## [2026-10-04] update | AI Engineering 최신화 감사 — 공백 3건 추가, 노후 4건 갱신, 허브 1건 삭제

- **방법**: 전체 트리 감사 + 후보 주제 grep(`hallucinat`·`deep research`·`spec-driven` 등 0건 확인 후에만 신규 작성) + 2026년 트렌드 웹 확인. 이미 충분히 다뤄진 주제(Tool Search/Code Mode, reasoning 모델 프롬프팅, LangChain `create_agent`, AGENTS.md)는 제외.
- **신규(KO+EN)**: `Harness_Engineering/Harness_Safety/Hallucination_and_Grounding`(order 12), `Agent_Engineering/Coding_Agents`(order 14), `Agent_Engineering/Deep_Research_Agents`(order 15). Coding_Agents는 5개 문서에 흩어진 코딩 에이전트 서술을 링크로 묶는 허브이며 일반론은 기존 문서에 위임. Anthropic 멀티에이전트 리서치 수치는 "자사 보고"로 명시.
- **갱신**: `LangChain.md` — 1.0 출시 시점 오기 정정(2026 → 2025-10)과 클래스 기반 체인·구 Retriever/Memory의 `langchain-classic` 이관 명시. `Multimodal_RAG.md` — 구세대 모델명(Claude 3.5, Gemini 1.5 등) 나열을 계열 단위 표기로 교체. `Context_Compression.md` — `Lost_in_the_Middle.md`와 중복되던 절을 요약+링크로 축소, Compaction 연결 추가. `Benchmarking.md` — 평가 실행기(lm-evaluation-harness, Inspect AI) 절 추가.
- **삭제**: `Context_Engineering/Memory_and_Semantic_Cache.md`(KO+EN) — 성격이 다른 두 주제를 묶기만 하던 50줄 허브. 인바운드 링크 14곳을 `LLM_Memory`/`Semantic_Cache`로 직접 연결하거나 제거. 허브의 Memory vs Semantic Cache 비교표는 이관하지 않음(두 하위 문서 각각이 목적·범위를 서술).
- **연동**: 두 `index.md`·`Harness_Engineering.md`·`Agent_Engineering.md` 등록, 8개 문서에 신규 문서 역링크 추가. 코드 예제의 `gpt-4o` 등 모델 ID는 동작 예시이므로 변경하지 않음.
- **검증**: `npm run lint:wiki` 0건. 신규 3개 문서의 KO/EN 링크 수·출처 수 일치 확인.

## [2026-10-04] restructure | Agent_Engineering 하위 문서를 기법 / 인프라 / 적용 사례 3개 폴더로 분류

- **분류 기준**: 어떤 에이전트에도 재사용되는 설계 요소는 `Agent_Techniques/`(Anthropic_Workflow_Patterns, Planning_and_Reflection, Agent_Memory, Multi_Agent_Coordination, Agent_Skills_and_Protocols+MCP/A2A/AG_UI), 만들고 배포하고 관측하는 기반은 `Agent_Infrastructure/`(Agent_Frameworks, Agent_Deployment, AgentOps, Eval_Driven_Development_and_Agent_Workbench), 특정 도메인에서 둘이 조합된 시스템 유형은 `Agent_Applications/`(Coding_Agents, Deep_Research_Agents, Computer_Use_and_Voice_Agents, Autonomous_Systems). Core_Pillars·Architectures는 기초로 최상위 유지.
- **변경**: KO+EN 모두 `git mv`로 이동, 카테고리 hub 3개(`Agent_Techniques.md` 등, order 0) 신설, `Agent_Engineering.md` 표를 4개 섹션으로 재구성, 폴더 내 `order:` 재번호, `quartz.ts` FOLDER_ORDER에 3개 폴더 추가. wikilink 114개 파일 일괄 경로 치환.
- **부수 정정**: EN `Agent_Engineering.md`에 누락돼 있던 Coding_Agents·Deep_Research_Agents·Eval_Driven 행을 KO와 맞춤.
- **영향**: Quartz URL이 바뀌어 기존 deep link는 리다이렉트 없이 깨짐.
- **검증**: `npm run lint:wiki` 0건.

## [2026-10-04] lint | KO/EN 구조 parity 검사(L8·L9) 추가

- **변경**: `scripts/lint-wiki.mjs`에 L8(heading 레벨 시퀀스 KO/EN 일치)·L9(wikilink 대상 집합 KO/EN 일치) 추가. Claude Code Stop hook(`.claude/settings.json`), git pre-commit(`scripts/hooks/`, `npm prepare`로 설치), CI(`deploy.yml`)에서 `lint:wiki` 자동 실행.
- **정리**: 기존 드리프트 35건 해소 — EN에 누락돼 있던 섹션(Autonomous_Systems 5개, Multi_Agent_Coordination 5개, MCP 3개, AG_UI 3개, Agent_Memory 3개 등)을 KO 기준으로 번역해 추가, KO의 자기 링크 2건 제거, `AgentOps.md` KO에 누락된 역할 섹션 추가, `index.md` EN에 Sources 섹션 추가.
- **검증**: `npm run lint:wiki` 0건.

## [2026-10-04] restructure | Harness_Engineering 하위 문서를 안전 / 평가·관찰 / 정렬·거버넌스 3개 폴더로 분류

- **분류 기준**: 허브 정의(Guardrails + Evaluation + Observability)를 따라 기능 축으로 분류. 출력 방어는 `Harness_Safety/`(Guardrail_Engineering, Prompt_Injection_Defense, Red_Teaming, Hallucination_and_Grounding), 품질 측정·운영 관찰은 `Harness_Evaluation/`(LLM_as_a_Judge, Agent_as_a_Judge, Benchmarking, Human_Evaluation, Observability_and_Tracing — 관찰을 프로덕션 온라인 평가로 보고 합침), 모델 수준 위험 연구·제도화는 `Alignment_and_Governance/`(Alignment_Research, Mechanistic_Interpretability, AI_Governance_and_Compliance). Agent_Engineering의 기법/적용 사례 축은 Harness 문서에 맞지 않아 채택하지 않음.
- **변경**: KO+EN `git mv` 이동, 카테고리 hub 3개(order 0) 신설, `Harness_Engineering.md` 하위 문서 표를 3섹션으로 재구성, 폴더 내 `order:` 재번호, `quartz.ts` FOLDER_ORDER에 3개 폴더 추가, `Engineering/index.md`(KO+EN) Harness 절을 3그룹으로 재편. wikilink 115개 파일 경로 치환(`AI/index.md` 표시 alias는 기존 짧은 형태 유지).
- **영향**: Quartz URL이 바뀌어 기존 deep link는 리다이렉트 없이 깨짐.
- **검증**: `npm run lint:wiki` 0건.

## [2026-10-06] update | Decision_Models에 AnyJev 반영

- **변경**: 구현 접근 표 Logprob wrapper 행에 AnyJev 추가, Logprob wrapper 한계 단락 뒤에 AnyJev의 L0/L1/L2 요약(cyclic shift·prior correction·temperature·closed-form linear head)과 상용 API 제약 추가, Calibration에 coverage@risk 항목, 출처에 AnyJev repo 추가. 별도 섹션·문서는 만들지 않음.

## [2026-10-06] lint | 외부 링크 검사(L10·L11) 추가

- **변경**: `scripts/lint-wiki.mjs`에 L10(KO/EN 외부 링크 URL 집합 일치)·L11(markdown 링크 대상 괄호 미닫힘) 추가. 둘 다 코드 블록·inline code를 제외한 사본을 읽어 예시 코드 오탐을 막는다. 계기: 번역 스크립트가 `Jev_(AI_model)` URL의 `)`를 빠뜨렸는데 기존 lint가 못 잡음.
- **정리**: L10이 찾은 기존 드리프트 17건 해소 — EN 문서 17개에 누락돼 있던 출처 32줄(+ Agent_as_a_Judge 본문 GitHub 링크 1줄)을 KO 기준으로 번역해 추가.
- **검증**: 깨진 URL·inline code·코드 블록·title 링크·괄호 URL 케이스로 오탐/미탐 확인, `npm run lint:wiki` 0건.

## [2026-10-09] create | Multimodal_Embeddings 신설 + Embedding_Models 보강

- **신규**: `Retrieval_Strategies/Multimodal_Embeddings.md`(order 6) — CLIP/SigLIP/ImageBind 정렬 학습, dual-encoder·VLM 기반 단일 임베더·multi-vector 구조 분류, modality gap, 모델 비교(EmbeddingGemma 2, Gemini Embedding 2, Qwen3-VL-Embedding, Voyage Multimodal 3.5, Cohere Embed v4, jina-embeddings-v5-omni 등), MMEB/ViDoRe/MAEB 평가.
- **보강**: `Embedding_Models.md` — InfoNCE 학습 원리, LLM 기반 임베더와 instruction prefix, BGE-M3·SPLADE 통합 모델, 임베딩 양자화(int8/binary), 대표 모델 표(2026-10 기준), 모델 버전 고정·재임베딩 운영.
- **링크**: `Retrieval_Strategies.md`, `Multimodal_RAG.md`, `Multimodal_Models.md`, `Engineering/index.md`, `AI/index.md`에 신규 문서 연결.
- **출처 한계**: 2026년 모델 수치는 벤더 블로그·논문 보고값이고 집계 사이트 순위가 엇갈려 순위는 기재하지 않음.

## [2026-10-10] restructure | Model_Engineering 하위 문서를 모델 유형 / 학습·조정 / 아키텍처·효율 3개 폴더로 분류 + Embedding 문서 이관 + Large_Language_Models 신설

- **분류 기준**: 출력 형태(토큰/벡터/판정)로 모델을 구분하는 축을 `Model_Types/`(Large_Language_Models, Multimodal_Models, Embedding_Models, Multimodal_Embeddings, Decision_Models), 가중치를 만들고 바꾸는 방법 축을 `Training_and_Tuning/`(Pre-training_and_Continual_Learning, Full_Fine-Tuning, PEFT_LoRA_QLoRA, Model_Distillation, Synthetic_Data_and_Curation), 구조·효율 선택 축을 `Architecture_and_Efficiency/`(Tokenization, Model_Architectures_and_MoE, Quantization)로 분류. `Embedding_Models`·`Multimodal_Embeddings`는 "임베딩 모델 자체의 아키텍처"를 다루며 Retrieval_Strategies의 다른 문서(파이프라인 활용)와 성격이 달라 Model_Types로 이관.
- **변경**: KO+EN `git mv`로 13개 문서 이동, 카테고리 hub 3개(order 0) 신설, `Model_Engineering.md` 하위 문서 표·mermaid를 3섹션으로 재구성, 폴더 내 `order:` 재번호, `quartz.ts` FOLDER_ORDER에 3개 폴더 추가, `Retrieval_Strategies.md`의 "공통 인프라" 표 행 제거(산문 포인터로 대체), `Engineering/index.md`·`AI/index.md`(KO+EN) Model Engineering 절을 3그룹으로 재편. 영향받는 위키링크 전체 경로 치환.
- **신규**: `Model_Types/Large_Language_Models.md` — decoder-only Transformer 개관, base/instruct/reasoning 단계 구분, open-weight vs closed API. `Multimodal_Models.md`·`Decision_Models.md` 경계 정리 표에 대칭 행 추가.
- **영향**: Quartz URL이 바뀌어 기존 deep link는 리다이렉트 없이 깨짐.
- **검증**: `npm run lint:wiki` 0건.

## [2026-10-10] update | Decision_Models에 OpenAI Decisions API · Microsoft-Decision-1 반영

- **신규 섹션**: `Decision_Models.md`에 "프런티어 랩의 진입" — Jev / OpenAI Decisions API(`gpt-6-luna`, 2026-10-06 public beta) / Microsoft-Decision-1(Qwen3.5-9B post-training, 2026-10-09 Foundry) 비교 표, 각 API 특징(`confidence` 산출 미공개, `refusal`, 이미지 입력, 가격), BANKING77 독립 비교(ECE는 Decisions, Brier는 Jev 우위).
- **보강**: 구현 접근 표 학습형 행에 Microsoft-Decision-1, 사용 패턴 라우팅 항목에 에이전트 통제·음성 연동, 출처 5건.
- **요약 줄**: `Model_Types.md`, `Model_Engineering.md`, `Engineering/index.md` 설명 갱신.
- **출처 한계**: 속도·비용 수치는 벤더 자사 측정, BANKING77 비교는 단일 샘플·beta 기준.

## [2026-10-31] update | AI Engineering 최신화 — 신규 3건, 갱신 6건

- **방법**: 전체 트리 키워드 커버리지 grep + 2026-10 뉴스·arXiv 검색. 집계·digest 사이트는 후보 발굴에만 쓰고, 기재 내용은 1차 출처(공식 블로그·release notes·arXiv abstract·로펌/CSA 해설)로 재확인한 것만 넣음.
- **신규(KO+EN)**: `Agent_Infrastructure/Agent_Sandboxes`(order 5) — 격리 스펙트럼, 관리형 sandbox·Kubernetes agent-sandbox, egress·자격 증명 주입. `Agent_Applications/Background_Agents`(order 5) — 위임형/병렬형/선제형, Claude Duet 설계 선택, GPT-6 Pro parallel agents. `Loop_Engineering/Self_Evolving_Harnesses`(order 6) — AHE·HarnessEvolve·RRSI·MOSS와 비판적 결과(2605.30621, SEAGym, EvoHarnessBench).
- **갱신**: `MCP` — 2026-07-28 spec(stateless core, MRTR, extensions, deprecation 정책, 인가 강화)을 새 절로 추가하고 Transports·Sampling·Roots·Tasks·MCP Apps·OAuth 절 보정. `AI_Governance_and_Compliance` — EU AI Act 시행 일정 + Digital Omnibus(Regulation (EU) 2026/1744). `Agent_Deployment` — 신원→인가 소절(JIT/ZSP, NIST NCCoE concept paper). `Autonomous_Systems` — 정지·인터럽트 준수 연구. `Alignment_Research` — Multi-Agent Collusion 절. `Distributed_Serving` — KV 커넥터·분리 판단 기준·vLLM 2026-09 실측.
- **연동**: 허브 3개·`Agent_Engineering.md`·두 `index.md` 등록, Guardrail_Engineering·Coding_Agents·Continuous_Optimization·Automatic_Prompt_Optimization·Harness_Engineering·MCP·Multi_Agent_Coordination 역링크.
- **보류/제외**: AP2/ACP 상태 변화(FIDO 이관 등)는 2차 출처끼리 상충해 보류. 프런티어 모델 스냅샷(GPT-6.x, Gemini 4, Claude 5.x, DeepSeek V4)은 집계 사이트끼리 이름·날짜가 엇갈려 제외. "모델당 GPU 8장 미만이면 분리 불필요" 경험칙은 1차 출처(vLLM 블로그)에 없어 제외.

## [2026-11-01] update | 핵심 9개 문서의 실무 참고서 품질 정비

- **범위(KO+EN)**: LangChain, LangGraph, Tool_Use_and_Function_Calling, Structured_Output, LLM_Memory, Agent_Memory, Full_Fine-Tuning, Continuous_Optimization, Automatic_Prompt_Optimization. 상위 hub·index와 Cost_Engineering·Decision_Models·RL_Environments의 요약 및 경계 설명도 동기화.
- **내용**: LangChain v1/legacy 경계와 실행 가능한 LCEL·StateGraph 예제, Responses tool loop와 권한·idempotency 계약, JSON/schema/의미 검증의 분리, Memory 분류와 lifecycle, GRPO의 기원·reward 정규화, prompt 최적화와 학습·운영 루프의 역할을 정리. 근거 없는 일반화·성능 수치를 줄이고 공식 문서·논문의 적용 조건을 명시.
- **예제 검증**: Python 3.12, langchain 1.4.7, langgraph 1.2.19, openai 2.54.0, pydantic 2.14.2, scipy 1.18.1, dspy 3.4.1에서 KO·EN 각각 19개 검증 통과. A/B 평균 비교·동률·표본 부족·NaN·분산 0 회귀 케이스, 로컬 예제 실행, SDK request/response mock, tool 오류·반복 상한, DSPy 설정 검증 포함. 실제 유료 provider 호출·optimizer 학습은 실행하지 않았으며 문서에도 구분해 표시.
- **번역**: 로컬 LLM으로 변경 섹션을 번역한 뒤 의미·용어·코드를 검토. placeholder/줄 수 검증 실패로 파일 저장이 중단된 부분은 변경 섹션만 수동 보완. 번역에서 누락된 코드·docstring·Mermaid node를 수정. 번역 도구 자체는 변경하지 않음.
- **검토·검증**: 독립 리뷰에서 출처 연도와 학습 objective/algorithm/reward 요약 표현을 보정. `npm run lint:wiki`, 저장소 테스트 109건, Quartz build 및 브라우저의 표·코드·Mermaid 렌더링 확인.
- **후속 범위**: 나머지 Engineering 문서의 출처·예제는 별도 감사 대상으로 유지. Agent_Memory의 기존 Voyager SkillLibrary는 저장 구조를 설명하는 pseudocode로서, 영속 storage 구현 검증까지 포함하지 않음.

## [2026-11-15] update | 전체 위키 감사 — 구버전/결함 정리, 기존 10개 문서 최신화, 신규 3개 문서 추가

- **Track 1 (구버전 코드·무관 섹션 삭제 및 구조/링크 정합성)**:
  - `Semantic_Cache.md` — 분리 잔재(`Enterprise Knowledge Base와의 연계`)·미인용 출처 삭제, OpenAI SDK v0.x→v1+ 교체, Cache Poisoning/권한 격리 주의사항 추가.
  - `Context_Compression.md`, `Chunking_Strategies.md`, `Vector_Storage.md`, `HyDE.md`, `Advanced_Retrieval.md`, `SQL_RAG.md` — `langchain.chains`/`langchain.memory`/`langchain.vectorstores`/`auto_gptq`/`llm.generate()` 등 레거시·의사코드 스니펫을 최신 SDK(`langchain_text_splitters`, `langchain_chroma`, `langchain_community`, OpenAI Responses API, `llmcompressor`)로 교체하고 잘못된 arXiv ID(`2406.00456`)·저품질 SEO 출처 제거.
  - `RAG.md` 누락 자식(`Document_Ingestion`)·상대경로 별칭(`../../Context_Engineering/...`) 수정, `AI/index.md` 누락(`Large_Language_Models`) 등록, `Engineering/index.md` Agent Engineering 3서브폴더 그룹화, `Model_Architectures_and_MoE.md`·`Production_Operations.md`의 `Runtime_Optimization`→`Serving_Engineering` 링크 오기 정정, `sources/` 8개 문서 및 `Observability_and_Tracing.md`·`AgentOps.md` 자기 링크·중복 링크 제거.
  - `scripts/lint-wiki.mjs`에 **L13** 규칙(자기 링크, `관련 개념` 내 중복 링크, 별칭 내 `../` 잔재 검출) 추가.
- **Track 2 (기존 10개 문서 2025~2026 최신화)**:
  - Model: `Quantization.md`(FP8/MXFP4/NVFP4, KV Cache 양자화, BitNet b1.58), `PEFT_LoRA_QLoRA.md`(`all-linear`, DoRA/rsLoRA/GaLore, Multi-LoRA 서빙), `Model_Distillation.md`(On-Policy GKD, Context Distillation, ToS 제약), `Model_Architectures_and_MoE.md`(Hybrid SSM/Mamba-2·Linear Attention).
  - Context: `Chunking_Strategies.md`(Late Chunking), `Vector_Storage.md`(DiskANN/Vamana, SQ8/PQ/BQ 양자화, LanceDB/Turbopuffer), `NL2SQL.md`·`SQL_RAG.md`(Semantic Layer/Text-to-Metric 연동).
  - Harness·Agent: `Observability_and_Tracing.md`(OTel `gen_ai.*` Semantic Conventions, OpenInference, Langfuse v3), `Computer_Use_and_Voice_Agents.md`(Cascaded vs Native Speech-to-Speech 비교).
- **Track 3 (신규 3개 문서)**:
  - `Prompt_Engineering/Test_Time_Compute_Scaling.md` (order 8) — Parallel/Sequential/Search 스케일링, ORM vs PRM, Budget Forcing, Compute-Optimal 배분.
  - `Model_Engineering/Training_and_Tuning/Model_Merging.md` (order 6) — Model Soups/SLERP/Task Arithmetic/TIES/DARE/Evolutionary Merge, MergeKit.
  - `Loop_Engineering/Serving_Engineering/Constrained_Decoding.md` (order 4) — FSM/PDA 로짓 마스킹, 어휘 인덱싱, Jump-Forward, Outlines/XGrammar/llguidance.
- **검증**: `npm run translate:wiki -- --changed` + EN 리뷰, `npm run lint:wiki` (L1~L13 위반 0건), `npm run build` 통과.

## [2026-11-22] update | 2026-11 트렌드 반영 — 신규 4건, 갱신 4건

- **방법**: 키워드 커버리지 grep으로 0~1건인 주제를 고른 뒤 2026-11 뉴스·arXiv 검색. 집계·digest 사이트는 후보 발굴에만 쓰고, 본문은 1차 출처(AWS What's New, Google Developers Blog, GTIG 블로그, Linux Foundation, 프로토콜 저장소·사이트, arXiv abstract, DARPA, Microsoft Learn, LangChain 블로그)로 확인한 것만 기재.
- **신규(KO+EN)**: `Agent_Applications/Agentic_Commerce`(order 6), `Agent_Applications/Security_Agents`(order 7), `Architecture_and_Efficiency/Diffusion_Language_Models`(order 4), `Serving_Engineering/On_Device_Inference`(order 5).
- **갱신**: `Agent_Memory`(Memory Poisoning, Weight Memory), `Coding_Agents`(Spec-driven 확장, 병렬 오케스트레이션), `Agent_Deployment`(Tool Gateway, Entra Agent ID), `Agent_Skills_and_Protocols`(AP2 현황, 커머스 계층 연결).
- **연동**: 허브(Agent_Applications, Agent_Engineering, Architecture_and_Efficiency, Model_Engineering, Serving_Engineering), 두 `index.md`, Model_Architectures_and_MoE·Quantization·Prompt_Injection_Defense·Red_Teaming 역링크.
- **보류/제외**: Amazon Threat Intelligence의 Cairn/MONAI Label zero-day 공개, Meta의 Conductor 인수, Google "Mirror Dimension" 시뮬레이션 웹, Microsoft Foundry의 "에이전트를 M365 구성원으로 provisioning" 발표, Sierra Personal Agent Protocol, Apple "Core AI", XBOW HackerOne 1위는 1차 출처 미확인으로 제외. Mercury 2 처리량 수치(원문 paywall), AP2 v0.2·FIDO 이관 날짜, MPP 출시일, AWS Marketplace x402 블로그 게시일은 확인되지 않아 날짜·수치를 쓰지 않음. Kiro가 Amazon Q Developer를 대체했다는 주장은 마이그레이션 문서가 대체로 명시하지 않아 제외. GTIG 보고 날짜는 CSA 노트(11-16)와 원문(11-17)이 달라 원문 기준.

## [2026-11-29] update | AI Engineering 최신화 + 전체 정리 — 신규 2건, 보강 10여 건, 대형 문서 축약, 2026-11-22 작업과 병합

- **방법**: (1) 구조·중복·오류 감사(대형 12개 문서, 문서 간 중복, L6 자기참조, 구형 API), (2) 2026-08~11 트렌드 조사. 기재 내용은 1차 출처(공식 블로그·arXiv abstract·표준 기관 발표)로 재확인한 것만 넣음. 로컬 번역 LLM(`.env`의 `WIKI_LLM_MODEL`)이 서버에 로드돼 있지 않아(translate:wiki 종료 코드 3) EN 문서는 전부 수동 작성.
- **신규(KO+EN)**: `Training_and_Tuning/Reward_Models_and_Verifiers`(order 7), `Agent_Skills_and_Protocols/A2UI`(order 4, 기존 A2UI 절 분리). 새 폴더 없음 → `quartz.ts` 변경 없음.
- **병합**: 이 세션은 로컬 main(34d068c)에서 시작해 원격의 2026-11-22 커밋(726c01b: Agentic_Commerce·Security_Agents·Diffusion_Language_Models·On_Device_Inference 신규 등)을 모른 채 같은 주제의 문서를 작성했다. push 전 병합하면서 이미 배포된 URL을 유지하기 위해 원격 문서를 기준으로 삼고 이 세션의 중복 문서(`Agent_Skills_and_Protocols/Agentic_Commerce`, `Model_Types/Diffusion_Language_Models`)는 삭제, 고유 내용(Verifiable Intent·FIDO WG, AR→dLLM 전환·uniform state diffusion, LiteRT-LM·Apple Foundation Models·온디바이스 에이전트)만 원격 문서에 합쳤다. 같은 경로로 겹친 On_Device_Inference도 원격 본문 + 플랫폼 런타임 절로 병합. 원격의 Agent_Memory(Memory Poisoning·Weight Memory)·Agent_Deployment(Tool Gateway·Entra Agent ID) 추가분은 이 세션의 재작성본 위에 다시 반영.
- **오류 정정**: Red_Teaming의 OWASP LLM Top 10(2023 v1.1 항목을 2025로 표기) → 2025 목록, ALERT 출처(Bianchi/이탈리아어 → Tedeschi et al. 2404.08676), SKILL.md를 JSON으로 설명한 부분 재작성, Plan-and-Solve 저자(Wei → Wang), 존재하지 않는 `langgraph_prebuilt` import, `create_react_agent` 예제 4곳 → `create_agent`, MCP 문서 내 현행/폐기 기능 모순, System Prompting의 role 효과 모순, AG-UI 현황 날짜 모순, 캘리포니아 SB 1047 → SB 53.
- **보강**: OWASP Agentic Top 10(Red_Teaming), 에이전트 신원 표준(Agent_Deployment), 에이전트 브라우저 SOP 우회(Prompt_Injection_Defense), CoT Monitorability(Alignment_Research), MLA/NSA/DSA(Model_Architectures_and_MoE), 메모리 벤치마크(Agent_Memory), DAPO·GSPO·비동기 RL(Full_Fine-Tuning), GDPval(Benchmarking), Instruction Hierarchy(System_and_Role_Prompting), Agent Skills AAIF 기증, Coding/Deep_Research_Agents 역할 절.
- **정리·축약**: Google 관리형 플랫폼(Runtime/Memory Bank/Gateway/Registry/Identity/Simulation/Optimizer) 설명을 Agent_Deployment로 일원화하고 Agent_Core_Pillars·Agent_Architectures·MCP·Guardrail_Engineering·Red_Teaming·Observability_and_Tracing·Agent_as_a_Judge·Human_in_the_Loop의 반복 설명과 실존 불확실한 `google.adk.*` 코드 제거. AG_UI·Guardrail_Engineering·Observability_and_Tracing·Tool_Use·Advanced_Retrieval·AgentOps·Runtime_Optimization·Open_Knowledge_Format·Agent_Memory·System_and_Role_Prompting·Agent_Architectures 축약. Graph_Engineering 허브 축소(명칭 논증 정리, 챕터 구조는 유지). 워터마킹·차등 프라이버시·공정성 절은 AI_Governance_and_Compliance로 이동. 헤딩의 `*(2026년 5월)*` 태그 삭제, `## 참고 문헌`/`## References` → `## 출처`/`## Sources` 통일, 코드 예제의 하드코딩 `gpt-4o*` → `OPENAI_MODEL` 환경 변수, 2024 GPT-4 Turbo 단가 계산 제거.
- **예제 검증**: scratch venv(Python 3.14, langchain 1.5.2, langgraph 1.2.24, mcp 2.3.0, ag-ui-protocol, langfuse 5.2.0, cohere 7.3.2)에서 Plan-and-Execute 그래프, sub-agent-as-tool `create_agent`, LangGraph interrupt/resume HITL, AG-UI 이벤트 인코딩, `MCPServer` tool/resource 등록, Langfuse `@observe`를 stub 모델로 실행 확인. 유료 API 호출 없음. 전체 KO/EN `python` 코드 블록 `ast.parse` 통과(수식 의사코드 3곳은 `text` 펜스로 변경).
- **보류/미확인**: Mercury 3(2026-10, 2차 출처만), Black Hat 2026 브라우저 에이전트 발표, WWDC 2026 온디바이스 모델 사양, DeepSeek V4, Rubric-ARM·QUBRIC·COPC·ADIndex·SAO·VCPO 등 abstract 미확인 arXiv ID, World models(Genie 3), TRM은 기재하지 않음. DiffusionGemma 처리량 수치(~1,500 tok/s)는 1차 출처에서 확인하지 못해 제외.
- **검증**: `npm run lint:wiki` 위반 0건, 저장소 테스트·Quartz build는 커밋 전 실행(아래 커밋 참조).

## [2026-12-12] update | AI Engineering 구조 정비 및 2026년 하반기 트렌드 반영 — 신규 4건, 분리 1건, 통합·삭제 1건, 보강 12건

- **방법**: 전체 127개 Engineering 문서 구조·링크·순서·노후도 전수 감사 + 2026년 하반기 트렌드 1차 출처(arXiv 논문·공식 문서) 교차 검증. 로컬 번역 LLM(`WIKI_LLM_MODEL`) 미로드 상태(`translate:wiki --check` 종료 코드 3)이므로 KO·EN 문서를 전수 동시 작성.
- **신규(KO+EN)**:
  - `Agent_Engineering/Agent_Infrastructure/Durable_Execution`(order 6) — 저널링·리플레이·메모이제이션·zero-resource 대기, Temporal·Restate·DBOS·Inngest 비교.
  - `Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval`(order 5) — `ripgrep`·`glob`·AST/LSP 기반 라이브 파일시스템 능동 탐색, 빈 결과 신뢰 원칙, Vector RAG·Agentic Search·Compiled Knowledge(LLM Wiki/OKF) 비교.
  - `Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training`(order 5) — TTT(arXiv:2407.04620)·In-Place TTT(arXiv:2604.06169), Google Titans(arXiv:2501.00663)·MIRAS(arXiv:2504.13173), DeepSeek Engram(arXiv:2601.07372).
  - `Model_Engineering/Model_Types/World_Models_and_VLA`(order 6) — VLA → World Action Models(Cascaded/Joint WAM), OpenVLA(arXiv:2406.09246)·OpenVLA-OFT(arXiv:2502.19645)·$\pi_0$/$\pi_{0.5}$·NVIDIA Cosmos(arXiv:2501.03575, 2503.15558, 2606.02800)·Gemini Robotics.
- **구조 정비·통합·분리(KO+EN)**:
  - `quartz.ts` `FOLDER_ORDER` 충돌 해소(`retrieval_strategies: 7`, `cost_engineering: 7`, `serving_engineering: 8`, 단일 파일 폴더 키 `nl2sql`/`sql_rag` 제거) 및 `Context_Engineering/` 파일 `order: 1..6` 재번호.
  - `Retrieval_Strategies/NL2SQL/NL2SQL.md`·`SQL_RAG/SQL_RAG.md` 단일 파일 폴더를 `Retrieval_Strategies/` 직속(`order: 3, 4`)으로 평탄화하고 18개 파일의 링크 치환.
  - `RAG/HyDE.md` 삭제 후 `RAG/Advanced_Retrieval.md`의 Query Transformation 절로 통합(인바운드 링크 14건 정리, `RAG/` `order:` 재번호).
  - `Agent_Applications/Computer_Use_and_Voice_Agents.md` 삭제 후 `Computer_Use_Agents.md`(order 3)·`Voice_Agents.md`(order 4)로 분리(인바운드 링크 26건 문맥별 치환, `Agent_Applications/` `order:` 재번호).
  - `Engineering/index.md` 및 카테고리 허브 8곳의 잔여 시점 배지(`*(신규)*`, `*(2026년 5월)*` 등) 일괄 정리.
- **보강·다이어트(KO+EN)**: `Model_Architectures_and_MoE`(CSA/mHC arXiv:2512.24880), `Test_Time_Compute_Scaling`(Latent Reasoning / Coconut arXiv:2412.06769), `Agentic_Context_Management`(RLMs arXiv:2512.24601), `Agent_Frameworks`(Microsoft Agent Framework 1.0 승격, Pydantic AI·Vercel AI SDK·Spring AI·Dapr Agents), `A2A`(AAIF 2계층·IBM ACP 통합·클라우드 GA), `Lost_in_the_Middle`·`Benchmarking`(구형 모델 점수 정리 + RULER arXiv:2404.06654·NoLiMa arXiv:2502.05167), `Distributed_Serving`(계층형 KV 오프로딩·SGLang `HiCache`), `Retrieval_Strategies`(5번째 검색 전략 편입), `Flow_Engineering`·`Linear_Flow`(Workflow vs Graph 프레임 현대화), `Coding_Agents`(Durable Execution·Agentic Search 연결), `Tool_Use_and_Function_Calling`(314→235줄 다이어트 및 미검증 ADK 스니펫 제거).
- **검증**: `npm run lint:wiki`, `npm run check`, `npm test`, `npm run build`, 전체 Python 코드 블록 `ast.parse` 통과 확인.

## [2026-12-20] restructure+update | 8계층 재정의, 사실 정정, 중복 정리, 신규 문서, 최신화

- **방법**: 브랜치 `restructure/2026-12-layers`에서 Phase 1(사실 정정) → Phase 2(순수 구조 이동·링크 치환·리다이렉트 aliases) → Phase 3(허브 재작성·흡수 삭제·`AGENTS.md` 일원화·공통 턴 종료 lint 게이트) → Phase 4(중복 정리) → Phase 5(1차 출처 검증 기반 최신화) → Phase 6(신규 문서) → Phase 7(마무리·검증) 순으로 수행. 로컬 LLM 번역 서버 미가동(`translate:wiki --check` exit 3)으로 EN 문서는 직접 작성·검토.
- **계층 재정의(KO+EN)**: Model · Prompt · Context · Agent · Harness(실행 스캐폴드) · Assurance(안전·평가·거버넌스) · Operations(LLMOps·서빙·비용) · Loop(개선 루프). `Flow_Engineering`·`Graph_Engineering`·`Agent_Infrastructure`·`Harness_Safety`·`Harness_Evaluation` 폴더를 재편하고 `Reasoning_and_RL`·`Operations_Engineering`·`Agent_Frameworks` 폴더를 신설.
- **삭제·흡수**: `Flow_Engineering` 허브 3개 → `Agent_Architectures`, `Cyclic_Flows` → `Workflow_Patterns`, `Graph_Engineering` → `Multi_Agent_Topology`, `Agent_Infrastructure` → `Agent_Frameworks`, `SQL_RAG` → `NL2SQL` + `Hybrid_RAG`, `Eval_Driven_Development_and_Agent_Workbench` → `Agent_Workbench` + `Eval_Driven_Development`.
- **리다이렉트 한계**: 이동·삭제된 문서는 KO/EN `aliases:`로 구 URL 리다이렉트를 유지. Quartz 자동 생성 폴더 index URL과 구 경로를 새 의미로 재사용하는 `harness_engineering/harness_engineering`은 alias 대상에서 제외하고 새 허브 상단 안내로 연결.
- **신규 문서(KO+EN)**: `RL_Training`, `Permissions_and_Hooks`, `Eval_Driven_Development`, `Eval_Validity_and_Benchmark_Auditing`, `Hardware_and_Accelerators` + `Retrieval_Strategies` 내 Long-context vs RAG 절, `Agent_Memory` 내 Provider memory 기능 절.
- **지침 일원화 및 턴 종료 lint 게이트**: 루트 `CLAUDE.md`를 `AGENTS.md`로 합치고 삭제, 공용 스크립트 `scripts/hooks/agent-stop-lint.sh` + Claude Code(`.claude/settings.json`)·Codex(`.codex/hooks.json`, 로컬 untracked)·OpenCode(`.opencode/plugins/wiki-lint`) 연동. Codex Stop hook은 인위적 L1 위반 주입 테스트에서 위반 수정 후 `npm run lint:wiki` 0건 통과 확인.
- **최신화(1차 출처 확인 완료)**: `Model_Architectures_and_MoE`(Kimi K3 `2607.24653`, DeepSeek-V4.1-Flash `2609.19969`), `Quantization`(NVFP4 학습 `2610.24343`), `Diffusion_Language_Models`(Clover `2611.24636`), `Vector_Storage`(Amazon S3 Vectors GA 2025-12-02), `Advanced_Retrieval`(Cohere Rerank 4, Voyage rerank-3, Jina Reranker v3/v3.5), `Background_Agents`(Meta Muse·OpenAI Dots·Claude Duet 3제품 비교), `Computer_Use_Agents`(OSWorld 2.0 `2606.29537`), `Observability_and_Tracing`(OTel `semantic-conventions-genai` v1.42.0), `LLM_as_a_Judge`(RuVerBench `2606.29920`), `Prompt_Injection_Defense`(adaptive evaluation `2606.26479`), `Speculative_Decoding`(DFlash `2602.06036`, DSpark `2607.05147`), `Production_Operations`(FOCUS 1.5 AI 과금 2026-12-03 비준).
- **보류(1차 출처 재확인 대기)**: 미검증 하반기 벤더 세부 수치(`TGI` 상태, `LangChain`/`LangGraph` 정확한 패치·레거시 종료일, `Millie 2`/`LFM3`, `AI_Governance_and_Compliance` 세부 행정명령/주법 일정 등)는 추측 기재를 피하고 다음 주기로 보류.

## [2026-12-21] structure | 한국어 트리를 wiki/ko/로 이전, 홈 랜딩·언어 전환·번역/lint 루트 일반화

- `wiki/AI` → `wiki/ko/AI` (git mv), 링크는 `[[ko/AI/…]]`로 치환. 옛 한국어 URL은 aliases로 연결(meta refresh redirect).
- 루트 `wiki/index.md`를 언어 선택 랜딩으로 교체, 두 홈(`ko/index`, `en/index`)은 title 기반 표시명으로 정리.
- 번역·lint 스크립트의 루트를 `wiki/ko`·`wiki/en`으로 일반화, 언어 전환 스위치를 `ko/`↔`en/` 대응으로 변경.

## [2026-12-21] ingest | Agentic Software Engineering 1차(1·3·4·5장, Tool_Reference SDD_Tools)

- Kaggle 5-Day Vibe Coding Day 1–5 백서 요약 5편과 SDD Tools 1차 자료 노트 추가. 기존 자료 12편에 자료 유형·관련 분야 메타데이터 추가.
- Spec Kit·OpenSpec은 LLM 없이 init과 샘플 change의 validate·archive를 임시 디렉터리에서 실행해 확인. Kiro는 공식 문서 기준, 직접 미실행.
- 로컬 번역 모델이 긴 섹션에서 timeout되어 6편의 EN 미러는 수작업으로 작성하고 lint로 대응을 확인.

## [2026-12-21] ingest | Agentic Software Engineering 2차 (2·5·6·7장, Coding_Agent_Tools, 문헌·실증·사례 자료)

- 2·5·6·7장의 허브와 하위 문서, Agentic_TDD·Refactoring·Change_Security 문서, Coding_Agent_Tools 폴더와 제품 페이지 5편, 문헌·실증·사례 자료 노트 5편을 추가했다. 장별 KO·EN 본문은 서브에이전트가 작성했다.
- 긴 섹션에서 로컬 번역 모델이 timeout되어 EN 미러는 손으로 작성했고, `npm run lint:wiki`로 구조와 링크 대응을 확인했다.
- 각 페이지와 노트에 1차 출처를 직접 연 범위와 확인하지 못한 항목(gap)을 적었다.
- 트랙 index의 TOC·분야별 주요 자료, AI index의 Sources 재분류(자료 유형·관련 분야), Engineering index의 자매 트랙 안내를 함께 갱신했다.

## [2026-12-22] maintenance | Agentic RAG 자료 메타데이터와 두 트랙 규칙

- Agentic RAG 자료에 복합 자료 유형과 관련 분야를 추가하고 한·영 Sources index 분류를 맞췄다.
- SCHEMA에 두 트랙의 분류 질문, 공통 Sources 메타데이터, 언어별 wikilink와 Explorer 정렬 규칙을 명시했다.
- 설정된 로컬 번역 모델을 사용할 수 없어 EN 변경분은 직접 작성했다.

## [2026-12-22] ingest | Using Decision Models with A2UI

- A2UI의 Decision Model 기반 화면 구성과 Decision Models 사용 패턴을 연결하고 Google 원문 및 유사 사례 자료 요약을 추가했다.
- Google 원문·공식 가이드와 공개 사례 설명을 확인했다. Typeahead, Card Dealer 및 Midori 데모는 직접 실행하지 않았다.
- 로컬 번역 결과를 검토하고 `npm run lint:wiki`, `npm run check`, `npm run build`, `npm run verify:site`로 검증했다.
