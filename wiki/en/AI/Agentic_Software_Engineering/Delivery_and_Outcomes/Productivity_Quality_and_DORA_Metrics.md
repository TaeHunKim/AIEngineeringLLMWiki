---
order: 2
---

# Productivity, Quality and DORA Metrics

## Overview

Claims such as "productivity rose X% after adopting AI" usually compare different units. Time to finish one issue, PRs per week, number of releases, and time to recover from a failure are not the same "productivity." This document first separates outcome units, then summarizes what representative studies (METR, Cui et al., and an NBER working paper) measured and what limits they have. It covers stability measurement using the DORA five-metric definitions, a measurement design that keeps failed and abandoned attempts in the denominator, and areas where evidence is missing.

## Core Concepts

### 1. Fix the Outcome Unit First

| Unit                           | Example                                  | What is counted                                    | Common distortion                                  |
| ------------------------------ | ---------------------------------------- | -------------------------------------------------- | -------------------------------------------------- |
| Time per task (time per issue) | Time to finish a specified issue         | Completion time for one task                       | Task selection bias, differing completion criteria |
| Activity (PRs per week)        | Merged PRs per week                      | Number of changes produced                         | Larger PRs, splitting work into more PRs           |
| Output (releases)              | Releases shipped to users                | Delivered results                                  | Effects of release cadence policy                  |
| Stability (DORA instability)   | Change fail rate, deployment rework rate | Whether a deployment needed intervention afterward | Differences in how incidents are recorded          |

The NBER working paper by Demirer, Musolff, and Yang shows that the result changes with the unit. The paper analyzes AI usage telemetry from more than 500,000 GitHub developers with a matched event study design. The authors report that the cumulative effect of autonomous coding agents falls from 240% for commits to 80% for projects and 30% for actual releases, and they interpret this as a weak-link hypothesis caused by human bottlenecks [2]. These figures are the authors' estimates. The official abstract was checked. This is an observational study; the figures alone do not establish human bottlenecks as the cause.

### 2. What Individual Studies Answer

**METR (2025, 2026).** The July 2025 study (arXiv:2507.09089) recruited 16 experienced open-source developers and measured 246 real issues, randomly assigning each issue to AI-allowed or AI-disallowed conditions. When AI was allowed, completion took 19% longer, with a reported interval of +2% to +39%. Developers had expected AI to speed them up by 24%, and even after the experiment they believed it had sped them up by about 20% [3]. In a follow-up post on 2026-02-24, METR said it started a new experiment in August 2025. For a subset of the original developers, its estimate was -18% (interval -38% to +9%); for newly recruited developers it was -4% (interval -15% to +9%). METR said the data was "very weak evidence" because developers stopped participating when they did not want to work without AI, tasks were selected, and time measurement was unreliable for developers using several agents at once [4]. The two studies cannot be read as a before-and-after comparison of the same question. Stating that the 2025 result shows "AI slows developers down" or that the 2026 estimate shows "AI has become faster" both lack sufficient evidence.

**Cui et al. (Management Science).** Across three field experiments at companies including Microsoft and Accenture, with 4,867 developers, the authors report an instrumental-variable estimate of a 26.08% increase in weekly completed PRs (standard error 10.3%) from tool use [5]. This is an activity unit, the number of completed tasks, not time per issue. Because the experiments ran inside companies, external validity is limited. The estimate uses randomly assigned access as an instrument for adoption and does not necessarily represent the average effect for all developers. The publisher abstract and author manuscript were checked.

**DORA 2025.** In its 2025 report, DORA summarizes AI as an "amplifier" that magnifies an organization's existing strengths and weaknesses [7]. This verification opened only the report landing page, not the full PDF. The metric definitions below follow the DORA guide [6].

### 3. DORA Five-Metric Definitions

DORA divides software delivery performance into five metrics [6].

- Throughput: change lead time, deployment frequency, failed deployment recovery time
- Instability: change fail rate, deployment rework rate

Deployment rework rate is the share of deployments that are unplanned and happen because of a production incident. This is a deployment-level measure; it does not measure how much code was reworked.

### 4. Same Name, Different Metric: Rework Rate

Spotify's 2026-09-16 post redefines its own rework rate. That metric weights the age of the code being changed, an attempt to separate new work from rework on older code. The post distinguishes it from churn (code removed relative to code added) [1]. It has different numerator and denominator from DORA's deployment rework rate. When citing "rework rate shows no change," state which definition is meant. Comparing two values with the same name leads to wrong conclusions.

Spotify's 2026-06-03 post reports its own figures: a 76% increase in pull request frequency, more than 99% of engineers using AI coding tools weekly, and 94% reporting that AI made them more productive [8]. These are the company's internal counts and survey responses. No control group or measurement design is published. They are read as activity-level observations, not as evidence of productivity.

### 5. Measurement Design: Put Failures and Abandonment in the Denominator

- Counting only completed tasks overstates productivity. Record pre-assignment exclusions separately from post-assignment non-starts, interruptions, and missing outcomes. Do not insert unobserved completion times into an average; state the analysis rule in advance. METR's 2026 post reports that 30% to 50% of surveyed developers said they chose not to submit some tasks because they did not want to do them without AI [4]. This is direct evidence of selection bias.
- Pre-registering tasks and randomly assigning AI-allowed and AI-disallowed conditions is the method METR used [3][4].
- Report each outcome unit (issue, PR, release) separately and do not combine them into one "productivity" number.

### 6. Areas Without Evidence (Gaps)

The sources checked in this verification cannot support the claims below.

- **A universal time-savings rate**: a single figure for how much time AI saves across all tasks and organizations. The METR 2025 and 2026 results are limited to specific repositories and participants, and the authors said the 2026 data is unreliable.
- **Net change in reviewer time**: whether reduced generation time was offset by longer review time. Spotify reported more PRs but did not publish a net change in review time.
- **Causal effect of AI-authored changes on incident rates**: whether AI-authored changes raise or lower incident rates. Spotify's review reports that AI-authored code was not identified as a direct contributor, but it has no control group.
- **Long-term technical debt**: changes in maintenance cost over months. The Borg et al. study measures short-term follow-up changes by other developers and does not measure long-term accumulation ([[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]]).

## Failure Cases and Counterexamples

**Case 1: Mixing units (hypothetical).** An organization announced "productivity up 2.3×" by putting an "industry-wide 30% reduction in time per issue" result and "PRs doubled per week" in one sentence. The two figures were measured on different task sets, and PR counts rise when work is split.

**Case 2: Confusing rework rate (hypothetical).** A dashboard item labeled "rework rate" was displayed as if it were DORA's deployment rework rate, but the calculation was an age-weighted code metric. It was wrongly cited as evidence that the share of incident-driven deployments was low.

**Counterexample: do not generalize from a single striking result.** Turning METR 2025 (19% slower) into "AI coding is always slower," or turning the Cui et al. result (26% more completed tasks) into "always faster," is wrong in both directions. The two studies measured different task units and populations.

## Deliverable Example

Measurement design checklist (hypothetical example, for teaching):

```markdown
## Measurement design (hypothetical)

- Outcome units: issue completion time / merged PRs per week / releases per quarter (each reported separately)
- Before assignment: record eligible tasks and exclusions or non-submission reasons
- After assignment: report non-starts, completed tasks, interruptions, and missing outcomes by arm
- Completion time: state the observed population and preregister missing-data handling
- Assignment: tasks pre-registered, then randomly assigned to AI-allowed or AI-disallowed
- Rework rate: definition stated explicitly (not mixed with DORA deployment rework rate)
- Review time: PR review duration measured separately from generation time
- Incidents: AI contribution recorded along the two attribution dimensions (defect, capacity)
- Reporting: interval estimates per unit, sample sizes, and a list of tasks excluded by design
```

## Boundary Definition

| Document                                                                                                                                        | Subject                                                          | Relation to this document                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop_Networks_and_Anchors]]                                                     | Distortion that occurs when a metric becomes a target (Goodhart) | This document covers measurement units and denominators; that document covers the mechanism by which metrics turn into targets |
| [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution\|Release_and_Incident_Attribution]]                 | Incident attribution and deployment safety                       | This document covers metric definitions; that document covers cause records for individual incidents                           |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]] | Judgment of a specific patch                                     | Per-patch judgment is kept separate from organization-level productivity measurement                                           |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Delivery_and_Outcomes|Delivery_and_Outcomes]] · [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop_Networks_and_Anchors]] · [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release_and_Incident_Attribution]] · [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]]

## Sources

- **[1]** Spotify Engineering (Tyson Singer), "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (Accessed 2026-12-21)
- **[2]** Demirer, Musolff, Yang, "Writing Code vs. Shipping Code: Productivity Effects Across Generations of AI Coding Tools", NBER Working Paper 35275, 2026 — https://www.nber.org/papers/w35275 (official abstract), https://ideas.repec.org/p/nbr/nberwo/35275.html (abstract) (Accessed 2026-12-21)
- **[3]** Becker, Rush, Barnes, Rein, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", arXiv:2507.09089, 2025-07-10 — https://arxiv.org/abs/2507.09089 ; https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ (Accessed 2026-12-21)
- **[4]** METR, "We are Changing our Developer Productivity Experiment Design", 2026-02-24 — https://metr.org/blog/2026-02-24-uplift-update/ (Accessed 2026-12-21)
- **[5]** Cui, Demirer, Jaffe, Musolff, Peng, Salz, "The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers", Management Science, DOI 10.1287/mnsc.2025.00535 — https://pubsonline.informs.org/doi/10.1287/mnsc.2025.00535 (publisher abstract and author manuscript https://www.mertdemirer.com/Papers/Demirer_AI_productivity.pdf checked) (Accessed 2026-12-21)
- **[6]** DORA, "DORA's software delivery performance metrics" — https://dora.dev/guides/dora-metrics/ (Accessed 2026-12-21)
- **[7]** DORA, "2025 DORA State of AI-assisted Software Development" (landing page only) — https://dora.dev/research/2025/dora-report/ (Accessed 2026-12-21)
- **[8]** Spotify Engineering, "Coding Is No Longer the Constraint: Scaling Developer Experience to Teams and Agents at Spotify", 2026-06-03 — https://engineering.atspotify.com/2026/6/code-with-claude-coding-is-no-longer-the-constraint (Accessed 2026-12-21)
