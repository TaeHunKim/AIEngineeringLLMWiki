---
order: 3
---

# Permissions and Hooks

## Overview

Agent **permissions** determine which principals may perform which operations on tools and resources. **Hooks** execute policy checks, logging or validation at lifecycle points such as before and after tool use or at the end of a turn. Model compliance with instructions is not an enforcement boundary, so the execution environment must enforce access separately.

## Permissions and Approval

Read-only exploration, restricted writes and execution after explicit approval are policy choices based on risk and scope. Define allow, ask and deny rules for paths, commands and tools, and combine least privilege with a sandbox. Automatic approval does not eliminate every risk; boundaries are still needed when an authorized tool processes external input.

| Policy element         | Question                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------- |
| Principal and resource | Which agent can access which files, networks and credentials?                      |
| Operation and scope    | Which reads, writes and commands are permitted, and where?                         |
| Approval               | Who approves costly or consequential actions?                                      |
| Audit                  | How are requests, decisions and outcomes recorded without exposing sensitive data? |

## Hooks and Policy Engines

A pre-tool hook can inspect a request before execution and allow, deny or request further approval. A post-tool hook can log the result and perform validation or follow-up actions, but cannot undo side effects that already occurred. Enforce tool policy outside the model and include hook errors, timeouts and bypassable paths in design and tests.

One turn-end gate runs lint when files have changed and returns violations to the agent. Claude Code and Codex Stop hooks can request continuation using exit code `2` and stderr. An OpenCode plugin can observe execution-completion events and deliver results to the same session. Bound retries, report failures and test in the actual environment; such gates do not replace final CI validation.

## Implementation Comparison

| Environment | Permission and hook features                                                                                                                          |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code | Provides permission modes and allow, ask and deny rules, plus configurable PreToolUse, PostToolUse and Stop hooks.                                    |
| Codex       | Uses sandbox and approval policies and supports trusted hooks including PreToolUse, PostToolUse and Stop. Non-managed hooks require review and trust. |
| OpenCode    | Supports permission configuration and plugin events. Check the installed version's documentation and API for implementation and event coverage.       |

## Boundaries

| Adjacent area                                                                                         | Distinction                                                                       |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail Engineering]]       | Safety checks on inputs and outputs complement execution permissions.             |
| [[en/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt Injection Defense]] | Defends against untrusted input changing permissions or instructions.             |
| [[en/AI/Engineering/Harness_Engineering/Human_in_the_Loop\|Human-in-the-Loop]]                        | Covers when a person decides and what information supports the approval UX.       |
| [[en/AI/Engineering/Harness_Engineering/Agent_Sandboxes\|Agent Sandboxes]]                            | Restricts execution capabilities using operating-system or isolated environments. |

## Related Concepts

[[en/AI/Engineering/Harness_Engineering/Tool_Use_and_Function_Calling|Tool Use and Function Calling]] · [[en/AI/Engineering/Harness_Engineering/Agent_Workbench|Agent Workbench]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability and Tracing]]

## Sources

- Anthropic, "Configure permissions" — [code.claude.com](https://code.claude.com/docs/en/permissions)
- Anthropic, "Hooks reference" — [code.claude.com](https://code.claude.com/docs/en/hooks)
- OpenAI, "Hooks" — [developers.openai.com](https://developers.openai.com/codex/hooks)
- OpenCode, "Plugins" — [opencode.ai](https://opencode.ai/docs/plugins)
