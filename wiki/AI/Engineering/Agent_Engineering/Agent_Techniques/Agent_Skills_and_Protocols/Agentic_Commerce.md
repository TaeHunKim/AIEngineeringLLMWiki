---
order: 5
---

# Agentic Commerce Protocols

## 개요

**Agentic Commerce**는 AI 에이전트가 사용자를 대신해 상품을 찾고, 장바구니를 구성하고, 결제까지 완료하는 거래 형태다. 사람이 브라우저에서 결제 버튼을 누르는 기존 전자상거래와 달리, 판매자·결제 네트워크는 "이 거래가 정말 사용자의 의도인가"와 "누가 책임지는가"를 확인할 새 수단이 필요하다. 2025년 하반기부터 이를 다루는 프로토콜이 여러 진영에서 동시에 나왔고, 2026년에는 서로 다른 층위를 맡는 스택으로 정리되는 중이다.

## 경계 정리

| 프로토콜 | 주도 | 발표 | 다루는 층위 |
|---|---|---|---|
| **ACP** (Agentic Commerce Protocol) | OpenAI · Stripe | 2025-09 | 에이전트 ↔ 판매자 **체크아웃** — ChatGPT Instant Checkout의 기반 |
| **UCP** (Universal Commerce Protocol) | Google · Shopify 외 20여 개사 | 2026-01 (NRF) | 상품 탐색 → 장바구니 → 체크아웃 → 구매 후 처리까지 **커머스 흐름 전체** |
| **AP2** (Agent Payments Protocol) | Google → FIDO Alliance | 2025-09 | **결제 승인** — 사용자의 의도를 서명된 Mandate로 증명 |
| **Verifiable Intent** | Mastercard (Google 공동 개발) | 2026-03 오픈소스 | 카드 네트워크 측 **의도 검증** — AP2와 함께 쓰도록 설계 |

UCP는 API·[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]]·[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] 위에서 동작하고 결제 승인은 AP2에 맡긴다. ACP와 UCP는 체크아웃 층에서 겹치는 경쟁 표준이지만, 판매자는 두 프로토콜을 모두 노출할 수 있다.

## AP2: Mandate 기반 의도 증명

AP2의 핵심 문제 의식은 에이전트가 결제를 트리거할 때 "이 거래가 실제 사용자의 의도인가"를 암호학적으로 증명할 수단이 없다는 점이다. 사용자가 서명한 **Mandate(위임장)**가 에이전트의 권한 범위·한도·유효 기간을 정의하며, W3C Verifiable Credentials 형태로 전달된다.

```
1. Intent Mandate  (의도 위임장)
   사용자의 고수준 지시와 조건을 서명.
   예: "항공권 최저가 예약 (한도 100만 원, 2026-07까지)"

2. Cart Mandate  (장바구니 위임장)
   에이전트가 조건에 맞는 구매 항목을 찾았을 때 생성.
   Intent Mandate 범위 안이면 에이전트가 자동 서명 가능 (사람 부재 시나리오).

3. Payment Mandate  (결제 위임장)
   결제 네트워크(카드사·은행·스테이블코인)에 전달되는 최종 문서.
   사람이 승인했는지, 에이전트가 위임 범위 내에서 승인했는지 명시 → 책임 추적.
```

각 Mandate는 디지털 서명·키 바인딩·만료 타임스탬프를 포함한다. 카드·은행 이체·스테이블코인을 모두 지원하는 결제-불가지론적(payment-agnostic) 설계이며, 스테이블코인 결제를 위한 **A2A x402 확장**도 함께 공개됐다.

## 표준화 현황: FIDO Alliance 이관

2026-04-28 FIDO Alliance는 에이전트 상호작용 표준을 위한 두 작업 그룹을 발표했다.

- **Payments Technical Working Group**: Google이 AP2를, Mastercard가 Verifiable Intent를 출발점으로 기여. 에이전트 주도 결제의 사양을 작성한다.
- **Agentic Authentication Technical Working Group**: 사용자가 에이전트에게 행동을 위임할 때의 피싱 저항형 인증을 다룬다.

즉 결제 의도 증명은 개별 벤더 프로토콜에서 패스키(passkey)를 표준화한 조직의 공동 표준으로 옮겨 가고 있다. 2026-11 현재 완성된 FIDO 사양은 아직 공개되지 않았다.

## 구현 시 엔지니어링 포인트

- **권한은 Mandate로, 판단은 에이전트로 분리**: 에이전트가 "살지 말지"를 판단하더라도 결제 가능 범위는 서명된 위임 문서가 결정한다. 프롬프트 지시만으로 한도를 지키게 하지 않는다.
- **사람 부재 시나리오는 별도 정책**: 자동 서명 Cart Mandate는 [[AI/Engineering/Flow_Engineering/Graph_Flow/Human_in_the_Loop|Human_in_the_Loop]] 승인 지점이 없는 경로다. 한도·판매자 범위·만료를 좁게 두고 감사 로그를 남긴다.
- **Prompt Injection 노출**: 상품 페이지·리뷰에 숨은 지시가 구매 결정을 조작할 수 있다(OWASP ASI01 Agent Goal Hijack). 판매자 콘텐츠는 비신뢰 입력으로 취급한다 → [[AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]].
- **에이전트 신원**: 판매자가 "어떤 에이전트가, 누구를 대신해" 요청하는지 확인하는 문제는 [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent_Deployment]]의 에이전트 신원·인가 논의와 연결된다.

## AI Engineering에서의 역할

커머스 프로토콜은 에이전트가 **되돌리기 어려운 외부 행동**을 하는 대표 사례다. 도구 호출의 idempotency·권한 계약([[AI/Engineering/Flow_Engineering/Linear_Flow/Tool_Use_and_Function_Calling|Tool_Use_and_Function_Calling]]), 위임 권한의 암호학적 증명, 책임 소재 기록이라는 세 요구가 한 흐름에 모두 등장하므로, 결제 외의 고위험 행동(계약 체결, 송금, 인프라 변경)을 설계할 때도 참고 모델이 된다.

## 관련 개념
[[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2A|A2A]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/MCP|MCP]] · [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment|Agent_Deployment]] · [[AI/Engineering/Flow_Engineering/Graph_Flow/Human_in_the_Loop|Human_in_the_Loop]] · [[AI/Engineering/Harness_Engineering/Harness_Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]]

## 출처
- Google Cloud Blog "Announcing Agent Payments Protocol (AP2)" (2025-09-16) — [cloud.google.com](https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol)
- Cloud Security Alliance "Secure Use of the Agent Payments Protocol (AP2)" — [cloudsecurityalliance.org](https://cloudsecurityalliance.org/blog/2025/10/06/secure-use-of-the-agent-payments-protocol-ap2-a-framework-for-trustworthy-ai-driven-transactions)
- Stripe "Stripe powers Instant Checkout in ChatGPT and releases Agentic Commerce Protocol" (2025-09-29) — [stripe.com](https://stripe.com/newsroom/news/stripe-openai-instant-checkout)
- Google "New tech and tools for retailers to succeed in an agentic shopping era" (UCP, 2026-01) — [blog.google](https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms)
- Google Developers Blog "Under the hood: Universal Commerce Protocol (UCP)" — [developers.googleblog.com](https://developers.googleblog.com/under-the-hood-universal-commerce-protocol-ucp/)
- FIDO Alliance "FIDO Alliance to Develop Standards for Trusted AI Agent Interactions" (2026-04-28) — [fidoalliance.org](https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/)
- FIDO Alliance "Building the trust layer for agentic payments with AP2 and Verifiable Intent" — [fidoalliance.org](https://fidoalliance.org/building-the-trust-layer-for-agentic-payments-with-ap2-and-verifiable-intent/)
- Mastercard "Verifiable Intent" (2026) — [mastercard.com](https://www.mastercard.com/am/en/news-and-trends/stories/2026/verifiable-intent.html)
