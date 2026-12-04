# Speak Software — V1 web app design

Cleaned from `source/speak-software-v1-web-design-updated.md`. The content below is the canonical V1 spec; the implementation lives in [`../app`](../app).

## Implementation status

| Spec area | Where in the app | Notes |
|---|---|---|
| 16 concept cards with diagram, analogy, example | `#/topic/:id/1–4` · `src/content/concepts.json` | Each card also has an authored "where the analogy breaks" note. |
| Connect maps + contrasts | `#/topic/:id/connect` · `connections.json` | Clicking a node shows its role and highlights its part of the model sentence. |
| Grammar engine | `#/topic/:id/grammar` · `patterns.json`, `lexicon.json`, `lib/evaluate.ts` | Guided mode filters by role and compatibility; challenge mode explains mismatches; "write your own" with self-check. |
| Quick exercises per topic | `#/topic/:id/practice` | Two per topic. |
| Mixed practice A–E | `#/practice` | From handout section 05. |
| Exercise bank A–J | `#/practice` → Exercise bank | All ten modes, plus three extras from the planning conversation (fill-in, sense check, two-way translation). |
| Guided dialogue, role-play, exit | `#/converse` | Four-turn authored state machine; also a "Read an AI reply" exercise and survival expressions. |
| Review | `#/review` | Recognition quiz (objective) separate from flashcard recall and rubric ticks (self-rated); reference hidden until revealed. |
| Take-home | `#/homework` | Clipboard copy with select-text fallback; nothing is transmitted. |
| Print reference | `#/reference` | Print stylesheet. |
| Content validation | `src/lib/contentValidation.ts` + `npm test` | Unique IDs, four concepts per topic, references, roles, alt text, explanations. |

Not yet done: the non-developer pilot (see acceptance criteria) and a screen-reader pass on real devices.

---

## Product brief
A 60-minute, self-contained technical language workshop for technically curious adults. The primary interaction is constructing meaningful technical sentences, not completing a software engineering course. No backend, login, AI API, database service, or external runtime dependency. V2 role-specific tracks (admin, analyst, designer, PM, HR, researcher) are parked.

## Scope and pacing
Exactly 16 active concept cards, four per topic. Brand names are examples, not extra required vocabulary. Target 10–12 independently recalled concepts and recognition of 16; these are pilot goals, not guaranteed outcomes. Working-memory chunking motivates four-item groups (Cowan 2001, https://pubmed.ncbi.nlm.nih.gov/11515286/). Mainstream examples informed by https://survey.stackoverflow.co/2026/technology. Use 32 minutes for four 8-minute topics, 13 minutes mixed practice, and 15 minutes in-class conversation (6 guided, 6 open-ended, 3 exit). The real conversation challenge is take-home, outside the hour. Never require learners to finish on a countdown.

## Experience and information architecture
- Home: purpose, four topic tiles, estimated time and Start/Resume. No onboarding questionnaire.
- Topic: one concept at a time, progress 1–4, definition, analogy, concrete example and meaningful diagram together. Next/Back; optional reference drawer with already introduced words.
- Connect: a relationship map per topic, contrasting similar concepts and showing why they are not interchangeable.
- Grammar: show a sentence pattern as typed slots; select words, see the sentence and its relationship diagram update. Then hide the model sentence and ask the learner to produce their own.
- Practice: classification, collocation, fill-in, misconception correction, passage comprehension and free composition. Immediate explanatory feedback; retry without penalty.
- Converse: guided scripted dialogue, open-ended role-play with example replies, and a separate take-home challenge with copyable prompt.
- Review: mixed retrieval without visible reference by default, with reveal-on-demand. Separate recall/recognition from self-rated composition. Exit check and print-friendly reference.

## Visual design
Adult editorial learning tool, not a children’s game. Neutral paper background, dark ink, teal relationship lines, strong hierarchy, ample whitespace. Desktop: 240px sidebar and readable main column (max 760px). Mobile: compact topic/progress header, single column, bottom navigation that does not cover content. No stock imagery unless it genuinely clarifies an analogy. Use labeled SVG diagrams with arrows, captions and text alternatives; keep labels visible and avoid color-only meaning. Each concept must have its own visual (not a generic decorative icon). Show analogy alongside real example and note where it breaks. For example, an API is not a database, and a model is not the entire assistant.

## Content manifest (canonical V1)

### 1. Technology fundamentals
Identify what kind of technology something is.

| Term | Definition | Analogy | Example | Diagram (nodes in order) |
|---|---|---|---|---|
| Application | A usable program that performs tasks. | A finished workshop product, rather than the tools used to make it. | Excel lets a person edit a workbook. | Person → Excel → Workbook |
| Programming language | A formal language for expressing computer instructions. | A recipe notation that a cook can follow precisely. | Python can express instructions to rename files. | Python instructions → Computer → Renamed files |
| Library | Reusable code that a developer calls to perform tasks. | A toolbox: pick the tool you need. | pandas helps Python code read and analyze tables. | Python program → pandas library → Table analysis |
| Framework | A reusable structure and conventions for building software. | A house frame that guides the remaining construction. | Django provides a structure for building web applications. | Django framework → Your code → Web app |

**Grammar:** A is a type of B. / A is built using B. / A uses B to do C.

**Practice:** Python, pandas, Django, Excel: classify each; then describe two relationships.

**Feedback:** Python is a language; pandas is a library; Django is a framework; Excel is an application. A Python application uses pandas to analyze data.

### 2. AI fundamentals
Separate the underlying model from the product and its capabilities.

| Term | Definition | Analogy | Example | Diagram (nodes in order) |
|---|---|---|---|---|
| Model / LLM | A trained computational model; an LLM processes and generates language and code. | An engine: it provides capability, but is not the entire vehicle. | A GPT model generates a summary from supplied text. | Text → GPT model → Summary |
| AI assistant | A user-facing application that helps with tasks using AI. | An assistant at a desk, with a set of available resources. | ChatGPT or Claude can help draft a report. | Person → AI assistant → Draft report |
| Agent | An AI-enabled system that can select and perform actions toward a goal, using available tools. | A delegated colleague who can decide which steps to take within limits. | A coding agent reads files, edits code and runs tests. | Goal → Agent selects steps → Read / edit / test |
| Context | The information available to the model for a particular response, including prompts and supplied documents. | The papers and instructions on a colleague’s desk. | An uploaded policy document helps an assistant answer a question about that policy. | Question + document → Model → Answer |

**Grammar:** A is powered by B. / A uses B to do C. / A receives B as context.

**Practice:** Explain the difference between Claude as a model and Claude as an application. Correct: “I trained the model by uploading a PDF.”

**Feedback:** Claude can name both a model family and an assistant. Uploading a PDF supplies context; it does not by itself train the model.

### 3. Software architecture
Understand the major parts of a typical web application.

| Term | Definition | Analogy | Example | Diagram (nodes in order) |
|---|---|---|---|---|
| Frontend | The part of an application that users see and interact with. | The customer-facing counter and order form. | An online store displays a product catalog and checkout form. | Person → Store interface → Order form |
| Backend | The software handling requests, rules and resource access behind the interface. | The staff processing orders behind the counter. | The store backend checks inventory and calculates totals. | Order request → Backend → Total + availability |
| API | A defined interface through which software requests data or actions from other software. | A service counter with a defined menu of accepted requests. | A weather app requests a forecast from a weather API. | Weather app → API request → Weather service |
| Database | A managed system for storing, organizing and retrieving data. | An indexed records office, with rules for retrieving and updating records. | PostgreSQL stores product and order records for a shop. | Backend → PostgreSQL → Order records |

**Grammar:** A communicates with B via C. / A stores B in C. / A retrieves B from C.

**Practice:** Use frontend, backend, API and database to describe a library reservation system.

**Feedback:** The frontend sends requests via an API to the backend, which retrieves book records from a database.

### 4. Development & deployment
Understand how software is maintained and made available.

| Term | Definition | Analogy | Example | Diagram (nodes in order) |
|---|---|---|---|---|
| Repository | A collection of project files and, typically, their version history. | A shared project binder with its revision archive. | A GitHub repository contains a web app’s code and documentation. | Code + README → Repository → Project history |
| Version control | A system for recording and managing changes to files. | Document revision history, including the ability to recover earlier versions. | Git records changes to an application over time. | Version 1 → Git records change → Version 2 |
| Cloud | Remotely accessible computing resources supplied through managed infrastructure. | Renting computing equipment instead of buying and maintaining it yourself. | AWS supplies servers on which a web app can run. | Your laptop → Network → AWS server |
| Deployment | Placing software into an environment where it can operate. | Moving a prepared exhibition into its actual display space. | A tested website is deployed to a hosting service so users can visit it. | Tested website → Deploy → Hosted website |

**Grammar:** A is maintained in B. / A runs on B. / A is deployed to B.

**Practice:** Correct: “GitHub is Git.” Then explain how a local website becomes available to colleagues.

**Feedback:** Git is a version-control system; GitHub hosts repositories and supports collaboration. Deploy the website to an accessible hosting environment.

## Connect the concepts (required in every topic)

### Language, library, framework, application
Python supplies the language; Django supplies an application structure; pandas supplies reusable capabilities; the application is the resulting software. A language can be used without a framework. A library is typically called by your code; a framework often calls your code and guides the workflow.

Model sentence: A booking application is written in Python, built using Django and uses pandas to analyze bookings.

Diagram: Python → Django (language for); Python → pandas (language for); Django → Booking app (structures); pandas → Booking app (provides tools). Provide edge labels and a text alternative; clicking a node highlights its role and relevant sentence slot.

### Model, assistant, agent, context
The assistant is the product you interact with; a model supplies AI capabilities; context is information supplied to the model; agent capabilities let the system select and perform actions. Products can use the same model but offer different tools and interfaces. Uploading a PDF is not by itself training.

Model sentence: An AI assistant uses a model, supplies a PDF as context and may use agent capabilities to perform tasks.

Diagram: Context → Model (supplies); AI assistant → Model (uses); Model → Agent (guides); AI assistant → Agent (may include). Provide edge labels and a text alternative; clicking a node highlights its role and relevant sentence slot.

### Frontend, backend, API, database
The frontend is the interface; the backend processes requests; the API defines how software requests capabilities; the database manages stored data. An API is not a backend or a database. A browser-only calculator may need neither a backend nor a database.

Model sentence: The frontend communicates with the backend via an API; the backend retrieves bookings from a database.

Diagram: Frontend → API (calls); API → Backend (requests); Backend → Database (queries). Provide edge labels and a text alternative; clicking a node highlights its role and relevant sentence slot.

### Repository, version control, cloud, deployment
A repository holds source files and history; Git tracks changes; GitHub hosts repositories. Deployment places software in an environment where it can run; cloud is one possible destination. Code on GitHub is not necessarily a running application.

Model sentence: The source code is maintained in a repository using Git, and the application is deployed to the cloud.

Diagram: Git → Repository (tracks); Repository → Deployment (source); Deployment → Cloud (to). Provide edge labels and a text alternative; clicking a node highlights its role and relevant sentence slot.

## Grammar engine
Represent patterns as ordered literal segments and slots. Slot types describe roles (application, language, library, interface, storage, environment, model, information). The builder filters options by semantic role; challenge mode allows mismatches and provides an explanation. Role validity is not a guarantee of architectural suitability. Support multiple valid combinations and overlapping roles (Claude is a model family and an application name). Do not suggest that every app needs a backend, database, or cloud deployment. Example pattern: [application] communicates with [service] via [interface]. Diagram mirrors the selected roles. Provide a blank composition mode with word bank, model answers and rubric: correct categories, meaningful relationship, accurate claim, understandable sentence. Free text is not automatically graded.

## Frontend architecture
React + TypeScript + Vite; CSS modules or plain CSS; React Router with hash routing for static hosting. Static content bundled at build time. No network calls at runtime for exercises; optional external reference links only. Use localStorage for progress, schema version, explicit reset and resume. Do not store free-form workplace examples by default; keep them in session memory. No analytics or tracking in V1. Build using npm run build; publish dist/ on any static host.

```text
src/
  content/{concepts,patterns,exercises,topics}.json
  components/{ConceptCard,VisualDiagram,SentenceBuilder,Exercise,Progress}.tsx
  pages/{Home,Topic,Connect,Grammar,Practice,Converse,Homework,Review}.tsx
  lib/{evaluate,progress,contentValidation}.ts
  styles/
```

```ts
type Concept = { id: string; topicId: string; term: string; roles: string[];
  definition: string; analogy: string; example: string;
  diagram: { nodes: {id:string; label:string}[]; edges:{from:string; to:string; label?:string}[]; alt:string } };
type Pattern = { id:string; segments: (string | {slotId:string; roles:string[]})[]; examples:string[] };
type Exercise =
  | {id:string; kind:'choice'; prompt:string; options:{id:string; label:string}[]; accepted:string[]; explanation:string}
  | {id:string; kind:'slots'; patternId:string; accepted:string[][]; explanation:string}
  | {id:string; kind:'compose'; prompt:string; wordBank:string[]; examples:string[]; rubric:string[]};
type Progress = {version:1; completedConcepts:string[]; attempts:Record<string,{correct:boolean; count:number}>; lastRoute:string};
```

Validate unique IDs, exactly four concepts per topic, all referenced IDs and pattern roles, nonempty explanations, reachable routes and diagrams with alt text. Slot exercises accept authored alternatives, not just one string. For multiple-choice, compare IDs; for free composition, show rubric and examples only. Store objective results separately from self-assessed work. No claims of AI grading.

## Mixed practice and exit
Use the handout's mixed questions (see `02-workshop-handout.md`, section 05): odd-one-out (Python / JavaScript / PostgreSQL); match deploy/application, query/database, train/model, call/API; correct the claims about PostgreSQL as a language, uploading a PDF as training, and local apps as automatically accessible. Reading passage combines React, JavaScript, API, backend, PostgreSQL, GitHub, cloud and an AI assistant. Ask for original sentences from a word bank, then paraphrase in everyday English. Exit: one concept relationship, one original sentence, and one clarification question. Allow optional next-day recall manually; no notification service required.

## Interactive exercise library

- **A. Flashcards** — Show term first; recall definition, analogy and example before flipping. Try framework, API, model and repository.
- **B. Categorization** — Assign Python, Django, pandas, PostgreSQL, GPT, GitHub and Excel to language, framework, library, database, model, platform and application.
- **C. Odd one out** — Python / PHP / Django / JavaScript; MongoDB / PostgreSQL / React / SQLite; GPT / Claude model / Gemini model / GitHub.
- **D. Collocations** — Match query, deploy, call, train, render, track with database, application, API, model, web page, code changes. Discuss other valid combinations.
- **E. Grammar builder** — Choose a language (Python/PHP), compatible framework (Django/FastAPI or Laravel/Symfony), database (PostgreSQL/MongoDB) and destination (AWS/private server). Construct a sentence; draw its architecture. Change one slot and explain what changes.
- **F. Sentence reconstruction** — Arrange: via an API / the backend / The frontend / communicates with. Then extend the sentence to include the database.
- **G. Correct misconceptions** — Correct: “I wrote my application in Django instead of Python.” “GitHub means my app is live.” “An API is a database.”
- **H. Free composition** — Use three or more: model, API, Python, application, database, context. Write two distinct plausible sentences, then paraphrase them.
- **I. Sentence expansion** — Start with “I want a website.” Add an optional frontend, backend, data storage, AI capability and deployment, one at a time. Remove anything the project does not need.
- **J. Reading comprehension / translation** — Read the booking application passage in handout section 05. Explain the technology roles in plain English, then translate the explanation back into technical language.

Implement flashcard flip and next/back; classification dropdowns; odd-one-out choices; collocation matching with tap/keyboard alternatives; slot builder with linked diagram and language/framework compatibility; fragment ordering with move/remove/reset; misconception correction with reveal; free text with example comparison; sentence expansion with add/remove clauses; passage questions and bidirectional translation. Preserve all ten exercise modes as optional bank items; do not force all in the timed path. Use authored accepted alternatives, explanatory feedback, retries and optional hints.

## Conversation practice and homework

In-class (15 minutes): guided dialogue 6 min, open-ended role-play 6 min, reflection 3 min. Guided dialogue uses a four-turn authored state machine, not a simulated live LLM. Each turn presents realistic choices, explains feedback and advances after a valid reply.

- Developer: “A frontend-only application can meet your needs initially.” Options: A. So the application can run entirely in the browser?  B. Which database language will you use?
- Developer: “Shared saved records may require a backend and persistent storage.” Options: A. Can GitHub replace Python?  B. Where would the shared records be stored?
- Developer: “The backend can expose an API and use PostgreSQL.” Options: A. What information can users retrieve through the API?  B. Is PostgreSQL the frontend?
- Developer: “The code is now in a GitHub repository.” Options: A. Great, everyone can use it.  B. Is it deployed, or is only the source code available?

Correct options A, B, A, B. Open-ended scenario: “We could use an existing LLM through an API rather than hosting our own model. The application would retrieve documents and supply relevant information as context.” Let learners type a response, reveal several possible questions, and self-assess. No automatic scoring of free text. Offer partner role-play instructions. Survival expressions: what kind of technology is that; how do the components connect; where is data stored; is this deployed; is there a simpler alternative; can you show me a diagram?

**Take-home challenge (not part of the timer or required completion):** Choose recipe-sharing website, finance dashboard, AI document assistant, community event platform or photo organizer, or enter a custom non-sensitive project. Show a copyable prompt and optional external link to an AI assistant. Do not transmit project text automatically. Provide a developer-colleague alternative.

```text
Act as a software developer having a planning conversation with a technically curious non-programmer. My project is [describe project]. Discuss the proposed architecture, technology stack, data storage, AI capabilities if relevant, and deployment. Introduce one decision at a time and let me respond. Do not write code or simplify every term immediately; let me interpret it and ask clarifying questions. After five exchanges, give constructive feedback on my technical vocabulary, conceptual understanding, and ability to ask useful questions. Flag unnecessary complexity and suggest simpler options.
```

Checklist: identify technology roles; express two meaningful relationships; paraphrase the proposal; ask a decision-relevant question; identify an unfamiliar term or unnecessary component. Bring back a summary, two questions, one clarified decision and one new term. Optional self-reported homework completion, separately from workshop progress.

## Additional frontend content contracts

```ts
type Relationship = {from: string; to: string; label: string};
type TopicConnections = {topicId: string; edges: Relationship[]; contrasts: {question:string; answer:string}[]; modelSentence:string; alt:string};
type DialogueTurn = {id:string; speaker:string; message:string; choices:{id:string; text:string; feedback:string; nextId?:string; accepted:boolean}[]};
type PracticeKind = "flashcard" | "categorize" | "odd" | "match" | "builder" | "order" | "correct" | "compose" | "expand" | "reading" | "translate";
```

Extend the existing Exercise union with discriminated variants for these kinds; each must have stable IDs, authored feedback, reset and keyboard-accessible controls. Store relationship maps and dialogue scenarios in static JSON. Keep open-ended responses in session memory only. Homework prompt copying uses the browser clipboard API with selectable text fallback; no AI API or backend.

## Acceptance criteria
- 16 complete concept cards, each with definition, analogy, concrete example and meaningful accessible diagram.
- Four topics each have a labeled connection diagram, contrast explanations, grammar builder and quick exercise; mixed practice includes all four topics and every exercise mode is reachable.
- Guided conversation progresses correctly; open-ended replies offer examples and self-assessment; take-home challenge is separate from 60-minute completion and has functional prompt copying.
- Every control works by keyboard and touch; focus visible; accessible names, contrast and feedback announcements; no drag-only interaction.
- Layout usable at 320px and desktop widths, no horizontal overflow, reduced motion respected.
- Resume and reset work; no data leaves browser during study; app works after static build without backend.
- Validate content with a non-developer pilot: can participants classify unfamiliar technology names, explain relationships and produce a coherent sentence? Record confusion points; trim before adding vocabulary.

## Explicitly out of scope
Programming lessons, detailed Git workflow, Kubernetes, CI/CD, RAG, MCP, authentication implementation, leaderboard, accounts, live AI tutor, role-specific tracks and automated free-text scoring. A real deployment is not required during the workshop. V2 can add role-specific content using the same concepts and grammar schemas; no V2 UI is needed now.
