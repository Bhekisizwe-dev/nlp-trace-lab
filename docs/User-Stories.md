# User stories and acceptance criteria

| ID | Story | Acceptance criteria |
|---|---|---|
| US-01 | As a returning learner, I want to resume my unfinished working. | Given an unfinished question, when I reload and resume, then its seed and draft are restored. Given a timed question, its deadline remains the same. |
| US-02 | As a learner solving a long question, I want the reference visible while I type. | At desktop width the panel sticks while the workspace scrolls. At mobile width it collapses without clearing text. |
| US-03 | As a beginner, I want to see what an advanced topic means and practise a simple version. | Without completed prerequisites, I can open its explanation and worked example, then generate a beginner exercise. |
| US-04 | As a learner reviewing notation, I want short recall prompts and spaced review. | I can open a deck, reveal an answer after recalling it, rate it and see the rating affect the review schedule. |
| US-05 | As a learner who made an error, I want to repair the first incorrect step. | The first wrong field is identified. Resubmission can verify the repair. The original independent score stays in history. |
| US-06 | As a learner preparing for the exam, I want evidence of independent and delayed performance. | Practice shows first-pass, help, timing and due status. Assistance and self-marked writing do not qualify as independent mastery. |
| US-07 | As a V1 learner, I want to retain my old history and continue studying. | The original V1 remains runnable. A valid V1 export can be added as historical NFSA evidence. Invalid backups leave progress intact. |
| US-08 | As a portfolio reviewer, I want to see how the product was prioritised and tested. | The repository provides setup, requirements, curriculum mapping, acceptance criteria, QA evidence and a case study. |

## Prioritised backlog

| Priority | Item | Acceptance test |
|---|---|---|
| 1 | Full Viterbi and full top-down and bottom-up traces | Grade each state or chart entry on original examples and verify with an independent oracle. |
| 2 | Expand smoothing and grammar coverage | Grade full probability chains, alternative parses and grammar extensions with documented assumptions. |
| 3 | Enrich the mistake log | Show the failed field, the corrected rule, an error category and the next unseen repair task. |
| 4 | Improve independent writing evidence | Provide an exportable paragraph and rubric for human marking and evidence import. |
| 5 | Run a learning pilot | Record baseline and delayed unseen accuracy without publishing personal data. |
