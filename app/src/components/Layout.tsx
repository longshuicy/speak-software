import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { getTopic, topics } from '../content'
import { setLastRoute, useProgress } from '../lib/progress'
import { BrandMark, Icon, type IconName } from './Icon'

export function topicDone(topicId: string, completed: string[]) {
  const t = getTopic(topicId)!
  return t.conceptIds.filter((id) => completed.includes(id)).length
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span className="progress" role="img" aria-label={`${label}: ${value} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={`progress-dot ${i < value ? 'is-done' : ''}`} />
      ))}
    </span>
  )
}

const sections: { to: string; label: string; short: string; icon: IconName }[] = [
  { to: '/practice', label: 'Mixed practice', short: 'Practice', icon: 'practice' },
  { to: '/converse', label: 'Conversation', short: 'Converse', icon: 'converse' },
  { to: '/clinic', label: 'AI clinic', short: 'Clinic', icon: 'clinic' },
  { to: '/review', label: 'Review & exit check', short: 'Review', icon: 'review' },
  { to: '/homework', label: 'Take-home challenge', short: 'Take-home', icon: 'homework' },
  { to: '/reference', label: 'Printable reference', short: 'Reference', icon: 'reference' },
]

const SIDEBAR_KEY = 'speak-software:sidebar-collapsed'

/** A UI preference, not progress: remembered in this browser so the layout stays as the user left it. */
function useCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1'
    } catch {
      return false
    }
  })
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(SIDEBAR_KEY, c ? '0' : '1')
      } catch {
        /* storage unavailable: keep it for this visit only */
      }
      return !c
    })
  return [collapsed, toggle] as const
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const progress = useProgress()
  const mainRef = useRef<HTMLElement>(null)
  const [collapsed, toggleCollapsed] = useCollapsed()

  useEffect(() => {
    setLastRoute(pathname)
    window.scrollTo({ top: 0 })
    // Move focus to the new page's main region for keyboard and screen-reader users.
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  const topicMatch = pathname.match(/^\/topic\/([^/]+)/)
  const currentTopic = topicMatch ? getTopic(topicMatch[1]) : undefined

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); mainRef.current?.focus() }}>Skip to content</a>
      <aside className="sidebar" aria-label="Workshop navigation">
        <div className="sidebar-top">
          <NavLink to="/" className="brand" end data-tip="Speak Software">
            <BrandMark />
            <span className="brand-words">
              <span className="brand-name">Speak Software</span>
              <span className="brand-sub">Software as a second language</span>
            </span>
          </NavLink>
          <button
            type="button"
            className="sidebar-toggle"
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            data-tip={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={toggleCollapsed}
          >
            <Icon name="sidebar" size={18} />
          </button>
        </div>
        <nav>
          <NavLink to="/" end data-tip="Home" className={({ isActive }) => (isActive ? 'nav-link nav-home is-active' : 'nav-link nav-home')}>
            <Icon name="home" size={18} />
            <span className="nav-text">Home</span>
          </NavLink>
          <p className="nav-heading">Topics</p>
          <ul>
            {topics.map((t) => (
              <li key={t.id}>
                <NavLink to={`/topic/${t.id}/1`} data-tip={t.title} className={({ isActive }) => (isActive || currentTopic?.id === t.id ? 'nav-link nav-topic is-active' : 'nav-link nav-topic')}>
                  <span className="nav-num" aria-hidden="true">T{t.number}</span>
                  <span className="nav-text">{t.title}</span>
                  <Progress value={topicDone(t.id, progress.completedConcepts)} max={4} label={`${t.title} concepts seen`} />
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="nav-heading">Practice and talk</p>
          <ul>
            {sections.map((s) => (
              <li key={s.to}>
                <NavLink to={s.to} data-tip={s.label} className={({ isActive }) => (isActive ? 'nav-link nav-section is-active' : 'nav-link nav-section')}>
                  <Icon name={s.icon} size={18} />
                  <span className="nav-text">{s.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <header className="mobile-header">
        <NavLink to="/" className="brand brand-compact" end>
          <BrandMark size={22} />
          <span className="brand-name">Speak Software</span>
        </NavLink>
        {currentTopic && (
          <span className="mobile-topic">
            <span>T{currentTopic.number} {currentTopic.title}</span>
            <Progress value={topicDone(currentTopic.id, progress.completedConcepts)} max={4} label="Concepts seen" />
          </span>
        )}
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="main">
        {children}
      </main>

      <nav className="bottom-nav" aria-label="Sections">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'is-active' : '')}>Home</NavLink>
        <NavLink to={`/topic/${currentTopic?.id ?? 'tech'}/1`} className={() => (currentTopic ? 'is-active' : '')}>Topics</NavLink>
        {sections.slice(0, 3).map((s) => (
          <NavLink key={s.to} to={s.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>{s.short}</NavLink>
        ))}
      </nav>
    </div>
  )
}
