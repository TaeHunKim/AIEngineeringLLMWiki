---
order: 3
aliases:
  - ai/engineering/harness_engineering/alignment_and_governance/ai_governance_and_compliance
  - ai/engineering/assurance_engineering/alignment_and_governance/ai_governance_and_compliance
---

# AI Governance and Compliance (AI 거버넌스와 규제 대응)

## 개요

[[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment_Research]]가 "모델이 실제로 정렬되어 있는가"라는 기술적 질문을 다룬다면, 이 문서는 **조직·산업·국가 수준에서 AI를 안전하게 개발·배포하도록 강제하는 프레임워크와 규제**를 다룬다. 프론티어 연구소의 자율적 안전 서약부터 각국의 법적 규제까지, AI Engineering 실무자가 알아야 할 거버넌스 지형을 정리한다.

## 프론티어 안전 프레임워크 (Frontier Safety Frameworks)

주요 AI 연구소가 자율적으로 채택한, 모델 능력이 특정 위험 임계값(threshold)을 넘으면 추가 안전 조치를 의무화하는 자체 서약이다.

### Anthropic Responsible Scaling Policy (RSP) v3.x

```
2026-02 v3.0에서 전면 개정, 현행 v3.4 (2026-07-08 시행)

산업 전체 권고:          capability threshold별로 업계 전체에 필요하다고 보는 mitigation
                         → 회사 자체 계획과 분리하며, 단독 이행을 약속하지는 않음
Frontier Safety Roadmap: Security·Alignment·Safeguards·Policy의 공개 목표
                         → hard commitment는 아니며 진척을 스스로 평가해 공개
Risk Report:             3~6개월마다 발행, 모델의 위험 수준과 개발·배포를 계속하는 근거 제시
                         → 조건에 해당하면 외부 검토 의무
Governance:              Responsible Scaling Officer, Long-Term Benefit Trust, 미준수 신고 절차

ASL(AI Safety Level): 현재 모델에 적용 중인 보호 수준(예: ASL-3 protections)을 가리키는 용도로 유지.
                      미래 능력 수준에 대해서는 고정된 통제 목록 대신 안전 논증을 요구
```

### OpenAI Preparedness Framework와 Google DeepMind FSF

```
OpenAI Preparedness Framework:
  사이버보안·화학생물방사능핵(CBRN)·설득·모델 자율성 4개 영역에서
  능력을 Low/Medium/High/Critical로 채점 → High 이상이면 배포 전 완화조치 의무화

Google DeepMind Frontier Safety Framework (FSF):
  "Critical Capability Level(CCL)"이라는 유사 개념으로 위험 임계값 정의
  자기복제, 사이버공격 자동화 등 구체적 위험 능력 카테고리별 임계값 관리
```

세 프레임워크 모두 공통 철학을 공유한다: **능력이 증가할수록 안전조치도 비례해 강화**하며, 이를 사전에 문서화해 "능력이 갑자기 위험 수준에 도달했는데 대응책이 없는" 상황을 방지한다.

## METR 외부 평가와 독립 감사

프론티어 연구소의 자체 평가만으로는 이해상충(conflict of interest) 우려가 있다. **METR**(→ [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]]에서 Time Horizon 벤치마크로 소개)은 여러 연구소의 모델을 출시 전 독립적으로 평가하는 제3자 기관 역할을 한다.

```
METR의 외부 평가 프로세스:
  모델 출시 전 연구소가 METR에 조기 접근권 제공
    → METR이 자율 복제, 사이버 공격, AI 연구 가속 등 위험 능력을 독립 평가
      → 평가 결과가 모델 카드/시스템 카드에 공개 인용
```

**독립 평가의 가치**: 연구소 자체 평가는 "우리 모델이 안전하다"는 결론에 편향될 유인이 있는 반면, METR 같은 독립 기관은 여러 연구소를 동일 기준으로 비교 평가할 수 있어 더 신뢰할 수 있는 시그널을 제공한다.

## CAIS와 CAISI — 사회적 규모의 리스크

**CAIS (Center for AI Safety)**는 AI로 인한 사회적 규모(societal-scale)의 리스크 — 대량 실업, 권력 집중, 점진적 통제력 상실 등 — 를 연구하는 비영리 기관이다. **CAISI (미국 AI Safety Institute의 후신 성격 기관들)**는 정부 차원에서 프론티어 모델의 국가 안보·공공 안전 영향을 평가하는 기능을 담당한다.

```
CAIS/CAISI가 다루는 리스크 범주:
  - 오용 리스크 (Misuse): 생물무기, 사이버공격 등 악의적 사용
  - 사고 리스크 (Accident): 의도치 않은 시스템 오작동의 광범위한 영향
  - 구조적 리스크 (Structural): 노동시장 붕괴, 권력 집중, 의사결정의 AI 의존 심화
```

## 규제 프레임워크: EU, 미국, 영국, 한국

### EU AI Act

가장 포괄적이고 법적 구속력이 있는 AI 규제. **위험 기반 계층화(risk-based tiering)**가 핵심 구조다.

```
위험 등급:
  Unacceptable Risk (금지):     사회적 점수화(Social Scoring), 실시간 생체 인식 감시 등
  High Risk (고위험, 엄격 규제):  채용·신용평가·의료기기 등에 사용되는 AI
                                → 리스크 관리 시스템, 데이터 거버넌스, 인간 감독 의무화
  Limited Risk (제한적 위험):    챗봇 등 — AI와 상호작용 중임을 고지할 의무
  Minimal Risk (최소 위험):      대부분의 AI 애플리케이션 — 규제 부담 낮음

General-Purpose AI (GPAI) 모델 별도 규제:
  일정 컴퓨팅 임계값을 넘는 파운데이션 모델에 "시스테믹 리스크(systemic risk)" 추가 의무
  (투명성 문서화, 모델 평가, 사고 보고 등)
```

#### 시행 일정과 Digital Omnibus (2026)

AI Act는 2024년 8월 발효 후 단계적으로 적용된다. 2026년에는 **Digital Omnibus on AI**(Regulation (EU) 2026/1744)가 고위험 의무 적용일을 늦췄다. 2026-05 잠정 합의 후 유럽의회(06-16)와 이사회(06-29) 승인을 거쳐 07-24 관보에 게재됐고, 07-27 발효됐다.

| 의무                                                      | 적용일         | 비고                                                                                                             |
| --------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| 금지 관행(Art. 5), AI literacy(Art. 4)                    | 2025-02-02     | Omnibus가 literacy를 "특정 수준 보장"에서 "지원" 의무로 완화                                                     |
| GPAI 모델 의무                                            | 2025-08-02     | 변동 없음. AI Office의 집행 권한 명확화                                                                          |
| 투명성 의무(Art. 50, AI와 상호작용 중임을 고지 등)        | 2026-08-02     | 연기되지 않음. 2026-08-02 이전 출시 시스템의 기계 판독 가능 표시(watermarking, Art. 50(2))만 2026-12-02까지 유예 |
| 신규 금지: 비동의 성적 이미지·CSAM 생성 AI                | 2026-12-02     | Omnibus로 Art. 5에 추가. 기술적 안전장치 유예 기한                                                               |
| 고위험 — 단독 시스템(Annex III: 채용, 신용평가, 교육 등)  | **2027-12-02** | 2026-08-02에서 연기                                                                                              |
| 회원국 regulatory sandbox 설치                            | 2027-08-02     | 2026-08-02에서 연기                                                                                              |
| 고위험 — 규제 제품 내장(Annex I: 의료기기, 기계, 차량 등) | **2028-08-02** | 2027-08-02에서 연기                                                                                              |

실무 함의: 고위험 의무는 미뤄졌지만 **취소된 것이 아니다**. 챗봇·생성형 기능을 EU에 제공한다면 Art. 50 투명성 의무는 이미 적용 중이다.

### 미국

연방 차원의 포괄적 AI 법안은 부재하고, 행정명령(Executive Order)과 주(state) 단위 법률이 프론티어 모델을 부분적으로 규율한다. 대표 사례인 캘리포니아 **SB 53**(Transparency in Frontier Artificial Intelligence Act, 2026-01-01 시행)은 10^26 FLOP 초과 연산으로 학습한 프론티어 모델 개발사에 안전 프레임워크 공개·투명성 보고서, 중대 안전 사고의 15일 내 주 정부(Cal OES) 보고, 내부 고발자 보호를 요구하며 위반 시 건당 최대 100만 달러의 민사 제재를 둔다. 2024년 거부권이 행사된 SB 1047과 달리 사전 승인·kill switch 의무 대신 **투명성과 사고 보고**에 초점을 맞췄다. 섹터별 규제(의료의 FDA, 금융의 기존 규제기관)가 AI 애플리케이션에도 확장 적용되는 경우가 많다.

### 영국

법적 구속력이 있는 별도 AI법 대신, 기존 규제기관(ICO, FCA 등)이 각자의 영역에서 AI를 규율하는 **섹터별·원칙 기반(principle-based)** 접근을 취한다. AI Safety Institute(현재는 AI Security Institute로 개편)가 프론티어 모델의 국가 안보 리스크 평가를 담당한다.

### 한국

2024년 제정, 2026년 시행된 **AI 기본법**(인공지능 발전과 신뢰 기반 조성 등에 관한 기본법)이 고영향(high-impact) AI에 대한 안전성 확보 의무, 생성형 AI 표시 의무(AI 생성 콘텐츠임을 고지) 등을 규정한다. EU AI Act의 위험 기반 접근과 유사한 구조를 취하되, 세부 고시·가이드라인은 지속적으로 구체화되는 단계다.

## 기업 실무 표준: NIST AI RMF와 ISO/IEC 42001

앞서 다룬 프론티어 랩의 자체 서약(RSP/Preparedness/FSF)과 지역 법(EU AI Act 등)이 각각 "연구소 자율 규범"과 "국가별 강제 규제"라면, 이 둘은 그 사이에서 **일반 기업이 AI 리스크를 조직적으로 관리·감사받는 실무 표준**이다.

### NIST AI Risk Management Framework (AI RMF 1.0)

```
미국 국립표준기술연구소(NIST)가 2023년 공개한 자율 프레임워크(법적 구속력 없음)

4개 핵심 기능(Govern → Map → Measure → Manage):
  Govern: AI 리스크 관리 문화·정책·책임 체계 수립
  Map:    AI 시스템의 맥락·이해관계자·잠재 리스크 식별
  Measure: 식별된 리스크를 정량·정성적으로 평가
  Manage: 평가된 리스크에 대한 대응·완화·모니터링

2026-04: 핵심 인프라(Critical Infrastructure) 특화 프로필 컨셉 노트 발표
         — 범용 프레임워크에서 섹터별 세분화로 확장되는 추세
```

### ISO/IEC 42001 (2023)

```
국제표준화기구(ISO)가 2023년 12월 발표한 최초의 인증 가능한 AI 관리 시스템 표준
  → 정보보안의 ISO 27001과 유사한 위상 (제3자 인증 기관을 통한 정식 인증 획득 가능)

다루는 범위: AI 시스템 생애주기 전반의 관리 체계
  - 조직의 AI 거버넌스 구조와 책임 소재
  - 리스크 평가 프로세스와 완화 조치
  - 데이터 품질·거버넌스 (AI RMF의 Map/Measure와 상당 부분 중첩)
  - 지속적 모니터링과 개선

실무적 의의: 엔터프라이즈 고객·규제 산업(금융, 의료) 대상 판매 시
  "우리 AI 시스템은 인증된 관리 체계 하에서 운영된다"는 것을 제3자가 검증한 형태로 제시 가능
```

**RSP/Preparedness/FSF·EU AI Act와의 관계**: NIST AI RMF와 ISO 42001은 특정 연구소나 특정 국가에 종속되지 않는 **범용 관리 체계**로, OWASP Top 10 for LLM Applications(→ [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]])이 구체적 리스크 항목을 정의한다면 이 둘은 그 리스크를 다루는 조직적 프로세스(식별→측정→관리)의 뼈대를 제공한다. 실무에서는 EU AI Act 같은 법적 요구사항을 충족하는 근거 문서로 ISO 42001 인증이 활용되기도 한다.

## 모델·시스템·데이터셋 카드

프론티어 모델의 능력·한계·평가 결과를 투명하게 문서화하는 표준 관행. 규제 준수와 사용자 신뢰 확보의 실무적 접점이다.

```
Model Card (모델 카드):
  학습 데이터 개요, 의도된 사용처, 알려진 한계, 벤치마크 성능

System Card (시스템 카드):
  모델 카드보다 넓은 범위 — 배포 시스템 전체(가드레일, 안전 평가, 레드팀 결과 포함)

Dataset Card (데이터셋 카드):
  데이터 출처, 수집 방법, 알려진 편향, 라이선스 정보
```

## 데이터 출처와 학습 데이터 거버넌스

학습 데이터의 **출처(Provenance)**를 추적하고 관리하는 것은 저작권 분쟁 대응, 데이터 오염 방지([[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]]), 규제 대응(EU AI Act의 데이터 거버넌스 요구사항)에 모두 필요하다. 데이터 수집 파이프라인 단계에서부터 출처 메타데이터를 유지하는 것이 사후 감사보다 훨씬 저비용이다.

## Dual-Use 리스크와 WMDP

**Dual-Use(이중 용도) 리스크**는 정당한 연구 목적과 악의적 오용 목적이 동일한 지식·능력을 공유하는 문제다 — 예를 들어 병원체 생물학 지식은 백신 개발과 생물무기 제조 모두에 쓰일 수 있다.

```
주요 우려 영역: 사이버(Cyber), 생물(Bio), 화학(Chem), 핵(Nuclear)

WMDP (Weapons of Mass Destruction Proxy) 벤치마크:
  실제 위험 정보를 직접 포함하지 않으면서도 모델의 위험 지식 수준을 측정하도록
  설계된 대리(proxy) 벤치마크
  → 모델이 위험 영역에서 얼마나 "유능한지" 측정하면서도, 벤치마크 자체가
    위험 정보 유출 경로가 되지 않도록 설계된 것이 핵심
```

RSP·Preparedness Framework의 CBRN 리스크 평가가 실무적으로 이 벤치마크 계열을 활용한다.

## 기술적 신뢰 장치: 워터마킹·차등 프라이버시·공정성

규제 요구사항 중 일부는 출력 필터가 아니라 별도의 기술 장치로 충족한다.

| 장치                   | 다루는 질문                                 | 대표 기법                                                                                                                                                 |
| ---------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **워터마킹·출처 표시** | 이 콘텐츠를 AI가 만들었는가                 | SynthID(Google DeepMind, 토큰 선택 확률에 통계적 패턴 삽입), Stable Signature(Meta, 이미지 모델 가중치에 삽입), C2PA(암호학적으로 서명된 출처 메타데이터) |
| **차등 프라이버시**    | 모델이 특정 개인의 학습 데이터를 유출하는가 | 학습 중 통제된 노이즈 추가(DP-SGD) — 한 개인의 데이터 포함 여부와 무관하게 출력 분포가 거의 같도록 ε로 보장                                               |
| **공정성 평가**        | 집단·개인을 체계적으로 차등 대우하는가      | Group / Individual / Counterfactual Fairness 지표                                                                                                         |

EU AI Act의 투명성 의무(Art. 50)는 생성 콘텐츠의 기계 판독 가능한 표시를 요구하므로 워터마킹·C2PA는 규제 대응 수단이기도 하다. 공정성 기준은 서로 동시에 만족시킬 수 없는 경우가 많으므로(Kleinberg et al., 2016의 불가능성 정리), 도메인·법적 요구에 따라 어떤 기준을 우선할지 문서화해 선택한다. 차등 프라이버시는 출력 필터링과 달리 **학습 단계**에서 유출 가능성 자체를 줄이므로, 의료·금융 데이터로 파인튜닝할 때 특히 중요하다.

## 실무자를 위한 체크리스트

```
프로덕션 배포 전 거버넌스 점검:
  □ 배포 대상 관할권의 규제 등급 확인 (EU AI Act 기준 고위험 분류 여부 등)
  □ 모델/시스템 카드 작성 및 공개 여부 결정
  □ 학습·파인튜닝 데이터의 출처·라이선스 문서화
  □ AI 생성 콘텐츠 고지 의무 준수 (한국 AI 기본법, EU AI Act Limited Risk 조항)
  □ 고영향 도메인(의료·금융·채용)이라면 섹터별 기존 규제기관 요구사항 별도 확인
  □ 프론티어 모델을 파인튜닝/배포하는 경우 해당 연구소의 사용 정책(RSP 등) 준수 확인
```

## AI Engineering에서의 역할

AI Governance and Compliance는 기술적 안전 조치([[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]], [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment_Research]])를 조직·법적 책임으로 연결하는 다리다. 프론티어 연구소의 자율 서약(RSP/Preparedness/FSF)이 "능력에 비례한 안전조치"라는 원칙을 확립했다면, EU AI Act 같은 법적 규제는 이를 산업 전반에 강제한다. 실무자에게는 두 계층 모두 실질적 제약이다 — 하나는 사용하는 프론티어 모델의 정책을 통해, 다른 하나는 자사 애플리케이션에 대한 직접 규제를 통해 적용된다.

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment_Research]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail_Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[ko/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi-Agent Topology (노드 단위 거버넌스)]]

## 출처

- WilmerHale "Transparency in Frontier Artificial Intelligence Act (SB 53): California Requires New Standardized AI Safety Disclosures" (2025-10-01) — [wilmerhale.com](https://wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law/20251001-transparency-in-frontier-artificial-intelligence-act-sb-53-california-requires-new-standardized-ai-safety-disclosures)
- NIST "AI Risk Management Framework (AI RMF 1.0)" — [nist.gov](https://www.nist.gov/itl/ai-risk-management-framework)
- ISO/IEC 42001:2023 "Artificial intelligence management system" — [iso.org](https://www.iso.org/standard/81230.html)
- Anthropic "Responsible Scaling Policy" (v3.4, 2026-07-08) — [anthropic.com](https://www.anthropic.com/responsible-scaling-policy) · [rsp-updates](https://www.anthropic.com/rsp-updates)
- OpenAI "Preparedness Framework" — [openai.com](https://openai.com/safety/preparedness/)
- Google DeepMind "Frontier Safety Framework" — [deepmind.google](https://deepmind.google/discover/blog/updating-the-frontier-safety-framework/)
- METR "About" — [metr.org](https://metr.org/about)
- Center for AI Safety "Statement on AI Risk" — [safe.ai](https://safe.ai/work/statement-on-ai-risk)
- European Commission "EU Artificial Intelligence Act" — [artificialintelligenceact.eu](https://artificialintelligenceact.eu)
- Gibson Dunn "EU AI Act Omnibus Agreement — Postponed High-Risk Deadlines and Other Key Changes" (2026-05) — [gibsondunn.com](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/)
- Cloud Security Alliance "EU AI Act's High-Risk Deadline: Deferred, Not Cancelled" (2026-08) — [labs.cloudsecurityalliance.org](https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-ai-act-high-risk-deadline-omnibus-20260/)
- 대한민국 과학기술정보통신부 "인공지능 발전과 신뢰 기반 조성 등에 관한 기본법" — [law.go.kr](https://www.law.go.kr)
- Li et al. (2024) "The WMDP Benchmark: Measuring and Reducing Malicious Use With Unlearning" — [arXiv:2403.03218](https://arxiv.org/abs/2403.03218)
- Mitchell et al. (2019) "Model Cards for Model Reporting" — [arXiv:1810.03993](https://arxiv.org/abs/1810.03993)
- AI Engineering from Scratch, Phase 18 · Lessons 17-18, 24-30 (거버넌스, 규제, 카드, Dual-Use) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/18-ethics-safety-alignment)
- Google DeepMind "SynthID" — [deepmind.google/technologies/synthid](https://deepmind.google/technologies/synthid/)
- Meta AI "Stable Signature" — [ai.meta.com](https://ai.meta.com/blog/stable-signature-watermarking-generative-ai/)
- C2PA 공식 스펙 — [c2pa.org](https://c2pa.org)
- Kleinberg, Mullainathan & Raghavan (2016) "Inherent Trade-Offs in the Fair Determination of Risk Scores" — [arXiv:1609.05807](https://arxiv.org/abs/1609.05807)
