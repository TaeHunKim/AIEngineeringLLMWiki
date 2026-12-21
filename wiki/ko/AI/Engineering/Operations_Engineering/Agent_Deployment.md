---
order: 3
aliases:
  - ai/engineering/agent_engineering/agent_infrastructure/agent_deployment
  - ai/engineering/operations_engineering/agent_deployment
---

# Agent Deployment (에이전트 배포)

## 개요

**Agent Deployment**는 에이전트의 4번째 핵심 구성요소 — "몸체와 다리"다. Planning·Memory·Tools가 에이전트의 두뇌라면, Deployment는 그 두뇌가 프로덕션 환경에서 실제로 작동하고 지속되도록 하는 런타임·인프라 레이어다. 로컬 프로토타입은 "한 번 돌아가면 끝"이지만, 프로덕션 에이전트는 수일짜리 작업을 이어 가고, 세션을 넘어 기억하고, 누가 무엇을 했는지 감사 가능해야 한다.

```mermaid
flowchart LR
    subgraph proto["로컬 프로토타입"]
        PC[에이전트 코드] --> PD[동작 확인] --> PE[끝]
    end
    subgraph prod["엔터프라이즈 프로덕션"]
        EC[에이전트 코드] --> AR["Agent Runtime<br/>실행 환경, 상태 관리, 장기 운영"]
        AR --> MB["Memory<br/>세션 간 컨텍스트·상태 영속"]
        MB --> GW["Agent Gateway<br/>트래픽 제어, 보안, 인증"]
        GW --> REG["Agent Registry<br/>버전 관리, 접근 제어, 카탈로그"]
        REG --> ID["Agent Identity<br/>암호화 신원, 감사 추적"]
        ID --> OBS["Observability<br/>텔레메트리, 실행 추적, 품질 지표"]
        OBS --> SIM["Simulation<br/>배포 전 스트레스 테스트"]
    end
```

## 프로덕션 에이전트 플랫폼의 구성요소

Google Gemini Enterprise Agent Platform, AWS Bedrock AgentCore, Azure AI Foundry Agent Service 같은 관리형 플랫폼은 이름은 달라도 같은 기능 축을 제공한다. 플랫폼을 비교하거나 직접 구축할 때는 벤더 API보다 이 축을 기준으로 삼는다.

| 구성요소                   | 역할                                                                                        | 직접 구축 시 대안                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agent Runtime**          | 장기 실행, 상태 checkpoint, 이벤트 대기 후 자동 재개                                        | LangGraph checkpointer + durable workflow 엔진(Temporal 등)                                                                                     |
| **Memory**                 | 세션 경계를 넘는 사용자·작업 기억                                                           | Vector DB/KV 저장소 + 메모리 정책 ([[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent_Memory]])                         |
| **Agent Gateway**          | 모든 에이전트 트래픽(UI·MCP·A2A·LLM 호출)의 단일 진입점, 인증·rate limit·가드레일·감사 로그 | API Gateway + MCP Gateway(LiteLLM, Kong 등)                                                                                                     |
| **Agent Registry**         | 승인된 에이전트·도구·MCP Server 카탈로그, 버전·팀별 접근 제어                               | 내부 카탈로그 + CI 승인 절차                                                                                                                    |
| **Agent Identity**         | 에이전트별 검증 가능한 신원, 위임 관계, 감사 추적                                           | SPIFFE/SPIRE, OAuth token exchange                                                                                                              |
| **Observability**          | 실행 trace, 비용·품질 지표                                                                  | OpenTelemetry GenAI + 관측 백엔드 ([[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability_and_Tracing]]) |
| **Simulation / Optimizer** | 배포 전 합성 시나리오 검증, 배포 후 실패 클러스터링·프롬프트 개선                           | 평가 harness + 자동 프롬프트 최적화                                                                                                             |

## Agent Runtime

기존 서버리스(Lambda 등)는 짧은 요청-응답을 전제로 하지만, 에이전트는 수 시간~수 일 실행되고 중간에 사람 승인이나 외부 이벤트를 기다린다. Agent Runtime은 이 차이를 메우는 실행 환경이다.

| 특성                     | 서버리스 함수 | 컨테이너 직접 운영 | 관리형 Agent Runtime          |
| ------------------------ | ------------- | ------------------ | ----------------------------- |
| Cold start               | 1~10초        | 수 초              | sub-second 수준               |
| 최대 실행 시간           | 15분~1시간    | 무제한 (직접 관리) | 수 시간~수 일 (플랫폼별 상한) |
| 상태 checkpoint          | 직접 구현     | 직접 구현          | 내장                          |
| 이벤트 대기 후 자동 재개 | 직접 구현     | 직접 구현          | 내장                          |
| 세션 격리                | 함수 단위     | 직접 구현          | 세션별 microVM·sandbox        |

핵심은 **auto-resume**이다 — 에이전트가 웹훅·사람 승인·API 응답을 기다리는 동안 자원을 쓰지 않고 멈췄다가, 이벤트가 오면 컨텍스트와 상태를 복원해 이어 간다. 직접 구축한다면 LangGraph의 checkpointer와 `interrupt()`, 또는 durable execution 엔진으로 같은 동작을 만든다. 코드 실행 격리는 [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]에서 다룬다.

## Memory

관리형 메모리 서비스(예: Memory Bank, AgentCore Memory)는 대화에서 사실·선호를 추출해 사용자 scope로 저장하고 다음 세션에 검색해 준다. Runtime·Identity와 네이티브로 통합돼 설정이 적은 대신, 추출 정책과 저장 포맷을 세밀하게 통제하기 어렵다. Vector DB로 직접 구현하면 플랫폼 독립적이고 통제력이 높지만 추출·통합·삭제 lifecycle을 직접 운영해야 한다. 정책 설계는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent_Memory]]에서 다룬다.

## Agent Gateway와 Registry

```mermaid
flowchart LR
    UI[사용자 UI 요청] --> GW
    MCP[MCP 호출] --> GW
    A2A["A2A<br/>에이전트 간 통신"] --> GW
    LLMC[직접 LLM 호출] --> GW
    GR["가드레일<br/>입출력 필터"] -.-> GW
    GW["Agent Gateway"] --> AG[에이전트]
```

**Gateway**는 모든 에이전트 트래픽의 단일 제어 지점이다 — 인증/인가 통합(MCP OAuth와 기업 IAM의 충돌 해소), 가드레일 일괄 적용([[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]]), 버전별 라우팅·A/B 테스트, rate limit, 감사 로그.

**Registry**는 조직 내 에이전트·도구·스킬·MCP Server의 중앙 카탈로그다. 보안 팀이 사전 검토한 항목만 등록해 미검토 에이전트·도구의 실행을 막고, 버전 관리로 롤백과 점진적 롤아웃을 가능하게 하며, 팀별 접근 제어로 민감 에이전트의 사용 범위를 제한한다. MCP 관점의 Gateway·Registry는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]에서 다룬다.

### Tool Gateway — 도구 호출 전용 관문

Agent Gateway가 에이전트로 **들어오는** 트래픽을 다룬다면, Tool Gateway는 에이전트가 외부 도구로 **나가는** 호출을 한곳에 모은다. 각 에이전트가 SaaS별 OAuth 토큰을 직접 들고 있으면 자격 증명이 흩어지고 정책·감사가 에이전트마다 달라진다. Tool Gateway는 자격 증명 보관·사용자 위임 인증·allow/deny 정책·승인 요청·trace를 관리형 계층으로 뺀다.

- **LangSmith Tool Gateway** (2026-11-19 public beta): 에이전트는 하나의 kit URL만 호출하고, 관리자가 도구별 거부·승인 정책을 걸며 모든 호출이 trace된다. Google·Microsoft·Salesforce·GitHub·Linear 등의 내장 서버를 제공한다.
- **AgentCore Gateway**: API·Lambda를 MCP 도구로 노출하고, 유료 x402 엔드포인트 카탈로그를 연결하는 경로로도 쓰인다(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]).

자격 증명을 모델 컨텍스트 밖에서 주입한다는 원리는 [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]의 egress proxy 패턴과 같다.

## Agent Identity

에이전트에 암호화 기반의 검증 가능한 신원을 부여하는 시스템. 서비스 계정을 여러 에이전트가 공유하면 "누가 이 DB를 읽었나"를 답할 수 없다.

```
기존 (신원 모호):
  에이전트가 DB 접근 → 공유 서비스 계정 → 책임 추적 불가

Agent Identity (예: SPIFFE 기반):
  에이전트 시작 시 짧은 수명의 암호화 ID 발급
  (Service Account, User OAuth와 구분되는 별도 주체 유형)

  모든 작업에 ID 첨부:
    "invoice-processor-v3 (spiffe://company.com/agent/inv-proc-v3)
     가 사용자 kim을 대신해 2026-06-17T09:23:11Z에 청구서 #4521를 읽었음"
```

### 신원(Identity)에서 인가(Authorization)로

에이전트에 신원을 주는 것은 출발점일 뿐이다. 에이전트 보안 논의의 중심은 **인증을 통과한 에이전트가 무엇을 해도 되는가**, 즉 인가로 옮겨갔다. 인증이 통과됐다는 사실이 오히려 과도한 권한을 정당화하는 근거로 쓰이기 쉽기 때문이다(OWASP ASI03 Identity and Privilege Abuse).

```
인가 설계 원칙:
  위임 명시:          에이전트 단독 신원 + "누구를 대신해" 행동하는지(on-behalf-of)를 함께 기록
                      → 사용자 권한을 넘어서는 행동 불가, 감사 시 사람·에이전트 모두 추적
  Zero Standing Privileges / Just-in-Time:
                      상시 권한 없이, 태스크 시작 시 필요한 범위·기간만큼 짧은 수명의 자격 증명 발급
  Intent 기반 scope:  "어떤 도구를, 어떤 scope로" 호출할 수 있는지를 태스크 의도에 맞춰 제한
  맥락 기반 정책:      실행 중 맥락(대상 데이터 민감도, 비용, 시간대)에 따라 허용·거부·승인 요청을 동적으로 결정
  폐기 가능성:        자격 증명 발급·갱신·폐기 절차와 에이전트 단위 즉시 차단
```

### 표준화 동향

새 프로토콜을 만들기보다 **기존 ID 표준을 에이전트에 조합하는 방법**을 정리하는 방향으로 수렴하고 있다.

| 주체          | 산출물                                                  | 내용                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NIST NCCoE    | concept paper (2026-02-05)                              | OAuth·OpenID Connect·SCIM·SPIFFE를 에이전트에 적용하는 실증 프로젝트. 자격 증명 수명 주기, 실시간 맥락 기반 인가, 감사·부인 방지를 열린 질문으로 제시                                                               |
| IETF WIMSE WG | `draft-ietf-wimse-aims` (AI Identity Management System) | 개인 draft(`draft-klrc-aiagent-auth`)가 WG 문서로 채택됨. WIMSE 식별자·SPIFFE 자격 증명·OAuth token exchange(RFC 8693)·transaction token 등을 에이전트 인증·인가에 조합하는 best practice. 아직 Internet-Draft 단계 |
| FIDO Alliance | Agentic Authentication TWG (2026-04~)                   | 사용자가 에이전트에 행동을 위임할 때의 피싱 저항형 인증                                                                                                                                                             |

현행 OAuth만으로는 **다단계 위임 체인**(사용자 → 에이전트 A → 하위 에이전트 B → 도구)을 표현하기 어렵고, scope가 에이전트의 실제 능력과 1:1로 대응하지 않는다는 한계가 지적된다. 실무에서는 token exchange로 단계마다 scope를 좁힌 토큰을 새로 발급하고, 위임 경로를 감사 로그에 남기는 방식으로 보완한다. 결제처럼 위임 의도 자체를 증명해야 하는 경우는 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]의 Mandate 방식을 참고한다.

기업 ID 제품 쪽에서는 **Microsoft Entra Agent ID**가 이 방향을 구현한다. Entra의 신원·보안 기능을 에이전트로 확장해 에이전트 신원과 이를 찍어내는 **agent identity blueprint**(부모-자식 템플릿)를 두고, OAuth 2.0·MCP·A2A 흐름에서 이 신원을 쓴다. 타사 에이전트도 Entra ID Auth SDK(sidecar)나 workload identity federation으로 연결할 수 있다. 사람 계정과 같은 디렉터리에서 에이전트를 조건부 접근·수명 주기 관리 대상으로 다룬다는 점이 핵심이다.

## 배포 전후 검증: Simulation과 Optimizer

**Simulation**은 배포 전에 페르소나 기반 합성 사용자로 수백~수천 개 대화를 생성해 에이전트를 돌리고, 목표 달성률·도구 호출 정확도·정책 위반을 critic 모델로 채점한다. 최종 응답뿐 아니라 실행 궤적 전체를 평가한다는 점에서 [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent_as_a_Judge]]의 자동화 형태이며, 적대적 페르소나로 돌리면 [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]]이 된다.

**Optimizer**는 배포 후 프로덕션 trace에서 실패 케이스를 모아 유사 실패끼리 클러스터링하고, 클러스터별로 시스템 프롬프트·도구 설명 개선안을 생성해 평가 루프로 검증한 뒤 사람의 승인을 받아 적용한다.

```mermaid
flowchart TD
    OBS["Observability<br/>실행 추적·지표 수집"] --> OPT
    OPT["Optimizer<br/>실패 클러스터링 + 프롬프트 개선안"] --> VAL
    VAL["Simulation으로<br/>개선 효과 검증"] --> DEP
    DEP["재배포<br/>Registry에 새 버전 등록"] --> OBS
```

이 루프는 [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous_Optimization]]의 에이전트 특화 구현이고, 프롬프트 개선 알고리즘 자체는 [[ko/AI/Engineering/Prompt_Engineering/Automatic_Prompt_Optimization|Automatic_Prompt_Optimization]]과 같은 계열이다.

## 클라우드 관리형 플랫폼 비교

| 기준              | Google Gemini Enterprise Agent Platform              | AWS Bedrock AgentCore                    | Azure AI Foundry Agent Service |
| ----------------- | ---------------------------------------------------- | ---------------------------------------- | ------------------------------ |
| GA                | 2026-05                                              | 2025-10                                  | GA                             |
| 프레임워크 종속성 | Google ADK 중심                                      | 프레임워크·모델 애그노스틱 (가장 개방적) | Azure AI 생태계 중심           |
| 강점              | Memory·Identity·Simulation·Optimizer까지 기능 완결성 | 어떤 프레임워크로 만든 에이전트든 호스팅 | Microsoft 365/Teams 배포 통합  |
| 적합한 조직       | Google Cloud 기반, 신규 에이전트 설계                | 멀티 프레임워크·멀티 모델 조직           | Microsoft 생태계 기업          |

세 플랫폼 모두 같은 기능 축(Runtime/Memory/Gateway/Registry·Governance/Observability)으로 수렴하고 있으므로, 특정 벤더의 세부 API보다 이 축을 기준으로 비교하는 편이 실무적으로 유용하다.

## 배포 체크리스트

```
배포 전 (Pre-deployment):
  □ Simulation 실행 — 성공률 임계값 충족?
  □ Registry 등록 — 보안 검토 완료?
  □ Agent Identity 발급, 위임 scope 최소화 확인
  □ Gateway 라우팅·가드레일 규칙 설정
  □ Memory 스키마 마이그레이션 (필요시)

배포 후 (Post-deployment):
  □ Observability 대시보드 확인 (Operational)
  □ 품질 지표 기준선(baseline) 설정
  □ 알람 임계값 설정 (에러율, 지연, 품질 저하, 비용)
  □ 첫 24시간 집중 모니터링

지속 개선 루프:
  □ 실패 클러스터링 + 프롬프트 개선안 주기적 검토
  □ 개선안 수락 시 Simulation 재검증 후 배포
```

## AI Engineering에서의 역할

Agent Deployment는 **에이전트를 프로토타입에서 엔터프라이즈 시스템으로 격상시키는 레이어**다. 아무리 뛰어난 Planning·Memory·Tools를 갖춘 에이전트도 적절한 Deployment 인프라 없이는 장기 운영·보안·감사·규모 확장이 불가능하다. 특히 규제 산업(금융, 의료, 법률)에서 Identity + Gateway + Registry의 조합은 AI 자동화 도입의 전제 조건이 되고 있다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent_Core_Pillars]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory|Agent_Memory]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent_as_a_Judge]] · [[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] · [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce|Agentic_Commerce]]

## 출처

- [[ko/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- [[ko/AI/sources/Prototype_to_Production|Prototype_to_Production]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- [[ko/AI/sources/Agent_Quality|Agent_Quality]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- Google Cloud Blog "Introducing Gemini Enterprise Agent Platform" — [cloud.google.com](https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform)
- Google Cloud "Optimize your agents" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize)
- Google Cloud "Optimize agent prompts" — [docs.cloud.google.com](https://docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/evaluation/optimize-agent)
- AWS "Amazon Bedrock AgentCore" 공식 문서 — [aws.amazon.com](https://aws.amazon.com/bedrock/agentcore/)
- Microsoft "Azure AI Foundry Agent Service" 공식 문서 — [learn.microsoft.com](https://learn.microsoft.com/azure/ai-foundry/)
- NIST NCCoE "Accelerating the Adoption of Software and AI Agent Identity and Authorization" (concept paper, 2026-02-05) — [nccoe.nist.gov](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)
- IETF "AI Identity Management System" (draft-ietf-wimse-aims) — [datatracker.ietf.org](https://datatracker.ietf.org/doc/html/draft-ietf-wimse-aims)
- FIDO Alliance "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" (2026-04-28) — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- LangChain (2026-11-19) "LangSmith Tool Gateway: Secure, governed tool use for agents" — [langchain.com](https://www.langchain.com/blog/langsmith-tool-gateway)
- Microsoft Learn "What is Microsoft Entra Agent ID?" — [learn.microsoft.com](https://learn.microsoft.com/en-us/entra/agent-id/what-is-microsoft-entra-agent-id)
