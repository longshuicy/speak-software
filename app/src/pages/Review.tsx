import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { concepts, topics } from '../content'
import { Flashcards } from '../components/exercises/interactive'
import { Feedback } from '../components/ui'
import { ExitReflection } from './Converse'
import { updateProgress, useProgress } from '../lib/progress'

/** Deterministic shuffle so options stay stable between renders. */
function seeded<T>(list: T[], seed: number) {
  const out = [...list]
  let s = seed
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function Review() {
  const [tab, setTab] = useState<'recognize' | 'recall' | 'exit'>('recognize')
  const progress = useProgress()
  const recognized = concepts.filter((c) => progress.recognition[c.id]).length
  const recalled = concepts.filter((c) => progress.recall[c.id] === 'yes').length
  return (
    <div className="page">
      <h1>Review</h1>

      <dl className="stats">
        <div><dt>Recognized</dt><dd>{recognized} <span>/ 16</span></dd></div>
        <div><dt>Recalled</dt><dd>{recalled} <span>/ 16</span></dd></div>
      </dl>

      <div className="segmented" role="group" aria-label="Review mode">
        <button type="button" aria-pressed={tab === 'recognize'} onClick={() => setTab('recognize')}>Recognize</button>
        <button type="button" aria-pressed={tab === 'recall'} onClick={() => setTab('recall')}>Recall</button>
        <button type="button" aria-pressed={tab === 'exit'} onClick={() => setTab('exit')}>Exit check</button>
      </div>

      {tab === 'recognize' && <RecognitionQuiz />}
      {tab === 'recall' && (
        <section className="stack" aria-label="Recall">
          <Flashcards conceptIds={seeded(concepts.map((c) => c.id), 7)} rate />
        </section>
      )}
      {tab === 'exit' && (
        <>
          <ExitReflection />
          <p><Link to="/reference">Reference →</Link></p>
        </>
      )}
    </div>
  )
}

function RecognitionQuiz() {
  const progress = useProgress()
  const order = useMemo(() => seeded(concepts, 42), [])
  const [i, setI] = useState(0)
  const [choice, setChoice] = useState<string>()
  const [checked, setChecked] = useState(false)
  const [showRef, setShowRef] = useState(false)
  const c = order[i]
  const options = useMemo(() => {
    const sameTopic = concepts.filter((x) => x.topicId === c.topicId && x.id !== c.id)
    return seeded([c, ...sameTopic.slice(0, 3)], i + 3)
  }, [c, i])
  const ok = choice === c.id
  const check = () => {
    setChecked(true)
    if (ok) updateProgress((p) => ({ ...p, recognition: { ...p.recognition, [c.id]: true } }))
  }
  const go = (d: number) => {
    setI((i + d + order.length) % order.length)
    setChoice(undefined)
    setChecked(false)
  }
  return (
    <section className="stack" aria-label="Recognition quiz">
      <fieldset className="question">
        <legend>
          <span className="muted small">Question {i + 1} of 16 · {progress.recognition[c.id] ? 'already recognized' : 'not yet recognized'}</span>
          <br />
          Which term matches: “{c.definition}”
        </legend>
        <div className="options">
          {options.map((o) => (
            <label key={o.id} className={`option ${checked && choice === o.id ? (ok ? 'is-correct' : 'is-wrong') : ''}`}>
              <input type="radio" name={`rec-${c.id}`} checked={choice === o.id} onChange={() => { setChoice(o.id); setChecked(false) }} />
              <span>{o.term}</span>
            </label>
          ))}
        </div>
        <div className="row">
          <button type="button" className="btn" disabled={!choice} onClick={check}>Check</button>
          <button type="button" className="btn btn-quiet" onClick={() => go(-1)}>← Previous</button>
          <button type="button" className="btn btn-quiet" onClick={() => go(1)}>Next →</button>
        </div>
        {checked && (
          <Feedback tone={ok ? 'correct' : 'retry'}>
            {ok ? `${c.term}. Example: ${c.example}` : 'Try another option. Look at the kind of thing the definition describes.'}
          </Feedback>
        )}
      </fieldset>
      <button type="button" className="btn btn-quiet" aria-expanded={showRef} onClick={() => setShowRef((s) => !s)}>
        {showRef ? 'Hide reference' : 'Reveal reference'}
      </button>
      {showRef && (
        <div className="panel">
          {topics.map((t) => (
            <dl key={t.id} className="glossary">
              {concepts.filter((x) => x.topicId === t.id).map((x) => (
                <div key={x.id}><dt>{x.term}</dt><dd>{x.definition}</dd></div>
              ))}
            </dl>
          ))}
        </div>
      )}
    </section>
  )
}
