---
order: 4
aliases:
  - ai/engineering/agent_engineering/agent_applications/voice_agents
---

# Voice Agents (음성 에이전트)

## 개요

**Voice Agent**는 텍스트 대신 실시간 음성으로 사용자와 양방향 대화를 수행하며 도구 호출·업무 처리를 연결하는 에이전트다. 텍스트 기반 에이전트와 달리 **사람은 발화 종료 후 응답 시작까지 300~500ms를 넘기면 대화가 어색하거나 느리다고 체감**하므로, 엔드투엔드 지연시간(voice-to-voice latency)과 자연스러운 턴 테이킹(turn-taking)·끼어들기(barge-in) 처리가 핵심 엔지니어링 제약이 된다.

## 지연시간 예산 (End-to-End Latency Budget)

```mermaid
flowchart LR
    V["사용자 음성<br/>(WebRTC / SIP)"] --> ASR["스트리밍 ASR<br/>음성→텍스트"]
    ASR --> LLM["LLM 추론<br/>(TTFT)"]
    LLM --> TTS["스트리밍 TTS<br/>텍스트→음성"]
    TTS --> O["오디오 출력"]
```

```
목표 Voice-to-Voice 지연: 500ms 이하 (자연스러운 대화 체감)
  네트워크 왕복 (WebRTC):  ~50-100ms
  ASR (스트리밍):          ~100-150ms
  LLM Time-to-First-Token: ~150-250ms  ← 주 병목 지점
  TTS (첫 오디오 청크):     ~100-150ms
```

각 단계가 끝날 때까지 기다리면 지연이 1~2초를 훌쩍 넘으므로, ASR 중간 결과 → LLM 토큰 스트리밍 → 문장 단위 TTS 합성을 **파이프라인 병렬 스트리밍**으로 중첩 실행한다.

## 아키텍처 선택: Cascaded vs Native Speech-to-Speech (S2S)

음성 에이전트 아키텍처는 텍스트를 경유하는 **Cascaded(ASR → LLM → TTS)** 방식과 오디오 토큰을 직접 입출력하는 **Native Speech-to-Speech(S2S)** 방식(OpenAI Realtime API WebRTC, Gemini Live API, Kyutai Moshi 등)으로 나뉜다. 오디오 모델 내부 표현은 [[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal_Models]]에서 다룬다.

| 기준                     | Cascaded (ASR → LLM → TTS)                      | Native Speech-to-Speech (S2S)                            |
| ------------------------ | ----------------------------------------------- | -------------------------------------------------------- |
| **지연시간 (TTFB)**      | ~300~600ms (파이프라인 병렬 스트리밍 시)        | **~200~350ms** (단일 엔드투엔드 모델)                    |
| **운율·감정·끼어들기**   | 텍스트 변환 과정에서 어조·억양 소실             | 억양·감정·자연스러운 full-duplex 끼어들기(barge-in) 보존 |
| **도구 호출·지시 준수**  | **높음** (텍스트 기반 추론·스키마 검증 안정적)  | 복잡한 다중 도구 호출 시 상대적으로 불안정할 수 있음     |
| **가드레일·감사(Audit)** | 중간 텍스트에 입출력 가드레일·로깅 즉시 적용    | 오디오 직접 출력으로 사후 전사(transcript) 감사 필요     |
| **비용 최적화**          | ASR/LLM/TTS 컴포넌트별 독립 교체·비용 절감 가능 | 오디오 토큰 과금 단가로 인해 상대적으로 고가             |

실무에서는 **복잡한 도구 호출·규제 감사(금융·의료·고객센터)가 필요하면 Cascaded**를, **초저지연 구어체 상호작용(외국어 튜터링, 실시간 코칭)이 최우선이면 Native S2S**를 택하거나, S2S가 대화를 주도하고 무거운 추론·도구 실행만 텍스트 백엔드 에이전트에 위임하는 하이브리드 구조를 사용한다.

## 실시간 미디어 인프라: Pipecat과 LiveKit

전화망(SIP/PSTN)이나 웹·모바일 클라이언트와 초저지연 오디오를 주고받으려면 HTTP/REST가 아닌 **WebRTC** 기반 미디어 트랜스포트가 표준이다.

- **LiveKit**: WebRTC 기반 실시간 미디어·SIP 브릿지 인프라로, 다자간 음성/영상 통화 방에 에이전트를 하나의 "참가자(participant)"로 참여시킨다. 패킷 손실 복구, 에코 캔슬레이션(AEC), 에지 POP 라우팅을 인프라 레이어에서 처리한다.
- **Pipecat** (Daily.co): 오디오·텍스트·제어 신호를 프레임 단위로 흘려보내는 오픈소스 스트리밍 파이프라인 프레임워크다. WebRTC 트랜스포트(Daily, LiveKit 등) 위에서 ASR·LLM·TTS·VAD 컴포넌트를 조합한다.

```python
from pipecat.pipeline.pipeline import Pipeline
from pipecat.services.deepgram import DeepgramSTTService
from pipecat.services.openai import OpenAILLMService
from pipecat.services.elevenlabs import ElevenLabsTTSService

pipeline = Pipeline([
    transport.input(),
    DeepgramSTTService(),      # 스트리밍 ASR
    OpenAILLMService(),        # 스트리밍 LLM (첫 토큰부터 TTS로 전달)
    ElevenLabsTTSService(),    # 스트리밍 TTS
    transport.output(),
])
```

## 턴 테이킹(Turn-Taking), VAD, 끼어들기(Barge-in)

음성 에이전트 고유의 난제는 **사용자가 말을 끝냈는지(endpointing) 판단하는 것**과 **에이전트 발화 중 사용자가 끼어들 때 즉시 출력을 중단(barge-in)하는 것**이다.

```
단순 VAD (Voice Activity Detection):
  무음 500ms 감지 → 턴 종료 판단
  문제: "음... 그러니까..."처럼 생각하며 멈출 때 에이전트가 성급하게 끼어듦

의미 기반 Endpointing (Semantic Turn-Taking):
  - 음향 VAD + 문장 종결 억양(prosody) 신호 결합
  - 경량 트랜스포머 분류기로 발화의 의미적 완결성 예측 (예: LiveKit 턴 감지 모델)
  - Barge-in 시 진행 중인 TTS 스트림·LLM 생성 취소 및 중단 지점까지만 대화 히스토리에 반영
```

## 도구 호출 시 지연 마스킹과 안전 설계

음성 대화 도중 DB 조회나 외부 API 호출이 1~3초 걸리면 침묵이 치명적인 UX 저하로 이어진다. 실무에서는 비동기 도구 호출 직전에 짧은 필러("잠시만 확인해 드릴게요")를 즉시 스트리밍하거나, 상태 변경 액션(예약 확정·결제)은 구두 재확인(Human-in-the-Loop) 후 실행한다. 실시간 콘텐츠 필터링·PII 마스킹 등 안전 장치는 [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]]을 따른다.

## AI Engineering에서의 역할

Voice Agents는 [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime_Optimization]]의 스트리밍·TTFT 최적화와 [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|저지연 생성 모델]] 요구사항이 가장 엄격하게 적용되는 응용 계층이다. 모델 품질 자체보다 **트랜스포트(WebRTC)·Endpointing·끼어들기 상태 복구** 같은 실시간 시스템 엔지니어링이 사용자 체감 품질을 결정한다.

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Types/Multimodal_Models|Multimodal_Models]] · [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization|Runtime_Optimization]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent_Core_Pillars]] · [[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Diffusion_Language_Models|Diffusion_Language_Models]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents|Computer_Use_Agents]]

## 출처

- Pipecat 공식 문서 — [docs.pipecat.ai](https://docs.pipecat.ai)
- LiveKit Agents 공식 문서 — [docs.livekit.io/agents](https://docs.livekit.io/agents/)
- OpenAI Realtime API 문서 — [platform.openai.com/docs/guides/realtime](https://platform.openai.com/docs/guides/realtime)
- Google Gemini Live API 문서 — [ai.google.dev/gemini-api/docs/live](https://ai.google.dev/gemini-api/docs/live)
- AI Engineering from Scratch, Phase 14 · Lesson 22 (Voice Agents) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/14-agent-engineering)
