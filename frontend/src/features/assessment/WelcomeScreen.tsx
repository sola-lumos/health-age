import { messages } from '../../content/en'
import type { ActiveGoalV1, HealthResponse, SourceEntry } from '../../types'

interface WelcomeScreenProps {
  onStart: () => void
  onViewGoal: () => void
  activeGoal?: ActiveGoalV1
  sourceStatus: 'loading' | 'loaded' | 'unavailable'
  sources: SourceEntry[]
  health?: HealthResponse
}

function sourceStatus(source: SourceEntry): string {
  return source.runtimeStatus.replaceAll('_', ' ')
}

export function WelcomeScreen({
  onStart,
  onViewGoal,
  activeGoal,
  sourceStatus: registryStatus,
  sources,
  health,
}: WelcomeScreenProps) {
  return (
    <section className="screen welcome-screen">
      <div className="hero-grid">
        <div>
          <p className="eyebrow">{messages.welcome.eyebrow}</p>
          <h1 data-screen-heading tabIndex={-1}>
            {messages.welcome.title}
          </h1>
          <p className="hero-copy">{messages.welcome.intro}</p>
          <button className="primary-button" type="button" onClick={onStart}>
            {messages.welcome.start} <span aria-hidden="true">→</span>
          </button>
        </div>
        <aside className="hero-number" aria-label="Direct savings periods">
          <span className="hero-number-label">Direct view</span>
          <strong>1 · 12 · 52</strong>
          <span>week · months · weeks</span>
        </aside>
      </div>

      <div className="value-grid">
        <article className="value-card">
          <span className="card-index">01</span>
          <h2>{messages.welcome.populationTitle}</h2>
          <p>{messages.welcome.populationCopy}</p>
        </article>
        <article className="value-card">
          <span className="card-index">02</span>
          <h2>{messages.welcome.lifestyleTitle}</h2>
          <p>{messages.welcome.lifestyleCopy}</p>
        </article>
        <article className="value-card coral-card">
          <span className="card-index">03</span>
          <h2>{messages.welcome.savingsTitle}</h2>
          <p>{messages.welcome.savingsCopy}</p>
        </article>
      </div>

      {activeGoal ? (
        <section className="active-goal-preview" aria-labelledby="active-goal-title">
          <div>
            <p className="eyebrow">Saved locally</p>
            <h2 id="active-goal-title">{messages.welcome.activeGoalTitle}</h2>
            <p>
              <strong>{activeGoal.action.label}</strong> — {activeGoal.weekly_target}
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={onViewGoal}>
            {messages.welcome.viewGoal}
          </button>
        </section>
      ) : null}

      <details className="method-panel">
        <summary>{messages.welcome.methodsTitle}</summary>
        <p>{messages.welcome.methodsCopy}</p>
        {registryStatus === 'loading' ? <p>{messages.common.loading}</p> : null}
        {registryStatus === 'unavailable' ? (
          <p className="notice-inline">{messages.welcome.sourcesUnavailable}</p>
        ) : null}
        {registryStatus === 'loaded' ? (
          <ul className="source-list">
            {sources.map((source) => {
              const url = source.landingPageUrl
              return (
                <li key={source.id}>
                  <div>
                    <strong>{source.title}</strong>
                    <span>
                      {source.publisher} · {source.licence}
                    </span>
                  </div>
                  <span className="source-status">{sourceStatus(source)}</span>
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer">
                      Open source
                    </a>
                  ) : null}
                </li>
              )
            })}
          </ul>
        ) : null}
        {health ? (
          <p className="service-version">
            API {health.status} · version {health.version}
          </p>
        ) : null}
      </details>
    </section>
  )
}
