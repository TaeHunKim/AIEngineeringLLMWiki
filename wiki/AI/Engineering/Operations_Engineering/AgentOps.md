---
order: 4
aliases: ["ai/engineering/agent_engineering/agent_infrastructure/agentops"]
---

# AgentOps

## 개요

**AgentOps**는 AI Agent를 프로토타입에서 프로덕션으로 전환하고, 지속적으로 운영·개선하기 위한 방법론과 도구 체계다. DevOps·MLOps의 원칙을 에이전트 고유의 복잡성(동적 도구 오케스트레이션, 비결정적 실행 경로, 멀티턴 상태 관리)에 맞게 확장한 것이다.

## Ops 진화 체계

(출처: [[AI/sources/Agents_Companion_v2|Agents_Companion_v2]])

```
DevOps → MLOps → FMOps → PromptOps → RAGOps → AgentOps
```

AgentOps는 **GenAIOps**의 하위 분류이며, 이전 단계에 비해 추가되는 관리 요소:
- **Tool 관리**: 수백~수천 개 도구의 버전 관리·접근 제어·레지스트리
- **Agent Brain Prompt**: 목표·페르소나·지시가 담긴 에이전트 고유의 system prompt
- **오케스트레이션**: 에이전트 간 통신·태스크 위임·실행 조율
- **Memory**: 세션 내 단기 + 세션 간 장기 메모리 관리
- **작업 분해(Task Decomposition)**: 복잡한 목표를 실행 가능한 하위 태스크로 분해

## 에이전트 고유의 운영 과제

(출처: [[AI/sources/Prototype_to_Production|Prototype_to_Production]])

전통 소프트웨어와 달리 에이전트는 **자율적·상태보존적·동적 경로**를 가진다. 이것이 기존 MLOps로는 불충분한 이유다:

| 과제 | 설명 | 운영 요구사항 |
|------|------|--------------|
| **Dynamic Tool Orchestration** | 실행마다 다른 도구 선택 경로 | Robust versioning, 접근 제어, 세밀한 tracing |
| **Scalable State Management** | 세션 간 메모리 유지 | 안전하고 일관된 외부 상태 저장소 |
| **Unpredictable Cost & Latency** | 비결정적 실행 경로 | Smart budgeting, 동적 캐싱, 비용 알람 |

**프로덕션 없이 발생하는 실제 장애 사례**:
- Guardrail 미설정 → 고객 서비스 에이전트가 제품 무료 제공
- 인증 오설정 → 기밀 내부 DB 접근 허용
- 모니터링 부재 → 주말 동안 대규모 비용 청구 발생
- 지속 평가 없음 → 전날 완벽히 작동하던 에이전트가 갑자기 중단

> "에이전트를 만드는 건 쉽다. 신뢰하는 건 어렵다." — Prototype to Production (Google, 2026)

## 3 Pillars of AgentOps

(출처: [[AI/sources/Prototype_to_Production|Prototype_to_Production]])

### Pillar 1: Automated Evaluation (자동화된 평가)

Golden dataset 기반 quality gate — 어떤 버전도 평가 통과 없이 프로덕션 불가.

전통 단위 테스트만으로 불충분한 이유: 100개 tool unit test를 통과해도 잘못된 도구 선택이나 환각이 발생 가능. 에이전트는 **전체 reasoning trajectory**를 평가해야 한다.

평가 구성 3요소 (출처: [[AI/sources/Agents_Companion_v2|Agents_Companion_v2]]):
1. **Capabilities** — 에이전트가 의도한 능력을 갖추고 있는가
2. **Trajectory & Tool Use** — 올바른 도구를 올바른 순서로 선택했는가
3. **Final Response** — 최종 응답이 기대 품질을 충족하는가

Trajectory 평가 6 metrics:
- Exact match / In-order match / Any-order match / Precision / Recall / Single-tool use

### Pillar 2: CI/CD Pipeline (지속적 통합·배포)

```mermaid
flowchart LR
    P1["Phase 1 — Pre-Merge CI<br/>Unit test + linting<br/>에이전트 품질 평가"] -->|main branch 게이팅| P2
    P2["Phase 2 — Post-Merge CD Staging<br/>Load test + integration test<br/>내부 dogfooding"] --> P3
    P3["Phase 3 — Gated Production<br/>Product Owner 승인<br/>검증된 artifact 프로덕션 승격"]
```

**Safe Rollout 4전략**:

| 전략 | 방법 | 적합 케이스 |
|------|------|------------|
| **Canary** | 1% → 점진적 확대 | 새 에이전트 버전 첫 배포 |
| **Blue-Green** | 두 환경 교체 | 즉각 롤백 필요 |
| **A/B Testing** | 비즈니스 메트릭 비교 | 데이터 기반 의사결정 |
| **Feature Flags** | 코드 배포 후 동적 릴리즈 | 선택적 사용자 테스트 |

**전제 조건**: 코드·프롬프트·모델·tool schema·메모리 구조·평가 데이터셋 전체의 **rigorous versioning** — 프로덕션의 "undo 버튼".

### Pillar 3: Comprehensive Observability (종합적 관찰 가능성)

```mermaid
flowchart TD
    OBS["Comprehensive Observability"] --> LOG["Logs<br/>무슨 일이 일어났나<br/>에이전트 결정·도구 호출 이벤트"]
    OBS --> TRA["Traces<br/>왜 그랬나<br/>Orchestrator → Sub-Agent → Tool 실행 궤적"]
    OBS --> MET["Metrics<br/>얼마나 잘 했나<br/>태스크 완료율, 비용, 레이턴시"]
```

## Observe → Act → Evolve 운영 루프

(출처: [[AI/sources/Prototype_to_Production|Prototype_to_Production]])

```mermaid
flowchart LR
    O["Observe<br/>로그·트레이스·메트릭으로 시스템 이해"] --> A
    A["Act<br/>실시간 개입<br/>circuit breaker, HITL, 스케일링"] --> E
    E["Evolve<br/>프로덕션 데이터 → 평가 데이터셋 업데이트<br/>→ CI/CD → 개선 배포"] --> O
```

**핵심 가치**: 프로덕션 사건마다 에이전트가 더 강해지는 선순환 = 개선 주기가 주 단위에서 시간 단위로 단축.

## 도구 선택

에이전트 운영 도구는 기능이 빠르게 겹쳐 가고 있어 순위보다 **조직의 제약 조건**으로 고르는 편이 실용적이다. 계측은 OpenTelemetry GenAI 표준으로 해 두면 백엔드를 바꾸기 쉽다 → [[AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]

| 제약 조건 | 후보 |
|---|---|
| LangChain/LangGraph 스택 | LangSmith |
| 셀프호스팅·데이터 거주 요건 | Langfuse, Arize Phoenix |
| 여러 프레임워크 혼용, 세션 재생 디버깅 | AgentOps(agentops.ai) |
| CI/CD 게이트 중심 평가 | Braintrust |
| 프로덕션 실패 → 평가 케이스 자동화 | Latitude 등 이슈 클러스터링 도구 |
| 전체 트래픽 실시간 평가 | 경량 judge 모델을 쓰는 평가 플랫폼(Galileo 등) |

도구 비교 글의 상당수가 벤더 자신이 작성한 것이므로, 계측 오버헤드·비용·보존 기간은 자기 트래픽으로 PoC를 돌려 직접 측정한다.

## Prototype → Production 전환 체크리스트

(출처: [[AI/sources/Prototype_to_Production|Prototype_to_Production]])

```
□ Golden dataset 구성 + 자동화 평가 harness
□ CI/CD 파이프라인에 품질 gate 통합
□ 코드·프롬프트·모델·tool schema 전체 버전 관리
□ 보안 3계층 적용 (Policy / Guardrail / Continuous Assurance)
□ Observability 스택 선택 및 계측 완료
□ Safe Rollout 전략 결정 (Canary 권장)
□ 비용 알람 설정 (시간별 임계값)
□ HITL 에스컬레이션 경로 정의
□ 프로덕션 데이터 → 평가 데이터셋 업데이트 루프 구축
```

## AI Engineering에서의 역할

AgentOps는 데모에서 동작하는 에이전트와 프로덕션에서 신뢰할 수 있는 에이전트를 가르는 운영의 중추다. 핵심 통찰은 Observe→Act→Evolve 루프가 모든 프로덕션 장애를 다음 버전 에이전트를 더 강하게 만드는 재료로 바꾼다는 점이다. 이 폐루프가 없으면 팀은 같은 실패 모드를 반복해서 수습하게 된다.

## 관련 개념

[[AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]] · [[AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]]

## 출처

- [[AI/sources/Prototype_to_Production|Prototype_to_Production]] (Google, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
- [[AI/sources/Agents_Companion_v2|Agents_Companion_v2]] (Google Kaggle, 2025)
- Latitude "Best AI Agent Observability Tools in 2026" (2026-03, 벤더 작성 비교) — [latitude.so](https://latitude.so/blog/best-ai-agent-observability-tools-2026-comparison)
- MLflow "Top 5 LLM and Agent Observability Tools in 2026" — [mlflow.org](https://mlflow.org/top-5-agent-observability-tools/)
