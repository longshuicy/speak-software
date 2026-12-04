# Speak Software

**Software as a Second Language** — a one-hour workshop that teaches technically curious adults to talk about software by building meaningful technical sentences, not by writing code. This repo holds the interactive web app that runs it and the workshop materials.

## Quick start

```bash
cd app
npm install
npm run dev      # local dev server
npm test         # content validation + unit tests
npm run build    # static site in app/dist/
```

The build is a fully static site (hash routing, relative paths) with no backend, accounts, analytics or network calls. Progress is kept in the browser's `localStorage`.

## Deployment

Every push to `main` builds, tests and deploys the app to GitHub Pages via [`.github/workflows/pages.yml`](.github/workflows/pages.yml). In the repo settings, set **Pages → Source** to **GitHub Actions**.

## Layout

```text
app/                React + TypeScript + Vite web app
  src/content/      all workshop content as JSON (concepts, exercises, dialogue, …)
  src/lib/          grammar engine, progress storage, content validation
  src/components/   diagrams, sentence builder, exercise types
  src/pages/        Home, Topic, Practice, Converse, Review, Clinic, Homework, Reference
docs/               app design spec, workshop handout, background and decisions
```

## Editing content

Edit the JSON in `app/src/content/` and run `npm test`. The validator checks IDs, references, slot roles, diagram alt text and exercise explanations.

## License

[MIT](LICENSE)
