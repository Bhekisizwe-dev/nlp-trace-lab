# NLP Trace Lab

**A study prototype for practising NLP reasoning one step at a time.**

I started with a narrow problem in my Honours studies: I wanted to practise tracing nondeterministic automata, then extend that approach to more of the module. I asked for a question panel that stays in view while I work, an open beginner activity for each topic, and a way to resume the same question after an interruption.

[Try the live lab](https://bhekisizwe-dev.github.io/nlp-trace-lab/) · [See the product decisions and evidence](docs/Portfolio.md) · [Open the original V1](https://bhekisizwe-dev.github.io/nlp-trace-lab/legacy/)

## A 60-second walkthrough

1. Open the [NFSA topic](https://bhekisizwe-dev.github.io/nlp-trace-lab/#topic/nfsa) and choose **Try a beginner exercise**.
2. Enter a partial answer, refresh and reopen the exercise. The same prompt and draft should return in the same browser.
3. Compare [the question-panel requirement](docs/BRD.md) with [its acceptance criteria](docs/User-Stories.md). That is one example of turning a study frustration into an observable behaviour.

## What's in scope

The lab provides worked examples, generated exercises, flashcards and practice assessments across seven mapped outcomes. It distinguishes recognition and guided practice from independent performance. Progress is stored in the browser; there are no accounts or cross-device synchronisation. Export a JSON backup before switching browsers or site addresses.

The questions are original, not official assessments. Full Viterbi and parsing traces and independently marked written answers remain gaps. I haven't measured whether the lab improves learning outcomes.

## Development approach

I set the learning and usability requirements. AI assistance was substantial: it produced much of the implementation, automated tests and initial documentation from those requirements. The repository separates product decisions, implementation checks and evidence still needed.

## Run locally

Use Node.js 22 or later. No package installation is needed.

```sh
node --test tests/*.cjs
node build.cjs
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. On Windows, use `py -3` in place of `python3` if needed. V1 is available at `/legacy/`. To transfer existing V1 progress, serve the generated V1 export page from the original browser origin, export its JSON, then import through V2 **Progress**. A V2 backup import replaces the current V2 record after validation and confirmation.

[Business requirements](docs/BRD.md) · [Functional requirements](docs/FRD.md) · [Stories](docs/User-Stories.md) · [Coverage and traceability](docs/Traceability.md) · [QA and release notes](docs/QA-and-Release.md)
