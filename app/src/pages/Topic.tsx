import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { TOPIC_STEPS, conceptsForTopic, getConnections, getPattern, getTopic, topics, type TopicStep } from '../content'
import { ConceptCard } from '../components/ConceptCard'
import { ConnectionMap, Contrasts } from '../components/ConnectionMap'
import { SentenceBuilder } from '../components/SentenceBuilder'
import { ExerciseCard } from '../components/exercises/ExerciseView'
import { SessionTextArea } from '../components/ui'
import { Icon, type IconName } from '../components/Icon'
import { markConcept, markStep, useProgress } from '../lib/progress'

const STEP_LABELS: Record<TopicStep, string> = {
  '1': '1', '2': '2', '3': '3', '4': '4', connect: 'Connect', grammar: 'Grammar', practice: 'Practice',
}
const ACTIVITIES = ['connect', 'grammar', 'practice'] as const
const ACTIVITY_ICON: Record<(typeof ACTIVITIES)[number], IconName> = { connect: 'connect', grammar: 'grammar', practice: 'practice' }

function StepBanner({ icon, title, id }: { icon: IconName; title: string; id: string }) {
  return (
    <header className="step-banner">
      <span className="step-banner-icon"><Icon name={icon} size={28} /></span>
      <h2 id={id}>{title}</h2>
    </header>
  )
}

export function TopicPage() {
  const { topicId = '', step = '1' } = useParams()
  const topic = getTopic(topicId)
  if (!topic || !TOPIC_STEPS.includes(step as TopicStep)) return <Navigate to="/" replace />
  return <TopicStepView key={`${topicId}-${step}`} topicId={topicId} step={step as TopicStep} />
}

function TopicStepView({ topicId, step }: { topicId: string; step: TopicStep }) {
  const topic = getTopic(topicId)!
  const concepts = conceptsForTopic(topicId)
  const idx = TOPIC_STEPS.indexOf(step)
  const prev = idx > 0 ? TOPIC_STEPS[idx - 1] : null
  const next = idx < TOPIC_STEPS.length - 1 ? TOPIC_STEPS[idx + 1] : null
  const nextTopic = topics.find((t) => t.number === topic.number + 1)
  const conceptNumber = /^[1-4]$/.test(step) ? Number(step) : 0
  const introducedIds = topics
    .filter((t) => t.number < topic.number)
    .flatMap((t) => t.conceptIds)
    .concat(concepts.slice(0, conceptNumber || 4).map((c) => c.id))

  const currentConceptId = conceptNumber ? concepts[conceptNumber - 1].id : null
  const seen = useProgress().completedConcepts
  useEffect(() => {
    if (currentConceptId) markConcept(currentConceptId)
    markStep(`${topicId}:${step}`)
  }, [currentConceptId, step, topicId])

  return (
    <div className="page">
      <header className="topic-head">
        <p className="eyebrow">Topic {topic.number}</p>
        <h1>{topic.title}</h1>
        <p className="lede-small">{topic.goal}</p>
        <nav className="stepper" aria-label={`${topic.title} steps`}>
          <span className="stepper-concepts">
            {concepts.map((c, i) => {
              const s = String(i + 1) as TopicStep
              return (
                <Link key={s} to={`/topic/${topicId}/${s}`} data-tip={c.term} className={`stepper-dot ${s === step ? 'is-current' : ''} ${seen.includes(c.id) ? 'is-seen' : ''}`} aria-current={s === step ? 'step' : undefined}>
                  <span className="visually-hidden">Concept </span>{s}
                </Link>
              )
            })}
          </span>
          <span className="stepper-rule" aria-hidden="true" />
          {ACTIVITIES.map((s) => (
            <Link key={s} to={`/topic/${topicId}/${s}`} className={`stepper-activity is-${s} ${s === step ? 'is-current' : ''}`} aria-current={s === step ? 'step' : undefined}>
              <Icon name={ACTIVITY_ICON[s]} size={20} />
              <span>{STEP_LABELS[s]}</span>
            </Link>
          ))}
        </nav>
      </header>

      <ReferenceDrawer conceptIds={introducedIds} />

      {conceptNumber > 0 && <ConceptCard concept={concepts[conceptNumber - 1]} />}
      {step === 'connect' && <ConnectStep topicId={topicId} />}
      {step === 'grammar' && <GrammarStep topicId={topicId} />}
      {step === 'practice' && (
        <section className="stack" aria-labelledby="practice-h">
          <StepBanner icon="practice" title="Quick practice" id="practice-h" />
          {topic.quickExerciseIds.map((id) => <ExerciseCard key={id} id={id} />)}
        </section>
      )}

      <nav className="pager" aria-label="Step navigation">
        {prev ? <Link className="btn btn-quiet" to={`/topic/${topicId}/${prev}`}>← Back</Link> : <span />}
        {next ? (
          <Link className="btn" to={`/topic/${topicId}/${next}`}>Next: {/^[1-4]$/.test(next) ? concepts[Number(next) - 1].term : STEP_LABELS[next]} →</Link>
        ) : nextTopic ? (
          <Link className="btn" to={`/topic/${nextTopic.id}/1`}>Next topic: {nextTopic.title} →</Link>
        ) : (
          <Link className="btn" to="/practice">Go to mixed practice →</Link>
        )}
      </nav>
    </div>
  )
}

function ConnectStep({ topicId }: { topicId: string }) {
  const data = getConnections(topicId)!
  return (
    <section className="stack" aria-labelledby="connect-h">
      <StepBanner icon="connect" title={`Connect: ${data.title}`} id="connect-h" />
      <ConnectionMap data={data} />
      <h3>Why they are not interchangeable</h3>
      <Contrasts items={data.contrasts} />
    </section>
  )
}

function GrammarStep({ topicId }: { topicId: string }) {
  const topic = getTopic(topicId)!
  const pats = topic.patternIds.map((id) => getPattern(id)!)
  const [active, setActive] = useState(pats[0].id)
  const [own, setOwn] = useState('')
  const pattern = pats.find((p) => p.id === active)!
  const tabsRef = useRef<HTMLDivElement>(null)

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    const j = (i + d + pats.length) % pats.length
    setActive(pats[j].id)
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[j]?.focus()
  }

  return (
    <section className="stack" aria-labelledby="grammar-h">
      <StepBanner icon="grammar" title="Grammar: build a sentence" id="grammar-h" />
      <div className="tabs" role="tablist" aria-label="Sentence patterns" ref={tabsRef}>
        {pats.map((p, i) => (
          <button
            key={p.id}
            role="tab"
            type="button"
            id={`tab-${p.id}`}
            aria-selected={p.id === active}
            aria-controls="pattern-panel"
            tabIndex={p.id === active ? 0 : -1}
            className="tab"
            onClick={() => setActive(p.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="pattern-panel" aria-labelledby={`tab-${active}`} className="panel">
        <SentenceBuilder key={pattern.id} pattern={pattern} />
      </div>

      <h3>Your own sentence</h3>
      <SessionTextArea label="Use at least two concepts" value={own} onChange={setOwn} rows={3} />
    </section>
  )
}

function ReferenceDrawer({ conceptIds }: { conceptIds: string[] }) {
  const ref = useRef<HTMLDialogElement>(null)
  const all = topics.flatMap((t) => conceptsForTopic(t.id)).filter((c) => conceptIds.includes(c.id))
  return (
    <>
      <button type="button" className="btn btn-quiet btn-small drawer-toggle" onClick={() => ref.current?.showModal()}>
        Words so far ({all.length})
      </button>
      <dialog ref={ref} className="drawer" aria-labelledby="drawer-h" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="drawer-inner">
          <header className="drawer-head">
            <h2 id="drawer-h">Words introduced so far</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}>✕</button>
          </header>
          <dl className="glossary">
            {all.map((c) => (
              <div key={c.id}>
                <dt>{c.term}</dt>
                <dd>{c.definition} <span className="muted">e.g. {c.example}</span></dd>
              </div>
            ))}
          </dl>
        </div>
      </dialog>
    </>
  )
}
