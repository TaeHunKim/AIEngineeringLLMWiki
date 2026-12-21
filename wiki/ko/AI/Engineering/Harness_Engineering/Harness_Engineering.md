---
order: 0
nav_order: 50
aliases:
  - ai/engineering/harness_engineering
---

# Harness Engineering (하네스 엔지니어링)

> 안전·평가·거버넌스는 [[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]]이 다룬다.

## 개요

**Harness**는 모델을 감싸 실제로 작동하는 에이전트로 만드는 코드·설정·실행 로직 전체다. LangChain은 이를 `Agent = Model + Harness`로 요약한다 — 모델 자체가 아닌 것은 모두 harness다. 모델은 입력을 받아 출력을 낼 뿐이고, 상태 유지, 코드 실행, 최신 정보 접근, 환경 구성은 harness가 제공한다. **Harness Engineering**은 이 스캐폴드를 설계하고, 에이전트가 실패할 때마다 무엇이 빠졌는지 찾아 환경에 채워 넣는 작업이다.

세 가지 1차 자료가 이 영역의 윤곽을 보여 준다.

- **Anthropic** "Effective harnesses for long-running agents"(2025-11-26): 여러 context window에 걸친 작업을 위해, 첫 세션에서 환경(init 스크립트, 진행 기록 파일, 초기 commit, 기능 목록)을 만드는 initializer agent와 이후 세션마다 한 기능씩 진전시키고 다음 세션이 읽을 산출물을 남기는 coding agent로 역할을 나눈다.
- **OpenAI** "Harness engineering"(2026-02-11): 사람이 코드를 직접 쓰지 않고 Codex만으로 내부 제품을 만든 경험이다. 자사 보고 기준 5개월 동안 약 100만 줄, 약 1,500개의 PR이 나왔다. 사람의 일은 환경 설계, 의도 명세, 피드백 루프 구축으로 옮겨 간다. 짧은 `AGENTS.md`를 백과사전이 아니라 목차로 두고 저장소의 `docs/`를 system of record로 삼으며, 아키텍처 불변식은 custom linter와 structural test로 기계적으로 강제한다.
- **LangChain** "The Anatomy of an Agent Harness"(2026-03-10): system prompt, tool·Skill·MCP와 그 설명, 번들된 인프라(filesystem, sandbox, browser), orchestration 로직(subagent spawning, handoff, model routing), 결정론적 실행을 위한 hook·middleware(compaction, continuation, lint check)를 구성요소로 든다.

```mermaid
flowchart TD
    M["Model"] <--> LOOP["Agent loop"]
    subgraph H["Harness"]
        LOOP --> CTX["Context 주입·compaction"]
        LOOP --> TOOL["Tool 실행 계약"]
        TOOL --> PERM["권한·hook·승인"]
        PERM --> SBX["Sandbox"]
        LOOP --> STATE["상태 파일·내구 실행"]
        SBX --> VERIFY["검증·feedback"]
        VERIFY --> LOOP
    end
```

## 구성요소와 문서

| 구성요소           | 답하는 질문                                              | 문서                                                                                                                                                                                                           |
| ------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tool 실행 계약     | 모델의 요청을 어떻게 검증하고 실행하는가                 | [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling\|Tool_Use_and_Function_Calling]]                                                                                                         |
| 권한·hook          | 도구 실행을 어떻게 제어하고 검증하는가                   | [[ko/AI/Engineering/Harness_Engineering/Permissions_and_Hooks\|Permissions and Hooks]]                                                                                                                         |
| 승인·개입          | 어느 지점에서 사람이 멈추고 확인하는가                   | [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human_in_the_Loop]]                                                                                                                                 |
| Sandbox            | 생성된 코드를 어디에서, 무엇에 접근할 수 있게 실행하는가 | [[ko/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent_Sandboxes]]                                                                                                                                     |
| 내구 실행          | 장애·재시작·장기 대기 뒤에 어떻게 이어 가는가            | [[ko/AI/Engineering/Harness_Engineering/Durable_Execution\|Durable_Execution]]                                                                                                                                 |
| Workbench          | 작업 지침·상태·범위·검증·인계를 무엇으로 남기는가        | [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench\|Agent_Workbench]]                                                                                                                                     |
| Context 관리       | 긴 작업에서 창에 무엇을 남기는가                         | [[ko/AI/Engineering/Context_Engineering/Agentic_Context_Management\|Agentic_Context_Management]]                                                                                                               |
| Capability surface | 어떤 지식과 도구를 어떻게 노출하는가                     | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP\|MCP]] |
| Harness 개선       | 실패 trace로부터 harness를 어떻게 바꾸는가               | [[ko/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses\|Self_Evolving_Harnesses]]                                                                                                                        |

## 관리형 Harness

agent loop와 실행 환경을 직접 만드는 대신 vendor가 운영하는 harness를 호출할 수 있다.

| 제품                                                 | 내용                                                                                                                                                         | 상태 (2026-12 기준)                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| **Claude Managed Agents** (Anthropic)                | 관리형 인프라에서 도는 구성 가능한 agent harness. Agent·Environment·Session·Events 개념, Anthropic 관리 또는 self-hosted sandbox                             | Beta                                                       |
| **OpenAI Agents API**                                | OpenAI가 관리하는 API로 Codex harness를 제공. session, orchestration, context compaction, recovery를 OpenAI가 맡고, tool과 실행 환경은 애플리케이션이 고른다 | 2026-09-10 public beta                                     |
| **Amazon Bedrock Managed Agents, powered by OpenAI** | Agents API를 AWS에 맞춘 것. OpenAI harness와 추론이 Bedrock에서 돌고, 명령·tool은 AgentCore Runtime 또는 self-hosted compute에서 실행                        | 2026-04-28 limited preview 발표, AWS 제품 페이지는 Preview |
| **Codex** (오픈소스)                                 | Codex CLI 저장소(Apache-2.0)에 harness 코드가 공개돼 있고, App Server의 JSON-RPC로 다른 클라이언트가 같은 agent loop를 구동                                  | 오픈소스                                                   |

관리형 harness를 쓰면 loop·compaction·recovery 구현 부담이 줄지만, 동작을 바꿀 수 있는 범위와 데이터가 처리되는 위치가 vendor 계약에 묶인다. 직접 그래프를 짜는 선택지는 [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent_Frameworks]]에서 비교한다.

## Harness가 모델보다 중요한 경우

같은 모델도 harness에 따라 결과가 크게 달라진다. LangChain은 harness만 바꿔 자사 coding agent가 Terminal Bench 2.0에서 30위권에서 5위로 올랐다고 보고했고, 같은 모델이 어떤 harness에서는 제작사의 harness보다 훨씬 높은 점수를 낸다고 지적한다(자사 보고). 긴 작업의 실패는 추론 능력보다 상태 소실, 조기 종료 선언, 검증 부재 같은 실행 환경의 문제로 나타나는 경우가 많으며, 이를 막는 표면은 [[ko/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent_Workbench]]에서 다룬다. 따라서 벤치마크 점수는 모델 단독이 아니라 모델과 harness의 조합에 대한 값으로 읽어야 한다.

반대로 모델이 발전하면 harness의 일부는 모델에 흡수된다. 계획·자기 검증을 위한 장치는 모델 세대가 바뀔 때마다 여전히 필요한지 다시 측정하는 것이 좋다.

## 경계 정리

| 인접 영역                                                                                   | 그쪽이 다루는 것                                                                                                                                                                                                                                                                                                      | Harness가 다루는 것                               |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Engineering\|Agent Engineering]]                | 목표 추구 패턴, 멀티에이전트 협업, 프레임워크 선택                                                                                                                                                                                                                                                                    | 그 패턴이 실제로 실행되는 환경과 계약             |
| [[ko/AI/Engineering/Context_Engineering/Context_Engineering\|Context Engineering]]          | 창에 담을 내용의 선택·압축·캐시                                                                                                                                                                                                                                                                                       | 그 결정을 언제 적용할지 실행하는 loop             |
| [[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering\|Assurance Engineering]]    | 안전 방어, 평가, 정렬, 거버넌스 — 믿어도 되는지의 판단                                                                                                                                                                                                                                                                | 권한·sandbox·승인처럼 실행 경로에서 강제하는 장치 |
| [[ko/AI/Engineering/Operations_Engineering/Operations_Engineering\|Operations Engineering]] | 서빙, 배포 플랫폼, 비용, 운영                                                                                                                                                                                                                                                                                         | 요청 하나를 처리하는 agent 실행 로직              |
| [[ko/AI/Agentic_Software_Engineering/index\|Agentic Software Engineering]]                  | 특정 변경의 검증·승인 절차: [[ko/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] · [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows\|Code_Review_and_Approval_Workflows]] | 그 절차를 실행 경로에서 강제하는 권한·승인 게이트 |

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Architectures|Agent_Architectures]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development|Eval_Driven_Development]]

## 출처

- Anthropic "Effective harnesses for long-running agents" (2025-11-26) — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- OpenAI "Harness engineering: leveraging Codex in an agent-first world" (2026-02-11) — [openai.com](https://openai.com/index/harness-engineering/)
- LangChain "The Anatomy of an Agent Harness" (2026-03-10) — [langchain.com](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)
- Anthropic "Claude Managed Agents overview" — [platform.claude.com](https://platform.claude.com/docs/en/managed-agents/overview)
- OpenAI "Agents API" 문서 — [developers.openai.com](https://developers.openai.com/api/docs/guides/agents-api/overview)
- OpenAI "Introducing the Agents API" (2026-09-10) — [openai.com](https://openai.com/index/introducing-the-agents-api/)
- OpenAI "Bedrock Managed Agents" 문서 — [developers.openai.com](https://developers.openai.com/api/docs/guides/agents-api/bedrock-managed-agents)
- AWS "Amazon Bedrock now offers OpenAI models, Codex, and Managed Agents" (2026-04) — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/04/bedrock-openai-models-codex-managed-agents/)
- OpenAI "Unlocking the Codex harness: how we built the App Server" (2026-02-04) — [openai.com](https://openai.com/index/unlocking-the-codex-harness/)
- OpenAI Codex 저장소 — [github.com](https://github.com/openai/codex)
