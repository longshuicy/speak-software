import { useState } from 'react'
import { Link } from 'react-router-dom'
import { topics } from '../content'
import { Progress, topicDone } from '../components/Layout'
import { resetProgress, useProgress } from '../lib/progress'
import { Icon, type IconName } from '../components/Icon'
import { ConfirmDialog } from '../components/ui'

/** How a session divides, as relative weights. Any total duration works; only the proportions matter. */
const split = [
  { weight: 8, label: 'Technology', cls: 'seg-t1', href: '/topic/tech/1' },
  { weight: 8, label: 'AI', cls: 'seg-t2', href: '/topic/ai/1' },
  { weight: 8, label: 'Architecture', cls: 'seg-t3', href: '/topic/arch/1' },
  { weight: 8, label: 'Deployment', cls: 'seg-t4', href: '/topic/deploy/1' },
  { weight: 13, label: 'Mixed practice', cls: 'seg-practice', href: '/practice' },
  { weight: 15, label: 'Conversation', cls: 'seg-converse', href: '/converse' },
]
const TOTAL = split.reduce((n, s) => n + s.weight, 0)
const pct = (w: number) => Math.round((w / TOTAL) * 100)

const steps: [IconName, string, string][] = [
  ['see', 'See', 'Diagram, analogy, example'],
  ['connect', 'Connect', 'How the four fit together'],
  ['grammar', 'Build', 'Sentences from typed slots'],
  ['practice', 'Practise', 'Instant feedback, retry freely'],
]

function arc(from: number, to: number, r: number) {
  const pt = (f: number) => {
    const a = f * Math.PI * 2 - Math.PI / 2
    return `${100 + Math.cos(a) * r} ${100 + Math.sin(a) * r}`
  }
  return `M ${pt(from)} A ${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${pt(to)}`
}

function SplitDonut() {
  const segs = split.map((s, i) => {
    const before = split.slice(0, i).reduce((n, x) => n + x.weight, 0)
    return { ...s, from: before / TOTAL, to: (before + s.weight) / TOTAL }
  })
  const gap = 0.004
  return (
    <div className="hour">
      <svg className="hour-clock" viewBox="0 0 200 200" role="img" aria-label={split.map((s) => `${s.label} ${pct(s.weight)}%`).join(', ')}>
        {segs.map((s) => (
          <path key={s.label} d={arc(s.from + gap, s.to - gap, 72)} className={`hour-seg ${s.cls}`} />
        ))}
      </svg>
      <ol className="hour-legend">
        {split.map((s) => (
          <li key={s.label}>
            <Link to={s.href}>
              <span className={`hour-swatch ${s.cls}`} aria-hidden="true" />
              <span className="hour-label">{s.label}</span>
              <span className="hour-min">{pct(s.weight)}%</span>
            </Link>
          </li>
        ))}
        <li className="hour-later">
          <Link to="/clinic">
            <span className="hour-swatch seg-later" aria-hidden="true" />
            <span className="hour-label">AI clinic</span>
            <span className="hour-min">after</span>
          </Link>
        </li>
        <li className="hour-later">
          <Link to="/homework">
            <span className="hour-swatch seg-later" aria-hidden="true" />
            <span className="hour-label">Take-home</span>
            <span className="hour-min">after</span>
          </Link>
        </li>
      </ol>
    </div>
  )
}

export function Home() {
  const progress = useProgress()
  const [confirmReset, setConfirmReset] = useState(false)
  const resume = progress.lastRoute && progress.lastRoute !== '/' ? progress.lastRoute : null
  return (
    <div className="page">
      <p className="eyebrow">A technical language workshop</p>
      <h1 className="display">Speak Software</h1>
      <p className="lede">
        You don't need to learn a programming language. You need to learn the language of programming:
        enough words, patterns and questions to follow a technical conversation with developers or an AI assistant.
      </p>
      <p className="lede-small">
        With AI, more people than ever take part in building and running technology, and can do far more on their own.
        Knowing the vocabulary is what lets you ask for the right thing and judge what comes back.
      </p>
      <div className="row">
        <Link className="btn btn-large" to={resume ?? '/topic/tech/1'}>{resume ? 'Resume where you left off' : 'Start the workshop'}</Link>
        {resume && <Link className="btn btn-quiet" to="/topic/tech/1">Start from the beginning</Link>}
      </div>

      <h2 className="section-title">Four topics, four concepts each</h2>
      <ul className="tiles">
        {topics.map((t) => (
          <li key={t.id}>
            <Link to={`/topic/${t.id}/1`} className="tile">
              <span className="tile-num">Topic {t.number}</span>
              <span className="tile-title">{t.title}</span>
              <span className="tile-goal">{t.goal}</span>
              <span className="tile-foot">
                <span />
                <Progress value={topicDone(t.id, progress.completedConcepts)} max={4} label={`${t.title} concepts seen`} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="section-title">Then put it to work</h2>
      <Link to="/clinic" className="tile feature-tile">
        <span className="flow-icon"><Icon name="clinic" size={24} /></span>
        <span className="feature-body">
          <span className="tile-num">New · AI clinic</span>
          <span className="tile-title">Speak to AI about your own work</span>
          <span className="tile-goal">
            Pick your role and walk through a typical Monday: see what AI can do, what it can help with and what to keep yours,
            then build a full request instead of typing search keywords.
          </span>
        </span>
        <span className="feature-cta" aria-hidden="true">Open the clinic →</span>
      </Link>

      <h2 className="section-title">How time is split</h2>
      <SplitDonut />

      <h2 className="section-title">Every topic</h2>
      <ol className="flow">
        {steps.map(([icon, title, body]) => (
          <li key={title}>
            <span className="flow-icon"><Icon name={icon} size={24} /></span>
            <strong>{title}</strong>
            <span className="flow-body">{body}</span>
          </li>
        ))}
      </ol>

      <div className="reset">
        <button type="button" className="link-btn reset-link" onClick={() => setConfirmReset(true)}>Reset progress</button>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title="Reset progress?"
        body="This clears everything saved in this browser. It can't be undone."
        confirmLabel="Reset"
        onConfirm={resetProgress}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}
