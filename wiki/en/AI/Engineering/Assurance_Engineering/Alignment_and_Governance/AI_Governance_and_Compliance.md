---
order: 3
aliases:
  ["en/ai/engineering/harness_engineering/alignment_and_governance/ai_governance_and_compliance"]
---

# AI Governance and Compliance

## Overview

While [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]] addresses the technical question "is the model actually aligned?", this document covers the **frameworks and regulations that compel safe AI development and deployment at the organizational, industry, and national level**. From frontier lab voluntary safety pledges to national laws, this document maps the governance landscape practitioners need to know.

## Frontier Safety Frameworks

Voluntary pledges adopted by major AI research labs that mandate additional safety measures when model capabilities cross specific risk thresholds.

### Anthropic Responsible Scaling Policy (RSP) v3.x

```
Comprehensively rewritten in v3.0 (2026-02); current version is v3.4 (effective 2026-07-08)

Industry-wide recommendations: mitigations the whole industry is considered to need at each capability threshold
                               → kept separate from the company's own plans; not a unilateral commitment
Frontier Safety Roadmap:       public goals for Security, Alignment, Safeguards and Policy
                               → not hard commitments; progress is self-graded and published
Risk Report:                   published every 3-6 months; states the models' risk level and the case
                               for continuing development and deployment
                               → external review mandatory when its conditions are met
Governance:                    Responsible Scaling Officer, Long-Term Benefit Trust, noncompliance reporting

ASL (AI Safety Level): still used for the protection level applied to current models (e.g., ASL-3 protections).
                       For future capability levels, a safety argument is required instead of a fixed control list
```

### OpenAI Preparedness Framework and Google DeepMind FSF

```
OpenAI Preparedness Framework:
  Scores capabilities in 4 domains — cybersecurity, CBRN (Chemical/Biological/Radiological/Nuclear),
  persuasion, and model autonomy — as Low/Medium/High/Critical
  → High or above requires mandatory mitigation before deployment

Google DeepMind Frontier Safety Framework (FSF):
  Defines similar risk thresholds under the concept "Critical Capability Level (CCL)"
  Manages thresholds by specific risk capability categories:
  self-replication, automated cyberattacks, etc.
```

All three frameworks share a common philosophy: **safety measures strengthen proportionally as capabilities increase**, documented in advance to prevent "capabilities suddenly reaching dangerous levels with no countermeasures."

## METR External Evaluation and Independent Auditing

Self-evaluation by frontier labs alone raises conflict of interest concerns. **METR** (introduced as the Time Horizon benchmark in [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]]) acts as a third-party institution that independently evaluates models from multiple labs before release.

```
METR's external evaluation process:
  Labs provide early access to METR before model release
    → METR independently evaluates dangerous capabilities: autonomous replication, cyberattacks, AI research acceleration
      → Evaluation results publicly cited in model cards/system cards
```

**Value of independent evaluation**: Lab self-evaluation has incentives to conclude "our model is safe," while independent institutions like METR can compare multiple labs on the same standard, providing more trustworthy signals.

## CAIS and CAISI — Societal-Scale Risks

**CAIS (Center for AI Safety)** is a nonprofit researching societal-scale risks from AI — mass unemployment, power concentration, gradual loss of control, etc. **CAISI** (successor institutions to the US AI Safety Institute) handle government-level assessment of frontier models' national security and public safety impact.

```
Risk categories covered by CAIS/CAISI:
  - Misuse risks: malicious use like bioweapons, cyberattacks
  - Accident risks: widespread impact from unintended system malfunction
  - Structural risks: labor market disruption, power concentration, increased AI dependence in decision-making
```

## Regulatory Frameworks: EU, US, UK, and Beyond

### EU AI Act

The most comprehensive legally binding AI regulation. **Risk-based tiering** is the core structure.

```
Risk levels:
  Unacceptable Risk (prohibited): Social Scoring, real-time biometric surveillance, etc.
  High Risk (strict regulation): AI used in hiring, credit scoring, medical devices, etc.
                                → Risk management systems, data governance, human oversight mandatory
  Limited Risk: Chatbots etc. — must disclose that user is interacting with AI
  Minimal Risk: Most AI applications — low regulatory burden

General-Purpose AI (GPAI) model separate regulation:
  Foundation models exceeding certain computing thresholds face additional "systemic risk" obligations
  (transparency documentation, model evaluation, incident reporting, etc.)
```

#### Implementation Schedule and Digital Omnibus (2026)

The AI Act is phased in after its entry into force in August 2024. In 2026, the **Digital Omnibus on AI** (Regulation (EU) 2026/1744) postponed the application date for high-risk obligations. After a provisional agreement in May 2026, it was approved by the European Parliament (06-16) and the Council (06-29), published in the Official Journal on 07-24, and entered into force on 07-27.

| Obligation                                                                                       | Application Date | Notes                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prohibited practices (Art. 5), AI literacy (Art. 4)                                              | 2025-02-02       | Omnibus eases literacy from "guaranteeing a certain level" to a "support" obligation                                                                             |
| GPAI model obligations                                                                           | 2025-08-02       | No change. Clarification of enforcement authority for the AI Office                                                                                              |
| Transparency obligations (Art. 50, notifying interaction with AI, etc.)                          | 2026-08-02       | Not postponed. Only the requirement for machine-readable labeling (watermarking, Art. 50(2)) for systems launched before 2026-08-02 is deferred until 2026-12-02 |
| New prohibitions: AI generating non-consensual sexual images/CSAM                                | 2026-12-02       | Added to Art. 5 by the Omnibus. Deferral period for technical safeguards                                                                                         |
| High-risk — Standalone systems (Annex III: recruitment, credit scoring, education, etc.)         | **2027-12-02**   | Postponed from 2026-08-02                                                                                                                                        |
| Member-state AI regulatory sandboxes established                                                 | 2027-08-02       | Postponed from 2026-08-02                                                                                                                                        |
| High-risk — Embedded in regulated products (Annex I: medical devices, machinery, vehicles, etc.) | **2028-08-02**   | Postponed from 2027-08-02                                                                                                                                        |

Practical implications: Although high-risk obligations have been delayed, they have **not been cancelled**. If you provide chatbots or generative functions to the EU, the transparency obligation under Art. 50 is already in effect.

### United States

There is no comprehensive federal AI law; Executive Orders and state legislation partially regulate frontier models. The leading example, California's **SB 53** (Transparency in Frontier Artificial Intelligence Act, in effect since 2026-01-01), requires developers of frontier models trained with more than 10^26 FLOP to publish safety frameworks and transparency reports, report critical safety incidents to the state (Cal OES) within 15 days, and protect whistleblowers, with civil penalties of up to $1M per violation. Unlike SB 1047, vetoed in 2024, it focuses on **transparency and incident reporting** rather than pre-approval or kill-switch mandates. Sector-specific regulations (FDA for healthcare, existing financial regulators) increasingly extend to AI applications.

### United Kingdom

Instead of separate legally binding AI law, existing regulators (ICO, FCA, etc.) regulate AI in their respective domains — **sector-based, principle-based** approach. The AI Safety Institute (now reorganized as AI Security Institute) handles frontier model national security risk assessment.

### Korea

The **AI Basic Act** (enacted 2024, effective 2026) mandates safety for high-impact AI, requires disclosure of AI-generated content (informing users when content is AI-generated), etc. Similar risk-based structure to EU AI Act, with detailed guidelines and notifications continuously being specified.

## Enterprise Practitioner Standards: NIST AI RMF and ISO/IEC 42001

If the frontier lab pledges (RSP/Preparedness/FSF) and regional laws (EU AI Act, etc.) covered above are "voluntary lab norms" and "national mandatory regulation" respectively, these two standards sit between them as the **practical standards by which ordinary enterprises organizationally manage and get audited on AI risk**.

### NIST AI Risk Management Framework (AI RMF 1.0)

```
A voluntary framework (no legal force) published by the US National Institute
of Standards and Technology (NIST) in 2023

4 core functions (Govern → Map → Measure → Manage):
  Govern:  Establish AI risk management culture, policy, and accountability structure
  Map:     Identify the AI system's context, stakeholders, and potential risks
  Measure: Quantitatively/qualitatively assess identified risks
  Manage:  Respond to, mitigate, and monitor assessed risks

2026-04: Published a concept note for a Critical Infrastructure-specific profile
         — a trend of expanding from a general framework toward sector-specific ones
```

### ISO/IEC 42001 (2023)

```
The first certifiable AI management system standard, published by ISO in December 2023
  → Holds a status similar to ISO 27001 for information security
    (formal certification obtainable through third-party certification bodies)

Scope: management system covering the full AI system lifecycle
  - The organization's AI governance structure and accountability
  - Risk assessment process and mitigation measures
  - Data quality and governance (substantially overlaps with AI RMF's Map/Measure)
  - Continuous monitoring and improvement

Practical significance: when selling to enterprise customers or regulated
  industries (finance, healthcare), lets you present "our AI system operates
  under a certified management system" as something third-party verified
```

**Relationship to RSP/Preparedness/FSF and the EU AI Act**: NIST AI RMF and ISO 42001 are **general-purpose management frameworks** not tied to a specific lab or country. Where the OWASP Top 10 for LLM Applications (→ [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]]) defines concrete risk items, these two provide the organizational process skeleton (identify → measure → manage) for handling that risk. In practice, ISO 42001 certification is sometimes used as supporting evidence for meeting legal requirements like the EU AI Act.

## Model Cards, System Cards, and Dataset Cards

Standard practice for transparently documenting capabilities, limitations, and evaluation results of frontier models. The practical intersection of regulatory compliance and user trust.

```
Model Card:
  Training data overview, intended uses, known limitations, benchmark performance

System Card:
  Broader scope than model card — entire deployed system (including guardrails, safety evaluations, red team results)

Dataset Card:
  Data sources, collection methods, known biases, license information
```

## Data Provenance and Training Data Governance

Tracking and managing training data **provenance** is needed for copyright dispute response, data contamination prevention ([[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production Operations]]), and regulatory compliance (EU AI Act's data governance requirements). Maintaining provenance metadata from the data collection pipeline stage costs far less than post-hoc auditing.

## Dual-Use Risks and WMDP

**Dual-Use risk** is the problem where legitimate research purposes and malicious misuse purposes share the same knowledge and capabilities — for example, pathogen biology knowledge can be used for both vaccine development and bioweapon creation.

```
Major areas of concern: Cyber, Bio, Chem, Nuclear

WMDP (Weapons of Mass Destruction Proxy) benchmark:
  A proxy benchmark designed to measure a model's level of dangerous knowledge
  without directly including actual dangerous information
  → Key design: measures how "capable" a model is in dangerous domains
    while ensuring the benchmark itself doesn't become a vector for leaking dangerous information
```

RSP and Preparedness Framework CBRN risk assessments practically use this benchmark family.

## Technical Trust Mechanisms: Watermarking, Differential Privacy, Fairness

Some regulatory requirements are met not by output filters but by separate technical mechanisms.

| Mechanism                     | Question it addresses                                         | Representative techniques                                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Watermarking / provenance** | Was this content made by AI?                                  | SynthID (Google DeepMind, inserts statistical patterns into token selection probabilities), Stable Signature (Meta, embedded in image model weights), C2PA (cryptographically signed provenance metadata) |
| **Differential privacy**      | Does the model leak a specific individual's training data?    | Adding controlled noise during training (DP-SGD) — guarantees via ε that the output distribution is nearly the same whether or not one individual's data is included                                      |
| **Fairness evaluation**       | Are groups or individuals systematically treated differently? | Group / Individual / Counterfactual Fairness metrics                                                                                                                                                      |

Because the EU AI Act's transparency obligations (Art. 50) require machine-readable marking of generated content, watermarking and C2PA are also regulatory compliance tools. Fairness criteria often cannot all be satisfied at once (the impossibility theorem of Kleinberg et al., 2016), so document which criterion takes priority given the domain and legal requirements. Unlike output filtering, differential privacy reduces the possibility of leakage at **training time**, which makes it especially important when fine-tuning on medical or financial data.

## Practitioner Checklist

```
Governance checks before production deployment:
  □ Verify regulatory classification in target jurisdiction (EU AI Act high-risk classification, etc.)
  □ Decide whether to prepare and publish model/system card
  □ Document provenance and licenses of training/fine-tuning data
  □ Comply with AI-generated content disclosure requirements (Korea AI Basic Act, EU AI Act Limited Risk)
  □ For high-impact domains (healthcare, finance, hiring): separately check existing sector-specific regulations
  □ For fine-tuning/deploying frontier models: verify compliance with that lab's usage policies (RSP, etc.)
```

## Role in AI Engineering

AI Governance and Compliance bridges the gap between technical safety measures ([[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]], [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]]) and organizational and legal accountability. If frontier labs' voluntary pledges (RSP/Preparedness/FSF) establish the principle of "safety measures proportional to capabilities," legal regulations like the EU AI Act enforce this across the industry. For practitioners, both layers are real constraints — one through the policies of the frontier model used, the other through direct regulation of their own applications.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Guardrail Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red Teaming]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous Systems]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking|Benchmarking]] · [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi-Agent Topology (per-node governance)]]

## Sources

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
- Li et al. (2024) "The WMDP Benchmark" — [arXiv:2403.03218](https://arxiv.org/abs/2403.03218)
- Mitchell et al. (2019) "Model Cards for Model Reporting" — [arXiv:1810.03993](https://arxiv.org/abs/1810.03993)
- Ministry of Science and ICT (Republic of Korea), "Framework Act on the Development of Artificial Intelligence and the Establishment of a Foundation for Trust" — [law.go.kr](https://www.law.go.kr)
- AI Engineering from Scratch, Phase 18 · Lessons 17-18, 24-30 (governance, regulation, cards, dual-use) — [GitHub](https://github.com/rohitg00/ai-engineering-from-scratch/tree/main/phases/18-ethics-safety-alignment)
- Google DeepMind "SynthID" — [deepmind.google/technologies/synthid](https://deepmind.google/technologies/synthid/)
- Meta AI "Stable Signature" — [ai.meta.com](https://ai.meta.com/blog/stable-signature-watermarking-generative-ai/)
- C2PA official spec — [c2pa.org](https://c2pa.org)
- Kleinberg, Mullainathan & Raghavan (2016) "Inherent Trade-Offs in the Fair Determination of Risk Scores" — [arXiv:1609.05807](https://arxiv.org/abs/1609.05807)
