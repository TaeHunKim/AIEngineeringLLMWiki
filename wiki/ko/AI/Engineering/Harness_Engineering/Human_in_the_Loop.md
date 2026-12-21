---
order: 2
aliases:
  - ai/engineering/flow_engineering/graph_flow/human_in_the_loop
  - ai/engineering/harness_engineering/human_in_the_loop
---

# Human-in-the-Loop (HITL)

## 개요

**Human-in-the-Loop (HITL)**는 자동화된 AI 에이전트 실행 중 특정 시점에 **인간이 개입하여 검토, 승인, 수정**할 수 있도록 하는 아키텍처 패턴이다. State Interruptions(상태 인터럽트)와 Breakpoints(중단점)를 통해 에이전트를 일시 중단하고 인간의 판단을 기다린다.

## 왜 필요한가

완전 자동 에이전트는 다음 상황에서 위험:

```
위험 시나리오:
  에이전트: "고객 DB에서 특정 레코드를 삭제하겠습니다"
  → 되돌릴 수 없는 작업!
  → 인간 승인 없이 실행 금지

비즈니스 규정:
  "500만원 이상 결제는 CFO 승인 필요"
  "외부 API 호출 전 보안팀 검토 필요"
```

## HITL 패턴 유형

### 1. Breakpoints (정적 중단점)

미리 정의한 노드에서 항상 중단:

```python
# LangGraph 정적 중단점
graph = builder.compile(
    interrupt_before=["dangerous_action", "send_email"],  # 이 노드 전 중단
    interrupt_after=["data_fetch"]  # 이 노드 후 중단
)

result = graph.invoke(initial_state, config)
# → "dangerous_action" 노드 직전에 자동으로 중단
```

### 2. Dynamic Interrupts (동적 인터럽트)

실행 중 조건에 따라 동적으로 중단:

```python
from langgraph.types import interrupt

def action_node(state: AgentState):
    action = state["planned_action"]

    # 위험한 작업인 경우에만 인터럽트
    if action.is_destructive or action.cost > 100_000:
        # 인간에게 검토 요청
        approval = interrupt({
            "action_description": action.description,
            "estimated_cost": action.cost,
            "question": "이 작업을 승인하시겠습니까?"
        })

        if not approval["approved"]:
            return {"status": "rejected", "reason": approval.get("reason")}

    # 승인 후 실행
    result = execute_action(action)
    return {"action_result": result}
```

### 3. Edit & Continue (수정 후 계속)

인간이 에이전트 상태를 수정한 후 재개:

```python
# 그래프 실행 (중단점에서 멈춤)
thread_config = {"configurable": {"thread_id": "task_123"}}
result = graph.invoke(initial_state, thread_config)

# 현재 상태 확인
current_state = graph.get_state(thread_config)
print(current_state.values["draft_response"])  # LLM이 생성한 초안

# 인간이 상태 수정
graph.update_state(
    thread_config,
    {"draft_response": "수정된 답변 내용..."}  # 인간이 직접 수정
)

# 수정된 상태로 재개
final_result = graph.invoke(None, thread_config)
```

### 4. Time Travel (시간 여행)

이전 체크포인트로 롤백:

```python
# 모든 체크포인트 히스토리 확인
history = graph.get_state_history(thread_config)
for checkpoint in history:
    print(checkpoint.config["configurable"]["checkpoint_id"])

# 특정 체크포인트로 롤백
old_config = {"configurable": {"checkpoint_id": "checkpoint_v3"}}
result = graph.invoke(None, old_config)
```

## 실무 HITL 패턴

### Interrupt-on-Action (권장)

파괴적 작업에만 인터럽트 적용:

```python
DESTRUCTIVE_ACTIONS = ["delete", "send", "publish", "transfer_money"]

def should_interrupt(state: AgentState) -> bool:
    next_action = state.get("next_action", "")
    return any(action in next_action for action in DESTRUCTIVE_ACTIONS)
```

### Approval Workflow

다단계 승인 프로세스:

```python
def approval_node(state: AgentState):
    # Level 1: 팀장 승인 (10만원 이상)
    if state["cost"] > 100_000:
        team_lead_approval = interrupt({"approver": "team_lead", "amount": state["cost"]})
        if not team_lead_approval["approved"]:
            return {"status": "rejected"}

    # Level 2: CFO 승인 (500만원 이상)
    if state["cost"] > 5_000_000:
        cfo_approval = interrupt({"approver": "cfo", "amount": state["cost"]})
        if not cfo_approval["approved"]:
            return {"status": "rejected"}

    return {"status": "approved"}
```

## HITL + 비동기 실행

장시간 작업에서 인간 응답을 기다리는 동안 서버 리소스 낭비 방지:

```python
# 1. 작업 시작 → 인터럽트에서 중단
task_id = start_async_task(initial_state)

# 2. 서버가 다른 작업 처리 (중단 상태 DB에 저장)

# 3. 인간이 웹UI에서 승인
# POST /api/tasks/{task_id}/approve
# {"approved": true, "comment": "승인합니다"}

# 4. 서버가 재개
resume_task(task_id, human_input={"approved": True})
```

## Long-running Agent HITL

수 시간~수 일에 걸쳐 실행되는 에이전트에서 HITL은 기존과 다른 도전을 제시한다. 단순히 "잠시 멈추고 승인 받기"가 아니라 **며칠 후 재개**가 가능해야 한다.

### 기존 HITL vs Long-running HITL

```mermaid
flowchart LR
    subgraph short["기존 HITL (단기)"]
        A1["에이전트 실행<br/>(수 초~수 분)"] -->|중단| A2["인간 승인<br/>(수 분~수 시간 대기)"] -->|재개| A3["에이전트 완료<br/>(같은 프로세스)"]
    end
    subgraph long["Long-running HITL (장기)"]
        B1["에이전트 Phase 1<br/>(수 시간)"] -->|"중단 + 상태 영속 저장"| B2["인간 이벤트<br/>(웹훅/이메일/슬랙)<br/>수 시간~수 일 대기"] -->|"상태 복원 후 재개<br/>(새 프로세스)"| B3["에이전트 Phase 2<br/>(수 시간)"]
        B3 -->|반복 가능| B2
    end
```

### 구현 패턴 (LangGraph interrupt + 영속 checkpointer)

핵심은 승인 대기 동안 프로세스를 붙잡지 않는 것이다. 그래프는 `interrupt()`에서 상태를 checkpoint에 저장하고 끝나며, 승인 이벤트가 오면 같은 `thread_id`로 `Command(resume=...)`를 보내 이어 간다.

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command

class AuditState(TypedDict, total=False):
    scope: str
    findings: str
    approved: bool
    guidance: str
    report: str

def collect(state: AuditState):
    return {"findings": collect_audit_data(state["scope"])}      # Phase 1 (수 시간)

def lead_review(state: AuditState):
    # 그래프가 여기서 멈추고 checkpoint에 상태가 저장된다
    decision = interrupt({"ask": "감사 초안을 승인하시겠습니까?", "summary": state["findings"]})
    return {"approved": decision["approved"], "guidance": decision.get("guidance", "")}

def analyze(state: AuditState):
    return {"report": deep_analysis(state["findings"], state["guidance"])}  # Phase 2

builder = StateGraph(AuditState)
builder.add_node("collect", collect)
builder.add_node("lead_review", lead_review)
builder.add_node("analyze", analyze)
builder.add_edge(START, "collect")
builder.add_edge("collect", "lead_review")
builder.add_conditional_edges("lead_review", lambda s: "analyze" if s["approved"] else END)
builder.add_edge("analyze", END)
# 수일 단위 대기이므로 프로세스 재시작에도 살아남는 영속 checkpointer 사용
# (langgraph-checkpoint-postgres 패키지)
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string(DB_URL) as checkpointer:
    graph = builder.compile(checkpointer=checkpointer)
    config = {"configurable": {"thread_id": audit_id}}
    graph.invoke({"scope": scope}, config)   # Phase 1 실행 후 lead_review에서 중단

# --- 수 시간~수 일 후: 승인 웹훅/슬랙 핸들러 (다른 프로세스여도 무방) ---
with PostgresSaver.from_conn_string(DB_URL) as checkpointer:
    graph = builder.compile(checkpointer=checkpointer)
    graph.invoke(Command(resume={"approved": True, "guidance": "재무 항목 우선"}), config)
```

**운영 포인트**: 승인 요청 알림(이메일·슬랙)은 interrupt 직후 별도 작업으로 보내고, 타임아웃·에스컬레이션은 스케줄러가 기한이 지난 thread를 찾아 `resume` 값(예: `{"approved": False, "reason": "timeout"}`)으로 재개하는 방식으로 구현한다. 관리형 Agent Runtime은 이 checkpoint·재개·알림을 플랫폼 기능으로 제공한다 → [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]

## AI Engineering에서의 역할

HITL은 **에이전트 시스템의 안전 밸브**다. 완전 자동화와 안전성 사이의 균형을 잡아주며, 규제 산업(금융, 의료, 법률)에서 AI 자동화 도입을 가능하게 한다. Anthropic의 에이전트 안전 가이드라인에서도 위험 작업 전 인간 검토를 강력 권고한다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]

## 출처

- LangChain 공식 "Making it easier to build HITL agents with interrupt" — [langchain.com](https://www.langchain.com/blog/making-it-easier-to-build-human-in-the-loop-agents-with-interrupt)
- LangGraph HITL How-to — [langchain-ai.github.io](https://langchain-ai.github.io/langgraph/cloud/how-tos/human_in_the_loop_breakpoint/)
- "Architecting Human-in-the-Loop Agents" — [Medium](https://medium.com/data-science-collective/architecting-human-in-the-loop-agents-interrupts-persistence-and-state-management-in-langgraph-fa36c9663d6f)
