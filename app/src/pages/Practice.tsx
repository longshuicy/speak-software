import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { bank, getExercise } from '../content'
import { ExerciseCard } from '../components/exercises/ExerciseView'
import { useProgress } from '../lib/progress'

export function Practice() {
  const { exerciseId } = useParams()
  if (exerciseId && getExercise(exerciseId)) return <SingleExercise id={exerciseId} />
  return <PracticeHome />
}

function PracticeHome() {
  const [tab, setTab] = useState<'mixed' | 'bank'>('mixed')
  const progress = useProgress()
  const status = (id: string) => {
    const keys = Object.keys(progress.attempts).filter((k) => k === id || k.startsWith(`${id}:`))
    if (!keys.length) return null
    return keys.every((k) => progress.attempts[k].correct) ? 'Done' : 'Tried'
  }
  return (
    <div className="page">
      <h1>Practice</h1>
      <div className="segmented" role="group" aria-label="Practice set">
        <button type="button" aria-pressed={tab === 'mixed'} onClick={() => setTab('mixed')}>Mixed</button>
        <button type="button" aria-pressed={tab === 'bank'} onClick={() => setTab('bank')}>Exercise bank</button>
      </div>

      {tab === 'mixed' ? (
        <div className="stack">
          {bank.mixed.map((m) => (
            <ExerciseCard key={m.exerciseId} id={m.exerciseId} heading="h2" />
          ))}
          <nav className="pager" aria-label="Next">
            <span />
            <Link className="btn" to="/converse">Conversation →</Link>
          </nav>
        </div>
      ) : (
        <div className="stack">
          <ul className="bank-list">
            {bank.bank.map((b) => {
              const ex = getExercise(b.exerciseId)!
              const s = status(b.exerciseId)
              return (
                <li key={b.exerciseId}>
                  <Link to={`/practice/${b.exerciseId}`} className="bank-item">
                    <span className="bank-letter">{b.letter}</span>
                    <span>
                      <span className="bank-title">{b.label}</span>
                      <span className="bank-desc">{ex.instructions}</span>
                    </span>
                    {s && <span className="badge">{s}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
          <h2 className="section-title">More practice</h2>
          <ul className="bank-list">
            {bank.extras.map((b) => {
              const ex = getExercise(b.exerciseId)!
              const s = status(b.exerciseId)
              return (
                <li key={b.exerciseId}>
                  <Link to={`/practice/${b.exerciseId}`} className="bank-item">
                    <span className="bank-letter">+</span>
                    <span>
                      <span className="bank-title">{b.label}</span>
                      <span className="bank-desc">{ex.instructions}</span>
                    </span>
                    {s && <span className="badge">{s}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

function SingleExercise({ id }: { id: string }) {
  const all = [...bank.bank.map((b) => b.exerciseId), ...bank.extras.map((b) => b.exerciseId)]
  const i = all.indexOf(id)
  const next = i >= 0 && i < all.length - 1 ? all[i + 1] : null
  return (
    <div className="page">
      <p><Link to="/practice" className="back-link">← All practice</Link></p>
      <ExerciseCard id={id} heading="h2" />
      <nav className="pager" aria-label="Exercise navigation">
        <Link className="btn btn-quiet" to="/practice">Back to the bank</Link>
        {next && <Link className="btn" to={`/practice/${next}`}>Next: {getExercise(next)!.title} →</Link>}
      </nav>
    </div>
  )
}
