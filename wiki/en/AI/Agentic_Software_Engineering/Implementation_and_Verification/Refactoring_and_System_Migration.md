---
order: 3
---

# Refactoring and System Migration

## Overview

Refactoring and migration are the tasks in which agents change the most code, yet they are the hardest to define correctly. Refactoring changes internal structure while keeping externally observable behaviour, and migration changes the implementation language or runtime. In both cases, a criterion is needed to judge whether the new code matches the existing system. This document covers using the existing system itself as the specification, comparing through response replay and shadow traffic, and finding the differences that remain after local tests pass.

While [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] covers identifying and recording the behaviour an existing system must preserve, this document covers running a large rewrite's judgment against that preserved behaviour.

## Core Concepts

### 1. The scope of behaviour preservation

Behaviour preservation means that, over a target input set, the observable outputs are the same. Observable outputs are not limited to return values; they can include response bytes, logs, the order of external calls, and stored state. Deciding what counts as observable output is the first decision.

In systems with many users, some undocumented behaviour is depended on by someone. Shopify explicitly cites this effect, known as Hyrum's Law, in the context of theme rendering [1].

### 2. Writing the existing system as the specification

If a specification is written before the rewrite, it describes the system the developers believe they have. For its Storefront Renderer rewrite, Shopify defined correctness as "rendering the same bytes as the Ruby renderer for the same request against the same state" [1]. It ran the existing Ruby tests against the unchanged Ruby renderer to record each test's request and state requirements, and kept the Ruby file and line number for each check [1]. The resulting specification is language-agnostic JSON, so the same checks can judge Ruby, Rust, or another implementation through an adapter [1].

The precondition is that the existing system can be run and that its requests and state can be reproduced.

### 3. Response replay and shadow traffic

Shadow traffic sends the same input to the existing and the new implementation and compares the results [2]. In model-based systems, the same input can produce different outputs, so an output difference does not by itself indicate a bug. Anthropic's Messages API migration to Rust handled this as follows: the model ran once per request, and its output was replayed to the Rust side, so both implementations received the same model output. The input transformation, tokenization, and output classification steps were then compared stage by stage [2]. The input match rate and the reply comparison were measured separately [2]. The post also reports that customer requests could not be read directly, so the comparison method had to be designed within that constraint [2].

Before copying real requests, isolate side effects: suppress writes, messages and external calls or route them to isolated substitutes. Comparison failures or delays must not block user responses. Retain only permitted inputs, mask sensitive data, and define access and retention periods.

The same post reports roughly 70% less CPU per request and about 20% lower median time to first token. These are results for that system and are not generalised here [2].

### 4. Differences that remain after local tests pass

Migration tests are often ports of the original tests, and a port may check less than the original. Anthropic noted that a ported test may check less than the original, and that tests cover only the combinations someone thought of. It explained that just 20 binary options make over a million combinations, which is 12 days of tests for one model at one second per test [2].

| Difference type             | Why local tests do not show it                        | How to check                                                               |
| --------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------- |
| Missing combinations        | Tests cover only the combinations someone thought of  | Record real requests and replay them; sample option combinations           |
| Byte-level differences      | Tests assert only meaning                             | Compare raw response bodies [1]                                            |
| State-dependent differences | Fixtures differ from real data state                  | Apply changes as a patch over a fixed baseline [1]                         |
| Nondeterminism              | Cannot tell a bug from model variation                | Run the model once and replay its output to both implementations [2]       |
| Intended changes            | No decision on whether to preserve existing behaviour | Classify each difference as preserve, fix, or open (design recommendation) |

## Failure Cases and Counterexamples

### 1. Rewriting from a specification written in advance

Shopify stated that a specification designed in advance would have described the renderer the team believed it had, not the real one [1]. An implementation built only from that specification reveals real behaviour differences after deployment.

### 2. A loop that checks differences only at deployment

Shopify first ran a loop in which it generated code, deployed it, replayed recorded requests, and analysed the differing HTML. It reported that one guess could cost a deployment of more than 40 minutes, and then moved the check to a local specification that runs in a fraction of a second [1].

### 3. A migration whose reference keeps moving

Anthropic described the Python API as still changing during the migration, so parity was a moving target [2]. Either freeze the reference version or feed reference changes into the same judgment process.

### 4. Counterexample: small refactors

For renames or function extractions with small scope, where public tests and type checks cover the behaviour, introducing shadow comparison costs more than the judgment is worth. Such changes are judged by existing tests and type checks.

## Deliverable Example

The following is a hypothetical record structure for migrating a shipping-fee module from Python to TypeScript. It was not executed or verified.

```text
migration/shipping-fee/
  baseline.md     # reference implementation commit, fixed input list, exclusions
  cases/*.json    # request, state, expected response (generated by running the existing implementation)
  diff-report.md  # difference list: item, classification (preserve, fix, open), evidence
  decisions.md    # existing behaviours to preserve, with reasons
```

```markdown
| Input (hypothetical)              | Existing response | New response | Classification | Decision                                             |
| --------------------------------- | ----------------- | ------------ | -------------- | ---------------------------------------------------- |
| 50,000 won, KRW                   | 0                 | 0            | match          | -                                                    |
| 50,000 won, KRW, duplicate coupon | 3000              | 0            | difference     | open: confirm whether to preserve existing behaviour |
```

## Boundary Definition

| Document                                                                                                                                             | Subject                                                                   | Relationship to this document                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions\|Brownfield_and_Architecture_Decisions]] | Identifying and recording preserved behaviour in existing systems         | This document covers the procedure for using identified preserved behaviour as the basis for judging a rewrite                   |
| [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality\|Patch_Verification_and_Test_Quality]]      | Judgment evidence for a single patch                                      | Evidence strength for one rewrite PR is covered by the judgment document; this document covers the large-scale comparison system |
| Branch by Abstraction                                                                                                                                | A technique for gradually replacing implementations behind an abstraction | No separate document exists, so only the name is mentioned. Choosing the replacement unit is outside this document's scope       |

## Related Concepts

[[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Brownfield_and_Architecture_Decisions|Brownfield_and_Architecture_Decisions]] · [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Patch_Verification_and_Test_Quality|Patch_Verification_and_Test_Quality]] · [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Executable_Specs_and_BDD|Executable_Specs_and_BDD]]

## Sources

- **[1]** Logan Martel, "Making the internet faster: Shopify's 90-day Storefront Renderer rewrite in Rust", Shopify Engineering, 2026-12-08 — https://shopify.engineering/rust (Accessed 2026-12-21)
- **[2]** Anthropic, "Migrating our Messages API to Rust", 2026-11-25 — https://anthropic.com/research/migrating-api-to-rust (Accessed 2026-12-21)
