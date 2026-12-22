---
title: What's New
order: 1
noGraph: true
aliases:
  - ai/whats_new
---

# What's New

이 위키에 새로 추가되거나 보강된 주요 문서 내역을 최신순으로 요약합니다.

---

## 2026-12-22

### Agentic Software Engineering

- [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]에 변경의 위임부터 배포 후 개선까지 보여주는 트랙 지도를 추가하고, 배송비 예제와 병합·권한 기준을 정리했다.
- 테스트 연구의 분모, 도구별 실행 경계, 마이그레이션과 인수인계 절차를 보강했다.

### AI Engineering

- [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]에 [[ko/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Model]] 기반 화면 구성과 Typeahead 예시를 추가하고, [[ko/AI/sources/Google_Using_Decision_Models_with_A2UI|Google 자료 요약]]에서 유사 사례를 비교했다.
- [[ko/AI/sources/Agentic_RAG|Agentic RAG 자료]]에 자료 유형과 관련 분야를 추가하고 Sources 분류를 정리했다.

### 탐색 및 출처 보완

- [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Agentic_TDD_and_Bugfixing|Agentic TDD and Bugfixing]]과 [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]에 table wikilink escape 규칙과 lint·hook·CI 검사 범위를 추가했다.
- 한국어·영어 홈에 [[ko/AI/Engineering/index|AI Engineering]]과 [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] 직접 링크를 추가하고 언어 전환 오류를 수정했다.
- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]]의 Kaggle 공식 출처와 영문 점검표 번역을 바로잡았다.

## 2026-12-21

### Agentic Software Engineering (1차, 1·3·4·5장과 도구 참조)

- **트랙 시작**: [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]은 AI로 소프트웨어를 만드는 방법을 AI Engineering과 구분해 정리한다. [[ko/AI/Agentic_Software_Engineering/A_First_Change_End_to_End|A First Change End to End]]는 한 번의 변경을 위임부터 배포 확인까지 따라간다.
- **1장 Foundations and Delegation**: [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/From_Vibe_Coding_to_Agentic_Engineering|From Vibe Coding to Agentic Engineering]], [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Task_Scoping_and_Delegation|Task Scoping and Delegation]], [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]].
- **3장 Spec and Architecture Management**: [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec Driven Development]], [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable Specs and BDD]], [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield and Architecture Decisions]].
- **4장 Implementation and Verification**: [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch Verification and Test Quality]].
- **5장 Review, Security and Merge**: [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]].
- **도구 참조**: [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]] 비교와 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/GitHub_Spec_Kit|GitHub Spec Kit]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/Kiro_Specs|Kiro Specs]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/OpenSpec|OpenSpec]] 문서를 추가했다. Spec Kit과 OpenSpec은 init 단계를 직접 실행해 확인했다.
- **자료**: [[ko/AI/sources/Kaggle_Vibe_Coding_Day1_The_New_SDLC|Kaggle Day 1]] ~ [[ko/AI/sources/Kaggle_Vibe_Coding_Day5_Spec_Driven_Development|Day 5]] 요약과 [[ko/AI/sources/SDD_Tools_Primary_Docs|SDD Tools Primary Docs]]를 추가했고, 기존 자료 12편에 자료 유형·관련 분야 메타데이터를 붙였다.

### Agentic Software Engineering (2차: 2·5·6·7장, 제품 도구 참조)

- **2장 Repository Context and Harness**: 허브와 [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]](지침 계층과 적용 범위 확인), [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Skills_and_Reusable_Workflows|Skills and Reusable Workflows]](스킬 운영과 발동 평가), [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]](가이드와 센서의 저장소 배치)를 추가했다.
- **4장 Implementation and Verification**: [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Agentic_TDD_and_Bugfixing|Agentic TDD and Bugfixing]](실패 재현 우선, 테스트 약화 탐지)과 [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring and System Migration]](동작 보존 기준과 응답 비교)을 추가했다.
- **5장 Review, Security and Merge**: [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: 에이전트 입력의 신뢰 경계와 권한 최소화.
- **6장 Long-Running and Parallel Work**: 허브 [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Long_Running_and_Parallel_Work|Long-Running and Parallel Work]]와 [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session Handoff and Long-Horizon Tasks]], [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]], [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]를 추가했다.
- **7장 Delivery and Outcomes**: 허브 [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery and Outcomes]]와 [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release and Incident Attribution]], [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity, Quality and DORA Metrics]], [[ko/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team Culture and Developer Growth]]를 추가했다.
- **도구 참조**: [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]] 폴더 노트와 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Claude_Code|Claude Code]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Codex|Codex]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Antigravity|Antigravity]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/OpenCode|OpenCode]], [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Other_Coding_Agents|Other Coding Agents]] 페이지를 추가했다.
- **자료**: [[ko/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]](증거 등급 A–D), [[ko/AI/sources/Production_Engineering_Case_Studies|Production Engineering Case Studies]](기업 사례 6건), [[ko/AI/sources/Spec_Driven_and_Agentic_Engineering_Literature|Spec-Driven and Agentic Engineering Literature]](용어의 출처), [[ko/AI/sources/Coding_Agent_Product_Docs|Coding Agent Product Docs]]와 [[ko/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]](제품 페이지의 근거 기록)를 추가했다.

---

## 2026-12-20

### 구조 재편과 사실 정정

- **신규 [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks|Permissions and Hooks]]**: 실행 권한·승인·tool 및 턴 종료 hook의 설계와 도구별 차이를 정리했다.
- **신규 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]]**: 평가 오염·포화·태스크 결함과 SWE-bench 감사 사례를 정리했다.
- **신규 [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training|RL Training]]**: GRPO 계열, 비동기 rollout과 multi-teacher on-policy distillation을 다룬다.
- **신규 [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Hardware_and_Accelerators|Hardware and Accelerators]]**: GPU·특화 가속기의 메모리와 이기종 배치 선택 기준을 다룬다.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]] · [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]]**: provider memory의 저장·삭제 차이와 long-context 대 RAG의 선택 기준을 추가했다.
- **[[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]**: Anthropic·OpenAI의 provider-native compaction과 context editing을 비교했다.
- **8계층 재정의**: [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]은 실행 scaffold, [[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]]은 안전·평가·거버넌스, [[ko/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]]은 LLMOps와 운영을 다룬다. 이동한 문서에는 기존 URL의 redirect를 제공한다.
- **중복 통합**: SQL RAG의 내용을 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]과 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|Hybrid RAG]]에 통합하고, workflow와 evaluation 관련 내용을 해당 문서로 정리했다.
- **수치와 설명 정정**: [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT]]·[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]]의 일반화된 성능 수치를 제거하고, [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]]의 출력 분포 보존 조건과 성능 변동을 명확히 했다.
- **중복 정리**: 대화 히스토리 trimming은 [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]에 모으고, [[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]]와 [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]]은 관련 정본으로 연결했다.
- **[[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] · [[ko/AI/Engineering/Context_Engineering/LLM_Memory|LLM Memory]]**: 에이전트 운영과 메모리 제품 설명의 중복을 줄이고 각 정본에 연결했다.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]**: 권한 모드의 잘못된 동치를 고치고 coding agent·durable execution 정본에 연결했다.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]]**: orchestrator의 중복 구현을 줄이고 아키텍처 선택 기준에 집중했다.
- **[[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]]**: 합성 데이터와 실행 trace의 품질·출처 관리에 집중하고 RL 환경과 verifier는 해당 문서에 연결했다.

### 주요 보강 (2026 하반기 1차 출처 검증 반영)

- **Model**: [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]](Kimi K3, DeepSeek-V4.1-Flash), [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]](NVFP4 직접 사전학습 연구 `arXiv:2610.24343`), [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]](Clover-35B-A3B-Preview, dLLM-as-drafter 연결).
- **Context**: [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]](Amazon S3 Vectors GA), [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]](Cohere Rerank 4, Voyage rerank-3, Jina Reranker v3/v3.5).
- **Agent · Assurance · Operations**: [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]](Meta Muse·OpenAI Dots·Claude Duet 3제품 비교), [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]](OSWorld 2.0), [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]](OTel `semantic-conventions-genai` 분리), [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]](RuVerBench), [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]](adaptive evaluation `arXiv:2606.26479`), [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]](DFlash·DSpark), [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]](FOCUS 1.5 AI 과금).

## 2026-12-12

### 신규 추가 문서 (New Pages)

- **[[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable Execution]]** (`Agent Engineering / Agent Infrastructure`): 실행 저널링·결정론적 리플레이·LLM/도구 메모이제이션·zero-resource 대기 원리와 Temporal·Restate(Virtual Objects)·DBOS·Inngest 비교, 에이전트 프레임워크와의 계층 분리.
- **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Agentic_Search_and_Code_Retrieval|Agentic Search & Code Retrieval]]** (`Context Engineering / Retrieval Strategies`): 사전 벡터 인덱싱 대신 `ripgrep`·`glob`·AST/LSP로 라이브 파일시스템·코드베이스를 능동 탐색하는 5번째 검색 전략, 빈 결과 신뢰 원칙, Vector RAG·Compiled Knowledge(LLM Wiki/OKF) 3패러다임 비교.
- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Neural_Memory_and_Test_Time_Training|Neural Memory & Test-Time Training]]** (`Model Engineering / Architecture & Efficiency`): 추론 중 고속 가중치를 갱신하는 Test-Time Training(TTT·In-Place TTT), Google Titans/MIRAS의 surprise 기반 장기 신경 메모리, DeepSeek Engram의 $O(1)$ 해시 조건부 메모리 비교.
- **[[ko/AI/Engineering/Model_Engineering/Model_Types/World_Models_and_VLA|World Models & VLA]]** (`Model Engineering / Model Types`): 반응형 VLA에서 World Action Models(Cascaded/Joint WAM)로의 진화, Diffusion/Flow Matching 연속 액션 헤드, System 1/2 이중 구조, OpenVLA-OFT·$\pi_0$/$\pi_{0.5}$·NVIDIA Cosmos·Gemini Robotics 지형.

### 구조 재편·통합·분리 (Restructuring & Cleanup)

- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]] & [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]] 분리**: 기존 통합 문서를 GUI/브라우저 조작(Vision vs DOM/AXTree 하이브리드·SOP 방어)과 실시간 음성 에이전트(WebRTC·Pipecat/LiveKit·Semantic Endpointing·Cascaded vs Native S2S) 두 독립 문서로 분리.
- **단일 파일 폴더 정리 및 `HyDE` 통합**: `Retrieval_Strategies/NL2SQL/`·`SQL_RAG/` 단일 파일 폴더를 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]·[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|SQL RAG]]로 평탄화하고, `RAG/HyDE`는 [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]]의 Query Transformation 절로 통합·삭제.
- **사이드바 순서 충돌 해소 및 배지 정리**: `quartz.ts`의 `FOLDER_ORDER`와 `Context_Engineering/`·`Loop_Engineering/` 프론트매터 `order:` 충돌 해소, `Engineering/index.md` 및 허브 문서의 잔여 시점 배지 정리, [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use & Function Calling]] 다이어트(314→약 230줄).

### 주요 보강 문서 (Major Content Updates)

- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]**: DeepSeek-V4 계열의 **CSA (Compressed Sparse Attention)**와 다중 스트림 잔차 연결 안정화 기법 **mHC (Manifold-Constrained Hyper-Connections)** 추가.
- **[[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]]**: 언어 토큰 공간을 넘어 연속 은닉 상태에서 병렬 탐색하는 **Latent Reasoning (Coconut)** 절 추가.
- **[[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]]**: 초대형 입력을 REPL 외부 변수로 두고 자기 재귀 호출로 Context Rot을 우회하는 **Recursive Language Models (RLMs)** 절 추가.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]]**: **Microsoft Agent Framework 1.0** 독립 절 승격, **Pydantic AI**·**Vercel AI SDK**·**Spring AI**·**Dapr Agents** 반영 및 Durable Execution 계층 연결.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]]**: **AAIF** 산하 North-South(MCP) / East-West(A2A) 2계층 수렴, IBM ACP 통합, 주요 클라우드 GA 현황 반영.
- **[[ko/AI/Engineering/Context_Engineering/Lost_in_the_Middle|Lost in the Middle]] & [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]**: 구형 모델 하드코딩 점수를 정리하고 현대 장문 평가 벤치마크(**RULER**, **NoLiMa**) 반영.
- **[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed Serving]]**: GPU HBM → CPU RAM → NVMe → S3/Mooncake Store 계층형 KV Cache 오프로딩과 SGLang `HiCache` 보강.
- **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/Retrieval_Strategies|Retrieval Strategies]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Flow Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]**: 5번째 검색 전략 편입, 결정론적 워크플로 vs 상태 그래프 프레임 현대화, Durable Execution 및 Agentic Search 연결.

---

## 2026-11-29

### 신규 추가 문서 (New Pages)

- **[[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward Models & Verifiers]]** (`Model Engineering / Training & Tuning`): 규칙 verifier·Bradley-Terry RM·GenRM·PRM·rubric 보상 비교, RLVR에서 Rubrics as Rewards로의 확장, reward hacking 증상별 대응, RewardBench 2.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]]** (`Agent Engineering / Agent Skills & Protocols`): 카탈로그 기반 선언적 생성 UI 프로토콜을 별도 문서로 분리하고 AG-UI·MCP Apps와의 경계를 정리.

### 주요 보강 문서 (Major Content Updates)

- **2026-11-22 신규 문서 보강**: [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]에 AR 모델에서의 전환 학습·uniform state diffusion, [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]에 Mastercard Verifiable Intent·FIDO 작업 그룹, [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]에 LiteRT-LM·Apple Foundation Models 플랫폼 런타임과 온디바이스 에이전트 설계를 추가.
- **[[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]]**: OWASP LLM Top 10을 2025판으로 정정하고 **OWASP Top 10 for Agentic Applications 2026**(ASI01~10) 매핑 표 추가, 공격자 LLM 기법(PAIR·TAP·GCG·AutoDAN) 표, ALERT 벤치마크 출처 정정.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]**: SKILL.md 형식(YAML frontmatter)·Progressive Disclosure·Skills vs Tools vs MCP를 재작성하고 2026-10 **AAIF 기증** 반영.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]**: 2026-07-28 spec 기준으로 재구성, 폐기 예정 기능(Sampling·Roots·세션 등)을 한 표로 정리, Python SDK 2.x `MCPServer` 예제.
- **[[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]**: 벤더 중립 구성요소 표로 재편하고 **에이전트 신원 표준화 동향**(IETF WIMSE `draft-ietf-wimse-aims`, FIDO Agentic Authentication, NIST NCCoE)과 OAuth 다단계 위임의 한계 추가.
- **[[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt Injection Defense]]**: **에이전트 브라우저의 Same-Origin Policy 우회** 연구(UW, ICLR 2026 workshop)와 OpenAI Atlas의 RL 기반 자동 공격자 방어 추가.
- **[[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]]**: **CoT Monitorability** 절 — CoT 최적화 압력과 obfuscation, 다기관 공동 권고, OpenAI monitorability 평가와 "monitorability tax".
- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]**: GQA·**MLA**·**NSA/DSA** 등 KV cache를 줄이는 어텐션 비교와 서빙 시 주의점.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]]**: 메모리 벤치마크(LoCoMo·LongMemEval·MemoryAgentBench·LongMemEval-V2) 표, 단기 기억 서술을 LLM Memory로 위임.
- **[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]]**: GRPO 변형(DAPO·GSPO)과 비동기 off-policy RL 시스템. **[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]**: GDPval. **[[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI Governance]]**: 캘리포니아 SB 53, 워터마킹·차등 프라이버시·공정성 절 이관.
- **[[ko/AI/Engineering/Prompt_Engineering/System_and_Role_Prompting|System & Role Prompting]]**: Instruction Hierarchy·developer role·공급사별 상위 지시 채널 추가, 역할 프롬프팅 효과에 대한 모순된 서술 정리.

### 정리·축약 (Cleanup)

- **중복 제거**: Google 관리형 에이전트 플랫폼 설명을 [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]로 일원화하고 7개 문서의 반복 설명·검증 불가 SDK 코드 제거. 헤딩의 날짜 태그 삭제.
- **대형 문서 다이어트**: [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/AG_UI|AG-UI]](435→약 130줄), [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]](오픈 guard 모델 표·프레임워크 중립 hook 패턴), [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]], [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use]], [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]], [[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]], [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]], [[ko/AI/Engineering/Context_Engineering/Open_Knowledge_Format|Open Knowledge Format]], [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]](선택 가이드로 축소).
- **정확성**: LangChain v1 `create_agent`로 예제 통일, 하드코딩된 구형 모델명·가격 제거, 모든 Python 코드 블록 구문 검증, Plan-and-Solve 저자 등 인용 오류 정정, Graph Engineering 허브 축소.

## 2026-11-22

### 신규 추가 문서 (New Pages)

- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic Commerce]]** (`Agent Engineering / Agent Applications`): 에이전트 결제·커머스 프로토콜을 Checkout(UCP, ACP)·Authorization(AP2 Mandate)·Settlement(x402, MPP) 세 계층으로 정리하고, Bedrock AgentCore Payments(preview → GA → Marketplace x402)와 인프라 강제 지출 한도·결제 유도 prompt injection·멱등성·mandate 폐기 설계를 다룸.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents|Security Agents]]** (`Agent Engineering / Agent Applications`): DARPA AIxCC·Big Sleep·Codex Security로 본 자율 취약점 발견·재현·패치 파이프라인, GTIG 2026-11-17 보고의 `exploit_agent` 패치-차분 자동 공격, CSA 패치 SLA 권고와 듀얼유즈 거버넌스.
- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]** (`Model Engineering / Architecture & Efficiency`): Masked Diffusion·Block Diffusion·Fast-dLLM 원리, DiffusionGemma(26B MoE / 3.8B active, 256 토큰 블록)·Gemini Diffusion·Mercury 비교, 저동시성에서 커지고 고동시성에서 줄어드는 지연 이득.
- **[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]** (`Loop Engineering / Serving Engineering`): SLM·4-bit 모델 선택, prefill/decode별 CPU·GPU·NPU 적합성 연구, 지속 부하 thermal throttling, 로컬+클라우드 하이브리드 라우팅.

### 주요 보강 문서 (Major Content Updates)

- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent Memory]]**: MemoryDojo·MemForm 기반 **Memory Poisoning** 절(쓰기 경로 방어 표)과 on-policy self-distillation으로 학습하는 **Weight Memory** 절 추가.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding Agents]]**: Spec-driven 개발을 spec 엄격도 3단계와 Spec Kit·Kiro·OpenSpec 비교로 확장하고 병렬 에이전트 오케스트레이션 항목 추가.
- **[[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]**: 도구 호출 관문인 **Tool Gateway**(LangSmith Tool Gateway, AgentCore Gateway)와 Microsoft Entra Agent ID 추가.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent Skills & Protocols]]**: AP2 현황(human-not-present, FIDO 작업 그룹 표준화)과 UCP·ACP·x402·MPP 계층 연결.

---

## 2026-11-15

### 신규 추가 문서 (New Pages)

- **[[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]]** (`Prompt Engineering`): 추론 시점 연산 확장 패러다임 — Parallel Sampling(Best-of-$N$, Majority Voting), Sequential Revision(Iterative Self-Refinement, Budget Forcing `s1`), Tree Search(MCTS, Beam Search)와 Outcome/Process Reward Model(ORM vs PRM), Compute-Optimal Scaling 배분 전략을 정리.
- **[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Merging|Model Merging]]** (`Model Engineering / Training & Tuning`): 추가 GPU 학습 없이 복수의 파인튜닝 모델을 가중치 공간에서 결합하는 기법 — Linear/Task Arithmetic, SLERP, TIES-Merging, DARE, Frankenmerging(레이어 스태킹) 및 `mergekit` 실무 설정과 Evolutionary Model Merging을 정리.
- **[[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding (Grammar-Guided Generation)]]** (`Loop Engineering / Serving Engineering`): 토큰 샘플링 단계에서 정규식·JSON Schema·CFG를 강제하는 서빙 엔진 내부 메커니즘 — FSM 기반 토큰 마스크 프리컴파일(Outlines), Pushdown Automaton + 비트마스크(XGrammar, llguidance), Jump-Forward Decoding(Compressed FSM)을 통한 TTFT·TPOT 가속 원리를 정리.

### 주요 보강 문서 (Major Content Updates)

- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]**: Hopper/Blackwell 하드웨어 네이티브 양자화(**FP8 E4M3/E5M2**, **NVFP4 / MXFP4**), 장문 컨텍스트 서빙을 위한 **FP8 KV Cache 양자화**, **BitNet b1.58** 3진 양자화 학습(QAT)을 추가하고 `GPTQConfig` 최신 인터페이스로 예제를 갱신.
- **[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|PEFT — LoRA & QLoRA]]**: **DoRA**(Weight-Decomposed LoRA), **rsLoRA**, **GaLore** 등 최신 LoRA 계보 확장과 단일 베이스 모델 위에서 수백 개 어댑터를 동시 서빙하는 **Multi-LoRA 서빙(S-LoRA, Punica, vLLM)** 섹션을 추가.
- **[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]]**: 상용 모델 약관(ToS) 제약과 오픈웨이트 Teacher(DeepSeek-R1, Qwen, Llama) 활용 표준, 노출 편향을 완화하는 **On-Policy Distillation(GKD)**, 긴 시스템 프롬프트를 가중치로 내재화하는 **Context / Prompt Distillation**을 보강.
- **[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]]**: 긴 에이전트 세션의 KV Cache 병목을 줄이기 위해 Mamba-2(SSD)·Linear Attention과 Full Attention을 교차 배치하는 **Hybrid SSM / Linear Attention 아키텍처**(Jamba, Nemotron-H, Qwen3-Next)를 추가.
- **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Chunking_Strategies|Chunking Strategies]]**: 장문 임베딩 모델로 문서 전체를 먼저 인코딩한 뒤 청크별 풀링을 수행하는 **Late Chunking** 아키텍처와 Contextual Retrieval 대비 트레이드오프 비교표를 추가.
- **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Vector_Storage|Vector Storage]]**: NVMe SSD 기반 대규모 그래프 인덱스인 **DiskANN / Vamana**와 프로덕션 메모리 절감을 위한 **벡터 양자화(SQ8, PQ, Binary Quantization + Rescoring)** 및 오브젝트 스토리지 네이티브 벡터 DB 지형을 추가.
- **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/NL2SQL|NL2SQL]]** & **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Hybrid_RAG|SQL RAG]]**: 엔터프라이즈 환경에서 조인 오류와 지표 불일치를 방지하는 **Semantic Layer / Text-to-Metric 연동**(dbt Semantic Layer, MetricFlow, Cube, LookML)을 추가하고 두 문서 간 역할 경계 및 공식 레퍼런스를 정비.
- **[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]]**: 벤더 중립 계측을 위한 **OpenTelemetry GenAI Semantic Conventions(`gen_ai.*`)** 및 **OpenInference** 표준 스펙을 추가.
- **[[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice Agents]]**: 음성 에이전트의 **Cascaded 파이프라인(ASR → LLM → TTS)** 과 **Native Speech-to-Speech(S2S)** 아키텍처 간 지연시간·운율·도구 호출·감사(Audit) 트레이드오프 비교를 추가.

### 코드·구조 현대화 (Modernization & Cleanup)

- **[[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Semantic_Cache|Semantic Cache]]**: 오탐(False Positive)·교차 테넌트 캐시 격리·TTL 무효화 등 실무 주의사항 표를 추가하고 Redis 코사인 유사도 캐시 구현 및 최신 OpenAI SDK v1 호출로 예제를 정비.
- **[[ko/AI/Engineering/Context_Engineering/Context_Compression|Context Compression]]**, HyDE(현재 Advanced Retrieval 통합), **[[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Advanced_Retrieval|Advanced Retrieval]]**: 구형 LangChain 체인/메모리(`LLMChainExtractor`, `ConversationSummaryMemory`, `HypotheticalDocumentEmbedder`, `llm.generate()`) 코드를 `langchain_core`·`langchain_openai`(`trim_messages`, `llm.invoke()`) 기반 최신 패턴으로 교체.
- **인덱스 및 허브 정비**: [[ko/AI/Engineering/Prompt_Engineering/Prompt_Engineering|Prompt Engineering]], [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Training_and_Tuning|Training & Tuning]], [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]], [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/RAG|RAG]], [[ko/AI/Engineering/Context_Engineering/Retrieval_Strategies/RAG/Document_Ingestion|Document Ingestion]], [[ko/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]], [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]], [[ko/AI/Engineering/Prompt_Engineering/Structured_Output|Structured Output]], [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]], [[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] 문서의 색인·역링크를 동기화.
