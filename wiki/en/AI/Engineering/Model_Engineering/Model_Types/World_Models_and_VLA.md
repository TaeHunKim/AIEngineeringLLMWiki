---
order: 6
---

# World Models & VLA (Vision-Language-Action)

## Overview

Beyond LLMs and VLMs that understand and generate text or media, a distinct model class has emerged as the foundation of Physical AI (Embodied AI): models that **predict physical-world dynamics and emit continuous motor actions for robots and autonomous systems**. Whereas **Vision-Language-Action (VLA)** models map visual observations and natural-language instructions directly to control commands, **World Models** simulate how physical states evolve under candidate actions—enabling planning, pre-deployment verification, and synthetic data generation.

## From Reactive VLAs to World Action Models (WAM)

Early VLA models (such as RT-2 and base OpenVLA [1]) operated as **reactive policies**, mapping the current camera frame and text prompt directly to the next action token. In dynamic settings with moving objects, contact physics, and occlusion, reactive mapping lacks foresight into how an action changes the world a second later. Integrating predictive world modeling into the action pipeline gave rise to **World Action Models (WAM)**:

```mermaid
flowchart LR
    subgraph CASC["Cascaded WAM (Hierarchical)"]
        O1["Observation + Instruction"] --> WM["World Model<br/>Forecast future frames / latent states"] --> POL["VLA Policy<br/>Generate motor actions"]
    end
    subgraph JOINT["Joint WAM (Unified Backbone)"]
        O2["Observation + Instruction"] --> U["Unified Omnimodal Backbone<br/>Joint state prediction + action generation"]
    end
```

## Continuous Action Spaces and Action Head Design

Robot control operates in high-frequency (10–50Hz), high-degree-of-freedom (DoF) continuous spaces rather than discrete text sequences.

| Action Representation                                          | Mechanism                                                                                               | Strengths                                                         | Limitations                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Discrete Action Tokenization** (early RT-2, base OpenVLA)    | Quantize continuous coordinates into 256 bins generated autoregressively as VLM tokens                  | Reuses standard VLM training pipelines directly                   | Quantization error, weak multimodal action distributions, autoregressive latency |
| **Action Chunking + Parallel L1 Regression** (OpenVLA-OFT [2]) | Predicts $K$-step action chunks in parallel via continuous regression heads                             | Large inference speedup and smoother trajectories                 | Limited expressiveness for multimodal dexterous distributions                    |
| **Flow Matching / Diffusion Action Head** ($\pi_0$ [3])        | Conditions a flow-matching or diffusion head on VLM representations to denoise continuous action chunks | Smooth continuous control, captures multimodal bimanual dexterity | Requires careful denoising step latency budgeting                                |

## System 1 / System 2 Dual-Process Architectures

Real-time robotics simultaneously requires **long-horizon semantic reasoning (seconds)** and **stable low-level motor control (milliseconds)**. Running a single massive model at control frequency creates severe latency bottlenecks, leading the field to converge on a **System 1 / System 2 split**:

- **System 2 (Slow, High-Level Reasoning)**: A large VLM or embodied reasoning model (e.g., Cosmos-Reason1 [6], Gemini Robotics-ER) performs scene understanding, task decomposition, physical common-sense reasoning, and failure recovery at low frequency.
- **System 1 (Fast, Low-Level Control)**: A lightweight VLA or flow-matching policy conditioned on System 2's sub-goals outputs high-frequency continuous motor commands.

## Core Engineering Challenges

1. **The Embodiment Gap**: Robots differ in DoF, gripper geometry, camera mounts, and control rates. Bridging a generalist policy to new hardware relies on **cross-embodiment training** ($\pi_0$/$\pi_{0.5}$ [4]), sample-efficient adaptation recipes (OpenVLA-OFT [2]), or simulation-backed RL fine-tuning.
2. **Physical Data Scarcity & World-Model Data Factories**: Real-world teleoperation data is expensive and slow to collect. Physics-grounded world foundation models like **NVIDIA Cosmos** [5] generate synthetic physical trajectories and Sim2Real video translations conditioned on text, video, and actions, accelerating both policy training and closed-loop evaluation.
3. **Real-Time Safety and Latency**: Unlike text hallucinations, physical policy errors cause hardware damage or human injury. Hardware-enforced torque/velocity safety controllers, low-latency edge inference ([[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]]), and pre-deployment world-model simulation checks are mandatory.

## Major Ecosystem Landscape

| Family                                  | Organization           | Key Characteristics                                                                                                                     |
| --------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **OpenVLA / OpenVLA-OFT**               | Stanford / Open-Source | 7B open-weight VLA [1]; optimized fine-tuning recipe (OFT) combining parallel decoding, action chunking, and continuous regression [2]  |
| **$\pi_0$ / $\pi_{0.5}$ / $\pi_{0.7}$** | Physical Intelligence  | VLM + Flow Matching action head [3]; heterogeneous co-training for open-world generalization [4] and steerable generalist control       |
| **Cosmos / GR00T**                      | NVIDIA                 | World Foundation Model platform for Physical AI (Cosmos [5], Cosmos-Reason1 [6], omnimodal Cosmos 3 [7]) and humanoid foundation models |
| **Gemini Robotics**                     | Google DeepMind        | Multimodal robotics suite combining embodied reasoning (System 2) with low-level execution policies (System 1)                          |

## Boundary Clarification

| Document                                                                                            | Scope                                                                                               |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **This document (World Models & VLA)**                                                              | Physical dynamics forecasting (World Models) and continuous robotic control (VLA/WAM) architectures |
| [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models\|Multimodal Models]]            | General VLMs and audio/video understanding and generation models                                    |
| [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents\|Computer Use Agents]] | Software agents operating digital screens and GUIs rather than physical hardware                    |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL Environments]]           | Verifiable reward environment design for reinforcement learning                                     |

## Role in AI Engineering

World Models and VLAs extend the output space of AI Engineering from "tokens and API calls" to **spatiotemporal physical simulation and continuous motor control**. Techniques proven in digital agent engineering—multimodal pre-training, synthetic data curation, System 1/2 layering, and simulation-based verification ([[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]])—transfer directly into physical systems here.

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Large_Language_Models|Large Language Models]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]] · [[en/AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference|On-Device Inference]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]]

## Sources

- **[1]** Kim et al. (2024) "OpenVLA: An Open-Source Vision-Language-Action Model" — [arXiv:2406.09246](https://arxiv.org/abs/2406.09246)
- **[2]** Kim, Finn & Liang (2025) "Fine-Tuning Vision-Language-Action Models: Optimizing Speed and Success (OpenVLA-OFT)" — [arXiv:2502.19645](https://arxiv.org/abs/2502.19645)
- **[3]** Black et al. (Physical Intelligence, 2024) "π₀: A Vision-Language-Action Flow Model for General Robot Control" — [arXiv:2410.24164](https://arxiv.org/abs/2410.24164)
- **[4]** Physical Intelligence (2025) "π₀.₅: a Vision-Language-Action Model with Open-World Generalization" — [arXiv:2504.16054](https://arxiv.org/abs/2504.16054)
- **[5]** Agarwal et al. (NVIDIA, 2025) "Cosmos World Foundation Model Platform for Physical AI" — [arXiv:2501.03575](https://arxiv.org/abs/2501.03575)
- **[6]** NVIDIA (2025) "Cosmos-Reason1: From Physical Common Sense To Embodied Reasoning" — [arXiv:2503.15558](https://arxiv.org/abs/2503.15558)
- **[7]** NVIDIA (2026) "Cosmos 3: Omnimodal World Models for Physical AI" — [arXiv:2606.02800](https://arxiv.org/abs/2606.02800)
