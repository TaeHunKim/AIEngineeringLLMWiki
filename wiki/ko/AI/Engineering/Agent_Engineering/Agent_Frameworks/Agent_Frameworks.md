---
order: 0
aliases:
  - ai/engineering/agent_engineering/agent_infrastructure/agent_frameworks
  - ai/engineering/agent_engineering/agent_infrastructure/agent_infrastructure
  - ai/engineering/agent_engineering/agent_frameworks
---

# Agent Frameworks (에이전트 프레임워크)

## 개요

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow Patterns]]가 "언제 프레임워크가 필요한가"의 기준을 제시했다면, 이 문서는 "어떤 프레임워크를 고를 것인가"를 다룬다. 2024~2026년 사이 프로덕션급 에이전트 프레임워크가 빠르게 성숙했다. 각 프레임워크는 서로 다른 설계 철학(상태 그래프, 액터 모델, 역할 크루, SDK 네이티브)에서 출발했다.

## 하위 문서

| 문서                                                                            | 내용                                                   |
| ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]]   | LCEL, v1 create_agent·Middleware, legacy API 구분      |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]   | StateGraph, 조건부 종료, checkpoint·재개와 side effect |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]] | 인덱싱-질의 파이프라인, 이벤트 기반 Workflows          |

## LangGraph — 상태 그래프

[[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] 문서에서 상세히 다룬다. StateGraph 기반으로 노드·엣지를 명시적으로 정의하며, cyclical flow와 durable execution(체크포인트 기반 재개)이 강점이다. LangChain 생태계와 통합이 깊다.

## LangChain Deep Agents — Agent Harness

LangGraph가 저수준 실행 런타임이라면, **Deep Agents**(`pip install deepagents`)는 그 위에 올라가는 "batteries-included agent harness"다. 장기 태스크(long-horizon task)에서 팀마다 직접 구현해야 했던 플래닝·컨텍스트 관리·하위 위임·안전 장치를 표준 레이어로 제공한다.

```python
from deepagents import DeepAgent

agent = DeepAgent(
    model="claude-sonnet-4-6",
    system_prompt="대규모 코드베이스 리팩토링을 수행하는 에이전트",
)

# write_todos로 태스크를 구조화 → subagent에 병렬 위임
result = await agent.run("src/ 디렉터리 전체를 async/await 패턴으로 마이그레이션해줘")
```

**4개 레이어 아키텍처**:

| 레이어                | 역할            | 주요 기능                                                             |
| --------------------- | --------------- | --------------------------------------------------------------------- |
| Execution Environment | 도구 실행 환경  | MCP 서버 연동, 샌드박스 코드 실행, 타입 안전 이벤트 스트리밍          |
| Context Management    | 컨텍스트 최적화 | 자동 요약·오프로딩, AGENTS.md 기반 skill loading, prompt caching      |
| Delegation            | 하위 위임       | `write_todos`로 태스크 플래닝, subagent spawning(독립 context window) |
| Steering              | 제어·안전       | Human-in-the-Loop 인터럽트, 파일시스템 접근 제어(선언적)              |

**LangGraph와의 관계**: LangGraph = 저수준 그래프 런타임(커스텀 워크플로 최대 제어권), Deep Agents = 프로덕션 에이전트를 위한 opinionated harness 레이어(기본값 제공, 빠른 시작). 두 레이어는 스택에서 공존한다.

**특징**:

- **`write_todos`**: 복잡한 목표를 구조화된 태스크 트리로 분해 → 단계별 추적
- **Subagent spawning**: 각 서브태스크를 독립된 context window에서 병렬 실행 — 메인 에이전트 컨텍스트 오염 없음 (→ [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]]의 Orchestrator 패턴)
- **Virtual filesystem**: 세션 간 지식 영속화 — AGENTS.md로 skill을 정적 로딩, 대형 tool 결과는 파일에 오프로드
- **Context offloading**: 대화 히스토리 자동 압축 + 정적 시스템 프롬프트 prompt caching으로 토큰 비용 절감

## Microsoft Agent Framework (구 AutoGen · Semantic Kernel 통합)

**Microsoft Agent Framework 1.0**(2026-04-03 GA)은 Microsoft의 **AutoGen**(액터 모델 기반 비동기 멀티 에이전트 오케스트레이션)과 **Semantic Kernel**(엔터프라이즈 상태 관리·타입 안전성·필터·커넥터 생태계)을 하나의 **.NET + Python 통합 SDK**로 합친 프로덕션 프레임워크다.

- **핵심 특징**: 선언적 YAML 에이전트 정의, MCP·A2A 네이티브 지원, Azure AI Foundry 거버넌스·OpenTelemetry 추적 통합.
- **기존 계보**: AutoGen v0.4(액터 런타임)와 Semantic Kernel은 유지보수 모드(버그·보안 패치)로 전환됐으며, 신규 .NET/Azure 및 멀티 에이전트 프로젝트는 Microsoft Agent Framework를 표준으로 검토한다 → 선택 기준은 [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]].

## CrewAI — Role-Based Crews and Flows

**역할(Role) 기반**의 크루 구성이 핵심 은유다. 각 에이전트에 역할(Role)·목표(Goal)·배경 스토리(Backstory)를 부여하고, 이들을 "Crew"로 묶어 순차 또는 계층적으로 실행한다.

```python
from crewai import Agent, Task, Crew, Process

researcher = Agent(
    role="시장 조사원",
    goal="경쟁사 최신 동향을 조사한다",
    backstory="10년 경력의 시장 분석가",
)
writer = Agent(role="보고서 작성자", goal="조사 결과를 보고서로 정리한다")

crew = Crew(
    agents=[researcher, writer],
    tasks=[Task(description="경쟁사 A 분석", agent=researcher),
           Task(description="분석 결과 보고서 작성", agent=writer)],
    process=Process.sequential,  # 또는 Process.hierarchical
)
crew.kickoff()
```

**Flows**는 CrewAI의 결정론적 오케스트레이션 레이어로, Crew(자율적) + 명시적 제어 흐름(결정론적)을 결합한다 — [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]]의 Workflow/Agent 스펙트럼에서 중간 지점에 해당한다.

## OpenAI Agents SDK — Handoffs, Guardrails, Tracing

OpenAI가 실험적 Swarm 프레임워크를 프로덕션급으로 발전시킨 것. 세 가지 1급 개념이 핵심이다.

```python
from agents import Agent, handoff, Runner

billing_agent = Agent(name="Billing", instructions="결제 문의를 처리한다")
support_agent = Agent(
    name="Triage",
    instructions="문의를 분류하고 적절한 에이전트로 넘긴다",
    handoffs=[handoff(billing_agent)],   # Handoff: 다른 에이전트로 제어 이전
)

result = Runner.run_sync(support_agent, "환불 어떻게 하나요?")
```

**핵심 개념**:

- **Handoffs**: 한 에이전트가 대화의 제어권을 통째로 다른 에이전트에 넘김 (CrewAI의 역할 분담과 달리 대화 컨텍스트가 그대로 이전)
- **Guardrails**: 입출력에 대한 병렬 체크 함수 — 조건 위반 시 실행 중단 → [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]]
- **Tracing**: 내장 실행 추적 — OpenAI 대시보드에서 바로 시각화

## Claude Agent SDK — Subagents and Session Store

Claude Code의 내부 하네스를 범용 SDK로 공개한 것. **Claude Code와 동일한 에이전트 루프**(파일 시스템 접근, 코드 실행, 서브에이전트 위임)를 자체 애플리케이션에 내장할 수 있다.

```python
import asyncio

from claude_agent_sdk import (
    AgentDefinition,
    ClaudeAgentOptions,
    ClaudeSDKClient,
    ResultMessage,
    query,
)

options = ClaudeAgentOptions(
    system_prompt="코드 리뷰를 수행하는 에이전트",
    allowed_tools=["Read", "Grep", "Glob", "Agent"],  # Agent: subagent 위임 도구
    agents={
        "security-reviewer": AgentDefinition(
            description="보안 취약점 검토 전담",
            prompt="보안 취약점을 검토한다.",
            tools=["Read", "Grep", "Glob"],
        ),
        "style-reviewer": AgentDefinition(
            description="코드 스타일 검토 전담",
            prompt="코드 스타일을 검토한다.",
            tools=["Read", "Grep", "Glob"],
        ),
    },
)


async def main():
    # query(): 단발성 작업
    async for message in query(prompt="src/ 디렉터리를 리뷰해줘", options=options):
        if isinstance(message, ResultMessage):
            print(message.result)

    # ClaudeSDKClient: multi-turn
    async with ClaudeSDKClient(options=options) as client:
        await client.query("src/ 디렉터리를 리뷰해줘")
        async for message in client.receive_response():
            print(message)
        await client.query("가장 심각한 문제부터 정리해줘")
        async for message in client.receive_response():
            print(message)


asyncio.run(main())
```

**특징**:

- **Subagents**: 컨텍스트를 분리한 채로 위임되는 하위 에이전트 — 메인 에이전트의 컨텍스트 창을 오염시키지 않음
- **Session**: 대화 transcript가 로컬에 자동 저장되어 `resume`·`continue_conversation`·`fork_session`으로 이어서 실행한다. 다른 호스트에서 재개하려면 `session_store` adapter로 외부 저장소에 mirroring한다 (→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]]의 durable execution과 같은 문제의식)
- Claude Code가 실전에서 검증한 "하네스" 설계를 그대로 재사용 가능

## 경량·타입 안전·분산 런타임 생태계

- **Pydantic AI**: Pydantic 팀이 만든 Python 타입 안전 에이전트 프레임워크. 의존성 주입(dependency injection), 엄격한 출력 스키마 검증, OpenTelemetry(Logfire) 계측과 Temporal/DBOS 기반 내구성 실행 연동을 깔끔하게 제공한다.
- **Agno**(구 Phidata): Python 기반의 초경량 인스턴스화 오버헤드와 내장 메모리·지식 베이스·멀티모달 지원이 강점이다.
- **Vercel AI SDK & Mastra**: TypeScript/Node.js 풀스택 팀의 표준 축. Vercel AI SDK가 모델 추상화·스트리밍·도구 루프를 담당하고, **Mastra**가 그 위에서 워크플로 그래프·에이전트·RAG를 통합한다.
- **Spring AI & Dapr Agents**: JVM/마이크로서비스 기업 환경에서 기존 분산 시스템(상태 저장소, pub/sub, 워크로드 신원, 재시도) 안에 에이전트를 직접 내장할 때 선택된다.

프로덕션에서 장애 복구와 다일(multi-day) 대기가 필요할 때는 위 프레임워크의 추론 로직 하단에 Temporal·Restate·DBOS 같은 전용 엔진을 결합한다 → [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]].

## 프레임워크 선택 가이드

| 프레임워크                | 핵심 은유             | 강점                                                     | 적합 상황                                        |
| ------------------------- | --------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| LangGraph                 | 상태 그래프           | 체크포인터, cyclical flow, 세밀한 상태 제어              | 복잡한 조건부 분기·HITL 그래프                   |
| Deep Agents               | Agent harness         | 장기 태스크 플래닝, subagent spawning, 컨텍스트 오프로딩 | LangGraph 위에서 프로덕션 에이전트를 빠르게 구축 |
| Microsoft Agent Framework | 통합 엔터프라이즈 SDK | .NET+Python, MCP/A2A 네이티브, Azure 거버넌스            | 엔터프라이즈 .NET/Azure 및 대규모 멀티 에이전트  |
| CrewAI                    | 역할 크루 + Flows     | 빠른 프로토타이핑, 직관적 역할 분담                      | 명확히 분업 가능한 태스크 (조사→작성→검토)       |
| OpenAI Agents SDK         | Handoff               | 내장 Guardrails/Tracing                                  | OpenAI 생태계, 고객지원형 분기                   |
| Claude Agent SDK          | Subagent + Session    | Claude Code 하네스 재사용                                | 코딩 에이전트, 장기 세션 재개                    |
| Pydantic AI               | 타입 안전 DI          | 엄격한 Pydantic 검증, 낮은 추상화 오버헤드               | Python 백엔드·강타입 프로덕션 서비스             |
| Agno                      | 경량 런타임           | 낮은 오버헤드, 멀티모달                                  | 지연시간에 민감한 Python 프로덕션 배포           |
| Vercel AI SDK / Mastra    | TS 스트리밍·워크플로  | JS/TS 웹 생태계 통합                                     | 풀스택 Node.js / Next.js 팀                      |
| Spring AI / Dapr Agents   | 분산 마이크로서비스   | JVM·사이드카 상태/pub-sub/신원 통합                      | 기존 Java/Kubernetes 분산 백엔드                 |

## Agent Framework Tradeoffs

프레임워크 도입은 공짜가 아니다. [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]]가 지적하듯, 프레임워크는 프롬프트와 제어 흐름을 추가 레이어 뒤에 숨긴다.

```
프레임워크 도입 비용:
  - 디버깅 난이도 증가 (프레임워크 내부 동작을 이해해야 함)
  - 버전 업그레이드마다 API 변경 리스크
  - 벤더/생태계 락인

프레임워크 도입 이득:
  - 지속 상태·체크포인트·재시도 로직을 직접 구현할 필요 없음
  - 관찰가능성(Observability) 통합이 기본 제공되는 경우가 많음
  - 팀 표준화 — 여러 엔지니어가 같은 패턴으로 작업
```

**실무 권고**: 먼저 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]]의 5가지 패턴을 직접 API 호출로 구현해보고, 상태 관리·동시성·역할 분담 중 실제로 부족한 지점이 드러나면 그때 해당 강점을 가진 프레임워크로 이전한다.

## AI Engineering에서의 역할

Agent Frameworks는 에이전트 설계의 "언어"에서 "제품"으로의 전환을 대표한다. 프레임워크 선택은 아키텍처([[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]])와 워크플로 패턴([[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]]) 결정 이후에 이뤄져야 하는 구현 세부사항이며, 잘못된 순서로 접근하면(프레임워크부터 고르고 아키텍처를 끼워 맞추면) 불필요한 복잡도로 이어진다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]]

## 출처

- Microsoft Research "AutoGen v0.4: A New Foundation" — [microsoft.com/research](https://www.microsoft.com/en-us/research/blog/autogen-v0-4-reimagining-the-foundation-agentic-ai-frameworks/)
- Microsoft "Microsoft Agent Framework" 1.0 GA 발표 (2026-04-03) — [microsoft.com](https://www.microsoft.com)
- CrewAI 공식 문서 — [docs.crewai.com](https://docs.crewai.com)
- OpenAI "New tools for building agents" — [openai.com](https://openai.com/index/new-tools-for-building-agents/)
- OpenAI Agents SDK 문서 — [openai.github.io/openai-agents-python](https://openai.github.io/openai-agents-python/)
- Anthropic "Claude Agent SDK" — [docs.claude.com](https://docs.claude.com/en/api/agent-sdk/overview)
- Anthropic "Subagents in the SDK" — [code.claude.com](https://code.claude.com/docs/en/agent-sdk/subagents)
- Anthropic "Work with sessions" — [code.claude.com](https://code.claude.com/docs/en/agent-sdk/sessions)
- Pydantic AI 공식 문서 — [ai.pydantic.dev](https://ai.pydantic.dev)
- Agno 공식 문서 — [docs.agno.com](https://docs.agno.com)
- Mastra 공식 문서 — [mastra.ai/docs](https://mastra.ai/docs)
- Spring AI 공식 문서 — [docs.spring.io/spring-ai/reference](https://docs.spring.io/spring-ai/reference/)
- Dapr Agents 공식 문서 — [docs.dapr.io](https://docs.dapr.io)
- AI Engineering from Scratch, Phase 14 · Lessons 14-18 (AutoGen, CrewAI, OpenAI Agents SDK, Claude Agent SDK, Agno/Mastra) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
