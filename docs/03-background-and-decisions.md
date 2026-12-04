# Background, rationale and decisions

A cleaned summary of the planning conversation (ChatGPT share, "Software Vocabulary Course Ideas"), focused on what shaped V1. The two attached docs are the outputs of its last turns.

## The idea

Teach people to **speak** software development, not to **do** it. Capable adults (administrators, analysts, PMs, researchers) need enough technical language to follow developer conversations, describe what they want, understand what an AI assistant proposes, and notice when something is missing, risky or unnecessarily complicated.

> You don't need to learn a programming language. You need to learn the language of programming.

Treat it as a second-language course: vocabulary in word families, grammar as reusable sentence patterns, practice, then conversation. Map new terms onto knowledge learners already have (filing systems → databases, revision history → version control, approval chains → authorization), and keep the tone adult, not childish.

## Why not just ask an AI to explain each term?

A translator is not fluency. Learners still need to know what to ask, connect new terms to old ones, notice questionable decisions, and express ideas without stopping every sentence. The course aims at that confidence and independence.

## Four levels of learning

1. **Recognition** — what is an API?
2. **Comprehension** — why does a frontend need an API?
3. **Production** — describe how your app should retrieve data.
4. **Conversation and judgement** — the AI proposes another API; do you need one?

Existing vocabulary games mostly cover levels 1–2. The opportunity is a short path from recognition to independent expression.

## Grammar: syntax, semantics, pragmatics

| Sentence | Judgement |
|---|---|
| I write code in Python. | Correct |
| I write code in MongoDB. | Category error |
| I store application records in React. | Generally a misconception |
| I deploy a simple personal calculator to a cluster. | Possible, but excessive |

The app's challenge mode and "Does it make technical sense?" exercise teach these three layers.

## Related work (as of the conversation; not re-verified)

TechLingo (mobile word games, closest in format), TechLexicon (vocabulary games), *Technical Foundations for AI Builders* on Maven (closest in purpose), books such as *How to Speak Tech*, and Coders Lingo (the reverse: English for developers). None was found to treat software systematically as a second language with grammar and conversation. Differentiation should be in *how* people learn.

## Decisions taken in the final turns

- **V1 is one hour, bare minimum.** Role-specific tracks (admin, analyst, designer, PM, HR, researcher) are parked for V2 using the same concepts and grammar schema.
- **16 concepts, four per topic**, following working-memory chunking. Brand names are examples, not extra vocabulary.
- **Every concept is seen, not just read:** analogy + concrete example + its own diagram.
- **Connect the concepts in every topic.** Similar words (language vs framework, model vs assistant, API vs database, Git vs GitHub) get explicit contrasts.
- **Keep the full interactive exercise bank** (A–J), selectable rather than all required.
- **The end goal is conversation** with developers or AI. In class: guided dialogue and role-play. **The real conversation challenge is take-home.**
- **Static web app, no backend** — React + TypeScript + Vite, hash routing, localStorage progress, no AI API, no tracking.

## Ideas kept for later

- A1–C1 proficiency bands (Survival Tech → Technical Decision-Maker).
- Pragmatics phrasebook: what "it works on my machine", "quick fix", "breaking change", "not production-ready" actually mean.
- Role-specific scenarios (travel reimbursement automation, reporting dashboard, milestone tracking, reproducible analysis, evaluating an AI-built app).
- A structured dictionary entry per word (part of speech, patterns, collocations, related words, misconception, analogy).
- Evaluation: same task before and after the session — can participants describe what they want more precisely, understand the AI's proposal, ask useful follow-ups, spot unnecessary complexity, and feel less intimidated? Compare with a conventional tutorial.
