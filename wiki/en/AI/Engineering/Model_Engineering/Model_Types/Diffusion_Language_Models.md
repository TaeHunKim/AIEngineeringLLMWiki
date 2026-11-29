---
order: 6
---

# Diffusion Language Models

## Overview

A **Diffusion Language Model (dLLM)** produces text not by generating tokens one at a time from left to right, but by **refining a whole noisy token sequence in parallel** over several denoising steps. It applies the idea of diffusion models from image generation to discrete tokens, and the core motivation is breaking the speed ceiling of autoregressive (AR) decoding — "one forward pass per token." After demonstrations such as Gemini Diffusion and Mercury in 2025, a reasoning-capable commercial API (Mercury 2) and an open-weight model (DiffusionGemma) arrived in 2026, making dLLMs a practical option.

## AR vs Diffusion

```mermaid
flowchart LR
    subgraph ar["Autoregressive (AR)"]
        A1["The"] --> A2["cat"] --> A3["sat"] --> A4["..."]
    end
    subgraph dif["Diffusion (block-wise)"]
        D0["[noise × 256]"] -->|"denoise step 1"| D1["The ? sat ? the ?"]
        D1 -->|"step 2"| D2["The cat sat on the mat"]
    end
```

| | Autoregressive LLM | Diffusion LLM |
|---|---|---|
| Unit of generation | 1 token / forward pass | Many tokens in a block updated at once |
| Attention | Causal (sees only previous tokens) | Bidirectional within a block |
| What determines speed | Output length × per-token latency (memory-bound) | Denoising steps × number of blocks (closer to compute-bound) |
| Revisability | Generated tokens are fixed | Later steps can revise earlier tokens |
| Maturity | Complete training, serving and tooling ecosystem | Serving engine support just emerging |

## How It Works

### Noise schemes

- **Masked diffusion**: tokens are hidden with `[MASK]`, and the model gradually fills in masked positions. LLaDA (Nie et al., 2025) is the representative example, showing that an 8B dLLM trained from scratch can compete with an AR model of the same size.
- **Uniform state diffusion**: instead of `[MASK]`, noise is added by replacing tokens with random tokens from the vocabulary, and the model restores the originals. DiffusionGemma uses this scheme.

### Block-wise hybrid decoding

Generating a long output with diffusion all at once hurts quality and can't use the KV cache, so practical models combine **block diffusion + autoregression across blocks**. DiffusionGemma denoises a 256-token canvas in parallel; tokens in the canvas attend to each other and to the preceding KV cache, and longer outputs chain blocks autoregressively. Since earlier blocks are reused as KV cache, much of the AR serving infrastructure carries over.

### Starting from an AR model

Rather than pretraining a dLLM from scratch, **converting a trained AR model to a diffusion objective** is becoming the norm. DiffusionGemma starts from the post-trained Gemma 4 26B A4B checkpoint (MoE, about 25B total and 3.8B active parameters), adapts its causal representations to bidirectional block denoising with SFT, then trains with sampler distillation and RL to keep quality at few denoising steps.

## Representative Models

| Model | Provider | Form | Characteristics |
|---|---|---|---|
| LLaDA (2025) | Research (GSAI-ML et al.) | Open | Masked diffusion trained from scratch; showed scalability |
| Gemini Diffusion (2025) | Google DeepMind | Experimental demo | First text diffusion model demonstrated by a major lab |
| Mercury / Mercury 2 (2026-02) | Inception | Commercial API (closed) | Mercury 2 is a reasoning-capable dLLM; vendor-measured ~1,000 tok/s (Blackwell) |
| DiffusionGemma (2026-07) | Google DeepMind | Open weights (experimental) | Based on Gemma 4 MoE, 256-token blocks, uniform state diffusion, vLLM serving support |

Most speed and quality figures are vendor measurements, and independent comparisons under the same hardware and output length are still rare.

## Boundaries

| Concept | Relationship |
|---|---|
| [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Speculative_Decoding\|Speculative Decoding]] | Keeps the AR model and accelerates by having a draft propose several tokens that are then verified. dLLMs change the generation method itself. Both aim for "many tokens per forward pass," so they compete |
| [[en/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models\|Large Language Models]] | The LLM description in this wiki assumes decoder-only AR. dLLMs use the same Transformer backbone with a different attention mask and training objective |
| [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding\|Constrained Decoding]] | FSM and grammar masks were designed for left-to-right generation. Applying grammar constraints to block-parallel generation is still research |

## When to Consider It

- **Latency-first chat and code completion**: when perceived speed is key and a small quality gap versus frontier AR models is acceptable.
- **Revision and infilling**: tasks where bidirectional context is natural, such as editing the middle of a document or filling gaps in code.
- **Cautions**: first verify, on your own workload, long-output coherence versus AR, adherence to structured-output and tool-call formats, and the extent of serving-engine, quantization and observability support.

## Role in AI Engineering

dLLMs change AR's structural constraint of "latency proportional to output length." The ecosystem is still thin, so it's early for them to become a general default, but for paths with tight latency budgets they add a new axis of model choice. When evaluating, compare **end-to-end latency and cost per token on the same hardware** alongside quality benchmarks.

## Related Concepts
[[en/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]] · [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Speculative_Decoding|Speculative Decoding]] · [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]] · [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]]

## Sources
- Nie et al. (2025) "Large Language Diffusion Models" (LLaDA) — [arXiv:2502.09992](https://arxiv.org/abs/2502.09992)
- Google DeepMind "Gemini Diffusion" — [deepmind.google](https://deepmind.google/models/gemini-diffusion/)
- Google DeepMind (2026-07-31) "DiffusionGemma Technical Report" — [arXiv:2608.00146](https://arxiv.org/abs/2608.00146)
- Google Developers Blog "DiffusionGemma: The Developer Guide" — [developers.googleblog.com](https://developers.googleblog.com/en/diffusiongemma-the-developer-guide/)
- Google AI for Developers "Diffusion in Text Generation Explained" — [ai.google.dev](https://ai.google.dev/gemma/docs/diffusiongemma/explained)
- Inception (2026-02-24) "Mercury 2" announcement — [businesswire.com](https://www.businesswire.com/news/home/20260224034496/en)
