import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dialogue } from '../content'
import { ChoiceQuestion, Feedback, SessionTextArea } from '../components/ui'
import { markStep, recordAttempt, useProgress } from '../lib/progress'

export function Converse() {
  return (
    <div className="page">
      <h1>Conversation</h1>
      <GuidedDialogue />
      <OpenEnded />
      <AiReply />
      <Survival />
      <ExitReflection />
      <nav className="pager" aria-label="Next">
        <span />
        <Link className="btn" to="/homework">Take-home challenge →</Link>
      </nav>
    </div>
  )
}

function GuidedDialogue() {
  const { guided } = dialogue
  const [turnId, setTurnId] = useState(guided.startId)
  const [history, setHistory] = useState<{ speaker: string; text: string }[]>([])
  const [picked, setPicked] = useState<string>()
  const [finished, setFinished] = useState(false)
  const turn = guided.turns.find((t) => t.id === turnId)!
  const choice = turn.choices.find((c) => c.id === picked)

  const pick = (id: string) => {
    setPicked(id)
    const c = turn.choices.find((x) => x.id === id)!
    recordAttempt(`dialogue:${turn.id}`, c.accepted)
  }
  const advance = () => {
    if (!choice?.accepted) return
    const nextHistory = [...history, { speaker: turn.speaker, text: turn.message }, { speaker: 'You', text: choice.text }]
    setHistory(nextHistory)
    setPicked(undefined)
    if (turn.nextId) setTurnId(turn.nextId)
    else {
      setFinished(true)
      markStep('converse:guided')
    }
  }
  const restart = () => {
    setTurnId(guided.startId)
    setHistory([])
    setPicked(undefined)
    setFinished(false)
  }
  const turnNumber = guided.turns.findIndex((t) => t.id === turnId) + 1

  return (
    <section className="stack" aria-labelledby="guided-h">
      <h2 id="guided-h">Guided dialogue</h2>
      <p>{guided.intro}</p>
      <ol className="chat" aria-label="Conversation so far">
        {history.map((h, i) => (
          <li key={i} className={`bubble ${h.speaker === 'You' ? 'bubble-you' : 'bubble-dev'}`}>
            <span className="bubble-speaker">{h.speaker}</span>
            {h.text}
          </li>
        ))}
        {!finished && (
          <li className="bubble bubble-dev">
            <span className="bubble-speaker">{turn.speaker} · turn {turnNumber} of {guided.turns.length}</span>
            “{turn.message}”
          </li>
        )}
      </ol>
      {!finished ? (
        <fieldset className="question">
          <legend>How do you reply?</legend>
          <div className="options">
            {turn.choices.map((c) => (
              <label key={c.id} className={`option ${picked === c.id ? (c.accepted ? 'is-correct' : 'is-wrong') : ''}`}>
                <input type="radio" name={`turn-${turn.id}`} checked={picked === c.id} onChange={() => pick(c.id)} />
                <span>{c.id.toUpperCase()}. {c.text}</span>
              </label>
            ))}
          </div>
          {choice && <Feedback tone={choice.accepted ? 'correct' : 'retry'}>{choice.feedback}</Feedback>}
          {choice?.accepted && (
            <button type="button" className="btn" onClick={advance}>
              {turn.nextId ? 'Send reply and continue' : 'Send reply and finish'}
            </button>
          )}
        </fieldset>
      ) : (
        <Feedback tone="correct">
          You followed a four-step planning conversation: frontend-only, shared storage, an API with a database, and the difference between a repository and a deployment.
        </Feedback>
      )}
      {(history.length > 0 || finished) && (
        <button type="button" className="link-btn" onClick={restart}>Restart the dialogue</button>
      )}
    </section>
  )
}

function OpenEnded() {
  const { openEnded } = dialogue
  const [reply, setReply] = useState('')
  const [reveal, setReveal] = useState(false)
  return (
    <section className="stack" aria-labelledby="open-h">
      <h2 id="open-h">Open-ended role-play</h2>
      <div className="bubble bubble-dev bubble-solo">
        <span className="bubble-speaker">Developer</span>“{openEnded.scenario}”
      </div>
      <SessionTextArea label="Paraphrase the proposal and ask two follow-up questions" value={reply} onChange={setReply} rows={5} />
      <button type="button" className="btn btn-quiet" aria-expanded={reveal} onClick={() => setReveal((r) => !r)}>
        {reveal ? 'Hide possible questions' : 'Reveal possible questions'}
      </button>
      {reveal && (
        <ul className="example-list">
          {openEnded.exampleQuestions.map((q) => <li key={q}>{q}</li>)}
        </ul>
      )}
      <details className="hint">
        <summary>Partner role-play instructions</summary>
        <ol>{openEnded.partnerInstructions.map((s) => <li key={s}>{s}</li>)}</ol>
      </details>
    </section>
  )
}

function AiReply() {
  const { aiReply } = dialogue
  const [reply, setReply] = useState('')
  const [reveal, setReveal] = useState(false)
  return (
    <section className="stack" aria-labelledby="ai-h">
      <h2 id="ai-h">Read an AI reply</h2>
      <div className="bubble bubble-ai bubble-solo">
        <span className="bubble-speaker">AI coding assistant</span>“{aiReply.message}”
      </div>
      {aiReply.questions.map((q) => <ChoiceQuestion key={q.id} q={q} attemptKey={`ai-reply:${q.id}`} />)}
      <SessionTextArea label="What would you say back?" value={reply} onChange={setReply} rows={3} />
      <button type="button" className="btn btn-quiet" aria-expanded={reveal} onClick={() => setReveal((r) => !r)}>
        {reveal ? 'Hide example replies' : 'Compare with example replies'}
      </button>
      {reveal && <ul className="example-list">{aiReply.replyExamples.map((e) => <li key={e}>{e}</li>)}</ul>}
    </section>
  )
}

function Survival() {
  return (
    <section className="stack" aria-labelledby="survival-h">
      <h2 id="survival-h">Survival expressions</h2>
      <dl className="survival">
        {dialogue.survival.map((s) => (
          <div key={s.phrase}>
            <dt>{s.situation}</dt>
            <dd>“{s.phrase}”</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function ExitReflection() {
  const [values, setValues] = useState<Record<string, string>>({})
  const progress = useProgress()
  const done = progress.visitedSteps.includes('converse:exit')
  return (
    <section className="stack" aria-labelledby="exit-h">
      <h2 id="exit-h">Exit reflection</h2>
      {dialogue.exit.map((f) => (
        <SessionTextArea
          key={f.id}
          label={f.label}
          value={values[f.id] ?? ''}
          placeholder={f.placeholder}
          onChange={(v) => setValues({ ...values, [f.id]: v })}
          rows={2}
        />
      ))}
      <div className="row">
        <button type="button" className="btn" onClick={() => markStep('converse:exit')} disabled={done}>
          {done ? 'Reflection marked complete' : 'Mark reflection complete'}
        </button>
      </div>
    </section>
  )
}
