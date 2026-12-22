---
order: 4
---

# Diffusion Language Models

## Overview

A **Diffusion Language Model (dLLM)** generates text not by producing tokens one at a time from left to right, but by **restoring an entire masked (noised) sequence simultaneously over several steps**. Just as image diffusion gradually recovers pixels from noise, a dLLM fills in a block of `[MASK]` tokens starting from the positions it is most confident about.

The decode stage of an autoregressive (AR) model needs one forward pass per token, making it **a serial, memory-bandwidth-bound task**. A dLLM can commit several tokens in a single forward pass, which can sharply reduce latency on the same hardware. In 2026, with both a commercial API (Inception Mercury) and an open-weight model (DiffusionGemma) available, it moved from a research topic to a selectable serving option.

Where [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] covers structural choices within the AR Transformer (Dense/MoE, Hybrid SSM), and [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]] works around AR seriality with draft-verify, this document covers the approach that **makes the generation method itself parallel**.

## How It Works

### Masked Diffusion

1. **Training**: A random fraction $t \in (0, 1]$ of the original tokens is replaced with `[MASK]`, and a bidirectional Transformer is trained to predict the masked tokens. Because the masking ratio is sampled across the whole range 0–1, the model learns to restore everything from "almost fully masked" to "almost fully visible."
2. **Generation**: Start with the whole response region set to `[MASK]`. At each step, predict all masked positions at once, **commit (unmask) only the high-confidence positions**, re-mask the rest, and move to the next step.
3. **Revisability**: Since generation order is not fixed left-to-right, earlier tokens can be decided by looking at later context.

LLaDA (2025) showed that an 8B model pretrained and SFT-ed from scratch this way can compete with a same-size AR model (LLaMA3 8B) on in-context learning, and beats AR on a reversal-reasoning (reversal curse) task [1].

### Block Diffusion — A Compromise Between AR and Diffusion

Pure diffusion produces **fixed-length** output and **cannot use a KV cache** (with bidirectional attention, earlier tokens' representations change at every step). Block Diffusion splits the sequence into blocks and generates **autoregressively between blocks and by diffusion within a block** [2].

```
[block 1: committed] [block 2: committed] [block 3: MASK MASK MASK ... → parallel denoising]
      └──── KV cache reused ────┘
```

- Earlier blocks are committed, so their KV cache can be reused.
- Blocks can keep being appended, enabling variable-length generation.
- A block size of 1 is AR; a block spanning the whole sequence is pure diffusion.

Fast-dLLM adds a training-free block-wise **approximate KV cache** and **confidence-aware parallel decoding**, reporting up to 27.6× throughput gains on LLaDA and Dream [3].

### Starting from an AR Model

Rather than pretraining a dLLM from scratch, **converting a trained AR model to a diffusion objective** is becoming the norm. According to the DiffusionGemma technical report, it starts from the post-trained Gemma 4 26B A4B checkpoint, adapts its causal representations to bidirectional block denoising with SFT, and then trains with sampler distillation and RL to keep quality at few denoising steps. For noise it uses **uniform state diffusion**, replacing tokens with random tokens from the vocabulary instead of `[MASK]` [8].

## 2026 Model Landscape

| Model                                            | Form                                   | Key facts                                                                                                                                                                                                                                              |
| ------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **DiffusionGemma** (Google, 2026-06-10)          | Open weights, Apache 2.0, experimental | 26B MoE based on Gemma 4 (3.8B active). Generates a 256-token block in parallel per forward pass. 1000+ tok/s on a single H100, 700+ tok/s on an RTX 5090, up to 4× vs. AR Gemma 4. 18GB VRAM when quantized. Supported by vLLM, MLX, Transformers [4] |
| **Gemini Diffusion** (Google DeepMind)           | Experimental demo                      | 1479 tok/s sampling (plus 0.84 s overhead). Similar to Gemini 2.0 Flash-Lite on HumanEval (89.6% vs 90.2%) but lower on GPQA Diamond (40.4% vs 56.5%) [5]                                                                                              |
| **Inception Mercury** (commercial API)           | Closed weights                         | Announced Mercury 2 on 2026-02-24 as the first diffusion-based reasoning model [6]. OpenAI-compatible API, available on AWS Bedrock and Azure Foundry. Positioned for agent loops, real-time voice, and code editing [7]                               |
| **Clover-35B-A3B-Preview** (DiffuSpace, 2026-11) | Open-weight MoE dLLM                   | 35B total (3B active). Combines block-level parallel diffusion generation with Gated Delta Networks and bidirectional block attention for agentic and coding workloads and fast inference [9]                                                          |

A separate approach uses a dLLM not as the generator itself but as a **parallel draft model for AR models (dLLM-as-drafter)**, such as DFlash; see [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]].

## Tradeoffs

| Axis                           | AR                                    | dLLM                                                                                                      |
| ------------------------------ | ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Latency (single request)       | Proportional to token count           | Proportional to denoising steps — short                                                                   |
| Quality (reasoning, knowledge) | Baseline                              | Often lower than same-family AR (GPQA gap; DiffusionGemma also recommends AR Gemma 4 for top-quality use) |
| High-concurrency serving       | Continuous batching saturates the GPU | Already compute-saturated, so **gains shrink as batches grow** [4]                                        |
| KV cache                       | Standard                              | Needs block-wise approximation                                                                            |
| Length                         | Variable                              | Variable in block units                                                                                   |
| Structured output              | Mature grammar masking                | Combining non-sequential generation with grammar constraints is still early                               |

The key point is that **a dLLM's gain is "finishing a single request fast."** It is largest in low-concurrency and local settings, where AR serving is bound by memory bandwidth and leaves GPU compute idle, and shrinks in cloud serving where large batches already saturate the GPU.

## Suitable Workloads

- **Inner agent loops**: Loops that repeatedly generate tool-call arguments, route, and make short judgments have total latency of calls × per-call latency, so reducing per-call latency dominates perceived performance.
- **Code editing and infilling**: Bidirectional context makes mid-sequence insertion and partial edits natural.
- **Real-time voice**: Time to first response determines user experience (→ [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice_Agents]]).
- **Local / on-device**: Low concurrency is where dLLM advantages show most clearly (→ [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]]).

Complex reasoning and planning where quality comes first still default to AR reasoning models; a realistic combination is to send only simple, latency-sensitive calls to a dLLM via [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]].

## Role in AI Engineering

A dLLM is not a "smarter model" but **a different point on the latency-quality curve**. Agent system designers no longer choose a model on quality alone; they set a latency budget per call type and decide where to place AR, dLLM, and speculative decoding.

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On_Device_Inference]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents|Voice_Agents]]

## Sources

- **[1]** Nie et al. (2025) "Large Language Diffusion Models" — [arXiv:2502.09992](https://arxiv.org/abs/2502.09992)
- **[2]** Arriola et al. (2025) "Block Diffusion: Interpolating Between Autoregressive and Diffusion Language Models" (ICLR 2025 Oral) — [arXiv:2503.09573](https://arxiv.org/abs/2503.09573)
- **[3]** Wu et al. (2025) "Fast-dLLM: Training-free Acceleration of Diffusion LLM by Enabling KV Cache and Parallel Decoding" — [arXiv:2505.22618](https://arxiv.org/abs/2505.22618)
- **[4]** Google (2026-06-10) "DiffusionGemma: 4x faster text generation" — [blog.google](https://blog.google/innovation-and-ai/technology/developers-tools/diffusion-gemma-faster-text-generation/)
- **[5]** Google DeepMind "Gemini Diffusion" — [deepmind.google](https://deepmind.google/models/gemini-diffusion/)
- **[6]** The Decoder (2026-02-24) "Inception launches Mercury 2, the first diffusion-based language reasoning model" — [the-decoder.com](https://the-decoder.com/inception-launches-mercury-2-the-first-diffusion-based-language-reasoning-model/)
- **[7]** Inception — [inceptionlabs.ai](https://www.inceptionlabs.ai/)
- **[8]** Google DeepMind (2026-07-31) "DiffusionGemma Technical Report" — [arXiv:2608.00146](https://arxiv.org/abs/2608.00146)
- **[9]** DiffuSpace (2026-11) "Clover-35B-A3B-Preview Technical Report" — [arXiv:2611.24636](https://arxiv.org/abs/2611.24636)
