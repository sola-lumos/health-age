import { messages } from '../../content/en'
import type { ActiveGoalV1 } from '../../types'

interface WelcomeScreenProps {
  onStart: () => void
  onViewGoal: () => void
  activeGoal?: ActiveGoalV1
}

export function WelcomeScreen({
  onStart,
  onViewGoal,
  activeGoal,
}: WelcomeScreenProps) {
  return (
    <section className="screen welcome-screen">
      <div className="hero-grid">
        <p className="eyebrow">{messages.welcome.eyebrow}</p>
        <h1 data-screen-heading tabIndex={-1}>
          {messages.welcome.title}
        </h1>
        <p className="hero-copy">{messages.welcome.intro}</p>
        <button className="primary-button" type="button" onClick={onStart}>
          {messages.welcome.start} <span aria-hidden="true">→</span>
        </button>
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
        <article className="value-card">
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
    </section>
  )
}
