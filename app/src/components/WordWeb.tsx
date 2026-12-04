import { useId, useState } from 'react'
import type { WebGroup } from '../content/types'
import { Icon } from './Icon'

const COLLAPSED_UNITS = 1.6
const HUB_H = 48
const GROUP_H = 34
const LEAF_H = 26
const TRUNK_GAP = { x: 34, y: 46 } // clear space between the hub and a group, so the trunk shows
const LEAF_REACH = { x: 150, y: 100 } // how far examples sit beyond the outermost group

const pillW = (label: string, px: number) => label.length * px + 22
const groupW = (label: string) => pillW(label, 7.6) + 26
const leafW = (label: string) => pillW(label, 6.9)
const hubWidth = (term: string) => pillW(term, 10.5) + 16

type Box = { x: number; y: number; w: number; h: number }

/**
 * Hub at the origin. Each group gets an arc proportional to what it shows and sits just clear of the hub
 * along its angle; its examples fan across the same arc on an outer ring. Returns a viewBox fitted to the content.
 */
function layout(term: string, groups: WebGroup[], open: boolean[]) {
  const hubW = hubWidth(term)
  const units = groups.map((g, i) => (open[i] ? Math.max(g.items.length, COLLAPSED_UNITS) : COLLAPSED_UNITS))
  const total = units.reduce((a, b) => a + b, 0)
  const starts = units.map((_, i) => -Math.PI / 2 - (units[0] / total) * Math.PI + (units.slice(0, i).reduce((a, b) => a + b, 0) / total) * Math.PI * 2)

  const placedGroups = groups.map((g, i) => {
    const span = (units[i] / total) * Math.PI * 2
    const mid = starts[i] + span / 2
    const c = Math.cos(mid)
    const sn = Math.sin(mid)
    const w = groupW(g.label)
    // Smallest distance along this angle at which the group's box no longer overlaps the hub's.
    const sepX = (hubW + w) / 2 + TRUNK_GAP.x
    const sepY = (HUB_H + GROUP_H) / 2 + TRUNK_GAP.y
    const t = Math.min(Math.abs(c) > 1e-6 ? sepX / Math.abs(c) : Infinity, Math.abs(sn) > 1e-6 ? sepY / Math.abs(sn) : Infinity)
    return { ...g, i, start: starts[i], span, w, x: c * t, y: sn * t }
  })

  const ringX = Math.max(...placedGroups.map((g) => Math.abs(g.x) + g.w / 2)) + LEAF_REACH.x
  const ringY = Math.max(...placedGroups.map((g) => Math.abs(g.y) + GROUP_H / 2)) + LEAF_REACH.y
  const placed = placedGroups.map((g) => ({
    ...g,
    leaves: open[g.i]
      ? g.items.map((label, j) => {
          const a = g.start + (g.span * (j + 0.5)) / g.items.length
          return { label, w: leafW(label), x: Math.cos(a) * ringX, y: Math.sin(a) * ringY }
        })
      : [],
  }))

  const boxes: Box[] = [
    { x: 0, y: 0, w: hubW, h: HUB_H },
    ...placed.map((g) => ({ x: g.x, y: g.y, w: g.w, h: GROUP_H })),
    ...placed.flatMap((g) => g.leaves.map((l) => ({ x: l.x, y: l.y, w: l.w, h: LEAF_H }))),
  ]
  const pad = 14
  const minX = Math.min(...boxes.map((b) => b.x - b.w / 2)) - pad
  const maxX = Math.max(...boxes.map((b) => b.x + b.w / 2)) + pad
  const minY = Math.min(...boxes.map((b) => b.y - b.h / 2)) - pad
  const maxY = Math.max(...boxes.map((b) => b.y + b.h / 2)) + pad
  return { placed, hubW, view: { x: minX, y: minY, w: maxX - minX, h: maxY - minY } }
}

/** Two-layer radial word web: the concept, its groups, and real examples. Groups expand and collapse. */
export function WordWeb({ term, groups }: { term: string; groups: WebGroup[] }) {
  const [open, setOpen] = useState(() => groups.map(() => false))
  const uid = useId().replace(/:/g, '')
  const toggle = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))
  const setAll = (v: boolean) => setOpen(groups.map(() => v))
  const { placed, hubW, view } = layout(term, groups, open)
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const allOpen = open.every(Boolean)
  const noneOpen = !open.some(Boolean)

  return (
    <details className="web">
      <summary>
        <Icon name="web" size={18} />
        <span>Word web</span>
        <span className="web-count" aria-hidden="true">{total}</span>
      </summary>
      <div className="web-body">
        <div className="web-toolbar">
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setAll(true)} disabled={allOpen}>Expand all</button>
          <button type="button" className="btn btn-quiet btn-small" onClick={() => setAll(false)} disabled={noneOpen}>Collapse all</button>
        </div>

        <svg className="web-svg" viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={{ width: view.w }} aria-hidden="true">
          {placed.map((g) => (
            <g key={g.label} className={`web-branch g${g.i % 4}`}>
              <line x1={0} y1={0} x2={g.x} y2={g.y} className="web-trunk" />
              {g.leaves.map((l) => (
                <path key={`s-${l.label}`} d={`M ${g.x} ${g.y} Q ${(g.x + l.x) / 2 + g.x * 0.2} ${(g.y + l.y) / 2 + g.y * 0.2} ${l.x} ${l.y}`} className="web-spoke" />
              ))}
              {g.leaves.map((l) => {
                const w = l.w
                return (
                  <g key={l.label} className="web-leaf" style={{ transform: `translate(${l.x}px, ${l.y}px)` }}>
                    <rect x={-w / 2} y={-13} width={w} height={26} rx={13} />
                    <text y={4.5} textAnchor="middle">{l.label}</text>
                  </g>
                )
              })}
              <g className="web-group-node" style={{ transform: `translate(${g.x}px, ${g.y}px)` }} onClick={() => toggle(g.i)}>
                {(() => {
                  const w = g.w
                  return (
                    <>
                      <rect x={-w / 2} y={-17} width={w} height={34} rx={17} />
                      <text x={-11} y={5} textAnchor="middle">{g.label}</text>
                      <circle cx={w / 2 - 15} cy={0} r={9} className="web-toggle" />
                      <text x={w / 2 - 15} y={4.5} textAnchor="middle" className="web-toggle-text">{open[g.i] ? '−' : '+'}</text>
                    </>
                  )
                })()}
              </g>
            </g>
          ))}
          <g className="web-hub">
            <rect x={-hubW / 2} y={-HUB_H / 2} width={hubW} height={HUB_H} rx={HUB_H / 2} />
            <text x={0} y={6.5} textAnchor="middle">{term}</text>
          </g>
        </svg>

        <ul className="web-groups">
          {groups.map((g, i) => (
            <li key={g.label} className={`web-group g${i % 4}`}>
              <button type="button" className="web-group-btn" aria-expanded={open[i]} aria-controls={`${uid}-${i}`} onClick={() => toggle(i)}>
                <span className="web-dot" aria-hidden="true" />
                {g.label}
                <span className="web-group-n" aria-hidden="true">{open[i] ? '−' : `+${g.items.length}`}</span>
              </button>
              <ul id={`${uid}-${i}`} className="web-chip-row" hidden={!open[i]}>
                {g.items.map((it) => <li key={it} className="web-chip">{it}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
