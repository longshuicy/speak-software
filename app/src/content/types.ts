// Content contracts for Speak Software V1. All content is static JSON bundled at build time.

export type DiagramNode = { id: string; label: string; focus?: boolean }
export type DiagramEdge = { from: string; to: string; label?: string }
export type Diagram = { nodes: DiagramNode[]; edges: DiagramEdge[]; alt: string }

export type Topic = {
  id: string
  number: number
  title: string
  goal: string
  conceptIds: string[]
  patternIds: string[]
  quickExerciseIds: string[]
}

export type Concept = {
  id: string
  topicId: string
  term: string
  roles: string[]
  definition: string
  analogy: string
  analogyLimit: string
  example: string
  diagram: Diagram
}

/** Real-world examples of a concept, shown as an optional word web. */
export type WebGroup = { label: string; items: string[] }

export type Relationship = { from: string; to: string; label: string }

export type SentencePart = { text: string; nodeId?: string }

export type TopicConnections = {
  topicId: string
  title: string
  summary: string
  nodes: { id: string; label: string; role: string; x: number; y: number }[]
  edges: Relationship[]
  contrasts: { question: string; answer: string }[]
  modelSentence: SentencePart[]
  alt: string
}

/** A word that can fill a grammar slot. `roles` are semantic roles, `requires` lists compatible lexicon ids. */
export type LexiconItem = {
  id: string
  label: string
  roles: string[]
  note: string
  requires?: string[]
}

export type Slot = { slotId: string; label: string; roles: string[] }

export type Pattern = {
  id: string
  topicId: string
  title: string
  segments: (string | Slot)[]
  /** Diagram mirrors the chosen words: edges between slots, labelled with the relationship. */
  edges: { from: string; to: string; label: string }[]
  /** Optional cross-slot rules, e.g. a framework must suit the chosen language. */
  compatibility?: { slot: string; dependsOn: string }[]
  /** Optional rule: two slots must share a role (e.g. "Python is a type of programming language"). */
  sameRole?: [string, string]
  options: string[]
  examples: string[]
}

type Base = { id: string; title: string; instructions: string }

export type ChoiceExercise = Base & {
  kind: 'choice'
  questions: {
    id: string
    prompt: string
    options: { id: string; label: string }[]
    accepted: string[]
    explanation: string
  }[]
}

export type FlashcardExercise = Base & { kind: 'flashcard'; conceptIds: string[] }

export type CategorizeExercise = Base & {
  kind: 'categorize'
  categories: { id: string; label: string }[]
  items: { id: string; label: string; accepted: string[]; explanation: string }[]
}

export type OddExercise = Base & {
  kind: 'odd'
  sets: { id: string; options: { id: string; label: string }[]; accepted: string[]; explanation: string }[]
}

export type MatchExercise = Base & {
  kind: 'match'
  left: { id: string; label: string; accepted: string[]; explanation: string }[]
  right: { id: string; label: string }[]
  discussion: string
}

export type BuilderExercise = Base & { kind: 'builder'; patternId: string; followUp: string }

export type OrderExercise = Base & {
  kind: 'order'
  fragments: { id: string; text: string }[]
  accepted: string[][]
  explanation: string
  extension: { prompt: string; examples: string[] }
}

export type CorrectExercise = Base & {
  kind: 'correct'
  claims: {
    id: string
    claim: string
    options: { id: string; label: string }[]
    accepted: string[]
    explanation: string
    modelCorrection: string
  }[]
}

export type ComposeExercise = Base & {
  kind: 'compose'
  prompt: string
  wordBank: string[]
  minWords?: number
  examples: string[]
  rubric: string[]
  paraphrase?: boolean
}

export type ExpandExercise = Base & {
  kind: 'expand'
  base: string
  clauses: { id: string; label: string; text: string; neededWhen: string }[]
  scenarios: { id: string; label: string; needed: string[]; explanation: string }[]
}

export type ReadingExercise = Base & {
  kind: 'reading'
  passage: string
  questions: ChoiceExercise['questions']
  translate?: { toPlain: string; plainExamples: string[]; toTechnical: string; technicalExamples: string[] }
}

export type TranslateExercise = Base & {
  kind: 'translate'
  pairs: { id: string; direction: 'toTechnical' | 'toPlain'; source: string; examples: string[] }[]
}

export type FillExercise = Base & {
  kind: 'fill'
  segments: (string | { blankId: string; accepted: string[] })[]
  wordBank: string[]
  explanation: string
}

export type JudgeExercise = Base & {
  kind: 'judge'
  sentences: {
    id: string
    text: string
    accepted: ('sense' | 'error' | 'excessive')[]
    explanation: string
  }[]
}

export type Exercise =
  | ChoiceExercise
  | FlashcardExercise
  | CategorizeExercise
  | OddExercise
  | MatchExercise
  | BuilderExercise
  | OrderExercise
  | CorrectExercise
  | ComposeExercise
  | ExpandExercise
  | ReadingExercise
  | TranslateExercise
  | FillExercise
  | JudgeExercise

export type ExerciseKind = Exercise['kind']

export type DialogueTurn = {
  id: string
  speaker: string
  message: string
  choices: { id: string; text: string; feedback: string; accepted: boolean }[]
  nextId?: string
}

export type Dialogue = {
  guided: { intro: string; startId: string; turns: DialogueTurn[] }
  openEnded: {
    scenario: string
    exampleQuestions: string[]
    partnerInstructions: string[]
    selfCheck: string[]
  }
  aiReply: {
    message: string
    questions: ChoiceExercise['questions']
    replyExamples: string[]
  }
  survival: { situation: string; phrase: string }[]
  exit: { id: string; label: string; placeholder: string }[]
}

export type Homework = {
  projects: string[]
  prompt: string
  colleagueAlternative: string
  bringBack: string[]
  checklist: string[]
}

export type Bank = {
  mixed: { id: string; minutes: number; exerciseId: string }[]
  bank: { letter: string; exerciseId: string; label: string }[]
  extras: { exerciseId: string; label: string }[]
}

/** AI clinic: role-based missions with authored replies. Nothing is sent anywhere. */
export type ClinicBucket = 'can-do' | 'can-help' | 'not-yet' | 'shouldnt'
export type ClinicSlotId = 'who' | 'situation' | 'context' | 'request'

export type ClinicVerdict = {
  bucket: ClinicBucket
  why: string
  /** stable: judgement or concept; evolving: capability that may change; volatile: product-specific. */
  volatility: 'stable' | 'evolving' | 'volatile'
  checkedOn: string
  reviewBy: string
}

/** `wrong` holds the explanation shown when a learner picks the distractor. */
export type ClinicOption = { id: string; text: string; wrong?: string }

export type ClinicMission = {
  id: string
  role: string
  time: string
  from: string
  subject: string
  body: string
  verdict: ClinicVerdict
  searchSpeak: string
  slots: { id: ClinicSlotId; options: ClinicOption[] }[]
  firstReply: string
  firstNote: string
  moves: { id: string; phrase: string; correct: boolean; reply?: string; note: string }[]
  answers: { id: string; text: string }[]
  drafts: Record<string, string>
  phrase: string
  conceptId: string
  conceptNote: string
}

export type Clinic = {
  intro: string
  roles: { id: string; label: string; available: boolean }[]
  buckets: Record<ClinicBucket, string>
  pattern: string
  slotLabels: Record<ClinicSlotId, string>
  throwBackIntro: string
  phraseLabel: string
  realTry: string
  outcomes: { id: string; label: string; feedback: string }[]
  phrasebook: { situation: string; phrase: string }[]
  missions: ClinicMission[]
}
