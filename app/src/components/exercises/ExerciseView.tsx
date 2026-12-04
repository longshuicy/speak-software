import { useState } from 'react'
import { getExercise } from '../../content'
import type { Exercise } from '../../content/types'
import { CategorizeView, ChoiceView, CorrectView, FillView, JudgeView, MatchView, OddView, ReadingView } from './simple'
import { BuilderView, ComposeView, ExpandView, FlashcardView, OrderView, TranslateView } from './interactive'

function Body({ ex }: { ex: Exercise }) {
  switch (ex.kind) {
    case 'choice': return <ChoiceView ex={ex} />
    case 'flashcard': return <FlashcardView ex={ex} />
    case 'categorize': return <CategorizeView ex={ex} />
    case 'odd': return <OddView ex={ex} />
    case 'match': return <MatchView ex={ex} />
    case 'builder': return <BuilderView ex={ex} />
    case 'order': return <OrderView ex={ex} />
    case 'correct': return <CorrectView ex={ex} />
    case 'compose': return <ComposeView ex={ex} />
    case 'expand': return <ExpandView ex={ex} />
    case 'reading': return <ReadingView ex={ex} />
    case 'translate': return <TranslateView ex={ex} />
    case 'fill': return <FillView ex={ex} />
    case 'judge': return <JudgeView ex={ex} />
  }
}

/** Exercise card with title, instructions and a full reset (remounts the body). */
export function ExerciseCard({ id, heading = 'h3', meta }: { id: string; heading?: 'h2' | 'h3'; meta?: string }) {
  const ex = getExercise(id)
  const [round, setRound] = useState(0)
  if (!ex) return <p>Exercise not found.</p>
  const H = heading
  return (
    <section className="exercise" aria-labelledby={`ex-${ex.id}`}>
      <header className="exercise-head">
        <H id={`ex-${ex.id}`}>{ex.title}</H>
        {meta && <span className="exercise-meta">{meta}</span>}
      </header>
      <p className="instructions">{ex.instructions}</p>
      <Body key={round} ex={ex} />
      <div className="exercise-foot">
        <button type="button" className="link-btn" onClick={() => setRound((r) => r + 1)}>Start this exercise over</button>
      </div>
    </section>
  )
}
