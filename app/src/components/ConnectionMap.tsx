import { useState } from 'react'
import type { TopicConnections } from '../content/types'
import { VisualDiagram } from './VisualDiagram'
import { LiveRegion } from './ui'

/** Relationship map for a topic. Selecting a node explains its role and highlights its part of the model sentence. */
export function ConnectionMap({ data }: { data: TopicConnections }) {
  const [selected, setSelected] = useState<string | null>(null)
  const node = data.nodes.find((n) => n.id === selected)
  const toggle = (id: string) => setSelected((s) => (s === id ? null : id))
  return (
    <div className="stack">
      <p>{data.summary}</p>
      <VisualDiagram
        nodes={data.nodes}
        edges={data.edges}
        alt={data.alt}
        // Hand-placed maps only when nodes sit on more than one row; straight chains use the auto layout,
        // which leaves room for edge labels and fits the frame to the content.
        positioned={new Set(data.nodes.map((n) => n.y)).size > 1}
        selected={selected}
        onSelect={toggle}
      />
      <div className="node-buttons" role="group" aria-label="Concepts in this map">
        {data.nodes.map((n) => (
          <button key={n.id} type="button" className={`chip ${selected === n.id ? 'is-on' : ''}`} aria-pressed={selected === n.id} onClick={() => toggle(n.id)}>
            {n.label}
          </button>
        ))}
      </div>
      <LiveRegion>{node && <p className="role-note"><strong>{node.label}.</strong> {node.role}</p>}</LiveRegion>
      <p className="model-sentence">
        <span className="tag">Model sentence</span>{' '}
        {data.modelSentence.map((part, i) =>
          part.nodeId ? (
            <mark key={i} className={`sentence-part ${selected === part.nodeId ? 'is-active' : ''}`}>{part.text}</mark>
          ) : (
            <span key={i}>{part.text}</span>
          ),
        )}
      </p>
      <p className="visually-hidden">Text alternative: {data.alt}</p>
    </div>
  )
}

export function Contrasts({ items }: { items: TopicConnections['contrasts'] }) {
  return (
    <div className="contrasts">
      {items.map((c) => (
        <details key={c.question} className="contrast">
          <summary>{c.question}</summary>
          <p>{c.answer}</p>
        </details>
      ))}
    </div>
  )
}
