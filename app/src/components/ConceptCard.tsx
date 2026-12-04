import type { Concept } from '../content/types'
import { getWeb } from '../content'
import { VisualDiagram } from './VisualDiagram'
import { WordWeb } from './WordWeb'

export function ConceptCard({ concept }: { concept: Concept }) {
  const web = getWeb(concept.id)
  return (
    <article className="concept" aria-labelledby={`c-${concept.id}`}>
      <h2 id={`c-${concept.id}`} className="concept-term">{concept.term}</h2>
      <p className="concept-def">{concept.definition}</p>
      <VisualDiagram
        nodes={concept.diagram.nodes}
        edges={concept.diagram.edges}
        alt={concept.diagram.alt}
      />
      <div className="concept-grid">
        <section className="concept-cell">
          <h3>Analogy</h3>
          <p>{concept.analogy}</p>
          <p className="analogy-limit"><strong>Where it breaks:</strong> {concept.analogyLimit}</p>
        </section>
        <section className="concept-cell">
          <h3>Real example</h3>
          <p>{concept.example}</p>
        </section>
      </div>
      {web && <WordWeb term={concept.term} groups={web} />}
    </article>
  )
}
