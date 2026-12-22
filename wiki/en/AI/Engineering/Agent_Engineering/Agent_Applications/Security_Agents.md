---
order: 8
---

# Security Agents (Autonomous Vulnerability Discovery and Defense)

## Overview

A **Security Agent** analyzes code, binaries, and running services to find vulnerabilities, reproduce them, and patch them — or, conversely, exploit them. Software security is becoming agentic quickly for the same reason coding is: it has **objective verifiers in crashes, sanitizer reports, and whether an exploit succeeds**. In 2025 DARPA AIxCC and Google Big Sleep showed what is possible on the defensive side, and in November 2026 a case of attackers using LLM frameworks to automate everything from vulnerability discovery to exploitation without a human was publicly reported for the first time.

Where [[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] attacks the **LLM system itself** to find weaknesses, and [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] treats the agent as an **attack target** to defend, this document treats the agent as **the actor performing security work**.

## Defense: Autonomous Vulnerability Discovery and Patching

### DARPA AI Cyber Challenge (AIxCC)

The final results announced on 2025-08-08 showed that a "Cyber Reasoning System (CRS)" can find vulnerabilities in open-source code and automatically generate patches [1].

| Item                                 | Result                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Synthetic vulnerabilities            | 54 of 63 found (86%), 43 patched                                                                 |
| Real (non-synthetic) vulnerabilities | 18 found, 11 patched                                                                             |
| Average cost and time                | About $152 per task, 45 minutes average per patch                                                |
| Ranking                              | Team Atlanta (Georgia Tech, Samsung Research, KAIST, POSTECH) 1st, Trail of Bits 2nd, Theori 3rd |

All seven finalist CRSs were committed to open-source release under OSI-approved licenses. Most use a **fuzzer + LLM** hybrid structure: the fuzzer finds crashes, while the LLM writes harnesses, analyzes root causes, and generates patches.

### Big Sleep and Codex Security

- **Big Sleep** (Google DeepMind + Project Zero): Found a stack buffer underflow in SQLite through **variant analysis** of a recent commit; the same bug had not been found by 150 CPU-hours of fuzzing [2]. In 2025-07, combined with threat intelligence, it found an SQLite vulnerability known only to threat actors (CVE-2025-6965) first, and Google says this stopped an in-the-wild exploitation attempt [3].
- **Aardvark → Codex Security** (OpenAI): A security research agent announced in private beta on 2025-10-30, following a pipeline of threat modeling → commit scanning → **reproduction in a sandbox** → patch generation (with human review). On 2026-03-06 it was renamed Codex Security and integrated into Codex [4].

### Common Structure

```
Threat model / attack surface
      ↓
Candidate detection  ── static analysis, variant analysis, fuzzing harness generation
      ↓
Reproduction         ── run the PoC in a sandbox, judge by sanitizer/crash   ← key to removing false positives
      ↓
Patch generation     ── verify with regression tests + rerunning the PoC
      ↓
Human review         ── merge / disclosure decisions
```

Without the **reproduction step**, plausible LLM vulnerability reports only add to maintainers' triage burden. Judging by executable evidence is the same principle as the Plan→Edit→Verify loop in [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]].

## Offense in Practice: The 2026-11 GTIG Report

In a 2026-11-17 report, Google Threat Intelligence Group (GTIG) stated that it had identified, for the first time, threat actors using LLM frameworks to **fully automate vulnerability discovery and exploitation without human intervention** [5].

- A multi-agent framework called `exploit_agent` was found on an exposed staging server. It **continuously ran differential analysis of popular web application code before and after patch announcements**, drafted exploits, and executed them.
- The report also listed other agentic frameworks used in attacks (ARTEX, CAIRN, CyberStrikeAI, PentAGI, HexStrike AI).
- It did not disclose a success rate or attribution.

The Cloud Security Alliance framed this as a "patch-to-exploit pipeline" and recommended shortening patch times [6]. The same organization's 2026-04 whitepaper says to treat AI-autonomous vulnerability discovery as **a present capability, not a future risk**, and recommends patching internet-facing systems with active exploitation or a public PoC within 24–48 hours, and high-severity issues without confirmed exploitation within 7 days (14 at most) [7].

### What This Means for Defenders

| Change                                          | Response                                                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Shrinking gap between patch release and exploit | Shorter patch SLAs, pre-tested emergency change processes                                               |
| Mass, parallel exploration                      | Use SBOMs to identify impact immediately, reduce exposed surface                                        |
| Attackers use the same tools                    | Make AI-assisted code review and variant analysis a standing part of the SDLC on the defensive side too |

## Dual-Use Governance

Offensive and defensive capabilities are the same technology. arXiv 2602.02595 argues that AI-agent-driven attacks are inevitable, so defenders must develop offensive security intelligence, and proposes three actions [8].

1. Benchmarks covering the full attack lifecycle
2. A shift from workflow-based to **trained agents** to find real vulnerabilities at scale
3. **Restricting offensive agents to audited cyber ranges**, staged release by capability tier, and **distilling findings into defense-only agents**

## Operating Principles

- **Explicit scope**: Define target assets and permitted techniques in machine-readable form, and reject out-of-scope requests at the tool layer.
- **Isolated execution**: Run PoCs and fuzzing only in sandboxes with egress blocked (→ [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]]).
- **Human approval**: Put HITL gates on executing real exploits against production systems, external disclosure, and merging patches.
- **Analysis targets are untrusted input**: Repository contents, binary strings, and web responses may hide instructions that manipulate the agent (→ [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]]).
- **Responsible disclosure**: Report only verified vulnerabilities, considering disclosure policy and maintainers' triage capacity.
- **Regulation**: For high-risk uses and cyber-capability evaluation requirements for general-purpose models, see [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]].

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming|Red_Teaming]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense|Prompt_Injection_Defense]] · [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes|Agent_Sandboxes]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents|Coding_Agents]] · [[en/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems|Autonomous_Systems]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|AI_Governance_and_Compliance]]

## Sources

- **[1]** DARPA (2025-08-08) "AI Cyber Challenge marks pivotal inflection point for cyber defense" — [darpa.mil](https://www.darpa.mil/news/2025/aixcc-results)
- **[2]** Google Project Zero (2024-11-01) "From Naptime to Big Sleep" — [projectzero.google](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)
- **[3]** Google (2025-07-15) "A summer of security: empowering cyber defenders with AI" — [blog.google](https://blog.google/technology/safety-security/cybersecurity-updates-summer-2025/)
- **[4]** OpenAI (2025-10-30, updated 2026-03-06) "Introducing Aardvark" — [openai.com](https://openai.com/index/introducing-aardvark/)
- **[5]** Google Threat Intelligence Group (2026-11-17) "GTIG AI Threat Tracker: Agentic Threat Activity Crosses a Significant Threshold" — [cloud.google.com](https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold)
- **[6]** Cloud Security Alliance (2026-11-19) "exploit_agent: Autonomous Patch-to-Exploit Pipelines Arrive" — [labs.cloudsecurityalliance.org](https://labs.cloudsecurityalliance.org/research/csa-research-note-gtig-autonomous-exploit-pipelines-20261119/)
- **[7]** Cloud Security Alliance (2026-04-12) "When the Model Becomes the Red Team" — [labs.cloudsecurityalliance.org](https://labs.cloudsecurityalliance.org/research/csa-whitepaper-ai-autonomous-vuln-discovery-threat-model-202/)
- **[8]** Zhuo et al. (2026) "To Defend Against Cyber Attacks, We Must Teach AI Agents to Hack" — [arXiv:2602.02595](https://arxiv.org/abs/2602.02595)
