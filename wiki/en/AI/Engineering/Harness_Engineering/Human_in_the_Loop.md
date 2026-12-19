---
order: 3
aliases: ["en/ai/engineering/flow_engineering/graph_flow/human_in_the_loop"]
---

# Human-in-the-Loop (HITL)

## Overview

**Human-in-the-Loop (HITL)** is an architecture pattern that allows **humans to intervene for review, approval, and correction** at specific points during automated AI agent execution. It pauses agents and waits for human judgment through State Interruptions and Breakpoints.

## Why It's Needed

Fully automated agents are dangerous in the following situations:
```
Dangerous scenario:
  Agent: "I will delete specific records from the customer DB"
  → Irreversible action!
  → Must not execute without human approval

Business regulations:
  "Payments over $50,000 require CFO approval"
  "External API calls require security team review"
```

## HITL Pattern Types

### 1. Breakpoints (Static Interrupts)

Always interrupt at predefined nodes:
```python
# LangGraph static breakpoints
graph = builder.compile(
    interrupt_before=["dangerous_action", "send_email"],  # interrupt before these nodes
    interrupt_after=["data_fetch"]  # interrupt after these nodes
)

result = graph.invoke(initial_state, config)
# → Automatically pauses just before "dangerous_action" node
```

### 2. Dynamic Interrupts

Interrupt dynamically based on conditions during execution:
```python
from langgraph.types import interrupt

def action_node(state: AgentState):
    action = state["planned_action"]
    
    # Only interrupt for dangerous operations
    if action.is_destructive or action.cost > 100_000:
        # Request human review
        approval = interrupt({
            "action_description": action.description,
            "estimated_cost": action.cost,
            "question": "Do you approve this action?"
        })
        
        if not approval["approved"]:
            return {"status": "rejected", "reason": approval.get("reason")}
    
    # Execute after approval
    result = execute_action(action)
    return {"action_result": result}
```

### 3. Edit & Continue

Human modifies agent state then resumes:
```python
# Run graph (stops at breakpoint)
thread_config = {"configurable": {"thread_id": "task_123"}}
result = graph.invoke(initial_state, thread_config)

# Check current state
current_state = graph.get_state(thread_config)
print(current_state.values["draft_response"])  # LLM-generated draft

# Human modifies state
graph.update_state(
    thread_config,
    {"draft_response": "Modified response content..."}  # Human directly edits
)

# Resume with modified state
final_result = graph.invoke(None, thread_config)
```

### 4. Time Travel

Roll back to a previous checkpoint:
```python
# Check all checkpoint history
history = graph.get_state_history(thread_config)
for checkpoint in history:
    print(checkpoint.config["configurable"]["checkpoint_id"])

# Roll back to specific checkpoint
old_config = {"configurable": {"checkpoint_id": "checkpoint_v3"}}
result = graph.invoke(None, old_config)
```

## Practical HITL Patterns

### Interrupt-on-Action (Recommended)

Apply interrupt only to destructive actions:
```python
DESTRUCTIVE_ACTIONS = ["delete", "send", "publish", "transfer_money"]

def should_interrupt(state: AgentState) -> bool:
    next_action = state.get("next_action", "")
    return any(action in next_action for action in DESTRUCTIVE_ACTIONS)
```

### Approval Workflow

Multi-stage approval process:
```python
def approval_node(state: AgentState):
    # Level 1: Team lead approval (over $10,000)
    if state["cost"] > 10_000:
        team_lead_approval = interrupt({"approver": "team_lead", "amount": state["cost"]})
        if not team_lead_approval["approved"]:
            return {"status": "rejected"}
    
    # Level 2: CFO approval (over $500,000)
    if state["cost"] > 500_000:
        cfo_approval = interrupt({"approver": "cfo", "amount": state["cost"]})
        if not cfo_approval["approved"]:
            return {"status": "rejected"}
    
    return {"status": "approved"}
```

## HITL + Async Execution

Prevent server resource waste waiting for human responses in long-running tasks:
```python
# 1. Start task → pause at interrupt
task_id = start_async_task(initial_state)

# 2. Server handles other work (save paused state to DB)

# 3. Human approves from web UI
# POST /api/tasks/{task_id}/approve
# {"approved": true, "comment": "Approved"}

# 4. Server resumes
resume_task(task_id, human_input={"approved": True})
```

## Long-running Agent HITL

In agents running over hours to days, HITL presents different challenges than traditional cases. It must support **resuming after days**, not just "pause briefly and get approval."

### Traditional HITL vs Long-running HITL

```mermaid
flowchart LR
    subgraph short["Traditional HITL (short-term)"]
        A1["Agent execution<br/>(seconds~minutes)"] -->|Pause| A2["Human approval<br/>(minutes~hours wait)"] -->|Resume| A3["Agent complete<br/>(same process)"]
    end
    subgraph long["Long-running HITL (long-term)"]
        B1["Agent Phase 1<br/>(hours)"] -->|"Pause + persist state"| B2["Human event<br/>(webhook/email/Slack)<br/>hours~days wait"] -->|"Restore state + resume<br/>(new process)"| B3["Agent Phase 2<br/>(hours)"]
        B3 -->|Repeatable| B2
    end
```

### Implementation Pattern (LangGraph interrupt + durable checkpointer)

The key is not holding a process open while waiting for approval. The graph saves its state to a checkpoint at `interrupt()` and exits; when the approval event arrives, sending `Command(resume=...)` with the same `thread_id` continues it.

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
    return {"findings": collect_audit_data(state["scope"])}      # Phase 1 (hours)

def lead_review(state: AuditState):
    # The graph pauses here and its state is saved in the checkpoint
    decision = interrupt({"ask": "Approve the audit draft?", "summary": state["findings"]})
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
# Waits last days, so use a durable checkpointer that survives process restarts
# (langgraph-checkpoint-postgres package)
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string(DB_URL) as checkpointer:
    graph = builder.compile(checkpointer=checkpointer)
    config = {"configurable": {"thread_id": audit_id}}
    graph.invoke({"scope": scope}, config)   # runs Phase 1, then pauses at lead_review

# --- hours to days later: approval webhook/Slack handler (may be a different process) ---
with PostgresSaver.from_conn_string(DB_URL) as checkpointer:
    graph = builder.compile(checkpointer=checkpointer)
    graph.invoke(Command(resume={"approved": True, "guidance": "prioritize financial items"}), config)
```

**Operational notes**: send the approval request notification (email, Slack) as a separate job right after the interrupt, and implement timeouts and escalation with a scheduler that finds overdue threads and resumes them with a `resume` value (e.g., `{"approved": False, "reason": "timeout"}`). A managed Agent Runtime provides this checkpointing, resuming and notification as platform features → [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]

## Role in AI Engineering

HITL is the **safety valve of agent systems**. It balances full automation with safety, enabling AI automation adoption in regulated industries (finance, medical, legal). Anthropic's agent safety guidelines also strongly recommend human review before risky operations.

## Related Concepts
[[en/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow Patterns]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent Architectures]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]

## Sources
- LangChain Official "Making it easier to build HITL agents with interrupt" — [langchain.com](https://www.langchain.com/blog/making-it-easier-to-build-human-in-the-loop-agents-with-interrupt)
- LangGraph HITL How-to — [langchain-ai.github.io](https://langchain-ai.github.io/langgraph/cloud/how-tos/human_in_the_loop_breakpoint/)
- "Architecting Human-in-the-Loop Agents" — [Medium](https://medium.com/data-science-collective/architecting-human-in-the-loop-agents-interrupts-persistence-and-state-management-in-langgraph-fa36c9663d6f)
