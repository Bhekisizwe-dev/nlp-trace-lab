# Curriculum and requirements traceability

The outcome numbering follows the 2026 COS4861 Tutorial Letter 101, sections 2.2 and 7. Assignment exercises provide signals about the type of reasoning expected. All lab questions are newly authored. Topic metadata gives teaching references. Exact current myUnisa reading assignments and official exam format require access to the current module site.

| Outcome | Teaching and practice | Remaining assessed-skill gap |
|---|---|---|
| 1. Regex, automata and transducers | Regex, DFSA and NFSA traces, epsilon closure, FST basics | Broader scored regex construction and NFSA-to-DFSA conversion |
| 2. Morphology and orthography | Lexical/surface transformations and toy spelling changes | General FST construction and more ambiguous or irregular forms |
| 3. Counting, N-grams and smoothing | Tokens and types, conditional MLE, add-k and unseen events | Sentence chains, additional smoothing families and perplexity |
| 4. Tagging and statistical methods | Context rules and HMM candidate-path products | Full Viterbi and corpus-based tagging evaluation |
| 5. CFGs and parse trees | Leftmost derivation and constituent brackets | Broader tree construction, ambiguity and grammar extensions |
| 6. Full and partial parsing | First top-down/bottom-up steps, sentence coverage and chunks | Full algorithm traces and parse search |
| 7. Integrated technical explanation | Worked paragraph, guided prompt and self-marking rubric | Independent human marks and broader writing evaluation |

## Release coverage

| Business | Functional | Story | Verification |
|---|---|---|---|
| BR-01 | FR-01, FR-08 | US-01 | Browser resume and engine backup tests |
| BR-02 | FR-02, FR-09 | US-02 | Desktop and mobile browser interaction |
| BR-03 | FR-03, FR-04 | US-03, US-04 | Generator checks and card scheduling tests |
| BR-04 | FR-05, FR-06, FR-07 | US-05, US-06 | Grading, mastery, backup and browser tests |
| BR-05 | FR-03, FR-07 | US-03, US-06 | Curriculum dependency and independent oracle checks |
| BR-06 | FR-08, FR-10 | US-07, US-08 | V1 source equality, migration tests and repository inspection |
