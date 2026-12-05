# NLP Trace Lab

A local-first study tool for tracing automata, analysing morphology, calculating language-model probabilities and deriving parses. Version 1 is a focused NFSA tutor. Version 2 extends the same approach to representative skills across the seven COS4861 learning outcomes.

## Run locally

Use Node.js 22 or later. The application uses browser APIs and has no package dependencies.

```sh
node --test tests/*.cjs
node build.cjs
```

Open `dist/index.html` in your browser. For normal local persistence across refreshes, serve the build from a consistent URL such as `http://localhost:8000` using `python3 -m http.server 8000 --directory dist`. Open `legacy/index.html` for the original standalone V1, or choose Version 1 on the V2 About page.

## Study

Choose a topic or a study mode from the landing page. Start with a worked example and a beginner exercise. Use guided practice to repair mistakes and independent practice to establish proficiency. Use the question panel to keep the prompt and its reference table visible while you enter your reasoning. On narrow screens, the prompt can collapse to leave room for answers.

Progress and drafts stay in the current browser profile. Export a JSON backup before changing browser, device or site address. To recover V1 history from the original browser origin, serve the generated V1 export page from that origin, export its JSON and then import it through V2 Progress. Importing a V2 backup replaces the current V2 record after validation and confirmation.

## Product documentation

- [Business requirements](docs/BRD.md)
- [Functional requirements](docs/FRD.md)
- [User stories and backlog](docs/User-Stories.md)
- [Curriculum and requirements traceability](docs/Traceability.md)
- [QA and release notes](docs/QA-and-Release.md)
- [Portfolio case study and interview guide](docs/Portfolio.md)

The project is independent and uses original questions. Assessment sets are practice simulations. Open-ended explanations use a self-marking rubric. The curriculum map records assessed skills and gaps. Learning impact has yet to be measured.
