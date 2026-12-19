---
order: 4
---

# Voice Agents

## Overview

**Voice Agents** conduct real-time, bidirectional spoken conversations with users while integrating tool calls and backend workflows. Unlike text agents, **humans perceive any response pause beyond 300–500ms as sluggish or unnatural**, making end-to-end voice-to-voice latency, natural turn-taking, and interruption (barge-in) handling the defining engineering constraints.

## End-to-End Latency Budget

```mermaid
flowchart LR
    V["User Audio<br/>(WebRTC / SIP)"] --> ASR["Streaming ASR<br/>Speech→Text"]
    ASR --> LLM["LLM Inference<br/>(TTFT)"]
    LLM --> TTS["Streaming TTS<br/>Text→Speech"]
    TTS --> O["Audio Output"]
```

```
Target Voice-to-Voice Latency: ≤ 500ms (natural conversational feel)
  Network round-trip (WebRTC): ~50-100ms
  Streaming ASR:               ~100-150ms
  LLM Time-to-First-Token:     ~150-250ms  ← primary bottleneck
  TTS (first audio chunk):     ~100-150ms
```

Waiting for each stage to finish pushes latency past 1–2 seconds, so production systems overlap partial ASR transcripts, token-by-token LLM streaming, and sentence-level TTS synthesis in a **pipelined streaming** architecture.

## Architecture Choice: Cascaded vs. Native Speech-to-Speech (S2S)

Voice agent architectures split into **Cascaded (ASR → LLM → TTS)** pipelines and **Native Speech-to-Speech (S2S)** models (OpenAI Realtime API over WebRTC, Gemini Live API, Kyutai Moshi) that process and generate audio tokens directly. Underlying audio model representations are covered in [[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]].

| Dimension                                | Cascaded (ASR → LLM → TTS)                                   | Native Speech-to-Speech (S2S)                                 |
| ---------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------- |
| **Latency (TTFB)**                       | ~300–600ms (with parallel streaming)                         | **~200–350ms** (single end-to-end model)                      |
| **Prosody, Emotion & Barge-in**          | Tone and intonation lost in text transcription               | Preserves prosody, emotion, and natural full-duplex barge-in  |
| **Tool Calling & Instruction Adherence** | **High** (mature text-based reasoning and schema validation) | Can be less reliable on complex multi-tool chains             |
| **Guardrails & Auditability**            | Immediate text-layer guardrails and logging                  | Direct audio output requires post-hoc transcription for audit |
| **Cost Optimization**                    | Swap and optimize ASR/LLM/TTS independently                  | Higher per-minute cost due to audio token pricing             |

In production, teams choose **Cascaded** when reliable multi-tool execution and regulatory auditability (finance, healthcare, contact centers) dominate, and **Native S2S** when ultra-low latency and natural prosody (tutoring, live coaching) come first—or a hybrid where S2S manages the live conversation while delegating heavy reasoning and tool execution to a text backend agent.

## Real-Time Media Infrastructure: Pipecat and LiveKit

Delivering low-latency audio across browsers, mobile apps, and telephony (SIP/PSTN) requires **WebRTC** media transport rather than HTTP/REST.

- **LiveKit**: WebRTC-based real-time media and SIP bridge infrastructure that attaches an agent as a first-class participant inside a multi-party audio/video room, handling packet-loss recovery, acoustic echo cancellation (AEC), and edge POP routing.
- **Pipecat** (Daily.co): An open-source frame-level streaming pipeline framework that composes ASR, LLM, TTS, and VAD stages over WebRTC transports (Daily, LiveKit, etc.).

```python
from pipecat.pipeline.pipeline import Pipeline
from pipecat.services.deepgram import DeepgramSTTService
from pipecat.services.openai import OpenAILLMService
from pipecat.services.elevenlabs import ElevenLabsTTSService

pipeline = Pipeline([
    transport.input(),
    DeepgramSTTService(),      # streaming ASR
    OpenAILLMService(),        # streaming LLM (forwards from first token to TTS)
    ElevenLabsTTSService(),    # streaming TTS
    transport.output(),
])
```

## Turn-Taking, VAD, and Barge-in

A challenge unique to voice agents is **endpointing**—determining whether the user finished speaking—and **barge-in**, immediately halting agent playback when the user interrupts.

```
Naive VAD (Voice Activity Detection):
  500ms silence → declare end of turn
  Problem: agent interrupts prematurely when the user pauses to think ("um... well...")

Semantic Endpointing (Semantic Turn-Taking):
  - Combine acoustic VAD with prosodic cues (falling intonation)
  - Run a lightweight transformer classifier for semantic completeness (e.g., LiveKit turn-detection model)
  - On barge-in: cancel in-flight TTS/LLM streams and commit only the spoken prefix to conversation history
```

## Latency Masking During Tool Calls and Safety

When a database lookup or external API call takes 1–3 seconds mid-conversation, dead air breaks user trust. Production agents emit a brief conversational filler ("Let me check that for you") before dispatching asynchronous tool calls, and require explicit verbal confirmation (Human-in-the-Loop) before state-mutating actions (bookings, payments). Real-time content filtering and PII masking follow [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]].

## Role in AI Engineering

Voice Agents apply the strictest latency discipline across [[en/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]] streaming/TTFT techniques and [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|low-latency generation models]]. Perceived quality is often governed less by raw LLM intelligence than by real-time systems engineering—WebRTC transport, semantic endpointing, and clean barge-in state reconciliation.

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal Models]] · [[en/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime Optimization]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent Core Pillars]] · [[en/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion Language Models]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer Use Agents]]

## Sources

- Pipecat Documentation — [docs.pipecat.ai](https://docs.pipecat.ai)
- LiveKit Agents Documentation — [docs.livekit.io/agents](https://docs.livekit.io/agents/)
- OpenAI Realtime API Guide — [platform.openai.com/docs/guides/realtime](https://platform.openai.com/docs/guides/realtime)
- Google Gemini Live API Docs — [ai.google.dev/gemini-api/docs/live](https://ai.google.dev/gemini-api/docs/live)
- AI Engineering from Scratch, Phase 14 · Lesson 22 (Voice Agents) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
