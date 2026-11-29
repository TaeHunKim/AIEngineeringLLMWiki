---
order: 5
---

# On-Device Inference

## Overview

**On-Device Inference** means running an LLM directly on the user's device — a smartphone, laptop or embedded board — rather than on cloud GPUs. As small models (SLMs) that fit in a few GB of memory, low-bit quantization and device-specific runtimes (LiteRT-LM, Apple Foundation Models, llama.cpp, MLX) have matured, 2026 has seen cases running not just text generation but **agent workflows including tool calls** entirely on the device.

## Why On-Device

| Motivation | Description |
|---|---|
| Privacy | Messages, photos and health data never leave the device — the simplest answer for regulated data |
| Latency | No network round-trip, so first tokens arrive quickly, and it works offline |
| Cost | Inference cost moves to user hardware, so server cost per request is near zero |
| Availability | Unaffected by server outages or rate limits |

The price is **model size and quality**. Device memory, power and thermal limits mean running models of a few billion parameters or fewer at low bit-widths, so you can't expect the complex reasoning frontier cloud models do.

## Main Stacks

| Stack | Target | Characteristics |
|---|---|---|
| **LiteRT-LM** (Google AI Edge) | Android, Linux, macOS, Raspberry Pi, NPUs | Runs Gemma 4 E2B/E4B and others. 2- and 4-bit weights and memory-mapped per-layer embeddings run E2B in under 1.5GB on some devices. CLI and Python bindings with tool calling |
| **Apple Foundation Models framework** | iOS / iPadOS / macOS 26+ | Calls the ~3B on-device model built into the OS through a Swift API. Guided generation (structured output) via `@Generable` types, plus tool calling. Apps don't need to bundle a model |
| **Android AICore / Gemini Nano** | Supported Android devices | A system model managed by the OS, shared by apps |
| **llama.cpp (GGUF)** | General purpose: CPU, Metal, CUDA, Vulkan, etc. | Broadest hardware and model support; many quantization formats |
| **MLX** | Apple Silicon | Apple's array framework using unified memory; research and local runs |
| **ONNX Runtime GenAI / ExecuTorch** | Cross-platform mobile/edge | Integrates with existing mobile ML pipelines |

As measured examples, LiteRT-LM reported Gemma 4 E2B at 133 prefill / 7.6 decode tok/s on a Raspberry Pi 5 CPU, and 3,700 prefill / 31 decode tok/s on a Qualcomm Dragonwing IQ8 NPU. That **prefill speeds up greatly on NPUs/GPUs while decode stays bound by memory bandwidth**, so devices differ little, is typical of on-device performance (the same principle as memory-bound decode in [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]]).

## On-Device Agents

In 2026-04 Google released "Agent Skills" in AI Edge Gallery, running multi-step agent workflows on-device with Gemma 4 E2B/E4B, and the Apple Foundation Models framework lets the on-device model call tools that apps define. Design points:

- **Minimize tool count and schemas**: small models' selection accuracy drops sharply with long tool lists. Expose only a few tools per task, and enforce output format with guided generation ([[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]]).
- **Put deterministic steps in code**: fixing part of the planning and branching in app code, and focusing the model on understanding, extraction and summarization, makes small models stable.
- **Cloud escalation path**: when the device model has low confidence or the task is complex, hand off to a cloud model with user consent.

## Cloud–Edge Split Pattern

```mermaid
flowchart LR
    U[User request] --> R{"On-device router<br/>Sensitivity, difficulty, connectivity"}
    R -->|"Personal data, short tasks, offline"| D["On-device SLM"]
    R -->|"Complex reasoning, long context"| C["Cloud LLM"]
    D -->|"Low confidence → escalate (consent required)"| C
```

The routing criteria are the same as in [[en/AI/Engineering/Loop_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]], but on-device, **data sensitivity and connectivity** matter as much as cost. Designs such as Apple's Private Cloud Compute, which process escalated requests in a verifiable isolated environment, are a way to keep the privacy promise.

## Operational Considerations

- **Model distribution and updates**: bundling in the app adds several GB to the app size, while a separate download hurts the first-run experience. OS-built-in models remove this problem, but the app can't control the model version.
- **Evaluation**: the same model produces different outputs by quantization format, runtime and device. Run regression evaluations across the target device fleet ([[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]]).
- **Observability**: there are no server logs, so collect only aggregate metrics such as latency, failure rate and escalation rate, within privacy limits.
- **Power and heat**: long decodes hit battery and thermal limits. Set output-length caps and background-execution policies.

## Role in AI Engineering

On-device inference shifts serving engineering from "GPU cluster throughput" to "latency and quality within device memory and power." With small models improving and models built into OSes, a **hybrid setup** — privacy- and latency-sensitive features on the device, complex reasoning in the cloud — is becoming the default architecture.

## Related Concepts
[[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] · [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Inference_Internals|Inference Internals]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Model_Architectures_and_MoE|Model Architectures & MoE]] · [[en/AI/Engineering/Loop_Engineering/Serving_Engineering/Constrained_Decoding|Constrained Decoding]] · [[en/AI/Engineering/Loop_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity-Aware Model Routing]]

## Sources
- Google Developers Blog (2026-04-02) "Bring state-of-the-art agentic skills to the edge with Gemma 4" — [developers.googleblog.com](https://developers.googleblog.com/bring-state-of-the-art-agentic-skills-to-the-edge-with-gemma-4/)
- Google AI Edge "LiteRT-LM: Gemma 4" — [developers.google.com](https://developers.google.com/edge/litert-lm/models/gemma-4)
- Apple Machine Learning Research "Apple Intelligence Foundation Language Models Tech Report 2025" — [machinelearning.apple.com](https://machinelearning.apple.com/research/apple-foundation-models-2025-updates)
- Apple Developer "Foundation Models" — [developer.apple.com](https://developer.apple.com/documentation/foundationmodels)
- llama.cpp — [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- MLX — [github.com/ml-explore/mlx](https://github.com/ml-explore/mlx)
