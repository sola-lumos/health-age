import { SourceReferences } from '../../components/SourceReferences'
import { messages } from '../../content/en'
import type {
  AssessmentResponse,
  SavingsBehaviourId,
  SourceEntry,
} from '../../types'

interface ChooseActionScreenProps {
  assessment: AssessmentResponse
  sources: SourceEntry[]
  selectedRecommendationId?: string
  selectedBehaviour?: SavingsBehaviourId
  onRecommendationChange: (id: string) => void
  onBehaviourChange: (id: SavingsBehaviourId) => void
  onContinue: (withSavings: boolean) => void
}

export function ChooseActionScreen({
  assessment,
  sources,
  selectedRecommendationId,
  selectedBehaviour,
  onRecommendationChange,
  onBehaviourChange,
  onContinue,
}: ChooseActionScreenProps) {
  const recommendations = assessment.recommendations
  const behaviours = assessment.eligible_savings_behaviours
  const actionReady = recommendations.length === 0 || Boolean(selectedRecommendationId)

  return (
    <section className="screen narrow-screen action-screen">
      <p className="eyebrow">{messages.action.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.action.title}
      </h1>

      <section className="choice-section" aria-labelledby="action-heading">
        <h2 id="action-heading">{messages.action.available}</h2>
        {recommendations.length ? (
          <div className="choice-stack">
            {recommendations.map((recommendation) => (
              <label
                className={`choice-card ${
                  selectedRecommendationId === recommendation.id ? 'selected' : ''
                }`}
                key={recommendation.id}
              >
                <input
                  type="radio"
                  name="recommendation"
                  value={recommendation.id}
                  checked={selectedRecommendationId === recommendation.id}
                  onChange={() => onRecommendationChange(recommendation.id)}
                />
                <span className="choice-content">
                  <strong>{recommendation.title}</strong>
                  <span>{recommendation.explanation}</span>
                  <span className="steps-label">Practical steps</span>
                  <ol>
                    {recommendation.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <SourceReferences
                    sourceIds={recommendation.source_ids}
                    sources={sources}
                  />
                </span>
                <span className="choice-indicator" aria-hidden="true" />
              </label>
            ))}
          </div>
        ) : (
          <div className="notice notice-warning">
            <strong>Evidence-gated action</strong>
            <p>{messages.action.none}</p>
            {assessment.unavailable_features?.[0] ? (
              <p>{assessment.unavailable_features[0].explanation}</p>
            ) : null}
          </div>
        )}
      </section>

      <section className="choice-section savings-choice" aria-labelledby="savings-heading">
        <p className="separation-label">Separate from health information</p>
        <h2 id="savings-heading">{messages.action.savings}</h2>
        <p>{messages.action.savingsCopy}</p>
        {behaviours.length ? (
          <div className="compact-choice-grid">
            {behaviours.map((behaviour) => (
              <label
                className={`choice-card compact ${
                  selectedBehaviour === behaviour ? 'selected' : ''
                }`}
                key={behaviour}
              >
                <input
                  type="radio"
                  name="savings-behaviour"
                  value={behaviour}
                  checked={selectedBehaviour === behaviour}
                  onChange={() => onBehaviourChange(behaviour)}
                />
                <span className="choice-content">
                  <strong>{messages.behaviours[behaviour]}</strong>
                </span>
                <span className="choice-indicator" aria-hidden="true" />
              </label>
            ))}
          </div>
        ) : (
          <div className="neutral-card">
            <p>{messages.action.noSavings}</p>
          </div>
        )}
      </section>

      <div className="screen-actions split-actions">
        {behaviours.length ? (
          <button
            className="primary-button"
            type="button"
            disabled={!actionReady || !selectedBehaviour}
            onClick={() => onContinue(true)}
          >
            {messages.action.continue} <span aria-hidden="true">→</span>
          </button>
        ) : null}
        <button
          className="text-button"
          type="button"
          disabled={!actionReady}
          onClick={() => onContinue(false)}
        >
          {messages.action.skip}
        </button>
      </div>
    </section>
  )
}
