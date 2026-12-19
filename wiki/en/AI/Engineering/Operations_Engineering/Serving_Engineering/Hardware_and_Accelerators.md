---
order: 6
---

# Hardware and Accelerators

## Overview

Hardware selection for LLM serving balances not only compute performance but also memory capacity, bandwidth, interconnect and software support. Prefill often involves intensive computation while decode is sensitive to memory access, but bottlenecks vary with batch size and context length.

## GPUs and Memory

| Family            | Architectural characteristics                                                               |
| ----------------- | ------------------------------------------------------------------------------------------- |
| NVIDIA Hopper     | Architecture used by H100 and H200 with FP8 and FP16 computation in its Transformer Engine. |
| NVIDIA Blackwell  | Provides fine-grained scaling and FP4 support in its Transformer Engine.                    |
| NVIDIA Vera Rubin | Combines GPUs with rack-scale interconnect and supports NVFP4 inference.                    |

HBM capacity affects how many weights and KV caches can be stored, while bandwidth affects how quickly data reaches the compute units. Estimate usable capacity after accounting for runtime, activations and memory required by concurrent requests. See [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] for numerical formats and their accuracy impact.

## Specialized Accelerators and Heterogeneous Deployment

NVIDIA Groq 3 LPX is a low-latency inference system combining SRAM-based LPUs with Rubin GPU HBM. Verify the actual deployment rather than assuming that one product handles every decode task alone. Google Cloud TPUs and AWS Trainium are also accelerators for training and inference; evaluate supported frameworks, models and deployment environments together.

Placing prefill and decode on separate resources can allocate capacity to each phase but incurs KV cache transfer and scheduling costs. Compare against colocated execution under real traffic, measuring TTFT, TPOT, throughput and cost.

## Selection Checklist

- Do the model weights and KV caches for maximum concurrent requests fit in memory?
- Do the serving engine and kernels support the model, precision and accelerator?
- Are inter-device communication and prefill/decode transfer bottlenecks?
- What is the cost at the target latency, including power, rental and idle resources?
- Do the workload conditions for vendor peak figures and independent benchmarks match actual use?

## Boundaries

| Adjacent area                                                                                             | Distinction                                                 |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization\|Quantization]]            | Covers numerical formats and accuracy-memory trade-offs.    |
| [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals\|Inference Internals]] | Covers memory and scheduling inside a single serving pool.  |
| [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving\|Distributed Serving]] | Covers multi-device placement and KV transfer.              |
| [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference\|On-Device Inference]] | Covers resource and thermal constraints on mobile and edge. |

## Related Concepts

[[en/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering|Serving Engineering]] · [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]]

## Sources

- NVIDIA, "Hopper Architecture" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/hopper-architecture/)
- NVIDIA, "Blackwell Architecture" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/)
- NVIDIA, "Vera Rubin Platform" — [nvidia.com](https://www.nvidia.com/en-us/data-center/technologies/rubin/)
- NVIDIA, "Groq 3 LPX" — [nvidia.com](https://www.nvidia.com/en-us/data-center/lpx/)
- Google Cloud, "Tensor Processing Units" — [cloud.google.com](https://cloud.google.com/tpu)
- AWS, "Trainium" — [aws.amazon.com](https://aws.amazon.com/ai/machine-learning/trainium/)
