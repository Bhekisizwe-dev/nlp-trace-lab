# Business requirements

## Problem and objective

V1 helps a learner practise nondeterministic automata, but an Honours learner also needs to study calculations, morphology, tagging and parsing. During multi-step questions, scrolling between the task and answer fields interrupts working. Learners who encounter advanced topics early need a short explanation, an example and an exercise they can attempt immediately.

Create a tool a learner can start quickly, resume after an interruption and use to build evidence of independent reasoning. A public portfolio reader should be able to inspect the product decisions and the evidence behind them.

## Stakeholders

| Stakeholder | Need |
|---|---|
| COS4861 learner | See the question while working, learn from first principles and track what still needs repair. |
| Maintainer and content author | Add original exercise families with reference checks and regression tests. |
| Portfolio reviewer | See a working product, the progression decisions, acceptance criteria, QA and known gaps. |

## Requirements

| ID | Business requirement | Acceptance evidence |
|---|---|---|
| BR-01 | Reduce friction when starting and returning to study. | New users can pick a mode and begin a beginner question. Returning users recover the same question and draft. |
| BR-02 | Keep the question accessible during multi-step working. | A sticky desktop panel and collapsible mobile view keep the task accessible. |
| BR-03 | Make foundational learning available for every mapped topic. | Open explanations, worked examples, fresh beginner tasks and vocabulary practice are available before advanced readiness. |
| BR-04 | Distinguish recognition from independent and delayed mastery. | Attempts retain first-pass, assistance, timing and distinct content evidence. Self-marked writing cannot earn independent mastery. |
| BR-05 | Align practice to the verified COS4861 scope. | Each of the seven outcomes maps to original instruction and practice with explicit coverage gaps. |
| BR-06 | Deliver a credible public portfolio artifact and preserve V1. | Both versions are recoverable. The public repository contains original examples and implementation evidence. |

## Success measures

During pilot sessions, measure time from landing to first attempt, whether a learner can resume with the same working, unaided first-pass accuracy and accuracy on a different problem after a delay. Record assistance and timing with each result. Compare delayed accuracy with the original baseline before claiming learning gains. The release provides the evidence fields for this evaluation. No learner validation data is included.

## Scope and constraints

The release is an offline-capable, browser-based study application with original examples, local progress and representative outcome coverage. Future work includes broader question banks, full algorithm traces, externally marked explanations and a measured learning trial. Public materials exclude course copies, marking guides and personal progress.
