import {
  bank,
  concepts,
  connections,
  dialogue,
  exercises,
  getConcept,
  getExercise,
  getLexicon,
  getPattern,
  lexicon,
  patterns,
  topics,
} from '../content'
import type { Exercise } from '../content/types'
import { slotProblem, slotsOf } from './evaluate'

/** Returns a list of human-readable problems. An empty list means the content is valid. */
export function validateContent(): string[] {
  const errors: string[] = []
  const err = (m: string) => errors.push(m)

  const unique = (label: string, ids: string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) err(`Duplicate ${label} id: ${id}`)
      seen.add(id)
    }
  }
  unique('topic', topics.map((t) => t.id))
  unique('concept', concepts.map((c) => c.id))
  unique('lexicon', lexicon.map((l) => l.id))
  unique('pattern', patterns.map((p) => p.id))
  unique('exercise', exercises.map((e) => e.id))

  if (concepts.length !== 16) err(`Expected 16 concepts, found ${concepts.length}`)

  for (const t of topics) {
    if (t.conceptIds.length !== 4) err(`Topic ${t.id} must have exactly four concepts`)
    for (const id of t.conceptIds) {
      const c = getConcept(id)
      if (!c) err(`Topic ${t.id} references missing concept ${id}`)
      else if (c.topicId !== t.id) err(`Concept ${id} is listed in ${t.id} but belongs to ${c.topicId}`)
    }
    for (const id of t.patternIds) if (!getPattern(id)) err(`Topic ${t.id} references missing pattern ${id}`)
    for (const id of t.quickExerciseIds) if (!getExercise(id)) err(`Topic ${t.id} references missing exercise ${id}`)
    const conn = connections.find((c) => c.topicId === t.id)
    if (!conn) err(`Topic ${t.id} has no connection map`)
    else {
      if (!conn.alt) err(`Connection map ${t.id} needs alt text`)
      if (conn.contrasts.length === 0) err(`Connection map ${t.id} needs contrasts`)
      const nodeIds = new Set(conn.nodes.map((n) => n.id))
      for (const e of conn.edges) {
        if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) err(`Connection ${t.id} edge ${e.from}->${e.to} uses unknown node`)
        if (!e.label) err(`Connection ${t.id} edge ${e.from}->${e.to} needs a label`)
      }
      for (const part of conn.modelSentence)
        if (part.nodeId && !nodeIds.has(part.nodeId)) err(`Connection ${t.id} sentence references unknown node ${part.nodeId}`)
    }
  }

  for (const c of concepts) {
    for (const field of ['definition', 'analogy', 'analogyLimit', 'example'] as const)
      if (!c[field]) err(`Concept ${c.id} is missing ${field}`)
    if (!c.diagram.alt) err(`Concept ${c.id} diagram needs alt text`)
    if (c.diagram.nodes.length < 2) err(`Concept ${c.id} diagram needs at least two nodes`)
    if (!c.diagram.nodes.some((n) => n.focus)) err(`Concept ${c.id} diagram should mark the concept node`)
    const ids = new Set(c.diagram.nodes.map((n) => n.id))
    for (const e of c.diagram.edges)
      if (!ids.has(e.from) || !ids.has(e.to)) err(`Concept ${c.id} diagram edge uses unknown node`)
  }

  const knownRoles = new Set(lexicon.flatMap((l) => l.roles))
  for (const p of patterns) {
    const slots = slotsOf(p)
    const slotIds = new Set(slots.map((s) => s.slotId))
    for (const s of slots) for (const r of s.roles) if (!knownRoles.has(r)) err(`Pattern ${p.id} uses unknown role ${r}`)
    for (const e of p.edges)
      for (const end of [e.from, e.to])
        if (!end.startsWith('#') && !slotIds.has(end)) err(`Pattern ${p.id} edge references unknown slot ${end}`)
    for (const id of p.options) if (!getLexicon(id)) err(`Pattern ${p.id} references missing lexicon item ${id}`)
    // Every slot must have at least one valid option in guided mode.
    for (const s of slots) {
      const items = p.options.map((id) => getLexicon(id)!).filter(Boolean)
      if (!items.some((item) => slotProblem(p, s, item, {}) === null)) err(`Pattern ${p.id} slot ${s.slotId} has no valid option`)
    }
    if (p.examples.length === 0) err(`Pattern ${p.id} needs examples`)
  }
  for (const l of lexicon) for (const r of l.requires ?? []) if (!getLexicon(r)) err(`Lexicon ${l.id} requires unknown ${r}`)

  for (const ex of exercises) validateExercise(ex, err)

  for (const ref of [...bank.mixed, ...bank.bank, ...bank.extras])
    if (!getExercise(ref.exerciseId)) err(`Bank references missing exercise ${ref.exerciseId}`)

  const turnIds = new Set(dialogue.guided.turns.map((t) => t.id))
  if (!turnIds.has(dialogue.guided.startId)) err('Dialogue start turn is missing')
  for (const t of dialogue.guided.turns) {
    if (t.nextId && !turnIds.has(t.nextId)) err(`Dialogue turn ${t.id} points to missing ${t.nextId}`)
    if (!t.choices.some((c) => c.accepted)) err(`Dialogue turn ${t.id} has no accepted reply`)
    for (const c of t.choices) if (!c.feedback) err(`Dialogue turn ${t.id} choice ${c.id} needs feedback`)
  }

  return errors
}

function validateExercise(ex: Exercise, err: (m: string) => void) {
  const where = `Exercise ${ex.id}`
  const checkChoice = (qs: { id: string; options: { id: string }[]; accepted: string[]; explanation: string }[]) => {
    for (const q of qs) {
      const ids = new Set(q.options.map((o) => o.id))
      if (!q.explanation) err(`${where} question ${q.id} needs an explanation`)
      if (q.accepted.length === 0 || q.accepted.some((a) => !ids.has(a))) err(`${where} question ${q.id} has invalid accepted answers`)
    }
  }
  switch (ex.kind) {
    case 'choice':
      checkChoice(ex.questions)
      break
    case 'reading':
      checkChoice(ex.questions)
      if (!ex.passage) err(`${where} needs a passage`)
      break
    case 'flashcard':
      for (const id of ex.conceptIds) if (!getConcept(id)) err(`${where} references missing concept ${id}`)
      break
    case 'categorize': {
      const cats = new Set(ex.categories.map((c) => c.id))
      for (const it of ex.items) {
        if (!it.explanation) err(`${where} item ${it.id} needs an explanation`)
        if (it.accepted.some((a) => !cats.has(a))) err(`${where} item ${it.id} accepts unknown category`)
      }
      break
    }
    case 'odd':
      checkChoice(ex.sets)
      break
    case 'match': {
      const right = new Set(ex.right.map((r) => r.id))
      for (const l of ex.left) {
        if (!l.explanation) err(`${where} ${l.id} needs an explanation`)
        if (l.accepted.some((a) => !right.has(a))) err(`${where} ${l.id} accepts unknown object`)
      }
      break
    }
    case 'builder':
      if (!getPattern(ex.patternId)) err(`${where} references missing pattern ${ex.patternId}`)
      break
    case 'order': {
      const ids = new Set(ex.fragments.map((f) => f.id))
      for (const alt of ex.accepted)
        if (alt.length !== ex.fragments.length || alt.some((a) => !ids.has(a))) err(`${where} has an invalid accepted order`)
      if (!ex.explanation) err(`${where} needs an explanation`)
      break
    }
    case 'correct':
      checkChoice(ex.claims)
      for (const c of ex.claims) if (!c.modelCorrection) err(`${where} claim ${c.id} needs a model correction`)
      break
    case 'compose':
      if (ex.examples.length === 0 || ex.rubric.length === 0) err(`${where} needs examples and a rubric`)
      break
    case 'expand': {
      const ids = new Set(ex.clauses.map((c) => c.id))
      for (const s of ex.scenarios) {
        if (!s.explanation) err(`${where} scenario ${s.id} needs an explanation`)
        if (s.needed.some((n) => !ids.has(n))) err(`${where} scenario ${s.id} needs unknown clause`)
      }
      break
    }
    case 'translate':
      for (const p of ex.pairs) if (p.examples.length === 0) err(`${where} pair ${p.id} needs examples`)
      break
    case 'fill': {
      const blanks = ex.segments.filter((s) => typeof s !== 'string')
      for (const b of blanks)
        if (typeof b !== 'string' && b.accepted.some((a) => !ex.wordBank.includes(a))) err(`${where} blank accepts a word outside the bank`)
      if (!ex.explanation) err(`${where} needs an explanation`)
      break
    }
    case 'judge':
      for (const s of ex.sentences) if (!s.explanation) err(`${where} sentence ${s.id} needs an explanation`)
      break
  }
}
