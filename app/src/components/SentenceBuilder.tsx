import { useId, useMemo, useState } from 'react'
import { getLexicon } from '../content'
import type { LexiconItem, Pattern } from '../content/types'
import { buildSentence, optionsForSlot, slotProblem, slotsOf } from '../lib/evaluate'
import { recordAttempt } from '../lib/progress'
import { VisualDiagram, type FlowNode } from './VisualDiagram'
import { Feedback } from './ui'

/**
 * Slot-based grammar builder. Guided mode only offers words whose role fits the slot;
 * challenge mode offers everything and explains mismatches. The diagram mirrors the chosen words.
 */
export function SentenceBuilder({ pattern, followUp }: { pattern: Pattern; followUp?: string }) {
  const slots = slotsOf(pattern)
  const all = useMemo(() => pattern.options.map((id) => getLexicon(id)!).filter(Boolean), [pattern])
  const [choices, setChoices] = useState<Record<string, LexiconItem | undefined>>({})
  const [challenge, setChallenge] = useState(false)
  const uid = useId()

  const problems = slots
    .map((s) => (choices[s.slotId] ? slotProblem(pattern, s, choices[s.slotId]!, choices) : null))
    .filter((p): p is string => !!p)
  const complete = slots.every((s) => choices[s.slotId])
  const sentence = buildSentence(pattern, choices)

  const choose = (slotId: string, id: string) => {
    const item = id ? getLexicon(id) : undefined
    const next = { ...choices, [slotId]: item }
    // In guided mode, clear dependent slots that no longer fit.
    if (!challenge) {
      for (const s of slots) {
        const v = next[s.slotId]
        if (v && s.slotId !== slotId && slotProblem(pattern, s, v, next)) next[s.slotId] = undefined
      }
    }
    setChoices(next)
    const done = slots.every((s) => next[s.slotId])
    if (done) {
      const ok = slots.every((s) => !slotProblem(pattern, s, next[s.slotId]!, next))
      recordAttempt(`builder:${pattern.id}`, ok)
    }
  }

  const nodes: FlowNode[] = []
  const seen = new Set<string>()
  for (const e of pattern.edges) {
    for (const end of [e.from, e.to]) {
      if (seen.has(end)) continue
      seen.add(end)
      if (end.startsWith('#')) nodes.push({ id: end, label: end.slice(1), focus: true })
      else {
        const slot = slots.find((s) => s.slotId === end)!
        const item = choices[end]
        nodes.push({ id: end, label: item ? item.label.replace(/^(The|the|A|a|An|an) /, '') : `[${slot.label}]` })
      }
    }
  }

  return (
    <div className="builder">
      <div className="builder-mode" role="group" aria-label="Builder mode">
        <label className="switch">
          <input type="checkbox" checked={challenge} onChange={(e) => setChallenge(e.target.checked)} />
          <span>Challenge mode: show every word, including ones that do not fit</span>
        </label>
      </div>
      <div className="slots">
        {pattern.segments.map((seg, i) => {
          if (typeof seg === 'string') return <span key={i} className="slot-literal">{seg}</span>
          const opts = optionsForSlot(pattern, seg, all, choices, challenge)
          const id = `${uid}-${seg.slotId}`
          const value = choices[seg.slotId]?.id ?? ''
          // Size from the words that fit this slot. The width stays fixed when challenge mode adds more words;
          // a longer off-role word is truncated in the closed select but shown in full in the list.
          const sizers = ['choose…', ...optionsForSlot(pattern, seg, all, {}, false).map((o) => o.label)]
          return (
            <span key={i} className="slot">
              <label htmlFor={id} className="slot-label">{seg.label}</label>
              <span className="slot-field">
                <select id={id} value={value} onChange={(e) => choose(seg.slotId, e.target.value)}>
                  <option value="">choose…</option>
                  {opts.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                  {value && !opts.some((o) => o.id === value) && <option value={value}>{choices[seg.slotId]!.label}</option>}
                </select>
                {sizers.map((l) => <span key={l} className="slot-sizer" aria-hidden="true">{l}</span>)}
              </span>
            </span>
          )
        })}
      </div>
      <p className="built-sentence" aria-live="polite">
        <span className="visually-hidden">Your sentence: </span>
        {sentence}
      </p>
      <VisualDiagram
        nodes={nodes}
        edges={pattern.edges}
        alt={`Diagram of your sentence: ${sentence}`}
      />
      {complete && problems.length === 0 && (
        <Feedback tone="correct">Every word fits its role. Role validity is not a guarantee that this is the best design, only that the sentence is meaningful.</Feedback>
      )}
      {problems.length > 0 && (
        <Feedback tone="retry">
          {problems.map((p) => (
            <span key={p} className="block">{p}</span>
          ))}
        </Feedback>
      )}
      <div className="row">
        <button type="button" className="btn btn-quiet" onClick={() => setChoices({})}>Reset</button>
      </div>
      {followUp && <p className="follow-up">{followUp}</p>}
      <details className="hint">
        <summary>Show example sentences</summary>
        <ul>{pattern.examples.map((e) => <li key={e}>{e}</li>)}</ul>
      </details>
    </div>
  )
}
