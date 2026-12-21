---
aliases:
  - ai/sources/sdd_tools_primary_docs
---

# SDD Tools Primary Docs

## Metadata

- **File name**: N/A (web documentation and repositories)
- **Authors**: Each project's official repository and documentation (GitHub Spec Kit, Fission-AI OpenSpec, Kiro, BMAD-METHOD)
- **Published**: 2025-09-02 (Spec Kit announcement post), 2026-02-18 (Kiro Design-First and Bugfix introduction). Repositories are referenced by commit
- **Source type**: Official documentation and open-source projects
- **Related fields**: Agentic Software Engineering
- **Date checked**: 2026-12-21
- **Topic**: List of primary sources for Spec-Driven Development tools and the scope of what was checked

## Summary

A record of reading the official documentation and repositories of Spec Kit, OpenSpec, Kiro, and BMAD-METHOD. Sources with a commit are recorded by commit; web documentation is recorded by check date and page update notice. The only commands run directly were those executed in a temporary directory without an LLM.

## Source List

| Tool                                | Primary source URL                                                                                                      | Version / commit read                                                        | Date checked | Executed?                                                                                         | Limitations                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| GitHub Spec Kit (repository)        | https://github.com/github/spec-kit                                                                                      | commit ef49c03881f773da55019f50bc41156a6334ec43 (2026-12-17), release v1.5.1 | 2026-12-21   | `specify init` run directly, exit code 0, 30 files generated                                      | Agent slash commands not executed                                                             |
| GitHub Spec Kit (announcement post) | https://github.blog/developer-skills/github/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/ | Post published 2025-09-02                                                    | 2026-12-21   | N/A                                                                                               | Describes the four-stage structure at the time of announcement; differs from current commands |
| GitHub Spec Kit (command reference) | https://github.github.io/spec-kit/reference/agentic-sdd.html                                                            | Web page, version not specified                                              | 2026-12-21   | N/A                                                                                               | Cannot pin a commit                                                                           |
| OpenSpec (repository)               | https://github.com/Fission-AI/OpenSpec                                                                                  | commit b63cc4fb9a9c57b3685d2189113107eefca8ffcb (2026-12-19), release v2.4.1 | 2026-12-21   | `init` run directly; `new change`, `validate`, and `archive --yes` run directly (all exit code 0) | Slash commands not executed; command notation is mixed within the documentation               |
| Kiro official docs                  | https://kiro.dev/docs/specs/ (feature-specs, requirements-first, tech-design-first, bugfix-specs, steering, hooks)      | Web pages; bugfix page shows "Page updated: August 4, 2026"                  | 2026-12-21   | Based on official documentation; not executed directly (tied to the IDE)                          | No version pinning; plans and pricing not included                                            |
| Kiro introduction timing            | https://kiro.dev/blog/specs-bugfix-and-design-first/ , https://kiro.dev/changelog/ide/0-10/                             | Published 2026-02-18 (dates on both pages match)                             | 2026-12-21   | N/A                                                                                               | Based on the dates on the official pages                                                      |
| BMAD-METHOD (repository)            | https://github.com/bmad-code-org/BMAD-METHOD                                                                            | commit 466d3822ba28eeff215d08a52500b2aa4df06cf3 (2026-12-13), release v7.2.1 | 2026-12-21   | Not executed                                                                                      | License API verdict is NOASSERTION; README states MIT                                         |
| BMAD-METHOD (documentation)         | https://docs.bmad-method.org/start/how-bmad-works/                                                                      | Web page, version not specified                                              | 2026-12-21   | N/A                                                                                               | Cannot pin a commit                                                                           |

## Candidates Excluded

- Tessl: could not confirm SDD artifacts and commands in official documentation.
- GitHub Copilot's plan and spec modes: the official documentation URLs attempted returned 404.
- Cursor's plan mode: the page returned was documentation for a different product, so it was not used as a source.

## Limitations

- The scope of verification is as of 2026-12-21. Web documentation may change afterward.
- Kiro and IDE-centric products were not executed directly.
- This source list does not judge the relative quality of the tools.

## Related Concepts

- [[en/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]
- [[en/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
