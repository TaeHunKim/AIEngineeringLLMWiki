---
order: 5
---

# Neural Memory & Test-Time Training

## Overview

Standard Transformers freeze weights after training and accumulate all long-range inference context linearly ($O(N)$) in the **KV Cache**. As contexts expand to hundreds of thousands or millions of tokens, KV cache memory-bandwidth walls and the inability of static weights to adapt online have catalyzed a new class of architectures that **update internal fast weights or query conditional memory tables directly at inference time**. This page covers **Test-Time Training (TTT)**, **Titans & MIRAS**, and **Conditional Memory (Engram)**.

## Moving Beyond Static Weights and KV Cache

```mermaid
flowchart LR
    subgraph KV["Standard Attention (KV Cache)"]
        K1["Retain every past token"] --> K2["Strong exact recall<br/>O(N) memory · O(N²) compute"]
    end
    subgraph SSM["Linear RNN / SSM"]
        S1["Fixed-size matrix state"] --> S2["O(1) memory · O(N) compute<br/>Limited compression capacity"]
    end
    subgraph NM["TTT · Titans · Engram"]
        N1["Fast weights or<br/>O(1) conditional lookup"] --> N2["Compress context in constant memory<br/>or offload static facts"]
    end
```

## 1. Test-Time Training (TTT) and In-Place TTT

### Principle: Replacing Hidden State with a Learnable Model

In **TTT-Linear / TTT-MLP** (Sun et al., 2024) [1], an RNN's fixed-size hidden state is not a plain vector but a **small neural network (fast weights)**. As input tokens stream in at inference time, an inner loop performs gradient steps on a self-supervised loss over the incoming sequence to update those fast weights on the fly.

```
Standard RNN state update: h_t = f(h_{t-1}, x_t)               (fixed recurrence overwrites state)
TTT state update:          W_t = W_{t-1} - η ∇ℓ(W_{t-1}; x_t)  (gradient descent compresses context online)
```

An outer pre-training loop meta-learns the initialization ($W_0$) and projections so the inner loop adapts rapidly during inference. Memory and per-token latency remain constant ($O(1)$) regardless of context length while achieving much higher expressiveness than linear RNNs.

### In-Place Test-Time Training

Early TTT layers required pre-training bespoke architectures from scratch. **In-Place Test-Time Training** (Feng et al., 2026) [2] removes that barrier by repurposing the final projection matrix of standard MLP blocks in existing pre-trained LLMs as fast weights updated via a next-token-prediction-aligned objective—retrofitting test-time adaptation without discarding pre-trained weights.

## 2. Google Titans & MIRAS

### Titans: Surprise-Driven Neural Long-Term Memory

**Titans** (Behrouz et al., Google Research, 2025) [3] explicitly separates short-term and long-term memory inside the neural architecture:

- **Short-Term Memory**: Bounded sliding-window attention captures fine-grained local dependencies accurately.
- **Neural Long-Term Memory**: A deep MLP module compresses historical context into its weights via test-time gradient descent.
- **Surprise Metric & Forgetting Gate**: Rather than memorizing every token equally, Titans weights writes by **surprise** (gradient magnitude when an input violates expectations), paired with momentum and an adaptive forgetting gate (weight decay) to shed stale noise.

Titans compares three integration variants—Memory as a Context (MAC), Memory as a Gate (MAG), and Memory as a Layer (MAL)—demonstrating strong retrieval accuracy past 2 million tokens on needle-in-a-haystack benchmarks [3].

### The MIRAS Framework

The companion framework **MIRAS** (Behrouz et al., 2025) [4] unifies Transformers, linear RNNs, and Titans as instances of **online optimization over associative memory** defined by four design axes: (1) memory architecture (matrix vs. deep MLP), (2) attentional bias objective (going beyond $L_2$ regression to Huber/$L_p$ losses), (3) retention gate (forgetting regularization), and (4) online learning algorithm (such as FTRL). From these axes, MIRAS derives parallelizable attention-free models including Moneta, Yaad, and Memora.

## 3. Conditional Memory: DeepSeek Engram

Whereas TTT and Titans compress long incoming sequences into fast weights at inference time, **Engram** (DeepSeek-AI & Peking University, 2026) [5] introduces **conditional memory** to decouple static knowledge recall from neural computation:

- **Problem**: Standard Dense and MoE Transformers rely purely on conditional computation, forcing expensive early matrix multiplications to reconstruct static idioms, entities, and local $N$-gram regularities on every forward pass.
- **Mechanism**: Local $N$-gram token contexts perform deterministic hash-indexed **$O(1)$ lookups** into a large static memory table, whose retrieved vectors are contextually gated into the residual stream.
- **U-Shaped Scaling Law & Systems Gain**: Allocating roughly 20–25% of sparse parameter capacity to Engram rather than putting 100% into MoE experts yields optimal scaling, freeing early layers from rote memorization and improving not only factual QA but also reasoning, coding, and math benchmarks [5]. Because hash indices depend solely on token IDs, entries can be deterministically prefetched from host RAM (e.g., CXL memory pools) to bypass GPU HBM limits.

## Comparison of Four Sequence Memory Paradigms

| Paradigm                          | Memory Form                         | Memory Complexity   | Inference-Time Weight Update | Strengths                                        | Limitations                                            |
| --------------------------------- | ----------------------------------- | ------------------- | ---------------------------- | ------------------------------------------------ | ------------------------------------------------------ |
| **Full Attention (KV Cache)**     | Per-token K/V tensors               | $O(N)$              | No                           | Exact arbitrary-position recall                  | HBM & bandwidth bottleneck at ultra-long contexts      |
| **Hybrid SSM / Linear Attention** | Fixed state + sparse Full Attention | $O(1)$ + reduced KV | No                           | High long-context throughput                     | Pure SSMs degrade on exact copying/recall              |
| **TTT / Titans (Neural Memory)**  | Fast weights (MLP parameters)       | $O(1)$              | **Yes (gradient steps)**     | Ultra-long compression, streaming adaptation     | Serving kernel & batching ecosystem still maturing     |
| **Engram (Conditional Memory)**   | Hash-indexed static lookup table    | $O(1)$ lookup       | No (built at training time)  | Offloads static knowledge, HBM-friendly prefetch | Targets static knowledge, not episodic session history |

## Boundary Clarification

| Document                                                                                                                                               | Scope                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **This document (Neural Memory & Test-Time Training)**                                                                                                 | In-architecture test-time weight updates (TTT, Titans/MIRAS) and $O(1)$ conditional memory (Engram) |
| [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE\|Model Architectures & MoE]]                             | Core structural design: Dense vs. MoE, RoPE/YaRN, Hybrid SSM, MLA/NSA/DSA, and mHC                  |
| [[en/AI/Engineering/Context_Engineering/LLM_Memory\|LLM Memory]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent Memory]] | Application- and external-storage-layer session and user memory                                     |
| [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving\|Distributed Serving]]                                              | Serving-infrastructure KV cache offloading (LMCache, Mooncake) and distributed execution            |

## Role in AI Engineering

Neural memory and conditional memory address the physical limits of endlessly scaling KV caches in GPU HBM. As serving kernels and open-weight implementations mature, portions of long-context retention and static factual recall that currently require external RAG pipelines or aggressive compaction can migrate directly into the model architecture itself.

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]] · [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Pre-training_and_Continual_Learning|Pre-training & Continual Learning]] · [[en/AI/Engineering/Context_Engineering/LLM_Memory|LLM Memory]] · [[en/AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic Context Management]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed Serving]]

## Sources

- **[1]** Sun et al. (2024) "Learning to (Learn at Test Time): RNNs with Expressive Hidden States" — [arXiv:2407.04620](https://arxiv.org/abs/2407.04620)
- **[2]** Feng et al. (2026) "In-Place Test-Time Training" — [arXiv:2604.06169](https://arxiv.org/abs/2604.06169)
- **[3]** Behrouz, Zhong & Mirrokni (Google Research, 2025) "Titans: Learning to Memorize at Test Time" — [arXiv:2501.00663](https://arxiv.org/abs/2501.00663)
- **[4]** Behrouz et al. (Google Research, 2025) "It's All Connected: A Journey Through Test-Time Memorization, Attentional Bias, Retention, and Online Optimization (MIRAS)" — [arXiv:2504.13173](https://arxiv.org/abs/2504.13173)
- **[5]** DeepSeek-AI & Peking University (2026) "Conditional Memory via Scalable Lookup: A New Axis of Sparsity for Large Language Models (Engram)" — [arXiv:2601.07372](https://arxiv.org/abs/2601.07372)
