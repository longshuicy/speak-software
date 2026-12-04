import { useId, useRef, useState } from 'react'
import { homework } from '../content'
import { LiveRegion } from '../components/ui'

export function Homework() {
  const [project, setProject] = useState(homework.projects[0])
  const [custom, setCustom] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const customId = useId()
  const promptId = useId()
  const chosen = useCustom ? custom.trim() || '[describe project]' : project
  const prompt = homework.prompt.replace('[describe project]', chosen)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied('ok')
    } catch {
      // Fallback: select the text so the learner can copy it manually.
      textRef.current?.focus()
      textRef.current?.select()
      setCopied('fail')
    }
  }

  return (
    <div className="page">
      <h1>Take-home challenge</h1>
      <p className="lede-small">Have a real planning conversation with an AI assistant or a developer.</p>

      <section className="stack" aria-labelledby="hw-project">
        <h2 id="hw-project">1. Choose a project</h2>
        <fieldset className="question">
          <legend className="visually-hidden">Project</legend>
          <div className="options options-grid">
            {homework.projects.map((p) => (
              <label key={p} className="option">
                <input type="radio" name="hw-project" checked={!useCustom && project === p} onChange={() => { setProject(p); setUseCustom(false); setCopied(null) }} />
                <span>{p[0].toUpperCase() + p.slice(1)}</span>
              </label>
            ))}
            <label className="option">
              <input type="radio" name="hw-project" checked={useCustom} onChange={() => { setUseCustom(true); setCopied(null) }} />
              <span>My own project</span>
            </label>
          </div>
        </fieldset>
        {useCustom && (
          <div className="field">
            <label htmlFor={customId}>Your project</label>
            <input id={customId} type="text" value={custom} onChange={(e) => { setCustom(e.target.value); setCopied(null) }} placeholder="e.g. a room-booking tool for our department" />
          </div>
        )}
      </section>

      <section className="stack" aria-labelledby="hw-prompt">
        <h2 id="hw-prompt">2. Copy the prompt</h2>
        <label htmlFor={promptId} className="visually-hidden">Prompt text</label>
        <textarea id={promptId} ref={textRef} className="prompt-box" readOnly value={prompt} rows={8} />
        <div className="row">
          <button type="button" className="btn" onClick={copy}>Copy prompt</button>
          <a className="btn btn-quiet" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Open Claude ↗</a>
          <a className="btn btn-quiet" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ↗</a>
        </div>
        <LiveRegion>
          {copied === 'ok' && <p className="feedback feedback-correct">Copied.</p>}
          {copied === 'fail' && <p className="feedback feedback-info">Copying was blocked. The prompt is selected: press Ctrl+C or ⌘C.</p>}
        </LiveRegion>
        <p>{homework.colleagueAlternative}</p>
      </section>

      <section className="stack" aria-labelledby="hw-bring">
        <h2 id="hw-bring">3. What to bring back</h2>
        <ul className="example-list">{homework.bringBack.map((b) => <li key={b}>{b}</li>)}</ul>
      </section>

    </div>
  )
}
