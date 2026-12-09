# NLP Trace Lab: from study friction to requirements

I wanted to practise the reasoning an NLP question asks for, rather than just check a final answer. The first release focused on tracing nondeterministic automata. For V2 I wanted a beginner to start on any topic, attempt original questions and return to unfinished work without reconstructing it.

## Requirements I set

| Problem | Requirement | What a reviewer can observe |
| --- | --- | --- |
| Scrolling breaks my train of thought. | Keep the question and reference near the answer while I work. | On a wide screen the panel stays visible. On a narrow screen it can collapse without clearing the answer. |
| An advanced topic can be hard to start from scratch. | Provide a plain explanation, a worked example and an open beginner exercise. | A beginner activity is available without finishing prerequisites. |
| An interruption shouldn't cost me my working. | Resume the same question and restore the unfinished draft. | With the same browser and site address, a refresh restores both the prompt and the draft. |
| Remembering a term isn't the same as solving an unfamiliar problem. | Offer vocabulary practice separately from independent reasoning. | Flashcard recall and guided retries do not count as independent mastery. |

See the [requirements-to-test mapping](Traceability.md) for the detailed links between these behaviours and the checks.

## How it works

The lab is a static browser application. The exercise engine uses a seed to regenerate the same exercise; the browser stores the live session and draft locally. This keeps setup small and avoids a learner account. The trade-off is that records belong to the browser profile and site address. Export/import handles deliberate transfer, not synchronisation.

## What the evidence supports

The [QA notes](QA-and-Release.md) document reproducible checks for exercise generation, grading, mastery rules, storage and the preserved V1. Try the [live lab](https://bhekisizwe-dev.github.io/nlp-trace-lab/) to see the workflow. These are checks of the software, not evidence that marks improved. The module coverage is representative, and some exercises still use partial traces or self-marking. A next step would be to run a small pilot and compare unsupported attempts on different problems after a delay.

## Development approach

I defined the study workflow and requested the question panel, open foundations, flashcards and saved progress. AI assistance produced much of the implementation, automated tests and initial documentation. I distinguish the requirements I set from the software checks and from learning outcomes that have not been measured.
