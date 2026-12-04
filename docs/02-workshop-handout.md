# Speak Software — workshop handout (V1)

*A one-hour technical language workshop.* Cleaned from `source/speak-software-v1-workshop-updated.docx`.

**Audience:** technically curious professionals who use workplace software and AI but have no formal software engineering training. No coding required.

**Learning model:** see each concept through a visual, an analogy and a concrete example; connect and distinguish the concepts; practise grammar and collocations; then use the language in conversation.

## Scope: 16 core concepts

Four groups of four. Aim for 10–12 independently recalled concepts and recognition of all 16. These are pilot targets, not retention guarantees. Technology names are examples, not extra words to memorise.

| Topic | Concepts |
|---|---|
| 1. Technology fundamentals | Application · Programming language · Library · Framework |
| 2. AI fundamentals | Model / LLM · AI assistant · Agent · Context |
| 3. Software architecture | Frontend · Backend · API · Database |
| 4. Development & deployment | Repository · Version control · Cloud · Deployment |

## 60-minute facilitation plan

| Time | Activity |
|---|---|
| 00–32 | Four 8-minute topics: 3 min visual vocabulary, 2 min connections and distinctions, 3 min grammar and a quick exercise |
| 32–45 | Mixed language practice: choose exercises from the bank (13 min) |
| 45–60 | Guided dialogue (6 min), open-ended role-play (6 min), exit reflection (3 min) |
| Take-home | A real conversation with an AI assistant or a developer (outside the hour) |

Deferred: programming internals, containers, Kubernetes, CI/CD, networking detail, advanced AI architecture, and role-specific tracks (V2: admin, analyst, designer, PM, HR, researcher).

---

## 01 · Technology fundamentals
*Identify what kind of technology something is.*

| Term | Definition | Analogy | Example |
|---|---|---|---|
| Application | A usable program that performs tasks. | A finished workshop product, rather than the tools used to make it. | Excel lets a person edit a workbook. |
| Programming language | A formal language for expressing computer instructions. | A recipe notation that a cook can follow precisely. | Python can express instructions to rename files. |
| Library | Reusable code that a developer calls to perform tasks. | A toolbox: pick the tool you need. | pandas helps Python code read and analyze tables. |
| Framework | A reusable structure and conventions for building software. | A house frame that guides the remaining construction. | Django provides a structure for building web applications. |

**Grammar:** A is a type of B. / A is built using B. / A uses B to do C.
**Try it:** Classify Python, pandas, Django and Excel; then describe two relationships.

### Connect the concepts
Python supplies the language; Django supplies an application structure; pandas supplies reusable capabilities; the application is the resulting software. A language can be used without a framework. A library is typically called by your code; a framework often calls your code and guides the workflow.

> **Model sentence:** A booking application is written in Python, built using Django and uses pandas to analyze bookings.

**Quick practice:** Classify Python, Django, pandas and Excel. Explain why Django is not an alternative to Python.

---

## 02 · AI fundamentals
*Separate the underlying model from the product and its capabilities.*

| Term | Definition | Analogy | Example |
|---|---|---|---|
| Model / LLM | A trained computational model; an LLM processes and generates language and code. | An engine: it provides capability, but is not the entire vehicle. | A GPT model generates a summary from supplied text. |
| AI assistant | A user-facing application that helps with tasks using AI. | An assistant at a desk, with a set of available resources. | ChatGPT or Claude can help draft a report. |
| Agent | An AI-enabled system that can select and perform actions toward a goal, using available tools. | A delegated colleague who can decide which steps to take within limits. | A coding agent reads files, edits code and runs tests. |
| Context | The information available to the model for a particular response, including prompts and supplied documents. | The papers and instructions on a colleague's desk. | An uploaded policy document helps an assistant answer a question about that policy. |

**Grammar:** A is powered by B. / A uses B to do C. / A receives B as context.
**Try it:** Explain the difference between Claude as a model and Claude as an application. Correct: "I trained the model by uploading a PDF."

### Connect the concepts
The assistant is the product you interact with; a model supplies AI capabilities; context is information supplied to the model; agent capabilities let the system select and perform actions. Products can use the same model but offer different tools and interfaces. Uploading a PDF is not by itself training.

> **Model sentence:** An AI assistant uses a model, supplies a PDF as context and may use agent capabilities to perform tasks.

**Quick practice:** Explain why two assistants using the same model may behave differently. Correct: "Uploading a PDF trains the model."

---

## 03 · Software architecture
*Understand the major parts of a typical web application.*

| Term | Definition | Analogy | Example |
|---|---|---|---|
| Frontend | The part of an application that users see and interact with. | The customer-facing counter and order form. | An online store displays a product catalog and checkout form. |
| Backend | The software handling requests, rules and resource access behind the interface. | The staff processing orders behind the counter. | The store backend checks inventory and calculates totals. |
| API | A defined interface through which software requests data or actions from other software. | A service counter with a defined menu of accepted requests. | A weather app requests a forecast from a weather API. |
| Database | A managed system for storing, organizing and retrieving data. | An indexed records office, with rules for retrieving and updating records. | PostgreSQL stores product and order records for a shop. |

**Grammar:** A communicates with B via C. / A stores B in C. / A retrieves B from C.
**Try it:** Use frontend, backend, API and database to describe a library reservation system.

### Connect the concepts
The frontend is the interface; the backend processes requests; the API defines how software requests capabilities; the database manages stored data. An API is not a backend or a database. A browser-only calculator may need neither a backend nor a database.

> **Model sentence:** The frontend communicates with the backend via an API; the backend retrieves bookings from a database.

**Quick practice:** Draw arrows between the four concepts for an online store. Does a browser-only calculator need all four?

---

## 04 · Development & deployment
*Understand how software is maintained and made available.*

| Term | Definition | Analogy | Example |
|---|---|---|---|
| Repository | A collection of project files and, typically, their version history. | A shared project binder with its revision archive. | A GitHub repository contains a web app's code and documentation. |
| Version control | A system for recording and managing changes to files. | Document revision history, including the ability to recover earlier versions. | Git records changes to an application over time. |
| Cloud | Remotely accessible computing resources supplied through managed infrastructure. | Renting computing equipment instead of buying and maintaining it yourself. | AWS supplies servers on which a web app can run. |
| Deployment | Placing software into an environment where it can operate. | Moving a prepared exhibition into its actual display space. | A tested website is deployed to a hosting service so users can visit it. |

**Grammar:** A is maintained in B. / A runs on B. / A is deployed to B.
**Try it:** Correct: "GitHub is Git." Then explain how a local website becomes available to colleagues.

### Connect the concepts
A repository holds source files and history; Git tracks changes; GitHub hosts repositories. Deployment places software in an environment where it can run; cloud is one possible destination. Code on GitHub is not necessarily a running application.

> **Model sentence:** The source code is maintained in a repository using Git, and the application is deployed to the cloud.

**Quick practice:** Explain Git versus GitHub. What is still needed if your application code is in a repository?

---

## 05 · Mixed language practice (13 min)

- **A. Classification (2 min)** — odd one out, and why: Python / JavaScript / PostgreSQL; React / pandas / AWS; Git / Excel / GitHub.
- **B. Collocations (2 min)** — deploy ___; query ___; train ___; call ___; record changes using ___. *Word bank:* application, database, model, API, Git.
- **C. Correct the technical meaning, not the English (2 min)** — "I wrote my application in PostgreSQL." "Uploading a report trained the model." "My app runs on my laptop, so everyone can access it."
- **D. Reading comprehension (3 min)** —
  > A team builds a booking application using JavaScript and React. Its frontend calls an API provided by a backend that stores bookings in PostgreSQL. The source code is maintained in a GitHub repository, and the application is deployed to the cloud. An AI assistant helps the team write code.

  What does each named technology do? Where are bookings stored? Does the AI assistant necessarily run inside the booking application?
- **E. Free composition (3 min)** — choose at least four: Python, application, API, database, agent, context, repository, cloud. Write two sentences describing a plausible system, then explain it in everyday English.

**Reflection:** explain one concept from each topic, then build a new sentence using two or more concepts. Save the real conversation for the take-home.

---

## 06 · Instructor answers

| Item | Answer |
|---|---|
| Topic 1 | Python is a language; pandas is a library; Django is a framework; Excel is an application. A Python application uses pandas to analyze data. |
| Topic 2 | Claude can name both a model family and an assistant. Uploading a PDF supplies context; it does not by itself train the model. |
| Topic 3 | The frontend sends requests via an API to the backend, which retrieves book records from a database. |
| Topic 4 | Git is a version-control system; GitHub hosts repositories and supports collaboration. Deploy the website to an accessible hosting environment. |
| A | PostgreSQL is a database, AWS a cloud platform, Excel an application. React and pandas are libraries; Git and GitHub are related but distinct. |
| B | Deploy an application; query a database; train a model; call an API; record changes using Git. Query, train and call are supporting verbs, not extra core concepts. |
| C | Write code in a programming language; store data in PostgreSQL. Uploading a report supplies context, not training. A local app needs a deployment or another sharing arrangement. |
| D | JavaScript is a language; React a UI library; PostgreSQL stores bookings; GitHub hosts the repository. The AI assistant helps developers but need not be part of the deployed application. |
| E | e.g. A Python application calls an API and stores results in a database. Its code is maintained in a repository and deployed to the cloud. Accept other coherent answers. |

---

## 07 · Interactive exercise bank

In the 13-minute block choose three or four; the rest are optional review. Feedback should explain the relationship, not just mark right or wrong.

| | Exercise | Task | Answer notes |
|---|---|---|---|
| A | Flashcards | Term first; recall definition, analogy and example before flipping. Try framework, API, model, repository. | — |
| B | Categorization | Assign Python, Django, pandas, PostgreSQL, GPT, GitHub, Excel to language, framework, library, database, model, platform, application. | In that order. |
| C | Odd one out | Python / PHP / Django / JavaScript; MongoDB / PostgreSQL / React / SQLite; GPT / Claude model / Gemini model / GitHub. | Django, React, GitHub. |
| D | Collocations | Match query, deploy, call, train, render, track with database, application, API, model, web page, code changes. | Query a database; deploy an application; call an API; train a model; render a web page; track code changes. |
| E | Grammar builder | Choose a language (Python/PHP), compatible framework (Django/FastAPI or Laravel/Symfony), database (PostgreSQL/MongoDB) and destination (AWS/private server). Change one slot and explain what changes. | e.g. A web application is written in PHP using Laravel, stores data in PostgreSQL and is deployed to a private server. |
| F | Sentence reconstruction | Arrange: via an API / the backend / The frontend / communicates with. Then add the database. | The frontend communicates with the backend via an API. The backend retrieves records from a database. |
| G | Correct misconceptions | "I wrote my application in Django instead of Python." "GitHub means my app is live." "An API is a database." | Django is a Python framework; a repository does not guarantee deployment; an API is an interface, not a database. |
| H | Free composition | Use three or more: model, API, Python, application, database, context. Two plausible sentences, then paraphrase. | e.g. A Python application retrieves records from a database and provides them as context to an AI model. |
| I | Sentence expansion | Start with "I want a website." Add frontend, backend, data storage, AI capability, deployment one at a time; remove what is not needed. | Accept coherent alternatives; check each part is necessary. |
| J | Reading / translation | Explain the section 05 passage in plain English, then translate back into technical language. | Accept coherent alternatives. |

---

## 08 · In-class conversation practice (15 min)

Goal: understand a proposal, express an idea and ask a question that clarifies a decision. No code, no real deployment.

### Guided dialogue (6 min) — answers A, B, A, B

| Developer says | A | B |
|---|---|---|
| "A frontend-only application can meet your needs initially." | **So the application can run entirely in the browser?** | Which database language will you use? |
| "Shared saved records may require a backend and persistent storage." | Can GitHub replace Python? | **Where would the shared records be stored?** |
| "The backend can expose an API and use PostgreSQL." | **What information can users retrieve through the API?** | Is PostgreSQL the frontend? |
| "The code is now in a GitHub repository." | Great, everyone can use it. | **Is it deployed, or is only the source code available?** |

### Open-ended role-play (6 min)
> Developer: "We could use an existing LLM through an API instead of hosting a model. The application would retrieve documents and supply them as context."

Partner A paraphrases and asks two follow-up questions; partner B answers as the developer; then switch. Useful questions: Where are the documents stored? Are they sent to the model provider? Is there a simpler option?

### Exit reflection (3 min)
Name one relationship you can now explain, write one technical sentence, and identify one unfamiliar term you would ask about.

### Survival expressions
What kind of technology is that? · How does A relate to B? · What role does each component play? · Where does the data live? · Is it running locally or deployed? · Which model powers this? · Is there a simpler alternative? · Can you show me a diagram?

---

## 09 · Take-home conversation challenge

*Outside the 60 minutes · 15–25 minutes suggested.* Choose a project: recipe-sharing site, finance dashboard, document assistant, community event platform or photo organizer. Use fictitious or non-sensitive information.

**Copy this prompt into your preferred AI assistant:**

```text
Act as a software developer having a planning conversation with a technically curious non-programmer. My project is [describe project]. Discuss the proposed architecture, technology stack, data storage, AI capabilities if relevant, and deployment. Introduce one decision at a time and let me respond. Do not write code or simplify every term immediately; let me interpret it and ask clarifying questions. After five exchanges, give constructive feedback on my technical vocabulary, conceptual understanding, and ability to ask useful questions. Flag unnecessary complexity and suggest simpler options.
```

Or hold the same five-exchange conversation with a developer colleague.

**Bring back:** a short summary of the proposed system in your own words, two questions you asked, one decision you clarified, one new term you learned. No need to build anything or share a private transcript.

**Self-assessment**
- [ ] I identified the roles of the technologies mentioned.
- [ ] I expressed at least two meaningful technical relationships.
- [ ] I paraphrased the proposal accurately.
- [ ] I asked at least one question that could change a decision.
- [ ] I identified an unfamiliar term or an unnecessary component.

---

## References

- Cowan, N. (2001). The magical number 4 in short-term memory. *Behavioral and Brain Sciences*, 24(1). https://pubmed.ncbi.nlm.nih.gov/11515286/ — supports small chunks, not a fixed hourly learning limit.
- Stack Overflow Developer Survey, Technology (2025, 2026). https://survey.stackoverflow.co/2025/technology · https://survey.stackoverflow.co/2026/technology — informs mainstream examples, not a ranking of concept frequency.

The exact 16-term scope and recall targets are design hypotheses to test with participants.
