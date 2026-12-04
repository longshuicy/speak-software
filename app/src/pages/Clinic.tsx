import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { clinic, conceptsForTopic, getConcept } from '../content'
import type { ClinicMission, ClinicVerdict } from '../content/types'
import { Feedback } from '../components/ui'
import { markStep, useProgress } from '../lib/progress'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return `${MONTHS[m - 1]} ${y}`
}
/** Content past its review month may describe capabilities that have since changed. */
const isStale = (v: ClinicVerdict, now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` > v.reviewBy

export function Clinic() {
  const [roleId, setRoleId] = useState('admin')
  const [openId, setOpenId] = useState<string>()
  const progress = useProgress()
  const missions = clinic.missions.filter((m) => m.role === roleId)
  const open = missions.find((m) => m.id === openId)

  return (
    <div className="page stack">
      <header>
        <p className="eyebrow">AI clinic · prototype</p>
        <h1>Your Monday</h1>
        <p className="lede-small">{clinic.intro}</p>
      </header>

      {open ? (
        <Mission key={open.id} m={open} onBack={() => setOpenId(undefined)} />
      ) : (
        <>
          <div className="chips" role="group" aria-label="Your role">
            {clinic.roles.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`chip ${roleId === r.id ? 'is-on' : ''}`}
                aria-pressed={roleId === r.id}
                disabled={!r.available}
                onClick={() => setRoleId(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <ul className="inbox" aria-label="Inbox">
            {missions.map((m) => {
              const done = progress.visitedSteps.includes(`clinic:${m.id}`)
              return (
                <li key={m.id}>
                  <button type="button" className="inbox-item" onClick={() => setOpenId(m.id)}>
                    <span className="inbox-main">
                      <span className="inbox-from">{m.from}</span>
                      <span className="inbox-subject">{m.subject}</span>
                    </span>
                    <span className="inbox-state">{done ? '✓ Done' : 'Open →'}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <Phrasebook />
        </>
      )}
    </div>
  )
}

type Turn = { who: 'you' | 'ai'; text: string; note?: string; good?: boolean }

/** Concept cards live at /topic/:topicId/:n, where n is the concept's position in its topic. */
const conceptPath = (id: string) => {
  const c = getConcept(id)!
  return `/topic/${c.topicId}/${conceptsForTopic(c.topicId).findIndex((x) => x.id === id) + 1}`
}

type StepState = 'done' | 'active' | 'todo'

function Step({ n, title, state, summary, children }: { n: number; title: string; state: StepState; summary?: ReactNode; children?: ReactNode }) {
  return (
    <li className={`step is-${state}`} aria-current={state === 'active' ? 'step' : undefined}>
      <div className="step-head">
        <span className="step-num" aria-hidden="true">{state === 'done' ? '✓' : n}</span>
        <h3 className="step-title">{title}</h3>
      </div>
      {state === 'done' && summary && <div className="step-summary">{summary}</div>}
      {state === 'active' && <div className="step-body">{children}</div>}
    </li>
  )
}

type PickState = 'right' | 'wrong' | 'on' | 'off'
const MARK: Partial<Record<PickState, string>> = { right: '✓', wrong: '✗' }
const SR: Partial<Record<PickState, string>> = { right: ' (correct)', wrong: ' (not quite)', on: ' (selected)' }

/** One kind of choice everywhere: an even grid of buttons that show right/wrong with a mark, not colour alone. */
function Picks({ options, onPick, label, locked }: {
  options: { id: string; text: string; state?: PickState }[]
  onPick: (id: string) => void
  label: string
  locked?: boolean
}) {
  return (
    <div className="pick-grid" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`pick ${o.state ? `is-${o.state}` : ''}`}
          disabled={locked || o.state === 'wrong' || o.state === 'off'}
          onClick={() => onPick(o.id)}
        >
          {o.state && MARK[o.state] && <span className="pick-mark" aria-hidden="true">{MARK[o.state]}</span>}
          <span>{o.text}</span>
          {o.state && SR[o.state] && <span className="visually-hidden">{SR[o.state]}</span>}
        </button>
      ))}
    </div>
  )
}

function Mission({ m, onBack }: { m: ClinicMission; onBack: () => void }) {
  const [guess, setGuess] = useState<string>()
  const [step, setStep] = useState(1)
  const [slots, setSlots] = useState<Record<string, string>>({})
  const [misses, setMisses] = useState<Record<string, string[]>>({})
  const [lastWrong, setLastWrong] = useState<string>()
  const [turns, setTurns] = useState<Turn[]>([])
  const [moveMisses, setMoveMisses] = useState<string[]>([])
  const [moveNote, setMoveNote] = useState<string>()
  const [answered, setAnswered] = useState(false)
  const [outcome, setOutcome] = useState<string>()
  const [copied, setCopied] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (step < 3) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' })
  }, [turns.length, step])

  const chosen = (slotId: string) => m.slots.find((x) => x.id === slotId)!.options.find((o) => o.id === slots[slotId])
  const activeSlot = m.slots.find((x) => !slots[x.id])
  const sentence = m.slots.map((x) => chosen(x.id)?.text).filter(Boolean).join(' ')
  const movePicked = turns.length > 2

  const chooseSlot = (slotId: string, optionId: string) => {
    const o = m.slots.find((x) => x.id === slotId)!.options.find((x) => x.id === optionId)!
    if (o.wrong) {
      setMisses({ ...misses, [slotId]: [...(misses[slotId] ?? []), optionId] })
      setLastWrong(o.wrong)
      return
    }
    setLastWrong(undefined)
    setSlots({ ...slots, [slotId]: optionId })
  }

  const send = () => {
    setTurns([
      { who: 'you', text: sentence },
      { who: 'ai', text: m.firstReply, note: m.firstNote, good: true },
    ])
    setStep(3)
  }

  const throwBack = (id: string) => {
    const mv = m.moves.find((x) => x.id === id)!
    if (!mv.correct) {
      setMoveMisses((x) => [...x, id])
      setMoveNote(mv.note)
      return
    }
    setMoveNote(undefined)
    setTurns((t) => [...t, { who: 'you', text: mv.phrase }, { who: 'ai', text: mv.reply!, note: mv.note, good: true }])
  }

  const answer = (aid: string) => {
    const a = m.answers.find((x) => x.id === aid)!
    setTurns((t) => [...t, { who: 'you', text: a.text }, { who: 'ai', text: m.drafts[aid], good: true }])
    setAnswered(true)
  }

  const realPrompt = `${sentence} ${m.phrase}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(realPrompt)
      setCopied(true)
    } catch {
      /* the prompt text stays selectable */
    }
  }

  const concept = getConcept(m.conceptId)
  const state = (n: number): StepState => (n < step ? 'done' : n === step ? 'active' : 'todo')
  const guessRight = guess === m.verdict.bucket
  const buckets = Object.keys(clinic.buckets) as (keyof typeof clinic.buckets)[]

  return (
    <article className="stack mission" aria-labelledby="mission-h">
      <button type="button" className="link-btn back-inbox" onClick={onBack}>← Inbox</button>

      <div className="email">
        <p className="email-meta">{m.from}</p>
        <h2 id="mission-h" className="email-subject">{m.subject}</h2>
        <p className="email-body">{m.body}</p>
      </div>

      <ol className="steps">
        <Step
          n={1}
          title="Can AI help with this?"
          state={state(1)}
          summary={<p><strong>{clinic.buckets[m.verdict.bucket]}.</strong> {m.verdict.why}</p>}
        >
          <p className="step-hint">Guess first.</p>
          <Picks
            label="Your guess"
            locked={!!guess}
            options={buckets.map((b) => ({
              id: b,
              text: clinic.buckets[b],
              state: !guess ? undefined : b === m.verdict.bucket ? 'right' : b === guess ? 'wrong' : 'off',
            }))}
            onPick={setGuess}
          />
          {guess && (
            <>
              <Feedback tone={guessRight ? 'correct' : 'retry'}>
                {!guessRight && <>The answer is <strong>{clinic.buckets[m.verdict.bucket]}</strong>. </>}
                {m.verdict.why}
                {m.verdict.volatility !== 'stable' && (
                  <span className="muted"> {isStale(m.verdict) ? `Checked ${monthLabel(m.verdict.checkedOn)}; may have changed.` : `Checked ${monthLabel(m.verdict.checkedOn)}.`}</span>
                )}
              </Feedback>
              <div><button type="button" className="btn" onClick={() => setStep(2)}>Next →</button></div>
            </>
          )}
        </Step>

        <Step n={2} title="Say it as a sentence" state={state(2)} summary={<p className="muted">{clinic.pattern}</p>}>
          <p className="step-hint">Search-speak: <s>{m.searchSpeak}</s>. Translate it into a sentence, one part at a time.</p>
          <p className="sentence-preview" aria-live="polite">
            {m.slots.map((slot) => {
              const o = chosen(slot.id)
              if (o) return <span key={slot.id} className="seg">{o.text} </span>
              return <span key={slot.id} className={`blank-seg ${activeSlot?.id === slot.id ? 'is-active' : ''}`}>{clinic.slotLabels[slot.id]}</span>
            })}
          </p>
          {activeSlot ? (
            <>
              <p className="pick-label">Choose the <strong>{clinic.slotLabels[activeSlot.id].toLowerCase()}</strong>:</p>
              <Picks
                key={activeSlot.id}
                label={clinic.slotLabels[activeSlot.id]}
                options={activeSlot.options.map((o) => ({ id: o.id, text: o.text, state: misses[activeSlot.id]?.includes(o.id) ? 'wrong' : undefined }))}
                onPick={(id) => chooseSlot(activeSlot.id, id)}
              />
              {lastWrong && <Feedback tone="retry">{lastWrong}</Feedback>}
            </>
          ) : (
            <div className="row">
              <button type="button" className="btn" onClick={send}>Send to AI →</button>
              <button type="button" className="link-btn" onClick={() => { setSlots({}); setMisses({}) }}>Start over</button>
            </div>
          )}
        </Step>

        <Step n={3} title="Talk it through" state={state(3)} summary={<p className="muted">Draft ready.</p>}>
          <ol className="chat">
            {turns.map((t, i) => (
              <li key={i} className="chat-turn">
                <div className={`bubble ${t.who === 'you' ? 'bubble-you' : 'bubble-ai'} bubble-pre`}>{t.text}</div>
                {t.note && <p className={`hint-line ${t.good ? 'is-good' : ''}`}>{t.note}</p>}
              </li>
            ))}
          </ol>
          {!movePicked && (
            <>
              <p className="pick-label">{clinic.throwBackIntro}</p>
              <Picks
                label="Survival expressions"
                options={m.moves.map((mv) => ({ id: mv.id, text: `“${mv.phrase}”`, state: moveMisses.includes(mv.id) ? 'wrong' : undefined }))}
                onPick={throwBack}
              />
              {moveNote && <Feedback tone="retry">{moveNote}</Feedback>}
            </>
          )}
          {movePicked && !answered && (
            <>
              <p className="pick-label">Your answer:</p>
              <Picks label="Your answer" options={m.answers.map((a) => ({ id: a.id, text: a.text }))} onPick={answer} />
            </>
          )}
          {answered && (
            <div><button type="button" className="btn" onClick={() => { setStep(4); markStep(`clinic:${m.id}`) }}>Next →</button></div>
          )}
        </Step>

        <Step n={4} title="Keep the phrase, try it for real" state={state(4)}>
          <div className="phrase-card">
            <span className="small">{clinic.phraseLabel}</span>
            <strong>“{m.phrase}”</strong>
          </div>
          <p>{m.conceptNote} {concept && <Link to={conceptPath(concept.id)}>Revisit “{concept.term}” →</Link>}</p>
          <p className="pick-label">{clinic.realTry}</p>
          <pre className="prompt-box">{realPrompt}</pre>
          <div><button type="button" className="btn btn-small" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
          <p className="pick-label">Came back? Did it work?</p>
          <Picks
            label="Did it work?"
            options={clinic.outcomes.map((o) => ({ id: o.id, text: o.label, state: outcome === o.id ? 'on' : undefined }))}
            onPick={setOutcome}
          />
          {outcome && <Feedback tone="info">{clinic.outcomes.find((o) => o.id === outcome)!.feedback}</Feedback>}
          <div><button type="button" className="btn btn-quiet" onClick={onBack}>Back to inbox</button></div>
        </Step>
      </ol>
      <div ref={endRef} />
    </article>
  )
}

export function Phrasebook() {
  return (
    <details className="hint">
      <summary>Phrasebook: survival expressions for AI</summary>
      <dl className="survival">
        {clinic.phrasebook.map((p) => (
          <div key={p.phrase}>
            <dt>{p.situation}</dt>
            <dd>“{p.phrase}”</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
