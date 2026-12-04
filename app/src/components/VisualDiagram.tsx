import { useId, type KeyboardEvent } from 'react'
import type { DiagramEdge } from '../content/types'

export type FlowNode = { id: string; label: string; focus?: boolean; x?: number; y?: number }

type Props = {
  nodes: FlowNode[]
  edges: DiagramEdge[]
  alt: string
  caption?: string
  /** Node to emphasise (e.g. clicked in a connection map). */
  selected?: string | null
  onSelect?: (id: string) => void
  /** Use explicit x/y positions (in a 620×320 frame) instead of automatic layering. */
  positioned?: boolean
}

const NODE_W = 150
const NODE_H = 56
const GAP_X = 70
const GAP_Y = 34

type Placed = FlowNode & { cx: number; cy: number }

/** Assign each node a column by longest path from a source; rows stack within a column. */
function layered(nodes: FlowNode[], edges: DiagramEdge[], vertical: boolean) {
  const rank = new Map(nodes.map((n) => [n.id, 0]))
  for (let i = 0; i < nodes.length; i++) {
    for (const e of edges) {
      const r = (rank.get(e.from) ?? 0) + 1
      if (r > (rank.get(e.to) ?? 0)) rank.set(e.to, r)
    }
  }
  const columns: FlowNode[][] = []
  for (const n of nodes) (columns[rank.get(n.id)!] ??= []).push(n)
  const maxRows = Math.max(...columns.map((c) => c.length))
  // Leave room for the longest edge label between columns.
  const longest = Math.max(0, ...edges.map((e) => e.label?.length ?? 0))
  const gapMain = vertical ? GAP_Y + 26 : Math.max(GAP_X, longest * 7 + 36)
  const stepMain = (vertical ? NODE_H : NODE_W) + gapMain
  const stepCross = (vertical ? NODE_W : NODE_H) + (vertical ? 24 : GAP_Y)
  const placed: Placed[] = []
  columns.forEach((col, c) => {
    const offset = ((maxRows - col.length) * stepCross) / 2
    col.forEach((n, r) => {
      const main = 20 + c * stepMain + (vertical ? NODE_H : NODE_W) / 2
      const cross = 20 + offset + r * stepCross + (vertical ? NODE_W : NODE_H) / 2
      placed.push({ ...n, cx: vertical ? cross : main, cy: vertical ? main : cross })
    })
  })
  const mainLen = 40 + columns.length * stepMain - gapMain
  const crossLen = 40 + maxRows * stepCross - (vertical ? 24 : GAP_Y)
  return { placed, width: vertical ? crossLen : mainLen, height: vertical ? mainLen : crossLen }
}

function positioned(nodes: FlowNode[], vertical: boolean) {
  const placed = nodes.map((n) => ({ ...n, cx: vertical ? 20 + (n.y ?? 0) : n.x ?? 0, cy: vertical ? n.x ?? 0 : 10 + (n.y ?? 0) }))
  return { placed, width: vertical ? 340 : 620, height: vertical ? 620 : 340 }
}

function wrap(label: string, max = 17) {
  const words = label.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) {
      lines.push(line)
      line = w
    } else line = (line + ' ' + w).trim()
  }
  lines.push(line)
  return lines.slice(0, 3)
}

/** Point where the segment from the box centre toward (tx, ty) leaves the box. */
function exitPoint(cx: number, cy: number, tx: number, ty: number) {
  const dx = tx - cx
  const dy = ty - cy
  const sx = dx === 0 ? Infinity : NODE_W / 2 / Math.abs(dx)
  const sy = dy === 0 ? Infinity : NODE_H / 2 / Math.abs(dy)
  const s = Math.min(sx, sy)
  return { x: cx + dx * s, y: cy + dy * s }
}

function Svg({ edges, alt, selected, onSelect, layout, vertical, className }: Props & {
  layout: { placed: Placed[]; width: number; height: number }
  vertical: boolean
  className: string
}) {
  const uid = useId().replace(/:/g, '')
  const byId = new Map(layout.placed.map((n) => [n.id, n]))
  const interactive = !!onSelect
  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(id)
    }
  }
  return (
    <svg
      className={`diagram-svg ${className}`}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role={interactive ? 'group' : 'img'}
      aria-label={alt}
      data-vertical={vertical || undefined}
    >
      <defs>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="diagram-arrowhead" />
        </marker>
      </defs>
      {edges.map((e) => {
        const a = byId.get(e.from)
        const b = byId.get(e.to)
        if (!a || !b) return null
        const p1 = exitPoint(a.cx, a.cy, b.cx, b.cy)
        const p2 = exitPoint(b.cx, b.cy, a.cx, a.cy)
        const mx = (p1.x + p2.x) / 2
        const my = (p1.y + p2.y) / 2
        const lw = (e.label?.length ?? 0) * 7 + 12
        const active = selected && (e.from === selected || e.to === selected)
        return (
          <g key={`${e.from}-${e.to}`} className={`diagram-edge${active ? ' is-active' : ''}`} aria-hidden="true">
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} markerEnd={`url(#${uid}-arrow)`} />
            {e.label && (
              <>
                <rect x={mx - lw / 2} y={my - 11} width={lw} height={22} rx={4} className="diagram-edge-bg" />
                <text x={mx} y={my + 4.5} textAnchor="middle" className="diagram-edge-label">
                  {e.label}
                </text>
              </>
            )}
          </g>
        )
      })}
      {layout.placed.map((n) => {
        const lines = wrap(n.label)
        const isSel = selected === n.id
        const cls = `diagram-node${n.focus ? ' is-focus' : ''}${isSel ? ' is-selected' : ''}${interactive ? ' is-interactive' : ''}`
        return (
          <g
            key={n.id}
            className={cls}
            transform={`translate(${n.cx - NODE_W / 2}, ${n.cy - NODE_H / 2})`}
            {...(interactive
              ? {
                  role: 'button',
                  tabIndex: 0,
                  'aria-pressed': isSel,
                  'aria-label': n.label,
                  onClick: () => onSelect?.(n.id),
                  onKeyDown: onKey(n.id),
                }
              : { 'aria-hidden': true })}
          >
            <rect width={NODE_W} height={NODE_H} rx={8} />
            <text x={NODE_W / 2} y={NODE_H / 2 - ((lines.length - 1) * 16) / 2 + 5} textAnchor="middle">
              {lines.map((l, i) => (
                <tspan key={i} x={NODE_W / 2} dy={i === 0 ? 0 : 16}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function VisualDiagram(props: Props) {
  const { nodes, edges, caption, positioned: usePos } = props
  const h = usePos ? positioned(nodes, false) : layered(nodes, edges, false)
  const v = usePos ? positioned(nodes, true) : layered(nodes, edges, true)
  return (
    <figure className="diagram">
      <Svg {...props} layout={h} vertical={false} className="diagram-horizontal" />
      <Svg {...props} layout={v} vertical className="diagram-vertical" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
