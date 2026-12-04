import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { recordAttempt } from '../lib/progress'
import { isAccepted } from '../lib/evaluate'

/** Announced feedback panel. `tone` is conveyed by text label as well as colour. */
export function Feedback({ tone, children }: { tone: 'correct' | 'retry' | 'info'; children: ReactNode }) {
  const label = tone === 'correct' ? 'Correct.' : tone === 'retry' ? 'Not quite.' : 'Note.'
  return (
    <div className={`feedback feedback-${tone}`} role="status" aria-live="polite">
      <strong className="feedback-label">{label}</strong> {children}
    </div>
  )
}

/** Live region that is always mounted, so updates are announced reliably. */
export function LiveRegion({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" className="live-region">
      {children}
    </div>
  )
}

type ChoiceQ = { id: string; prompt: string; options: { id: string; label: string }[]; accepted: string[]; explanation: string }

/** A single-answer question with radio buttons, check, explanation and retry without penalty. */
export function ChoiceQuestion({ q, attemptKey, onResult }: { q: ChoiceQ; attemptKey: string; onResult?: (ok: boolean) => void }) {
  const [choice, setChoice] = useState<string>()
  const [checked, setChecked] = useState(false)
  const name = useId()
  const ok = isAccepted(choice, q.accepted)
  const check = () => {
    if (!choice) return
    setChecked(true)
    recordAttempt(attemptKey, ok)
    onResult?.(ok)
  }
  return (
    <fieldset className="question">
      <legend>{q.prompt}</legend>
      <div className="options">
        {q.options.map((o) => {
          const state = checked && choice === o.id ? (ok ? 'is-correct' : 'is-wrong') : ''
          return (
            <label key={o.id} className={`option ${state}`}>
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={choice === o.id}
                onChange={() => {
                  setChoice(o.id)
                  setChecked(false)
                }}
              />
              <span>{o.label}</span>
            </label>
          )
        })}
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={check} disabled={!choice}>
          Check
        </button>
        {checked && !ok && (
          <button type="button" className="btn btn-quiet" onClick={() => { setChoice(undefined); setChecked(false) }}>
            Try again
          </button>
        )}
      </div>
      {checked && <Feedback tone={ok ? 'correct' : 'retry'}>{ok ? q.explanation : 'Look again at what each option claims, then try another. You can also open the explanation below.'}</Feedback>}
      {checked && !ok && (
        <details className="hint">
          <summary>Show explanation</summary>
          <p>{q.explanation}</p>
        </details>
      )}
    </fieldset>
  )
}

/** Session-only notes: text is kept in React state and lost on reload, by design. */
export function SessionTextArea({ label, value, onChange, placeholder, rows = 3 }: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}


/** Modal confirmation built on <dialog>: focus is trapped, Esc and the backdrop cancel. */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose }: {
  open: boolean
  title: string
  body?: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-inner">
        <h2 id={titleId}>{title}</h2>
        {body && <p>{body}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" autoFocus onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
        </div>
      </div>
    </dialog>
  )
}
