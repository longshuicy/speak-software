import type { LexiconItem, Pattern, Slot } from '../content/types'

/** Compare a chosen option ID with the authored accepted IDs. */
export const isAccepted = (choice: string | undefined, accepted: string[]) =>
  choice !== undefined && accepted.includes(choice)

/** An ordering is correct if it equals any authored alternative. */
export const isOrderAccepted = (order: string[], accepted: string[][]) =>
  accepted.some((alt) => alt.length === order.length && alt.every((id, i) => id === order[i]))

export const slotsOf = (pattern: Pattern) =>
  pattern.segments.filter((s): s is Slot => typeof s !== 'string')

export const roleFits = (item: LexiconItem, slot: Slot) => item.roles.some((r) => slot.roles.includes(r))

/** Returns the reason a word does not fit, or null if it does. */
export function slotProblem(
  pattern: Pattern,
  slot: Slot,
  item: LexiconItem,
  choices: Record<string, LexiconItem | undefined>,
): string | null {
  if (!roleFits(item, slot)) {
    return `${item.note} This slot expects a ${slot.label}.`
  }
  const rule = pattern.compatibility?.find((c) => c.slot === slot.slotId)
  if (rule && item.requires) {
    const dep = choices[rule.dependsOn]
    if (dep && !item.requires.includes(dep.id)) {
      return `${item.note} It does not fit ${dep.label}; choose a framework made for ${dep.label}.`
    }
  }
  if (pattern.sameRole) {
    const [a, b] = pattern.sameRole
    const otherId = slot.slotId === a ? b : slot.slotId === b ? a : null
    const other = otherId ? choices[otherId] : undefined
    if (other) {
      const meaningful = (x: LexiconItem) => x.roles.filter((r) => r !== 'category')
      const overlap = meaningful(item).some((r) => meaningful(other).includes(r))
      if (!overlap) {
        const tech = slot.slotId === a ? item : other
        return `${tech.note} So this sentence would be inaccurate.`
      }
    }
  }
  return null
}

/** Options shown for a slot. Guided mode hides role mismatches and incompatible items; challenge mode shows all. */
export function optionsForSlot(
  pattern: Pattern,
  slot: Slot,
  all: LexiconItem[],
  choices: Record<string, LexiconItem | undefined>,
  challenge: boolean,
) {
  if (challenge) return all
  return all.filter((item) => slotProblem(pattern, slot, item, { ...choices, [slot.slotId]: undefined }) === null)
}

/** Capitalise the first character of a built sentence. */
export const sentenceCase = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

export function buildSentence(pattern: Pattern, choices: Record<string, LexiconItem | undefined>) {
  const text = pattern.segments
    .map((seg, i) => {
      if (typeof seg === 'string') return seg
      const item = choices[seg.slotId]
      if (!item) return `[${seg.label}]`
      // Lower-case leading articles when the word is not at the start of the sentence.
      return i === 0 ? item.label : item.label.replace(/^(The|A|An) /, (m) => m.toLowerCase())
    })
    .join('')
  return sentenceCase(text)
}
