import { useState } from 'react'
import { getConcept, getPattern } from '../../content'
import type {
  BuilderExercise,
  ComposeExercise,
  ExpandExercise,
  FlashcardExercise,
  OrderExercise,
  TranslateExercise,
} from '../../content/types'
import { isOrderAccepted } from '../../lib/evaluate'
import { recordAttempt, updateProgress, useProgress } from '../../lib/progress'
import { SentenceBuilder } from '../SentenceBuilder'
import { VisualDiagram } from '../VisualDiagram'
import { Feedback, SessionTextArea } from '../ui'

export function FlashcardView({ ex }: { ex: FlashcardExercise }) {
  return <Flashcards conceptIds={ex.conceptIds} />
}

/** Term first; flip to see definition, analogy, example and diagram. Optional self-rating feeds recall. */
export function Flashcards({ conceptIds, rate = false }: { conceptIds: string[]; rate?: boolean }) {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const progress = useProgress()
  const c = getConcept(conceptIds[i])!
  const go = (d: number) => {
    setI((i + d + conceptIds.length) % conceptIds.length)
    setFlipped(false)
  }
  const rateAs = (v: 'yes' | 'partly' | 'no') => {
    updateProgress((p) => ({ ...p, recall: { ...p.recall, [c.id]: v } }))
    go(1)
  }
  return (
    <div className="flashcards">
      <p className="counter">Card {i + 1} of {conceptIds.length}</p>
      <div className={`flashcard ${flipped ? 'is-flipped' : ''}`} aria-live="polite">
        {!flipped ? (
          <div className="flashcard-front">
            <p className="flashcard-term">{c.term}</p>
          </div>
        ) : (
          <div className="flashcard-back">
            <p className="flashcard-term-small">{c.term}</p>
            <p><strong>Definition.</strong> {c.definition}</p>
            <p><strong>Analogy.</strong> {c.analogy}</p>
            <p><strong>Example.</strong> {c.example}</p>
            <VisualDiagram nodes={c.diagram.nodes} edges={c.diagram.edges} alt={c.diagram.alt} />
          </div>
        )}
      </div>
      <div className="row">
        <button type="button" className="btn btn-quiet" onClick={() => go(-1)}>← Back</button>
        <button type="button" className="btn" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped}>
          {flipped ? 'Show term' : 'Flip card'}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => go(1)}>Next →</button>
      </div>
      {rate && flipped && (
        <div className="row" role="group" aria-label="How well did you recall it?">
          <span className="muted">Did you recall it?</span>
          {(['yes', 'partly', 'no'] as const).map((v) => (
            <button key={v} type="button" className={`btn btn-small ${progress.recall[c.id] === v ? 'is-on' : ''}`} onClick={() => rateAs(v)}>
              {v === 'yes' ? 'Yes' : v === 'partly' ? 'Partly' : 'Not yet'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function BuilderView({ ex }: { ex: BuilderExercise }) {
  return <SentenceBuilder pattern={getPattern(ex.patternId)!} followUp={ex.followUp} />
}

export function OrderView({ ex }: { ex: OrderExercise }) {
  const [order, setOrder] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [ext, setExt] = useState('')
  const [showExt, setShowExt] = useState(false)
  const text = (id: string) => ex.fragments.find((f) => f.id === id)!.text
  const ok = isOrderAccepted(order, ex.accepted)
  const move = (idx: number, d: number) => {
    const next = [...order]
    const j = idx + d
    if (j < 0 || j >= next.length) return
    ;[next[idx], next[j]] = [next[j], next[idx]]
    setOrder(next)
    setChecked(false)
  }
  return (
    <div className="stack">
      <div className="chips" role="group" aria-label="Fragments to place">
        {ex.fragments.filter((f) => !order.includes(f.id)).map((f) => (
          <button key={f.id} type="button" className="chip" onClick={() => { setOrder([...order, f.id]); setChecked(false) }}>
            {f.text}
          </button>
        ))}
        {order.length === ex.fragments.length && <span className="muted">All fragments placed.</span>}
      </div>
      <ol className="order-list" aria-label="Your sentence">
        {order.map((id, idx) => (
          <li key={id} className="order-item">
            <span>{text(id)}</span>
            <span className="order-actions">
              <button type="button" className="icon-btn" aria-label={`Move “${text(id)}” earlier`} onClick={() => move(idx, -1)} disabled={idx === 0}>↑</button>
              <button type="button" className="icon-btn" aria-label={`Move “${text(id)}” later`} onClick={() => move(idx, 1)} disabled={idx === order.length - 1}>↓</button>
              <button type="button" className="icon-btn" aria-label={`Remove “${text(id)}”`} onClick={() => { setOrder(order.filter((o) => o !== id)); setChecked(false) }}>✕</button>
            </span>
          </li>
        ))}
      </ol>
      <p className="built-sentence">{order.length ? order.map(text).join(' ') + (order.length === ex.fragments.length ? '.' : ' …') : 'Tap fragments above to start.'}</p>
      <div className="row">
        <button type="button" className="btn" disabled={order.length !== ex.fragments.length} onClick={() => { setChecked(true); recordAttempt(ex.id, ok) }}>Check</button>
        <button type="button" className="btn btn-quiet" onClick={() => { setOrder([]); setChecked(false) }}>Reset</button>
      </div>
      {checked && <Feedback tone={ok ? 'correct' : 'retry'}>{ok ? ex.explanation : 'Who communicates with whom? Start with the part the user sees.'}</Feedback>}
      {checked && ok && (
        <div className="panel">
          <SessionTextArea label={ex.extension.prompt} value={ext} onChange={setExt} />
          <button type="button" className="btn btn-quiet" aria-expanded={showExt} onClick={() => setShowExt((v) => !v)}>
            {showExt ? 'Hide example' : 'Compare with an example'}
          </button>
          {showExt && ex.extension.examples.map((e) => <p key={e} className="model-answer">{e}</p>)}
        </div>
      )}
    </div>
  )
}

/** Free composition: word bank inserts words; example answers to compare against. Not auto-graded. */
export function ComposeView({ ex }: { ex: ComposeExercise }) {
  const [text, setText] = useState('')
  const [para, setPara] = useState('')
  const [reveal, setReveal] = useState(false)
  const used = ex.wordBank.filter((w) => text.toLowerCase().includes(w.toLowerCase().replace(' …', '')))
  return (
    <div className="stack">
      <p>{ex.prompt}</p>
      <div className="chips" role="group" aria-label="Word bank: activate a word to add it">
        {ex.wordBank.map((w) => (
          <button
            key={w}
            type="button"
            className={`chip ${used.includes(w) ? 'is-used' : ''}`}
            onClick={() => setText((t) => (t && !t.endsWith(' ') ? t + ' ' : t) + w.replace(' …', ''))}
          >
            {w}
          </button>
        ))}
      </div>
      <SessionTextArea label="Your sentences" value={text} onChange={setText} rows={4} />
      {ex.minWords && (
        <p className="muted" aria-live="polite">
          Word-bank words used: {used.length}{ex.minWords ? ` (aim for ${ex.minWords} or more)` : ''}
        </p>
      )}
      {ex.paraphrase && <SessionTextArea label="The same idea in everyday English" value={para} onChange={setPara} rows={3} />}
      <button type="button" className="btn btn-quiet" aria-expanded={reveal} onClick={() => setReveal((r) => !r)}>
        {reveal ? 'Hide examples' : 'Compare with examples'}
      </button>
      {reveal && (
        <div className="panel">
          {ex.examples.map((e) => <p key={e} className="model-answer">{e}</p>)}
        </div>
      )}
    </div>
  )
}

export function ExpandView({ ex }: { ex: ExpandExercise }) {
  const [on, setOn] = useState<string[]>([])
  const [scenario, setScenario] = useState<string>()
  const [checked, setChecked] = useState(false)
  const active = ex.clauses.filter((c) => on.includes(c.id))
  const sentence = (() => {
    if (!active.length) return `${ex.base}.`
    const deploy = active.find((c) => c.id === 'deploy')
    const rest = active.filter((c) => c.id !== 'deploy').map((c) => c.text)
    let s = ex.base
    if (rest.length) s += ' ' + (rest.length === 1 ? rest[0] : rest.slice(0, -1).join(', ') + ' and ' + rest[rest.length - 1])
    if (deploy) s += (rest.length ? ', ' : ' ') + deploy.text
    return s + '.'
  })()
  const sc = ex.scenarios.find((s) => s.id === scenario)
  const ok = !!sc && sc.needed.length === on.length && sc.needed.every((n) => on.includes(n))
  return (
    <div className="stack">
      <fieldset className="question">
        <legend>Pick a project (optional)</legend>
        <div className="options">
          {ex.scenarios.map((s) => (
            <label key={s.id} className="option">
              <input type="radio" name={`${ex.id}-scenario`} checked={scenario === s.id} onChange={() => { setScenario(s.id); setChecked(false) }} />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="expand-toggles" role="group" aria-label="Parts of the project">
        {ex.clauses.map((c) => (
          <label key={c.id} className="check expand-toggle">
            <input
              type="checkbox"
              checked={on.includes(c.id)}
              onChange={() => {
                setOn(on.includes(c.id) ? on.filter((x) => x !== c.id) : [...on, c.id])
                setChecked(false)
              }}
            />
            <span><strong>{c.label}</strong> <span className="muted">— {c.neededWhen}</span></span>
          </label>
        ))}
      </div>
      <p className="built-sentence" aria-live="polite">{sentence}</p>
      {sc && (
        <div className="row">
          <button type="button" className="btn" onClick={() => { setChecked(true); recordAttempt(`${ex.id}:${sc.id}`, ok) }}>Check for this project</button>
        </div>
      )}
      {checked && sc && (
        <Feedback tone={ok ? 'correct' : 'retry'}>
          {ok ? sc.explanation : `Not quite the minimum. ${sc.explanation}`}
        </Feedback>
      )}
    </div>
  )
}

export function TranslateView({ ex }: { ex: TranslateExercise }) {
  return (
    <div className="stack">
      {ex.pairs.map((p) => (
        <TranslatePair key={p.id} pair={p} />
      ))}
    </div>
  )
}

function TranslatePair({ pair }: { pair: TranslateExercise['pairs'][number] }) {
  const [text, setText] = useState('')
  const [reveal, setReveal] = useState(false)
  const label = pair.direction === 'toTechnical' ? 'Everyday → technical' : 'Technical → everyday'
  return (
    <div className="panel">
      <p><span className="tag">{label}</span> “{pair.source}”</p>
      <SessionTextArea label="Your translation" value={text} onChange={setText} rows={2} />
      <button type="button" className="btn btn-quiet" aria-expanded={reveal} onClick={() => setReveal((r) => !r)}>
        {reveal ? 'Hide example' : 'Compare with an example'}
      </button>
      {reveal && pair.examples.map((e) => <p key={e} className="model-answer">{e}</p>)}
    </div>
  )
}

