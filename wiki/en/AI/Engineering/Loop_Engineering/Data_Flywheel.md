---
order: 1
---

# Data Flywheel

## Overview

A **Data Flywheel** is a **self-reinforcing cycle** where the more an AI system is used, the more high-quality data accumulates, and improving the model with that data drives more usage. It applies the Flywheel Effect from business strategy to AI.

```mermaid
flowchart TD
    A[Users use AI] --> B[Real interaction data collected]
    B --> C["Data analysis & filtering"]
    C --> D["Model fine-tuning / prompt improvement"]
    D --> E[Better AI]
    E --> A
```

## Agent-in-the-Loop Framework

**Core idea**: Agents don't just execute tasks — they also automatically generate training data during execution.

```python
from langchain_core.runnables import RunnableLambda
from langsmith import Client

class AgentInTheLoop:
    """Agent that simultaneously generates training data while executing"""
    
    def __init__(self, agent, evaluator, data_store):
        self.agent = agent
        self.evaluator = evaluator
        self.data_store = data_store
    
    def run_and_collect(self, user_query: str) -> dict:
        # 1. Execute agent
        response = self.agent.run(user_query)
        
        # 2. Automatic quality evaluation
        quality_score = self.evaluator.score(
            query=user_query,
            response=response
        )
        
        # 3. Add only high-quality responses to dataset
        if quality_score >= 0.8:
            self.data_store.add({
                "input": user_query,
                "output": response,
                "quality_score": quality_score,
                "timestamp": datetime.now().isoformat()
            })
        
        return {"response": response, "score": quality_score}
    
    def trigger_finetuning_if_ready(self, threshold=1000):
        """Trigger fine-tuning when enough data accumulates"""
        if len(self.data_store) >= threshold:
            finetune_model(self.data_store.get_all())
            self.data_store.clear()
```

## Data Collection Strategies

### 1. Implicit Feedback

Extracting quality signals from user behavior:

```python
# User behavior → quality signals
behavior_signals = {
    "copy response": 0.8,        # judged as useful
    "no follow-up": 0.7,         # likely satisfied
    "thumbs up": 1.0,            # explicit positive
    "follow-up question": -0.3,  # dissatisfaction signal
    "session exit": -0.5,        # abandonment
    "thumbs down": -1.0,         # explicit negative
}

def compute_quality_signal(session_events: list) -> float:
    score = 0.5  # baseline
    for event in session_events:
        score += behavior_signals.get(event["type"], 0)
    return max(0, min(1, score))
```

### 2. Explicit Feedback

```python
# RLHF-style preference collection
def collect_preference(query: str, response_a: str, response_b: str) -> str:
    """Ask user to choose between two responses"""
    return display_pairwise_comparison(response_a, response_b)
    # → Selected response becomes training data
```

### 3. LLM-as-a-Judge Automated Filtering

```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy

def auto_filter_high_quality(samples: list) -> list:
    """Select only high-quality samples using LLM judge"""
    results = evaluate(dataset=samples, metrics=[faithfulness, answer_relevancy])
    
    high_quality = [
        sample for sample, score in zip(samples, results.scores)
        if score["answer_relevancy"] > 0.8 and score["faithfulness"] > 0.9
    ]
    return high_quality
```

## RAG Data Flywheel Real Example

**Goal**: Make the retrieval system progressively more accurate

```
Week 1: Basic RAG deployed
  → 1,000 user queries collected

Week 2: Retrieval failure pattern analysis
  → "Cannot find" responses = retrieval misses
  → Top 20% query patterns identified

Week 3: Chunking strategy optimization
  → Chunk size adjusted based on failed queries
  → +11.7% Recall improvement (internal measurement)

Week 4: Query Expansion introduced
  → Frequently failing queries → expanded with Multi-Query
  → Additional +8.3% Recall improvement

→ Continue iterating
```

## Data Flywheel Components

```mermaid
flowchart LR
    PS["Production System"] --> DC["Data Collection<br/>& Labeling"]
    DC --> MT["Model Training<br/>& Evaluation"]
    MT --> DM["Deploy New Model"]
    DM --> PS
```

4 core elements:
1. Data collection pipeline (automation essential)
2. Quality filtering (LLM-as-a-Judge or human)
3. Training trigger (when data threshold is reached)
4. Deployment gating (prevent performance regression)

## Data Quality Management

```python
class DataQualityPipeline:
    def process(self, raw_sample: dict) -> Optional[dict]:
        # 1. Basic filter
        if len(raw_sample["output"]) < 50:  # remove too-short responses
            return None
        
        # 2. Deduplication
        if self.is_duplicate(raw_sample):
            return None
        
        # 3. Toxicity filter
        if self.toxicity_score(raw_sample["output"]) > 0.3:
            return None
        
        # 4. Quality score
        quality = self.llm_judge(raw_sample)
        if quality < 0.7:
            return None
        
        return {**raw_sample, "quality_score": quality}
```

## Agent Quality Flywheel

A Data Flywheel structure specialized for agent systems. Unlike general LLM flywheels, **execution trace** data is the core:

```mermaid
flowchart TD
    Q["① Define Quality<br/>Clearly define agent success criteria"] --> I
    I["② Instrument<br/>Collect execution traces with Agent Observability Suite"] --> E
    E["③ Evaluate<br/>Critic Agent auto-evaluates execution traces<br/>Agent Simulation for pre-validation"] --> F
    F["④ Feedback Loop<br/>Improve prompts/tools/architecture<br/>Register new version in Agent Registry"] --> Q
```

```
Data Flywheel vs Agent Quality Flywheel comparison:

Data Flywheel:
  User interaction → text data → fine-tuning → better responses

Agent Quality Flywheel:
  Agent execution → execution trace → Critic Agent evaluation
  → Failure pattern identification → improvement → Agent Simulation validation
  → Deploy → repeat
  
  Key difference: data is "execution traces" not text
```

Infrastructure for the agent flywheel to work: Agent Observability Suite (instrumentation) + Critic Agent (evaluation) + Agent Simulation (validation) + Agent Registry (version management). Details → [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]]

## Self-Evolving Data Flywheel *(2025-2026)*

Synthetic candidates and execution traces can be verified and reused as training data. In a dual flywheel combining production traces with simulated traces, track their provenance, quality and distribution separately. Automatic verification does not guarantee correctness or improvement. See [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]] and [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers|Reward Models and Verifiers]] for RL environments and verifiable rewards.

## Role in AI Engineering

The Data Flywheel connects production signals to evaluation and improvement. Agent systems require collection, validation and privacy protection for execution traces as well as independent regression evaluation.

## Related Concepts
[[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human Evaluation]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]] · [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop Networks and Anchors]]

## Sources
- Lilian Weng (2023) "LLM-powered Autonomous Agents" — [lilianweng.github.io](https://lilianweng.github.io/posts/2023-06-23-agent/)
- "Self-Evolving Data Flywheel" — [emergentmind.com](https://www.emergentmind.com/topics/self-evolving-data-flywheel-d6bab9fb-b333-4f84-a20a-5dcf55ee8dbd)
- "AgenticQwen: Training Small Agentic LMs with Dual Data Flywheels" (2025) — [arxiv.org/abs/2604.21590](https://arxiv.org/abs/2604.21590)
- "Self-Distilled RLVR" (2025) — [arxiv.org/abs/2604.03128](https://arxiv.org/abs/2604.03128)
