---
aliases:
  - ai/sources/google_using_decision_models_with_a2ui
---

# Using Decision Models with A2UI

## Metadata

- **Authors**: Greg Spencer, Vishal Motwani
- **Published**: 2026-12-21
- **Resource Type**: Technical Blog
- **Related Fields**: AI Engineering
- **Source (URL)**: [Google Developers Blog — Using decision models with A2UI](https://developers.googleblog.com/using-decision-models-with-a2ui/)
- **Verified Date**: 2026-12-22

## Summary

Google introduces a pattern that separates UI selection from content generation using the `a2ui-agent-experimental` Python SDK extension. A Decision Model determines predefined options, and if necessary, a generative LLM writes the content. The SDK outputs standard A2UI messages, and the extension's API is experimental. This pattern is not a mandatory feature of the protocol itself.

## Separation of Selection and Content Generation

- `DecisionBatch` bundles yes/no, fixed candidate choices, and score questions for shared inputs. The model returns answers and probabilities per question, and can determine questions for subsequent batches based on previous selections.
- `DecisionCascadeRouter` determines whether UI is required and which template to use before calling the LLM, allowing it to narrow down the required catalog range. Even after this, Express can be configured to generate the screen.
- `DecisionFormat` determines the optional components and data slots of a registered template based on the content written by the LLM. Fallback behavior when no target template exists or when judgment is uncertain depends on the configuration; Express fallback requires necessary configurations such as `fallbackDsl` or a generation function provided by the caller. Text responses are also a valid path.
- Registered options restrict the structure but do not guarantee the correct selection or binding. Accuracy and thresholds must be evaluated using domain data. Refer to the [official guide](https://a2ui.org/guides/decision-models/) for implementation details and potential changes.

## Scope of Use Cases and Evaluation

- **Typeahead**: The [official demo](https://github.com/a2ui-project/labs/tree/main/samples/typeahead) selects a meeting template from partial input and fills in the extracted attendees, dates, and times. With a non-generative extractor, it can operate without an LLM when a template matches.
- **Card Dealer**: The [official demo](https://github.com/a2ui-project/labs/tree/main/samples/card-dealer) has the LLM write a text response and then determines whether it is a record to be represented as a card. If essential information is missing, it maintains the text.
- **Preceding Case**: [Apparite / jev2ui](https://developers.googleblog.com/fast-reliable-a2ui/) is a Google introductory demo that separates Jev's UI structure selection from Gemini's content generation.
- **Independent Prototype**: The [Midori A2UI 1.0 example](https://yosuke4061.com/new_toppage/briefings/brief178_en/) selects screen types and optional controls using `gemini-decision-1` and generates A2UI messages via code. This is a public example and not an operational deployment case verified here.
- **Adjacent Case**: [Open Forms + Camunda](https://open-forms.readthedocs.io/en/3.5.6/manual/forms/examples/camunda7.html#examples-camunda) uses OMG DMN decision tables to control the progression of existing forms. This differs from learned Decision Models or A2UI generation cases.

In Google's internal evaluation, `DecisionFormat` and Express each passed 93.8% for 16 structured screens, and the input tokens for `DecisionFormat` were approximately 1/12. This is the result of that specific test and is not a guarantee that can be generalized to other workloads. The decision batch latency mentioned in the original text is different from overall response or rendering latency.

## Related Concepts

[[en/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols/A2UI|A2UI]] · [[en/AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision Models]]
