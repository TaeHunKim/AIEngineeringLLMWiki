---
aliases:
  - ai/sources/production_engineering_case_studies
---

# Production Engineering Case Studies

## Metadata

- **File name**: N/A (collection of technical blog posts)
- **Authors**: See the case list below for each item's authors
- **Published**: 2025-11-06 (Spotify Honk Part 1) to 2026-12-08 (Shopify Storefront Renderer)
- **Source type**: Collection of technical blog posts (first-party company publications)
- **Related fields**: Agentic Software Engineering
- **Date checked**: 2026-12-21
- **Topic**: Claims, evidence level, and limitations of cases in which companies used coding agents in real product development

## Summary

A collection of operating cases for coding agents, posted on the company blogs of Stripe, OpenAI, Anthropic, Shopify, and Spotify. All six items were written by the provider or the company using the agent. No item was independently verified in this note. Each item separates what the company claims from the limitations the post itself states. Company figures follow the company's own definitions.

## Case List

| Case                                    | Date·Author                                                                                                                                                             | Primary URL                                                                                                                        | What the company claims                                                                                                                                                                                                                                                                               | Limitations and notes from the post                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stripe Minions                          | 2026-02-09, Alistair Gray                                                                                                                                               | https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents                                                          | The unattended agent Minions merges more than 1,000 PRs per week. A run starts from a Slack message and ends at a PR that passes CI and awaits human review. Stripe has over 3 million tests.                                                                                                         | Defect or rework rates for merged PRs are not given. The "1,000" figure is a claim about merge counts.                                                                                                                                                                                                                                                                                      |
| OpenAI harness engineering              | 2026-02-11, Ryan Lopopolo                                                                                                                                               | https://openai.com/index/harness-engineering/                                                                                      | Starting from an empty git repository, about one million lines of code emerged within weeks. The post describes structuring the repository and its checks around the agent loop.                                                                                                                      | Quantitative details on the scope of human contribution and review were not confirmed.                                                                                                                                                                                                                                                                                                      |
| Anthropic C compiler                    | 2026-02-05, Nicholas Carlini. The address https://www.anthropic.com/engineering/building-c-compiler redirects to https://www.anthropic.com/research/building-c-compiler | https://www.anthropic.com/research/building-c-compiler                                                                             | 16 agents produced a roughly 100,000-line Rust-based C compiler over about 2,000 Claude Code sessions and about 20,000 USD in API costs. The post claims the compiler can build Linux 6.9 on x86, ARM, and RISC-V.                                                                                    | The post states its own limitations. It lacks a 16-bit x86 compiler, so it calls GCC for the real-mode boot step; the compiler is not a full drop-in replacement, the generated code is not efficient, and some fixes broke existing features. When many agents worked on the same bug at once, they overwrote each other, and the post says GCC used as a known-good oracle resolved this. |
| Shopify Storefront Renderer             | 2026-12-08, Logan Martel                                                                                                                                                | https://shopify.engineering/rust                                                                                                   | Describes rewriting millions of lines of Ruby renderer code in Rust over 90 days with a fleet of AI agents. Every change was checked automatically against the vetted behavior of the Ruby renderer, and the result was tested against production traffic.                                            | A company blog. The scale in the subtitle, "80 billion requests a day", is a company figure that this note did not verify.                                                                                                                                                                                                                                                                  |
| Spotify Honk Part 1                     | 2025-11-06                                                                                                                                                              | https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1                                                  | The background coding agent Honk had generated more than 1,500 PRs at the time.                                                                                                                                                                                                                       | No merge rate or defect figures. This is the first post in a series.                                                                                                                                                                                                                                                                                                                        |
| Spotify quality and velocity postmortem | 2026-09-16                                                                                                                                                              | https://engineering.atspotify.com/2026/09/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity | Lists the causes of the 2026-06-24 incident: a scheduled batch job competed with new episodes, a quality improvement raised compute per episode, and a scheduling bug cut throughput by about 10%. Episodes were delayed by hours. States that total merged changes more than doubled year over year. | A company postmortem. The post describes the root causes as ordinary ones and does not name AI-generated code as a cause. The causal link between the increase in change volume and the incident cannot be judged from this post alone.                                                                                                                                                     |

## Company Claims and Independent Evidence

- All six items are first-party publications by the provider or the company using the agent. This note did not find independent verification of any of them.
- Independent evidence on merges and quality comes from the METR 2026 re-judgment note (merge decisions) and Peralta et al. (rejection-reason analysis) in [[en/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]. Those studies measure different things from the company cases, so their figures are not compared directly.

## Limitations

- Case selection is biased. Successful cases tend to be published.
- Each company defines "merged", "autonomous", and "done" differently.
- These posts reflect the state at the end of 2026, and tools and policies may change afterward.

## Items Not Verified

- Shopify's post on rules from review: searched for but not found, so not opened.
- Spotify's 2026-06-03 post "Coding Is No Longer the Constraint": checked from search results only, body not opened.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Implementation_and_Verification/Refactoring_and_System_Migration|Refactoring and System Migration]]
- [[en/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]
- [[en/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]
- [[en/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Codebase_Harness_and_Sensors|Codebase Harness and Sensors]]
- [[en/AI/sources/AI_Assisted_Development_Empirical_Studies|AI-Assisted Development Empirical Studies]]
