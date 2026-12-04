import { Icon } from '../components/Icon'
import { clinic, concepts, connections, dialogue, getPattern, topics } from '../content'

export function Reference() {
  return (
    <div className="page reference">
      <h1>16 concepts, 12 patterns, 7 questions</h1>
      {topics.map((t) => {
        const conn = connections.find((c) => c.topicId === t.id)!
        return (
          <section key={t.id} className="ref-topic">
            <h2>Topic {t.number}: {t.title}</h2>
            <table className="ref-table">
              <thead>
                <tr><th scope="col">Term</th><th scope="col">Definition</th><th scope="col">Analogy</th><th scope="col">Example</th></tr>
              </thead>
              <tbody>
                {concepts.filter((c) => c.topicId === t.id).map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.term}</th>
                    <td>{c.definition}</td>
                    <td>{c.analogy}</td>
                    <td>{c.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p><strong>Grammar:</strong> {t.patternIds.map((id) => getPattern(id)!.title).join(' / ')}</p>
            <p><strong>Model sentence:</strong> {conn.modelSentence.map((p) => p.text).join('')}</p>
          </section>
        )
      })}
      <section className="ref-topic">
        <h2>Survival expressions</h2>
        <ul>{dialogue.survival.map((s) => <li key={s.phrase}>{s.phrase}</li>)}</ul>
      </section>
      <section className="ref-topic">
        <h2>Survival expressions for AI</h2>
        <ul>{clinic.phrasebook.map((p) => <li key={p.phrase}>{p.phrase} <span className="muted">({p.situation.toLowerCase()})</span></li>)}</ul>
      </section>
      <div className="print-bar no-print">
        <button type="button" className="btn btn-large" onClick={() => window.print()}>
          <Icon name="print" size={20} /> Print
        </button>
      </div>
    </div>
  )
}
