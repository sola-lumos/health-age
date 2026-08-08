import type { ReactNode } from 'react'
import { Button } from './ui'
import { messages } from '../content/en'

interface AppShellProps {
  step: number
  onBack?: () => void
  children: ReactNode
}

export function AppShell({ step, onBack, children }: AppShellProps) {
  const progress = Math.round((step / 5) * 100)

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#main-content" aria-label="Skip to content">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span className="brand-copy">
            <strong>{messages.appName}</strong>
            <span>{messages.appNameExpanded}</span>
          </span>
        </a>
        <span className="audience-pill">Malaysia · Age 40–60</span>
      </header>

      <div className="progress-region">
        <div className="progress-copy">
          <span>Step {step} of 5</span>
          <span>{progress}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label={`Journey progress: ${progress} percent`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <main id="main-content" className="main-content">
        {onBack ? (
          <button className="back-button" type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> {messages.common.back}
          </button>
        ) : null}
        {children}
      </main>

      <footer className="site-footer">
        <p>{messages.common.notDiagnosis}</p>
        <p>No account · No assessment answers stored</p>
      </footer>
    </div>
  )
}
