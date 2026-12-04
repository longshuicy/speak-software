import { useSyncExternalStore } from 'react'

/**
 * Progress is stored only in this browser's localStorage. Objective results (attempts, recognition)
 * are kept apart from self-assessed work (selfAssessed, recall, homework). Free text is never stored.
 */
export type Progress = {
  version: 1
  completedConcepts: string[]
  visitedSteps: string[]
  attempts: Record<string, { correct: boolean; count: number }>
  recognition: Record<string, boolean>
  recall: Record<string, 'yes' | 'partly' | 'no'>
  selfAssessed: Record<string, string[]>
  homework: { checklist: boolean[]; done: boolean }
  lastRoute: string
}

export const STORAGE_KEY = 'speak-software:progress'

export const emptyProgress = (): Progress => ({
  version: 1,
  completedConcepts: [],
  visitedSteps: [],
  attempts: {},
  recognition: {},
  recall: {},
  selfAssessed: {},
  homework: { checklist: [], done: false },
  lastRoute: '',
})

/** Parse stored JSON; anything unreadable or from another schema version starts fresh. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress()
  try {
    const data = JSON.parse(raw)
    if (!data || data.version !== 1) return emptyProgress()
    return { ...emptyProgress(), ...data, homework: { ...emptyProgress().homework, ...data.homework } }
  } catch {
    return emptyProgress()
  }
}

const storage = (): Storage | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

let current: Progress = parseProgress(storage()?.getItem(STORAGE_KEY) ?? null)
const listeners = new Set<() => void>()

function commit(next: Progress) {
  current = next
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l())
}

export const getProgress = () => current

export function updateProgress(fn: (p: Progress) => Progress) {
  commit(fn(current))
}

export function resetProgress() {
  commit(emptyProgress())
}

export function useProgress() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}

const addUnique = (list: string[], id: string) => (list.includes(id) ? list : [...list, id])

export const markConcept = (id: string) => {
  if (!current.completedConcepts.includes(id))
    updateProgress((p) => ({ ...p, completedConcepts: addUnique(p.completedConcepts, id) }))
}

export const markStep = (key: string) => {
  if (!current.visitedSteps.includes(key)) updateProgress((p) => ({ ...p, visitedSteps: addUnique(p.visitedSteps, key) }))
}

export const recordAttempt = (id: string, correct: boolean) =>
  updateProgress((p) => {
    const prev = p.attempts[id]
    return {
      ...p,
      attempts: { ...p.attempts, [id]: { correct: correct || !!prev?.correct, count: (prev?.count ?? 0) + 1 } },
    }
  })

export const setLastRoute = (route: string) => {
  if (current.lastRoute !== route) updateProgress((p) => ({ ...p, lastRoute: route }))
}
