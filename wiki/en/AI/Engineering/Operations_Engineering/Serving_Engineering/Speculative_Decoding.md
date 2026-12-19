---
order: 2
aliases: ["en/ai/engineering/loop_engineering/serving_engineering/speculative_decoding"]
---

# Speculative Decoding

## Overview

**Speculative Decoding** uses a Draft model to predict tokens ahead and a Target model to verify them in a batch. An exact verification and correction algorithm can preserve the Target's output distribution while reducing latency. Speedup depends on acceptance rate and workload. Where [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] focuses on memory management, this technique reduces sequential work during Decode.

## How It Works

```
Traditional autoregressive generation:
  "The" → "cat" → "sat" → "on"
  (one token at a time, 4 Target-model memory loads)

Speculative Decoding:
  Draft model: "The cat sat on" (generates four candidate tokens)
  Target model: verifies all 4 in parallel (a single forward pass)
  → only tokens that pass verification are accepted; the Target generates directly from the first mismatch onward
  → exact acceptance and correction preserve the Target-only output distribution
```

Exact speculative sampling uses acceptance probabilities and a correction distribution after rejection, not verification alone, to preserve the Target-only **output distribution**. Identical distributions do not imply identical output strings on every run. It exploits the memory-bandwidth bottleneck in Decode (see [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]]) by verifying multiple candidate tokens in parallel.

## Acceptance Rate Determines Performance

```
Fraction of proposed Draft tokens accepted by the verification algorithm = acceptance rate

High acceptance rate: the Draft is mostly right → multiple tokens confirmed at once → speedup maximized
Low acceptance rate: Draft predictions are frequently wrong → verified then discarded → adds Draft-generation cost with little gain

→ The key goal in choosing/designing a Draft model is finding one that is small
  yet predicts well in agreement with the Target
```

## Major Variants

| Technique                           | Core idea                                                                                                   | Notes                                                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **SpecInfer**                       | Presents multiple speculative paths at once as a tree structure                                             | Increases the acceptance opportunity itself compared to a single linear sequence                                        |
| **Medusa**                          | No separate small Draft model — attaches several extra prediction heads to the Target model itself          | Multiple heads predict tokens at several future positions in parallel simultaneously                                    |
| **EAGLE**                           | A specialized draft head that reuses the Target model's last hidden state                                   | Preserves context better than simple token reuse, improving acceptance rate                                             |
| **EAGLE-3**                         | Combines hidden states from multiple layers and improves the tree-based speculation/training approach       | Larger gains in acceptance rate and speed vs. earlier generations (EAGLE/EAGLE-2)                                       |
| **DFlash**                          | Lightweight block-diffusion adapter injected with target context features to draft token blocks in parallel | Lossless speculative decoding acceleration via parallel drafting ([arXiv:2602.06036](https://arxiv.org/abs/2602.06036)) |
| **DSpark**                          | Semi-autoregressive drafter + dynamic verification length scheduled by token confidence and load            | Reduces suffix acceptance decay and verification waste ([arXiv:2607.05147](https://arxiv.org/abs/2607.05147))           |
| **n-gram / Prompt Lookup Decoding** | No separate model — directly uses repeating n-gram patterns within the input prompt as the guess            | Very cheap and effective for tasks with heavy input-output overlap, like code editing or document summarization         |

## Production Status

```
- Built into vLLM, SGLang, and TensorRT-LLM by default — enabled via a config flag, no separate implementation needed
- Draft length and configuration are tuned to the model, serving engine and workload
- Exact speculative sampling preserves the Target's output distribution
```

## When It's Effective

```
Highly effective:
  - Domains with a high Draft-Target acceptance rate (code autocompletion, text with many repeating patterns)
  - Situations where memory bandwidth is the bottleneck (short batches, long sequences)

Less effective:
  - Tasks like creative generation, where the Draft struggles to predict the Target's choices
  - Situations where the GPU is already compute-bound and saturated (Prefill-heavy workloads) — the gain is limited
```

## Related Concepts

[[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] · [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]]

## Role in AI Engineering

Exact speculative sampling can preserve the Target's output distribution, but the additional cost of drafting and verification does not always pay off. Measure latency and throughput under the actual request distribution and load.

## Sources

- Leviathan et al. (2023) "Fast Inference from Transformers via Speculative Decoding" — [arXiv:2211.17192](https://arxiv.org/abs/2211.17192)
- Miao et al. (2023) "SpecInfer: Accelerating Generative LLM Serving with Speculative Inference and Token Tree Verification" — [arXiv:2305.09781](https://arxiv.org/abs/2305.09781)
- Cai et al. (2024) "Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads" — [arXiv:2401.10774](https://arxiv.org/abs/2401.10774)
- Li et al. (2024/2025) "EAGLE" / "EAGLE-3" — [arXiv:2401.15077](https://arxiv.org/abs/2401.15077), [arXiv:2503.01840](https://arxiv.org/abs/2503.01840)
- "Speculative Decoding: 2-3x Faster LLM Inference" (2026) — [blog.premai.io](https://blog.premai.io/speculative-decoding-2-3x-faster-llm-inference-2026/)
- "DFlash: Block Diffusion for Flash Speculative Decoding" (2026) — [arXiv:2602.06036](https://arxiv.org/abs/2602.06036)
- "DSpark: Confidence-Scheduled Speculative Decoding with Semi-Autoregressive Generation" (2026) — [arXiv:2607.05147](https://arxiv.org/abs/2607.05147)
