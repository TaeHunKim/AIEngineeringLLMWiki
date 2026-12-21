---
order: 7
---

# Delivery and Outcomes

## Overview

Changes that agents write remain open questions after they are merged and deployed. Did the deployed change break compatibility? If an incident occurs, can it be rolled back? And for the claim that "adopting agents raised productivity," which unit was measured? This chapter covers outcomes after delivery: releases, incidents, productivity, quality, and team capability. Outcome metrics are easily overstated, so for each claim this chapter records what evidence exists and where the evidence runs out.

## Document Structure

- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Release_and_Incident_Attribution|Release_and_Incident_Attribution]]: compatibility, rollback, irreversible data changes, and dual attribution of incident causes (defects in generated code vs. change volume exceeding verification capacity)
- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Productivity_Quality_and_DORA_Metrics|Productivity_Quality_and_DORA_Metrics]]: separating outcome units, the scope of METR, Cui et al., and NBER studies, the DORA five-metric definitions, measurement design, and areas without evidence
- [[en/AI/Agentic_Software_Engineering/Delivery_and_Outcomes/Team_Culture_and_Developer_Growth|Team_Culture_and_Developer_Growth]]: feeding review findings back into rules and skills, the cost of later maintenance by other developers, learning-impact experiments, and an educational counterexample

## Core Question

> What do we count after delivery, and can we attribute that number to agents, either as blame or credit?

## Running Example

The bounded-shipping-fee PR from the [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Review_Security_and_Merge|Review_Security_and_Merge]] chapter is followed after it is merged and deployed. The incidents and figures are hypothetical teaching examples and were not run.

## Related Concepts

[[en/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]] · [[en/AI/Engineering/Operations_Engineering/Production_Operations|Production_Operations]] · [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors|Loop_Networks_and_Anchors]] · [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code_Review_and_Approval_Workflows]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]]

## Sources

- Spotify Engineering, "AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity", 2026-09-16 — https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity (Accessed 2026-12-21)
- Becker, Rush, Barnes, Rein, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity", arXiv:2507.09089, 2025-07 — https://arxiv.org/abs/2507.09089 (Accessed 2026-12-21)
- DORA, "DORA's software delivery performance metrics" — https://dora.dev/guides/dora-metrics/ (Accessed 2026-12-21)
