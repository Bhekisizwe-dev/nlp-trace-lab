# QA and release notes

## Reproduce the verified checks

Run `node --test tests/*.cjs` and `node build.cjs`. The Node suite covers nine checks, including 5,500 generated variations, independent automata and calculation oracles, V1 baseline equality, grading boundaries, backup validation, mastery rules and flashcard scheduling.

| Check | Evidence |
|---|---|
| Curriculum | All seven outcomes represented and the prerequisite graph is acyclic. |
| Exercise engine | Reproducible seeds and variable, scoreable inputs. Independent checks for automata, probabilities, tag-path products and grammar derivations. |
| Grading | Supported numeric and set equivalence, and deliberate limits on regex syntax. |
| Mastery | Assisted, repeated, early, late and self-marked attempts are rejected for the applicable independent gates. |
| Compatibility | V1 is preserved. V2 draft validation and V1 evidence import are covered. |
| Flashcards | Scheduling, prioritisation, bookmarks and limited mastery credit are checked. |

### Browser acceptance checklist

Verify the home-to-foundation journey, a long exercise at desktop and mobile widths, draft continuity on reload, incorrect-step feedback, flashcard reveal and rating, timed assessment expiry, malformed import handling and the original V1 link. Use a clean browser profile. Record the browser, viewport, date, outcome and any deviations when running a release check.

## Release

V1 is preserved at `legacy/index.html`. V2 source lives in `src/` and generates `dist/index.html` with a companion V1 history export page. The built output can be served by any static host. Keep the origin stable for progress continuity.

The public release includes original exercises and relative teaching references. It excludes course files, marking memos, personal answers, and progress backups. Coverage remains representative. Independent marks for written explanations and learning efficacy require separate evidence.
