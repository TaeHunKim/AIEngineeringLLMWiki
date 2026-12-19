---
order: 3
aliases: ["en/ai/engineering/harness_engineering/harness_evaluation/benchmarking"]
---

# Benchmarking

## Overview

**Benchmarking** is an evaluation methodology that uses standardized test sets to measure LLM capabilities and enable objective comparison between models. While there are limitations to summarizing complex LLM capabilities in a single number, it is essential for setting community standards and tracking progress.

## Major Benchmarks

### MMLU (Massive Multitask Language Understanding)

- **Authors**: Hendrycks et al. (2021)
- **Content**: 57 subjects × 15,000+ multiple choice questions (elementary math to professional law and medicine)
- **Measures**: General world knowledge + problem-solving ability
- **Status**: Saturated as frontier models converged past 85–90%; now mainly used as a baseline floor alongside harder variants such as MMLU-Pro and GPQA.

```
Subject examples:
  Elementary/Middle/High school math, US History, Computer Science
  Law, Medicine, Physics, Psychology, Economics — 57 fields total
  → Most cited benchmark for measuring a language model's "education level"
```

### HumanEval

- **Authors**: Chen et al., OpenAI (2021)
- **Content**: 164 Python function writing problems (docstring → code generation)
- **Measures**: Coding ability (pass rate = pass@k)
- **Feature**: Objective correct/incorrect determination via unit tests

```python
# HumanEval problem example
def has_close_elements(numbers: List[float], threshold: float) -> bool:
    """Check if in given list of numbers, are any two numbers closer to each other
    than given threshold.

    >>> has_close_elements([1.0, 2.0, 3.0], 0.5)
    False
    >>> has_close_elements([1.0, 2.8, 3.0, 4.0, 5.0, 2.0], 0.3)
    True
    """
    # Model must write this function body
```

**pass@k metric**: Probability that at least one of k generations passes the test

### HellaSwag

- **Authors**: Zellers et al. (2019)
- **Content**: Everyday situation next-sentence selection (4-choice)
- **Measures**: Common sense reasoning
- **Feature**: Wrong choices designed to be statistically plausible (to confuse AI)

```
Situation: "He went out to the lawn with a hose."
Correct: "He started watering the flower bed."
Wrong: "He jumped out of the car." (statistically plausible but contextually wrong)
```

### GSM8K

- 8,500 elementary to middle school math word problems
- Historically popular for Chain-of-Thought evaluation; now effectively saturated on frontier models

### MATH

- High school to college mathematics competition problems
- Includes calculus, linear algebra, probability (with reasoning models shifting evaluation toward AIME and FrontierMath)

### GPQA (Graduate-level Google-Proof Q&A)

- Problems difficult even for PhD-level experts (biology, chemistry, physics)
- Measures deep expertise "not easily found by Googling"

### SWE-bench

- Real GitHub issue resolution benchmark
- Measures an LLM's ability to fix real repository bugs and pass unit tests

#### SWE-bench Verified (2024)

- **Created by**: OpenAI, which removed issues with insufficient descriptions or that were inherently unsolvable from the original SWE-bench, producing a human-validated **500-problem subset**
- **Significance**: The original SWE-bench had been criticized for mixing in "actually unsolvable" problems that skewed model comparisons. For a time it was the headline metric cited in frontier model announcements
- **Current status**: OpenAI stopped reporting Verified scores in 2026-02. In its own audit, 59.4% of 138 problems that models often failed had flawed tests or problem descriptions, and it also found evidence of training-data contamination (vendor's own analysis)

#### SWE-bench Pro (Scale AI, 2025-09)

A harder problem set than Verified — requiring changes spanning multiple files and longer-horizon work. However, in a 2026-07 audit OpenAI estimated that about 30% of Pro tasks are broken (overly strict tests, underspecified prompts, etc.) and retracted its recommendation to adopt Pro (vendor's own analysis). Read coding benchmark scores only after checking task quality.

## Agent-Specific Benchmarks

| Benchmark              | Measures                                                                                                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BFCL**               | Function Calling accuracy                                                                                                                                                                                   |
| **τ-bench / τ²-bench** | Real business automation tasks — τ²-bench extends τ-bench to include multi-turn interaction with a user simulator                                                                                           |
| **WebArena**           | Web browser automation                                                                                                                                                                                      |
| **OSWorld**            | OS-level task execution                                                                                                                                                                                     |
| **Terminal-Bench 2.0** | Complex task execution in a terminal environment — practical shell tasks mixing file manipulation, builds, and debugging                                                                                    |
| **ARC-AGI-2**          | Pure pattern reasoning — designed to resist solving via pretraining-data memorization, isolating "reasoning about novel problems" separately from agentic tool-use ability                                  |
| **GAIA**               | General AI assistant capabilities                                                                                                                                                                           |
| **AgentBench**         | Multi-environment agent capabilities                                                                                                                                                                        |
| **RULER / NoLiMa**     | Effective long-context window measurement via multi-hop tracing and non-literal semantic inference beyond vanilla NIAH (→ [[en/AI/Engineering/Context_Engineering/Lost_in_the_Middle\|Lost in the Middle]]) |

### GAIA (General AI Assistants)

Jointly developed by Meta, HuggingFace, and others. Consists of 466 real-world questions that are **easy for humans but difficult for AI** — requiring multi-step web search, file processing (PDF, spreadsheet, image), and tool combination.

```
3 difficulty levels:
  Level 1: Under 5 steps of reasoning, minimal tool use
  Level 2: 5~10 steps, multiple tool combinations needed
  Level 3: Arbitrary length planning, extensive tool use

Feature: Answers are clear and verifiable (fact-based, short answer)
         yet require multi-step reasoning "not directly searchable on Google"
         → Measures "agent problem-solving ability" not just pure knowledge recall
```

GAIA is famous for revealing the gap between agentic tool-use ability and pure language ability — human evaluators scored 92% while GPT-4 (without tools) scored only 15%.

### AgentBench

Developed by Tsinghua University et al. A benchmark suite that comprehensively measures LLM agent reasoning and decision-making across **8 different environments** (OS, DB, Knowledge Graph, Digital Card Game, Grid World, Web Shopping, Web Browsing, SQL).

```
AgentBench's 8 environment types:
  Operating System · Database · Knowledge Graph
  Digital Card Game · House-holding (grid world)
  Web Shopping · Web Browsing · SQL

Measurement goal: "Generalization across diverse environments" not single-task
                  → Verify whether an agent specialized in one environment also works in others
```

Both GAIA and AgentBench fall under the "static benchmarks" layer covered in [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] — actual product evaluation also needs complementary custom offline and online evaluation.

### GDPval (OpenAI, 2025)

Evaluates models on real work products with economic value. It consists of 1,320 tasks (a public gold subset of 220) across 44 occupations in the 9 industries contributing most to US GDP, built by professionals averaging over 10 years of experience — reports, legal documents, slides, spreadsheets and more — and other experts blindly compare model deliverables against human expert deliverables pairwise. It is a leading example of asking "can it actually do the job?" after multiple-choice and short-answer benchmarks saturated, though its tasks are close to single-deliverable generation and don't cover iterative collaboration or context gathering.

## Benchmark Limitations

### 1. Data Contamination

Performance overestimated when test questions are included in training data:

```
LLM training data: web crawl up to 2021
MMLU released: 2020 → some questions may be in training data
→ Difficult to distinguish "memorized" from "understood"
```

### 2. Simple Benchmark Optimization (Goodhart's Law)

"When a measure becomes a target, it ceases to be a good measure":

```
Model trained specifically for MMLU → high MMLU but diverges from actual capability
```

### 3. Narrow Measurement Scope

Composite capabilities like multimodal, long context, code execution are hard to measure with a single benchmark.

### 4. Rapid Saturation

Latest models nearly saturate existing benchmarks:

- MMLU: Top models converging in the 85~90% range
- HellaSwag: Top models 95%+ → no longer discriminating

## Evaluation Runners

The benchmark **dataset** and the **runner** that executes it against a model are separate things. The same benchmark yields different scores under different prompt formats, few-shot counts, and scoring methods, so pinning the runner for reproducibility is a precondition for comparison.

| Framework                                 | Notes                                                                                                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **lm-evaluation-harness** (EleutherAI)    | Runs dozens of standard benchmarks behind one interface; the basis of open-model comparison leaderboards                    |
| **Inspect AI** (UK AI Security Institute) | Open-source framework built on Task/Solver/Scorer; supports **agent evaluation** including tool use and sandboxed execution |

Writing your own golden-set evaluation in the same structure (dataset + execution logic + scoring) lets public benchmarks and internal evals run in one pipeline.

## Practical Benchmark Selection Strategy

```text
# 1. Task-specific benchmarks first
"Code generation service" → HumanEval, SWE-bench
"Math education service" → MATH, GSM8K
"Medical AI" → MedQA, USMLE
"General QA" → MMLU, TriviaQA

# 2. Build internal golden set
internal_test_set = [
    {"input": actual_user_query, "expected": expert_written_answer}
    for sample in production_samples
]
# → Evaluation reflecting actual use cases

# 3. Periodic re-evaluation
weekly_benchmark_run = schedule(
    evaluate_model(internal_test_set + standard_benchmarks),
    cron="0 0 * * 1"  # every Monday
)
```

## Role in AI Engineering

Benchmarking provides **objective criteria for model selection, prompt optimization, and fine-tuning effectiveness measurement**. The dual strategy of comparing models with community-recognized benchmarks while measuring actual production performance with internal domain-specific tests is recommended.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing|Eval Validity and Benchmark Auditing]]
[[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation|Human Evaluation]] · [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization|Continuous Optimization]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|Loop_Engineering/RL Environments]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval-Driven Development]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi-Agent Coordination]]

## Sources

- Hendrycks et al. (2021) "MMLU" — [arXiv:2009.03300](https://arxiv.org/abs/2009.03300)
- Chen et al. (2021) "HumanEval" — [arXiv:2107.03374](https://arxiv.org/abs/2107.03374)
- OpenAI (2024) "Introducing SWE-bench Verified" — [openai.com](https://openai.com/index/introducing-swe-bench-verified/)
- OpenAI (2026) "Why SWE-bench Verified no longer measures frontier coding capabilities" — [openai.com](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- OpenAI (2026) "Separating signal from noise in coding evaluations" — [openai.com](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
- Deng et al. (Scale AI, 2025) "SWE-Bench Pro" — [arXiv:2509.16941](https://arxiv.org/abs/2509.16941)
- Mialon et al. (Meta/HuggingFace, 2023) "GAIA: A Benchmark for General AI Assistants" — [arXiv:2311.12983](https://arxiv.org/abs/2311.12983)
- Liu et al. (Tsinghua, 2023) "AgentBench: Evaluating LLMs as Agents" — [arXiv:2308.03688](https://arxiv.org/abs/2308.03688)
- Terminal-Bench 2.0 — [tbench.ai](https://www.tbench.ai)
- Chollet et al. (2024/2025) "ARC-AGI-2" — [arcprize.org](https://arcprize.org/arc-agi/2/)
- EleutherAI "lm-evaluation-harness" — [github.com](https://github.com/EleutherAI/lm-evaluation-harness)
- UK AI Security Institute "Inspect AI" — [inspect.aisi.org.uk](https://inspect.aisi.org.uk)
- IBM "What Are LLM Benchmarks?" — [ibm.com](https://www.ibm.com/think/topics/llm-benchmarks)
- DataCamp "LLM Benchmarks Explained" — [datacamp.com](https://www.datacamp.com/tutorial/llm-benchmarks)
- AI Engineering from Scratch, Phase 14 · Lesson 19 (Benchmarks — SWE-bench, GAIA, AgentBench) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
- Patwardhan et al. (2025) "GDPval: Evaluating AI Model Performance on Real-World Economically Valuable Tasks" — [arXiv:2510.04374](https://arxiv.org/abs/2510.04374)
