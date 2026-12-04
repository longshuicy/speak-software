import { useId, useState } from 'react'
import type {
  CategorizeExercise,
  ChoiceExercise,
  CorrectExercise,
  FillExercise,
  JudgeExercise,
  MatchExercise,
  OddExercise,
  ReadingExercise,
} from '../../content/types'
import { recordAttempt } from '../../lib/progress'
import { ChoiceQuestion, Feedback, SessionTextArea } from '../ui'

export function ChoiceView({ ex }: { ex: ChoiceExercise }) {
  return (
    <div className="stack">
      {ex.questions.map((q) => (
        <ChoiceQuestion key={q.id} q={q} attemptKey={`${ex.id}:${q.id}`} />
      ))}
    </div>
  )
}

export function OddView({ ex }: { ex: OddExercise }) {
  return (
    <div className="stack">
      {ex.sets.map((s, i) => (
        <ChoiceQuestion
          key={s.id}
          attemptKey={`${ex.id}:${s.id}`}
          q={{ ...s, prompt: `Set ${i + 1}: ${s.options.map((o) => o.label).join(' / ')}` }}
        />
      ))}
    </div>
  )
}

export function ReadingView({ ex }: { ex: ReadingExercise }) {
  const [plain, setPlain] = useState('')
  const [tech, setTech] = useState('')
  const [showPlain, setShowPlain] = useState(false)
  const [showTech, setShowTech] = useState(false)
  return (
    <div className="stack">
      <blockquote className="passage">{ex.passage}</blockquote>
      {ex.questions.map((q) => (
        <ChoiceQuestion key={q.id} q={q} attemptKey={`${ex.id}:${q.id}`} />
      ))}
      {ex.translate && (
        <section className="panel" aria-label="Translation">
          <SessionTextArea label={ex.translate.toPlain} value={plain} onChange={setPlain} rows={4} />
          <button type="button" className="btn btn-quiet" onClick={() => setShowPlain((v) => !v)} aria-expanded={showPlain}>
            {showPlain ? 'Hide example' : 'Compare with an example'}
          </button>
          {showPlain && ex.translate.plainExamples.map((e) => <p key={e} className="model-answer">{e}</p>)}
          <SessionTextArea label={ex.translate.toTechnical} value={tech} onChange={setTech} rows={3} />
          <button type="button" className="btn btn-quiet" onClick={() => setShowTech((v) => !v)} aria-expanded={showTech}>
            {showTech ? 'Hide example' : 'Compare with an example'}
          </button>
          {showTech && ex.translate.technicalExamples.map((e) => <p key={e} className="model-answer">{e}</p>)}
        </section>
      )}
    </div>
  )
}

export function CorrectView({ ex }: { ex: CorrectExercise }) {
  return (
    <div className="stack">
      {ex.claims.map((c) => (
        <CorrectClaim key={c.id} exId={ex.id} claim={c} />
      ))}
    </div>
  )
}

function CorrectClaim({ exId, claim }: { exId: string; claim: CorrectExercise['claims'][number] }) {
  const [reveal, setReveal] = useState(false)
  return (
    <div className="claim">
      <p className="claim-text">
        <span className="tag">Claim</span> “{claim.claim}”
      </p>
      <ChoiceQuestion
        attemptKey={`${exId}:${claim.id}`}
        q={{ ...claim, prompt: 'What would be technically accurate?' }}
      />
      <button type="button" className="btn btn-quiet" aria-expanded={reveal} onClick={() => setReveal((r) => !r)}>
        {reveal ? 'Hide model correction' : 'Reveal a model correction'}
      </button>
      {reveal && <p className="model-answer">{claim.modelCorrection}</p>}
    </div>
  )
}

export function CategorizeView({ ex }: { ex: CategorizeExercise }) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const correctCount = ex.items.filter((i) => i.accepted.includes(answers[i.id])).length
  const allAnswered = ex.items.every((i) => answers[i.id])
  const check = () => {
    setChecked(true)
    recordAttempt(ex.id, correctCount === ex.items.length)
  }
  return (
    <div className="stack">
      <div className="categorize">
        {ex.items.map((item) => {
          const id = `${ex.id}-${item.id}`
          const ok = item.accepted.includes(answers[item.id])
          return (
            <div key={item.id} className={`categorize-row ${checked ? (ok ? 'is-correct' : 'is-wrong') : ''}`}>
              <label htmlFor={id} className="categorize-term">{item.label}</label>
              <select
                id={id}
                value={answers[item.id] ?? ''}
                onChange={(e) => {
                  setAnswers({ ...answers, [item.id]: e.target.value })
                  setChecked(false)
                }}
              >
                <option value="">Choose category…</option>
                {ex.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              {checked && (
                <span className="categorize-result">
                  <span className="mark">{ok ? '✓ Correct' : '✗ Not yet'}</span> {ok ? item.explanation : ''}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={check} disabled={!allAnswered}>Check</button>
        <button type="button" className="btn btn-quiet" onClick={() => { setAnswers({}); setChecked(false) }}>Reset</button>
      </div>
      {checked && (
        <Feedback tone={correctCount === ex.items.length ? 'correct' : 'retry'}>
          {correctCount} of {ex.items.length} correct.
          {correctCount < ex.items.length && ' Change the rows marked “Not yet” and check again.'}
        </Feedback>
      )}
    </div>
  )
}

export function MatchView({ ex }: { ex: MatchExercise }) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const correctCount = ex.left.filter((l) => l.accepted.includes(answers[l.id])).length
  return (
    <div className="stack">
      <div className="categorize">
        {ex.left.map((l) => {
          const id = `${ex.id}-${l.id}`
          const ok = l.accepted.includes(answers[l.id])
          return (
            <div key={l.id} className={`categorize-row ${checked ? (ok ? 'is-correct' : 'is-wrong') : ''}`}>
              <label htmlFor={id} className="categorize-term">{l.label}</label>
              <select
                id={id}
                value={answers[l.id] ?? ''}
                onChange={(e) => {
                  setAnswers({ ...answers, [l.id]: e.target.value })
                  setChecked(false)
                }}
              >
                <option value="">Choose…</option>
                {ex.right.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
              {checked && (
                <span className="categorize-result">
                  <span className="mark">{ok ? '✓' : '✗ Not yet'}</span> {ok ? l.explanation : ''}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <div className="row">
        <button
          type="button"
          className="btn"
          disabled={!ex.left.every((l) => answers[l.id])}
          onClick={() => {
            setChecked(true)
            recordAttempt(ex.id, correctCount === ex.left.length)
          }}
        >
          Check
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => { setAnswers({}); setChecked(false) }}>Reset</button>
      </div>
      {checked && (
        <Feedback tone={correctCount === ex.left.length ? 'correct' : 'retry'}>
          {correctCount} of {ex.left.length} natural pairs. {correctCount === ex.left.length && ex.discussion}
        </Feedback>
      )}
    </div>
  )
}

export function FillView({ ex }: { ex: FillExercise }) {
  const blanks = ex.segments.filter((s): s is { blankId: string; accepted: string[] } => typeof s !== 'string')
  const [filled, setFilled] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const nextBlank = blanks.find((b) => !filled[b.blankId])
  const used = new Set(Object.values(filled))
  const allOk = blanks.every((b) => b.accepted.includes(filled[b.blankId]))
  const groupId = useId()
  return (
    <div className="stack">
      <p className="fill-sentence" aria-live="polite">
        {ex.segments.map((s, i) =>
          typeof s === 'string' ? (
            <span key={i}>{s}</span>
          ) : (
            <button
              key={i}
              type="button"
              className={`blank ${filled[s.blankId] ? 'is-filled' : ''} ${checked ? (s.accepted.includes(filled[s.blankId]) ? 'is-correct' : 'is-wrong') : ''}`}
              aria-label={filled[s.blankId] ? `Blank: ${filled[s.blankId]}. Activate to clear.` : 'Empty blank'}
              onClick={() => {
                const next = { ...filled }
                delete next[s.blankId]
                setFilled(next)
                setChecked(false)
              }}
            >
              {filled[s.blankId] ?? '______'}
            </button>
          ),
        )}
      </p>
      <div role="group" aria-labelledby={groupId} className="chips">
        <span id={groupId} className="chips-label">Word bank:</span>
        {ex.wordBank.map((w) => (
          <button
            key={w}
            type="button"
            className="chip"
            disabled={used.has(w) || !nextBlank}
            onClick={() => {
              if (nextBlank) setFilled({ ...filled, [nextBlank.blankId]: w })
              setChecked(false)
            }}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="row">
        <button
          type="button"
          className="btn"
          disabled={!!nextBlank}
          onClick={() => {
            setChecked(true)
            recordAttempt(ex.id, allOk)
          }}
        >
          Check
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => { setFilled({}); setChecked(false) }}>Reset</button>
      </div>
      {checked && <Feedback tone={allOk ? 'correct' : 'retry'}>{allOk ? ex.explanation : 'Tap a highlighted word to clear it, then try a different order.'}</Feedback>}
    </div>
  )
}

const JUDGE_LABELS = { sense: 'Makes sense', error: 'Something is wrong', excessive: 'Possible, but excessive' } as const

export function JudgeView({ ex }: { ex: JudgeExercise }) {
  return (
    <div className="stack">
      {ex.sentences.map((s, i) => (
        <ChoiceQuestion
          key={s.id}
          attemptKey={`${ex.id}:${s.id}`}
          q={{
            id: s.id,
            prompt: `${i + 1}. “${s.text}”`,
            options: (Object.keys(JUDGE_LABELS) as (keyof typeof JUDGE_LABELS)[]).map((k) => ({ id: k, label: JUDGE_LABELS[k] })),
            accepted: s.accepted,
            explanation: s.explanation,
          }}
        />
      ))}
    </div>
  )
}
