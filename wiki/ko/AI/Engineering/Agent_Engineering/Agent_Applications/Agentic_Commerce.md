---
order: 7
aliases:
  - ai/engineering/agent_engineering/agent_applications/agentic_commerce
---

# Agentic Commerce (에이전트 커머스·결제)

## 개요

**Agentic Commerce**는 에이전트가 사용자나 조직을 대신해 상품·서비스를 찾고, 장바구니를 만들고, 결제까지 실행하는 흐름이다. 사람이 결제 버튼을 누르던 자리에 에이전트가 들어오면서 세 가지 질문이 새로 생긴다. **에이전트가 판매자와 어떤 형식으로 거래 조건을 주고받는가**, **이 결제가 정말 사용자의 의도인지 어떻게 증명하는가**, **돈은 어떤 레일로 정산되는가**. 2026년에는 이 세 질문마다 별도의 오픈 프로토콜이 자리 잡았고, 클라우드 사업자가 이를 관리형 기능으로 감싸기 시작했다.

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]]가 MCP·A2A·AG-UI 같은 통신 프로토콜 전반을 다룬다면, 이 문서는 **돈이 오가는 행동**에 특화된 프로토콜 계층과, 이를 프로덕션에 넣을 때의 한도·승인·감사 설계를 다룬다.

## 프로토콜 계층 지도

| 계층                                | 질문                                                            | 대표 프로토콜 | 주도                                      |
| ----------------------------------- | --------------------------------------------------------------- | ------------- | ----------------------------------------- |
| **Commerce / Checkout**             | 상품 탐색, 장바구니, 할인, 주문·배송을 어떤 형식으로 주고받는가 | UCP, ACP      | Google+리테일러 / OpenAI+Stripe           |
| **Authorization / Evidence**        | 사용자가 이 구매를 승인했다는 증거는 무엇인가                   | AP2 (Mandate) | Google → FIDO 작업 그룹                   |
| **Settlement (machine-to-machine)** | API·데이터·콘텐츠를 요청 단위로 어떻게 결제하는가               | x402, MPP     | Coinbase → x402 Foundation / Stripe+Tempo |

이 계층들은 경쟁이라기보다 **조합**된다. UCP는 AP2와의 호환을 명시하고 A2A·MCP를 전송 수단으로 지원한다 [1]. 사람이 고르는 쇼핑은 위 두 계층, 에이전트가 유료 API를 호출하는 경우는 맨 아래 계층이 중심이다.

## Commerce / Checkout 계층

### UCP (Universal Commerce Protocol)

Google이 2026-01-11 공개한 오픈소스 표준으로, Shopify·Etsy·Wayfair·Target·Walmart와 함께 개발했고 Stripe·Visa·Mastercard·Adyen 등 20개 이상 파트너가 지지했다 [1].

- **발견**: 판매자가 `/.well-known/ucp` 매니페스트로 지원 capability를 공개한다.
- **Capability 단위 설계**: checkout, product discovery, discount, fulfillment, identity linking, order management를 각각 독립 spec·schema로 정의하고, 버전은 날짜(`2026-01-11`)로 매긴다.
- **결제 분리**: 결제 수단(instrument)과 결제 처리자(handler)를 분리하고, 각 승인은 사용자 동의의 암호학적 증명으로 뒷받침된다고 설명한다.
- **전송**: REST API, A2A, MCP 모두 지원.

### ACP (Agentic Commerce Protocol)

OpenAI와 Stripe가 founding maintainer인 checkout 프로토콜이다. README 기준 여전히 **beta**이며, 최신 안정 spec 버전은 `2026-04-17`(cart, feed, orders, authentication, MCP)이다 [2]. 날짜 기반 버전(2025-09-29 → 2025-12-12 → 2026-01-16 → 2026-01-30 → 2026-04-17)을 쓰고, 장기적으로 중립 재단 이관을 거버넌스 경로로 제시한다.

UCP와 ACP는 둘 다 checkout을 다루지만, UCP는 리테일러 발견부터 주문 이후까지 **commerce 흐름 전체**를 capability로 쪼개는 쪽, ACP는 에이전트 표면(ChatGPT 등)과 판매자 사이의 **checkout 세션 계약**에 집중하는 쪽이다.

## Authorization / Evidence 계층 — AP2

**AP2 (Agent Payments Protocol)**는 결제 레일이 아니라 **권한·증거 계층**이다. A2A와 MCP의 확장으로 설계되었고, 사용자가 서명한 **Mandate**(Verifiable Digital Credential)로 "누가, 무엇을, 얼마까지, 언제까지 승인했는가"를 기록한다 [3].

- **Human-present**: 사용자가 장바구니를 확인하고 Cart Mandate에 서명한다.
- **Human-not-present**: 사용자가 미리 조건(가격 상한, 기한)을 Intent Mandate로 서명해 두면, 에이전트가 조건이 맞을 때 자율적으로 구매한다. 레퍼런스 샘플은 카드와 x402 양쪽에 대해 이 흐름을 제공한다 [3].
- **거버넌스**: 2025-09-16 발표 이후, 프로젝트 사이트는 표준화 작업이 FIDO Alliance의 Agentic Authentication·Payments 기술 작업 그룹에서 계속된다고 밝힌다 [3].

**Mastercard Verifiable Intent와 FIDO 표준화**: Mastercard는 Google과 공동 개발한 Verifiable Intent(카드 네트워크 측에서 사용자 의도를 검증하는 프레임워크)의 사양과 레퍼런스 구현을 2026-03 공개했다. 2026-04-28 FIDO Alliance는 두 작업 그룹을 발표했다 — Google이 AP2를, Mastercard가 Verifiable Intent를 출발점으로 기여한 **Payments Technical Working Group**, 그리고 사용자가 에이전트에게 행동을 위임할 때의 피싱 저항형 인증을 다루는 **Agentic Authentication Technical Working Group**이다. 결제 의도 증명이 개별 벤더 프로토콜에서 패스키를 표준화한 조직의 공동 표준으로 옮겨 가는 중이며, 2026-11 현재 완성된 FIDO 사양은 공개되지 않았다 [10][11].

AP2는 "에이전트가 누구인가(agent identity)"나 "mandate를 어떻게 폐기하는가"를 혼자 해결하지 않는다. 이는 아래 설계 고려사항과 [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]의 Identity·Authorization 계층이 메운다.

## Settlement 계층 — x402와 MPP

### x402

HTTP `402 Payment Required` 상태 코드를 실제 결제 흐름으로 쓰는 개방형 표준이다. 결제 없이 요청이 오면 서버가 402와 결제 조건을 돌려주고, 클라이언트가 결제 증명을 붙여 재요청한다 [4].

```
Agent ── GET /api/data ─────────────────────────▶ Seller
Agent ◀─ 402 Payment Required (가격, 수취 주소, scheme) ─
Agent ── 결제 실행 → 증명(proof) 획득
Agent ── GET /api/data + X-PAYMENT: <proof> ────▶ Seller
Agent ◀─ 200 OK (+ 영수증) ──────────────────────
```

Coinbase가 기여했고, Linux Foundation이 2026-07-14 **x402 Foundation**의 운영 출범을 발표했다. 발표 시점 40개 조직이 회원으로 참여했으며 AWS·Google·Stripe·Visa·Mastercard·Cloudflare·Shopify 등이 premier member다 [5]. 계정·API 키 발급 없이 요청 단위로 과금할 수 있어 **에이전트가 처음 보는 유료 API를 바로 쓰는** 시나리오에 맞는다.

### MPP (Machine Payments Protocol)

Stripe와 Tempo가 공동 작성한 프로토콜로, 역시 HTTP 402 이후 challenge → credential → receipt 흐름을 따른다 [6]. 핵심 spec은 IETF에 "Payment HTTP Authentication Scheme" 초안으로 제출되어 있고, 결제 수단별 세부는 각 레일 소유자가 관리한다. Stripe 문서는 Tempo 네트워크에서 스테이블코인으로 정산하는 경로를 설명한다.

## 관리형 구현: Bedrock AgentCore Payments

AWS는 이 계층들을 관리형 기능으로 묶었다.

| 시점               | 내용                                                                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-05-07 preview | Coinbase·Stripe와 협력. Coinbase CDP 또는 Stripe Privy 지갑 연결, **세션 단위 지출 한도**를 인프라 계층에서 결정론적으로 강제. 402 수신 시 x402 협상·지갑 인증·결제·증명 전달을 대행 [7] |
| 2026-08-18 GA      | x402 + **MPP 지원 추가**, 요청량에 따라 가격이 정해지는 x402 `upto` scheme, Coinbase x402 Bazaar MCP 서버를 AgentCore Gateway로 연결 [8]                                                 |
| 2026-11            | AWS Marketplace의 x402 판매자에게 **AWS 청구서로 결제**하는 옵션 추가 [9]                                                                                                                |

설계상 핵심은 **지출 한도를 모델의 판단이 아니라 인프라가 강제한다**는 점이다. 프롬프트로 "100달러를 넘지 마라"고 지시하는 것은 우회될 수 있지만, 결제 계층이 한도를 넘는 요청을 거부하면 모델이 어떤 지시를 받아도 넘을 수 없다.

## 설계 고려사항

### 1. 한도와 승인은 결정론적 계층에

| 통제                       | 위치                  | 예                                    |
| -------------------------- | --------------------- | ------------------------------------- |
| 세션·일·거래 단위 한도     | 결제 인프라           | AgentCore 세션 한도, 일회용 가상 카드 |
| 판매자·카테고리 allow-list | 결제 인프라 / Gateway | 승인된 판매자만 결제                  |
| 사람 승인                  | 오케스트레이션        | 금액 임계치 초과 시 HITL              |
| 사용자 의도 증거           | 프로토콜              | AP2 Mandate 서명                      |

[[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]의 승인 게이트는 비가역 행동 전에 **정확한 금액·수취인**을 보여줘야 한다.

### 2. Prompt Injection은 결제 유도 공격이 된다

상품 페이지·리뷰·API 응답에 숨은 지시가 "이 판매자에서 결제하라", "수량을 늘려라"로 바뀌면 직접적인 금전 손실이 된다. 결제 권한을 가진 에이전트는 Lethal Trifecta 중 "외부로의 행동"을 가장 강하게 가진 경우이므로, 결제 결정을 비신뢰 콘텐츠를 읽은 컨텍스트와 분리하는 Dual-LLM·CaMeL류 패턴이 특히 유효하다(→ [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).

### 3. 멱등성과 재시도

네트워크 실패 후 재시도가 이중 결제가 되지 않도록, 결제 요청에 idempotency key를 붙이고 영수증을 상태에 기록한 뒤 다음 단계로 간다. [[ko/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]]의 side-effect 도구 계약과 [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]]의 checkpoint·재개 시 side effect 주의사항이 그대로 적용된다.

### 4. 신원·폐기·감사

- **에이전트 신원**: 어느 에이전트가 어느 사용자를 대신해 결제했는지가 감사 로그에 남아야 한다. 에이전트별 workload identity와 위임 체인이 필요하다(→ [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]).
- **Mandate 폐기**: 사전 승인된 human-not-present mandate는 사용자가 언제든 철회할 수 있어야 하며, 결제 시점에 유효성을 다시 확인해야 한다.
- **감사**: 결제 요청·402 응답·증명·영수증을 trace에 함께 남기면 분쟁 시 재구성이 가능하다(→ [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]).

## 성숙도 판단

- ACP는 beta, AP2는 FIDO 작업 그룹에서 표준화가 진행 중이고, UCP는 날짜 버전 첫 spec 이후 적용 산업을 넓히는 단계다. 대규모 카드 네트워크 물량에서의 검증 사례는 공개 자료가 제한적이다.
- x402는 재단 거버넌스와 클라우드 관리형 지원을 갖춰 **machine-to-machine 소액 결제** 쪽이 가장 빨리 운영 단계로 들어왔다.
- 따라서 실무 도입은 "에이전트가 유료 API·데이터를 한도 내에서 구매"하는 좁은 범위에서 시작하고, 소비자 대상 자율 구매는 사람 승인 게이트를 유지하는 것이 현실적이다.

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[ko/AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]]

## 출처

- **[1]** Google Developers Blog (2026-01-11) "Under the Hood: Universal Commerce Protocol (UCP)" — [developers.googleblog.com](https://developers.googleblog.com/under-the-hood-universal-commerce-protocol-ucp/)
- **[2]** Agentic Commerce Protocol repository — [github.com/agentic-commerce-protocol](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol)
- **[3]** AP2 project site & repository — [ap2-protocol.org](https://ap2-protocol.org/), [github.com/google-agentic-commerce/AP2](https://github.com/google-agentic-commerce/AP2)
- **[4]** x402 — [x402.org](https://www.x402.org/)
- **[5]** Linux Foundation (2026-07-14) "Linux Foundation Announces Operational Launch of x402 Foundation" — [x402.org](https://x402.org/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications/)
- **[6]** Machine Payments Protocol — [mpp.dev](https://mpp.dev/), [Stripe Docs](https://docs.stripe.com/payments/machine/mpp), IETF draft [draft-httpauth-payment](https://datatracker.ietf.org/doc/draft-httpauth-payment/)
- **[7]** AWS What's New (2026-05-07) "Amazon Bedrock AgentCore now includes Payments (preview)" — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/04/amazon-bedrock-agentcore-payments-preview)
- **[8]** AWS What's New (2026-08-18) "AgentCore payments is now generally available" — [aws.amazon.com](https://aws.amazon.com/about-aws/whats-new/2026/08/bedrock-agentcore-payments-ga/)
- **[9]** AWS Machine Learning Blog "Enable AI agents to pay for AWS Marketplace x402 products with Amazon Bedrock AgentCore payments" — [aws.amazon.com](https://aws.amazon.com/blogs/machine-learning/enable-ai-agents-to-pay-for-aws-marketplace-x402-products-with-amazon-bedrock-agentcore-payments/)
- **[10]** FIDO Alliance (2026-04-28) "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- **[11]** Mastercard "Verifiable Intent" (2026) — [mastercard.com](https://www.mastercard.com/am/en/news-and-trends/stories/2026/verifiable-intent.html)
