import { describe, expect, it } from 'vitest'
import { validateContent } from './contentValidation'
import { buildSentence, isOrderAccepted, optionsForSlot, slotProblem, slotsOf } from './evaluate'
import { getLexicon, getPattern, lexicon } from '../content'
import { emptyProgress, parseProgress } from './progress'

describe('content', () => {
  it('passes validation', () => {
    expect(validateContent()).toEqual([])
  })
})

describe('grammar engine', () => {
  const stack = getPattern('stack')!
  const [lang, fw] = slotsOf(stack)

  it('filters frameworks by the chosen language in guided mode', () => {
    const items = stack.options.map((id) => getLexicon(id)!)
    const opts = optionsForSlot(stack, fw, items, { lang: getLexicon('php') }, false).map((i) => i.id)
    expect(opts.sort()).toEqual(['laravel', 'symfony'])
  })

  it('explains incompatible choices in challenge mode', () => {
    expect(slotProblem(stack, fw, getLexicon('django')!, { lang: getLexicon('php') })).toMatch(/PHP/)
    expect(slotProblem(stack, lang, getLexicon('postgresql')!, {})).toMatch(/language/)
  })

  it('checks category agreement for "is a type of"', () => {
    const p = getPattern('tech-type')!
    const [, b] = slotsOf(p)
    expect(slotProblem(p, b, getLexicon('cat-framework')!, { a: getLexicon('django') })).toBeNull()
    expect(slotProblem(p, b, getLexicon('cat-language')!, { a: getLexicon('django') })).not.toBeNull()
  })

  it('builds readable sentences', () => {
    const p = getPattern('arch-via')!
    expect(
      buildSentence(p, { a: getLexicon('frontend'), b: getLexicon('backend'), c: getLexicon('api') }),
    ).toBe('The frontend communicates with the backend via an API.')
    expect(buildSentence(getPattern('arch-stores')!, {})).toBe('[backend] stores [data] in [storage].')
  })

  it('every lexicon id is unique', () => {
    expect(new Set(lexicon.map((l) => l.id)).size).toBe(lexicon.length)
  })
})

describe('evaluation and progress', () => {
  it('accepts authored alternative orders only', () => {
    expect(isOrderAccepted(['a', 'b'], [['b', 'a'], ['a', 'b']])).toBe(true)
    expect(isOrderAccepted(['a'], [['a', 'b']])).toBe(false)
  })

  it('discards unreadable or old-version progress', () => {
    expect(parseProgress('not json')).toEqual(emptyProgress())
    expect(parseProgress(JSON.stringify({ version: 0 }))).toEqual(emptyProgress())
    expect(parseProgress(JSON.stringify({ version: 1, completedConcepts: ['api'] })).completedConcepts).toEqual(['api'])
  })
})

describe('AI clinic content', () => {
  it('has well-formed missions for every role', async () => {
    const { clinic, getConcept } = await import('../content')
    const today = new Date().toISOString().slice(0, 7)
    const ids = new Set<string>()
    for (const r of clinic.roles) expect(clinic.missions.some((m) => m.role === r.id), `role ${r.id} has missions`).toBe(true)
    for (const m of clinic.missions) {
      const where = `clinic mission ${m.id}`
      expect(ids.has(m.id), `${where}: unique id`).toBe(false)
      ids.add(m.id)
      expect(clinic.roles.map((r) => r.id), where).toContain(m.role)
      expect(Object.keys(clinic.buckets), where).toContain(m.verdict.bucket)
      expect(m.verdict.reviewBy > m.verdict.checkedOn, `${where}: reviewBy after checkedOn`).toBe(true)
      if (m.verdict.reviewBy < today) console.warn(`${where} is past its review date (${m.verdict.reviewBy})`)
      expect(m.slots.map((x) => x.id), where).toEqual(['who', 'situation', 'context', 'request'])
      for (const slot of m.slots) {
        expect(slot.options, `${where}/${slot.id}`).toHaveLength(2)
        expect(slot.options.filter((o) => !o.wrong), `${where}/${slot.id}: one right answer`).toHaveLength(1)
      }
      expect(m.moves, where).toHaveLength(4)
      expect(m.moves.filter((mv) => mv.correct && mv.reply), `${where}: two correct moves`).toHaveLength(2)
      expect(m.answers.length, where).toBeGreaterThanOrEqual(2)
      for (const a of m.answers) expect(m.drafts[a.id], `${where}: draft for ${a.id}`).toBeTruthy()
      expect(m.phrase, where).toBeTruthy()
      expect(getConcept(m.conceptId), `${where}: concept ${m.conceptId}`).toBeTruthy()
    }
  })
})
