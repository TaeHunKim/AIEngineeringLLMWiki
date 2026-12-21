---
order: 6
---

# Eval-Driven Development

## Overview

Benchmarks answer "is this model generally capable?" but not "does this agent produce results fit for our product?" **Eval-Driven Development** (EDD) places evaluation not at a final inspection step but as the **outer loop** that drives every other choice. Anthropic's guidance is: "Start with simple prompts, optimize with comprehensive evaluation, and only add multi-step agent systems when needed."

## Evaluation Inside the Development Loop

1. **Write evals**: before changing anything, record expected behavior as cases and grading rules, and note the baseline score.
2. **Change and run**: change one of prompt, tools, harness, or model, and run the same cases.
3. **Classify failures**: read failing traces and split causes into input, retrieval, tool, reasoning, and grading errors.
4. **Add to the regression set**: keep fixed failures as cases so later changes can be checked for breaking them again.

```mermaid
flowchart LR
    W["Write evals"] --> C["Change"] --> R["Run and grade"] --> F["Classify failures"] --> G["Regression set"]
    G --> C
```

## 3-Layer Evaluation

```
1. Static Benchmarks
   General capability comparison, regression gating
   Code: SWE-bench family · Browsing/Desktop: WebArena, OSWorld
   General: GAIA · Tool use: BFCL V4
   Caution: Data contamination — SWE-bench+ research found 32.67% solution leakage
            → Report scores only after checking the audit history

2. Custom Offline Evals
   Evaluation tailored to your product's actual shape
     - LLM-as-Judge (Langfuse, Phoenix, Opik)
     - Execution-based: actually run patches and verify test passage
     - Trajectory-based: compare against ground-truth action sequences
       (OSWorld-Human research: top agents use 1.4~2.7x more steps than ground truth)

3. Online Evals (Production Evaluation)
     - Session replay (Langfuse)
     - Guardrail trigger alerts (→ Guardrail Engineering)
     - Per-step cost & latency tracking (OTel spans → Observability & Tracing)
```

## Evaluator-Optimizer Tight Loop

1. Proposer generates output
2. Evaluator judges it
3. Iterate improvements until evaluator passes

This is a generalization of Self-Refine from [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]] — you can wrap any agent flow you care about in this loop.

## 2026 Production Standards

```
✓ Eval code lives next to application code (not a separate repository)
✓ Automatically runs in CI on every PR
✓ Merge gate on eval scores ("block merge if >5% regression vs main")
✓ Every guardrail rule has a corresponding eval case
✓ Every learned rule (Reflexion reflection, workflow learning rules) has a corresponding failure case
```

## Common Failures

- **No baseline**: Without a last-known-good state, eval results cannot be interpreted
- **Ungrounded LLM judges**: Judge LLMs hallucinate too → verify with external tools like the CRITIC pattern
- **Overfitting to evals**: Optimizing eval scores can diverge from actual production utility → rotate cases periodically
- **Flaky evals**: Non-deterministic cases cause false alarms → fix seeds, state snapshots

## Boundaries

| Document                                                                                                                                                                                                                                                                                  | What it covers                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                                                                                                                                                                                                         | Composition, metrics, and limits of public benchmarks                                                                               |
| **Eval-Driven Development**                                                                                                                                                                                                                                                               | Running the development loop on your own product's cases                                                                            |
| [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous Optimization]]                                                                                                                                                                                                   | The post-deployment loop that collects production failures and redeploys                                                            |
| [[en/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent Workbench]]                                                                                                                                                                                                                | The Verification Gate that enforces checks inside agent execution                                                                   |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch Verification and Test Quality]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code Review and Approval Workflows]] | Verification and approval of a specific change (deciding whether one patch passes). Comparing agent versions stays in this document |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection|Planning & Reflection]]

## Sources

- Anthropic "Building Effective Agents" — [anthropic.com](https://www.anthropic.com/research/building-effective-agents)
- AI Engineering from Scratch, Phase 14 · Lesson 30 (Eval-Driven Development) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
