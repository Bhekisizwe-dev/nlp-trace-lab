# Functional requirements

| ID | Behaviour | Rule or failure handling |
|---|---|---|
| FR-01 | Home provides resume, recommended practice and direct mode selection. Curriculum offers search and outcome, mastery and activity filters. | A missing or empty topic selection offers a route to the curriculum. Replacing an unfinished session requires confirmation. |
| FR-02 | The exercise workspace displays a sticky prompt and reference panel, width options on desktop, and a collapsible panel on narrow screens. | The panel scrolls internally for long references. Learners can collapse it and retain their draft. |
| FR-03 | Each topic shows a concept, notation, prerequisites and a worked example. Foundation tasks are always open. | New tasks are seeded and avoid recent submitted fingerprints where the exercise family supports it. Reloading an unfinished task deliberately restores its seed. |
| FR-04 | Flashcards offer mixed or topic decks, due and new cards, all cards, bookmarks, recall before reveal and three ratings. | Ratings schedule review and can contribute to recognition. They cannot establish procedural proficiency. |
| FR-05 | Practice captures structured working and optional hints. Feedback points to the first incorrect field and permits a retry. | Require all mandatory fields. Retries keep the original scored attempt. Open text uses an explicit rubric. |
| FR-06 | Progress tracks Levels 0–4 and retrieval due dates. Advanced practice uses readiness checks with explicit override. | Level 3 needs at least 80% first-pass unfamiliar objective independent work. Level 4 needs distinct on-time transfer or advanced evidence at least three days later. Guided, repeated and self-marked work cannot qualify for Level 3 or 4. |
| FR-07 | Assessments offer topic or mixed sets and timed or untimed modes. Progress reports objective and independent accuracy, first errors, card evidence and due topics. | Timed sessions store an absolute deadline. The timer continues across interruption. Exam format is unverified, so sets are original practice. |
| FR-08 | Store progress and drafts locally. Export and import JSON and accept V1 history. | Reject malformed backups. Confirm replacement. Preserve unreadable saves until a valid import or confirmed reset. Storage failure is visible. |
| FR-09 | Support a consistent browser workflow with native HTML controls, labels, focus states, reflow, and device theme preference. | Verify key keyboard and narrow-viewport journeys. Assistive technology conformance requires additional testing. |
| FR-10 | Keep V1 playable and provide a V1 export bridge for compatible browser origins. | Keep the exact standalone V1 source. The separate export page reads V1 storage without rewriting the baseline. |

## Implementation

The curriculum defines topics and dependencies. The seeded engine generates questions, reference data and answer checks. Progress validates backups, schedules review and evaluates mastery. Flashcards are derived from topic vocabulary and original recall items. The app renders HTML and saves locally. The build packages these modules into a self-contained study page alongside V1.

## Data model

| Record | Representative fields |
|---|---|
| Attempt | Topic, mode, kind, fingerprint, first-pass score, hints, first incorrect field, elapsed time, timestamp, timing and self-mark status |
| Session | Kind, generated item seeds, current index, draft, hint count, result and optional deadline |
| Flashcard | Rating, streak, next review, attempts, misses and bookmark |
| V1 history | Level, due date, historical attempts and V1 session snapshot |
