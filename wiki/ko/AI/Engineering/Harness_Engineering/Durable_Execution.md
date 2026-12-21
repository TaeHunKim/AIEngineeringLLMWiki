---
order: 5
aliases:
  - ai/engineering/agent_engineering/agent_infrastructure/durable_execution
  - ai/engineering/harness_engineering/durable_execution
---

# Durable Execution (내구성 실행)

## 개요

**Durable Execution**은 프로세스 크래시, 네트워크 타임아웃, 배포 재시작, 수 시간~수 일간의 인간 승인 대기에도 실행 상태와 진행 지점을 잃지 않고 정확히 이어서 재개할 수 있게 보장하는 분산 실행 모델이다. 단일 요청-응답 챗봇을 넘어 다단계 도구 호출과 장기 백그라운드 작업을 수행하는 프로덕션 에이전트에서 핵심 인프라 레이어로 자리잡았다.

## 왜 AI 에이전트에 Durable Execution이 필요한가

일반 웹 서버나 단기 서버리스 함수 위에서 장기 에이전트 루프를 실행하면 세 가지 프로덕션 장애가 반복된다.

1. **LLM 재과금과 지연 폭증**: 10단계 에이전트 워크플로가 9단계에서 일시적 네트워크 오류나 프로세스 재시작으로 중단되면, 실행 이력이 없을 때 1~8단계의 고비용 LLM 호출과 도구 실행을 처음부터 다시 수행해야 한다.
2. **부작용(Side-Effect) 중복 실행**: 이메일 발송, 결제 승인, DB 레코드 생성 같은 비멱등(non-idempotent) 도구가 재시도 과정에서 중복 실행되면 실제 업무 사고로 이어진다.
3. **장기 대기 비용과 상태 유실**: Human-in-the-Loop(HITL) 승인이나 외부 웹훅 응답을 몇 시간~며칠 기다리는 동안 컨테이너 메모리와 스레드를 점유하면 비용이 급증하고 배포 시 세션이 끊긴다.

## 핵심 메커니즘

```mermaid
flowchart LR
    W["에이전트 워크플로<br/>(결정론적 제어 흐름)"] --> S1["Activity 1: LLM 호출"]
    S1 -->|결과 기록| J[("Execution Journal<br/>(영속 이벤트 로그)")]
    J --> S2["Activity 2: 도구 실행"]
    S2 -->|결과 기록| J
    J --> WAIT["Zero-Resource Sleep<br/>(HITL 승인 / 웹훅 대기)"]
    WAIT -->|신호 수신 시 Replay| S3["Activity 3: 후속 작업"]
```

- **Execution Journaling & Deterministic Replay**: 각 LLM 호출과 도구 실행(Activity/Step)의 입출력을 영속 이벤트 로그에 기록한다. 워커가 재시작되면 엔진은 워크플로 코드를 처음부터 재생(replay)하되, 이미 완료된 스텝은 실제 API를 다시 호출하지 않고 저널에 메모이즈(memoize)된 결과를 즉시 반환한다.
- **결정론 제약 (Determinism Boundary)**: 워크플로 제어 코드 자체는 리플레이 시 동일한 분기를 타야 하므로, 비결정론적 요소(LLM 생성, 현재 시각, 난수, 외부 I/O)는 반드시 저널링되는 Activity 경계 안으로 격리한다.
- **Zero-Resource Suspension**: 승인 대기나 타이머 대기 상태에 들어가면 컴퓨팅 프로세스를 완전히 해제(scale-to-zero)하고, 외부 시그널·웹훅이 도착할 때만 워커를 깨워 상태를 복원한다.
- **Idempotency와 Compensation**: Durable 엔진이 "완료된 스텝을 건너뛰는 것"을 보장하더라도, 외부 API가 응답을 보낸 직후 타임아웃이 나면 재시도가 발생할 수 있다. 외부 쓰기 작업에는 업무 수준 idempotency key 또는 Saga 보상(compensation) 로직을 함께 설계한다(→ [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]]).

## 주요 엔진 비교

| 엔진                  | 아키텍처 모델                              | 상태 저장소                               | 강점                                                                             | 트레이드오프                                                |
| --------------------- | ------------------------------------------ | ----------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **Temporal**          | 중앙 서버 + 워커 풀 (Event History Replay) | 전용 클러스터 (PostgreSQL / Cassandra 등) | 대규모 검증, 다언어 SDK, LangGraph·OpenAI Agents SDK·Pydantic AI 연동 생태계     | 별도 클러스터 운영 부담, 엄격한 결정론 규칙 준수 필요       |
| **Restate**           | Rust 단일 바이너리 + **Virtual Objects**   | 내장 분산 로그                            | 키 단위 직렬화된 세션 상태(에이전트 스레드 매핑 자연스러움), 서버리스 suspension | BSL 1.1 소스 공개 라이선스, Temporal 대비 생태계 규모 작음  |
| **DBOS**              | 라이브러리 내장형 (Zero-Server)            | 기존 **PostgreSQL / SQLite**              | 별도 오케스트레이션 서버 없이 기존 DB 트랜잭션으로 체크포인트 구현               | 대규모 분산 큐잉·장기 슬립 확장성은 전용 엔진 대비 제한     |
| **Inngest / Hatchet** | 이벤트·큐 기반 스텝 함수                   | 관리형 클라우드 / 자체 호스팅             | TypeScript·Python 웹 백엔드 통합 간편, 동시성·rate limit 제어 내장               | 복잡한 분산 상태 머신보다 이벤트 드리븐 파이프라인에 최적화 |

## 아키텍처 계층 분리: 오케스트레이션 프레임워크와 조합

실무에서는 **추론·그래프 로직**과 **실행 내구성(상태 수명주기·장애 복구)**을 별도 계층으로 분리한다.

```
상위 계층 (Agent / Orchestration Framework):
  LangGraph, Pydantic AI, OpenAI Agents SDK, Claude Agent SDK
  → 프롬프트, 도구 라우팅, 서브에이전트 위임, 대화 상태 구조 정의

하위 계층 (Durable Execution Engine):
  Temporal, Restate, DBOS, Inngest
  → 크래시 복구, LLM/도구 결과 메모이제이션, 지수 백오프 재시도, 수일 단위 타이머·시그널
```

```python
# Temporal Activity로 비결정론적 LLM 호출을 감싸는 개념적 패턴
from datetime import timedelta
from temporalio import activity, workflow


@activity.defn
async def call_llm_step(prompt: str) -> str:
    # 실패 시 자동 재시도되며, 완료되면 결과가 이벤트 저널에 메모이즈됨
    return await run_model(prompt)


@workflow.defn
class ApprovalAgentWorkflow:
    def __init__(self) -> None:
        self._approved = False

    @workflow.signal
    def approve(self) -> None:
        self._approved = True

    @workflow.run
    async def run(self, task: str) -> str:
        plan = await workflow.execute_activity(
            call_llm_step,
            task,
            start_to_close_timeout=timedelta(seconds=60),
        )
        # 승인 시그널이 올 때까지 컴퓨팅 리소스 점유 없이 대기
        await workflow.wait_condition(lambda: self._approved)
        return await workflow.execute_activity(
            call_llm_step,
            f"Execute approved plan: {plan}",
            start_to_close_timeout=timedelta(seconds=120),
        )
```

단일 노드·단기 대화형 에이전트라면 [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]]의 내장 PostgreSQL checkpointer와 `interrupt()`만으로 충분하다. 반면 수천 개 장기 세션을 멀티 노드에서 분산 실행하고 외부 API 장애·배포 재시작을 무중단으로 견뎌야 한다면 전용 Durable Execution 엔진을 하단에 결합한다.

## 경계 정리

| 문서                                                                                            | 다루는 것                                                                            |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **본 문서 (Durable_Execution)**                                                                 | 저널링·리플레이·메모이제이션 기반 내구성 실행 원리와 Temporal·Restate·DBOS 엔진 선택 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]                   | 애플리케이션 수준의 상태 그래프 정의, 체크포인터, `interrupt()` 흐름 제어            |
| [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent_Deployment]]                 | Runtime·Gateway·Registry·Identity를 포함한 엔터프라이즈 배포 플랫폼 전반             |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background_Agents]] | 비동기·병렬·선제형 에이전트의 트리거·승인·알림 UX 설계                               |
| [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                  | 인간 개입 패턴(Breakpoints, Edit & Continue, Time Travel)                            |

## AI Engineering에서의 역할

Durable Execution은 에이전트를 "실패하면 처음부터 다시 돌리는 스크립트"에서 **장애를 전제로 설계된 분산 시스템**으로 끌어올린다. 토큰 비용 보호, 부작용 안전성, 장시간 HITL 대기를 애플리케이션 코드가 아닌 인프라 계약으로 해결하므로, 장기 실행 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]와 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background Agents]]의 실질적 기반이 된다.

## 관련 개념

[[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent_Frameworks]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]]

## 출처

- Temporal 공식 문서 "Durable Execution & AI Agents" — [docs.temporal.io](https://docs.temporal.io)
- Restate 공식 문서 "Virtual Objects & Durable AI Workflows" — [docs.restate.dev](https://docs.restate.dev)
- DBOS 공식 문서 "Lightweight Durable Execution on Postgres" — [docs.dbos.dev](https://docs.dbos.dev)
- Inngest 공식 문서 "Durable Agent Workflows" — [inngest.com/docs](https://www.inngest.com/docs)
