---
order: 5
aliases: ["en/ai/engineering/loop_engineering/serving_engineering/on_device_inference"]
---

# On-Device Inference (On-Device and Edge Inference)

## Overview

**On-Device Inference** means running an LLM directly on a laptop, smartphone, or edge board rather than on datacenter GPUs. There are three motivations: **privacy** (data never leaves the device), **latency and availability** (no network round trips or outages), and **cost** (per-request API cost close to zero). As 0.5B–14B Small Language Models (SLMs) and 4-bit quantization have matured, moving part of an always-on agent's work to the local device has become a realistic design option.

Where [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] and [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving|Distributed_Serving]] cover serving that maximizes throughput in the datacenter, this document covers serving under **a single user and limited power and thermal budgets**. The target metric shifts from throughput (tok/s/GPU) to **sustainable latency and energy (J/token)**.

## Constraints

| Constraint       | Datacenter                      | On-device                                                              |
| ---------------- | ------------------------------- | ---------------------------------------------------------------------- |
| Memory           | 80–192GB HBM                    | 8–32GB shared memory (shared with OS and apps)                         |
| Memory bandwidth | Several TB/s                    | Tens to ~a hundred-plus GB/s — the ceiling on decode speed             |
| Power / thermal  | Rack cooling                    | A few W, passive cooling — **thermal throttling under sustained load** |
| Concurrency      | Batches of hundreds of requests | Usually 1                                                              |

Decode reads all weights for every token, so **tok/s ≈ memory bandwidth / model size (bytes)**. On-device, therefore, **quantized size in bytes** rather than parameter count determines speed.

## Model and Format Selection

- **Model size**: 1–4B for phones and 7–14B for laptops are common boundaries. An agent's classification, extraction, and short tool calls are often well served by small models (→ SLM-for-Agents in [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]]).
- **MoE**: Total parameters determine memory, while active parameters determine decode speed. With enough memory, MoE gives higher quality at the same speed.
- **Quantization**: 4-bit (Q4-family GGUF, AWQ/GPTQ) is the de facto default. See [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] for details.
- **Runtimes**: llama.cpp (GGUF, CPU/GPU/some NPU backends), Apple MLX (Apple Silicon unified memory), ExecuTorch (PyTorch mobile and edge), vendor NPU SDKs. The same model can perform very differently depending on runtime and backend.

## CPU · GPU · NPU — It Depends on the Stage

The assumption that NPUs are always faster can be wrong. Research shows that **the answer differs by workload stage and metric**.

| Study                          | Setup                                                                               | Findings                                                                                                                                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prieto & Abad (2025) [1]       | Intel/ARM CPU, NVIDIA GPU, RaiderChip NPU, SLMs                                     | Specialized backends beat general-purpose CPUs, and NPUs lead on both performance and EDP (energy-delay product). Low-power ARM CPUs are competitive on energy                                              |
| Li et al. (2026) [2]           | Snapdragon 8 Gen 3, llama.cpp, Q4_0 3–8B                                            | **CPU beats the NPU in prefill by up to 1.6×**. In decode, the NPU's matrix ops are 1.55–1.67× faster but the end-to-end gain is only 1.05–1.2×. Full NPU offload raises energy use by up to 51%            |
| Edge sustained load (2026) [3] | Qwen 2.5 1.5B 4-bit, iPhone 16 Pro / Galaxy S24 Ultra / Pi 5 + Hailo-10H / RTX 4050 | iPhone loses nearly half its throughput within two iterations; on the S24 Ultra the OS pins a GPU frequency floor that terminates inference. Hailo-10H sustains 6.9 tok/s under 2 W with near-zero variance |

Practical implications:

- **Heterogeneous scheduling that places prefill (long prompt processing) and decode on different backends** can beat a single backend.
- **Benchmark under sustained load.** Peak numbers from the first one or two runs do not represent performance after thermal limits kick in — and an always-on agent runs exactly under this sustained-load condition.
- Without an energy metric (J/token) alongside, you end up choosing configurations that are "fast but burn the battery."

## Platform Runtimes and On-Device Agents

Runtimes provided by mobile OSes and chip vendors take over model distribution and hardware acceleration.

| Stack                                 | Target                                    | Characteristics                                                                                                                                                                |
| ------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **LiteRT-LM** (Google AI Edge)        | Android, Linux, macOS, Raspberry Pi, NPUs | Runs Gemma 4 E2B/E4B and others. 2- and 4-bit weights and memory-mapped per-layer embeddings run E2B in under 1.5GB on some devices. CLI and Python bindings with tool calling |
| **Apple Foundation Models framework** | iOS / iPadOS / macOS 26+                  | Calls the ~3B on-device model built into the OS via a Swift API. Guided generation via `@Generable` types, plus tool calling. Apps don't need to bundle a model                |
| **Android AICore / Gemini Nano**      | Supported Android devices                 | A system model managed by the OS, shared by apps                                                                                                                               |

LiteRT-LM reported Gemma 4 E2B at 133 prefill / 7.6 decode tok/s on a Raspberry Pi 5 CPU and 3,700 prefill / 31 decode tok/s on a Qualcomm Dragonwing IQ8 NPU — the same shape as the research above: prefill speeds up greatly on the NPU while decode stays bandwidth-bound and differs little.

In 2026-04 Google released "Agent Skills" in AI Edge Gallery, running multi-step agent workflows on-device with Gemma 4 E2B/E4B, and the Apple Foundation Models framework likewise lets the on-device model call tools that apps define. Small models' tool-selection accuracy drops sharply with long tool lists, so it's more stable to expose only a few tools per task, enforce output format with guided generation ([[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]]), and fix part of the planning and branching in app code.

## Local + Cloud Hybrid

Most production designs are neither fully local nor fully cloud, but **routing**.

```
Request ─▶ Local router (SLM)
            ├─ Personal data processing, classification, short answers ─▶ On-device model
            ├─ Low local confidence / long reasoning ─▶ Cloud model (send only minimal context)
            └─ Offline ─▶ On-device model (reduced-capability mode)
```

- Routing criteria (complexity, confidence, data sensitivity) follow the same principle as [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]].
- When sending to the cloud, **what is sent** is the core of privacy design. Summarize and mask locally, then send only what is needed.
- Use the same schema and tool contracts so local and cloud models do not diverge in output format, and regression-test both against the same eval set.

## How the Generation Method Changes the Math

A low-concurrency environment is the classic case where AR decode is bound by memory bandwidth and leaves compute idle. That is why [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]] and [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]], which commit several tokens at once, show larger gains locally than in the datacenter. The DiffusionGemma announcement does note, however, that Apple Silicon with unified memory may not see the same acceleration.

## Operational Considerations

- **Model distribution and updates**: Downloading, versioning, and rolling back multi-GB model files. Separate app updates from model updates.
- **Observability**: On-device inference leaves no server trace. Collect only aggregate metrics such as latency, failure, and fallback rates within the privacy policy (→ [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]).
- **Security**: Assume weights on the device can be extracted. Do not put secrets in system prompts or tool permissions.

## Related Concepts

[[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving_Engineering]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals|Inference_Internals]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model_Architectures_and_MoE]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]] · [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding|Speculative_Decoding]]

## Sources

- **[1]** Prieto & Abad (2025) "Edge Deployment of Small Language Models, a comprehensive comparison of CPU, GPU and NPU backends" — [arXiv:2511.22334](https://arxiv.org/abs/2511.22334)
- **[2]** Li, Qi & Chen (2026) "When NPUs Are Not Always Faster: A Stage-Level Analysis of Mobile LLM Inference" — [arXiv:2605.27435](https://arxiv.org/abs/2605.27435)
- **[3]** (2026) "LLM Inference at the Edge: Mobile, NPU, and GPU Performance Efficiency Trade-offs Under Sustained Load" — [arXiv:2603.23640](https://arxiv.org/abs/2603.23640)
- Google (2026-06-10) "DiffusionGemma: 4x faster text generation" — [blog.google](https://blog.google/innovation-and-ai/technology/developers-tools/diffusion-gemma-faster-text-generation/)
- llama.cpp — [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp) · MLX — [github.com/ml-explore/mlx](https://github.com/ml-explore/mlx) · ExecuTorch — [pytorch.org/executorch](https://pytorch.org/executorch)
- Google Developers Blog (2026-04-02) "Bring state-of-the-art agentic skills to the edge with Gemma 4" — [developers.googleblog.com](https://developers.googleblog.com/bring-state-of-the-art-agentic-skills-to-the-edge-with-gemma-4/)
- Google AI Edge "LiteRT-LM: Gemma 4" — [developers.google.com](https://developers.google.com/edge/litert-lm/models/gemma-4)
- Apple Developer "Foundation Models" — [developer.apple.com](https://developer.apple.com/documentation/foundationmodels)
