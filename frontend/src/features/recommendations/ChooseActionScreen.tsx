import { SourceReferences } from '../../components/SourceReferences'
import { Button, ChoiceCard, NoticeBar } from '../../components/ui'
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
  const actionReady =
    recommendations.length === 0 || Boolean(selectedRecommendationId)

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
              <ChoiceCard
                key={recommendation.id}
                name="recommendation"
                value={recommendation.id}
                checked={selectedRecommendationId === recommendation.id}
                onChange={() => onRecommendationChange(recommendation.id)}
              >
                <strong>{recommendation.title}</strong>
                <span>{recommendation.explanation}</span>
                {recommendation.steps.length ? (
                  <>
                    <span className="steps-label">Practical steps</span>
                    <ol>
                      {recommendation.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </>
                ) : null}
                <SourceReferences
                  sourceIds={recommendation.source_ids}
                  sources={sources}
                />
              </ChoiceCard>
            ))}
          </div>
        ) : (
          <NoticeBar variant="warning">
            <strong>{messages.action.noneTitle}</strong>
            <p>{messages.action.none}</p>
          </NoticeBar>
        )}
      </section>

      <section
        className="choice-section savings-choice"
        aria-labelledby="savings-heading"
      >
        <p className="separation-label">Separate from health information</p>
        <h2 id="savings-heading">{messages.action.savings}</h2>
        <p>{messages.action.savingsCopy}</p>
        {behaviours.length ? (
          <div className="compact-choice-grid">
            {behaviours.map((behaviour) => (
              <ChoiceCard
                key={behaviour}
                name="savings-behaviour"
                value={behaviour}
                checked={selectedBehaviour === behaviour}
                onChange={() => onBehaviourChange(behaviour)}
                compact
              >
                <strong>{messages.behaviours[behaviour]}</strong>
              </ChoiceCard>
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
          <Button
            variant="primary"
            type="button"
            disabled={!actionReady || !selectedBehaviour}
            onClick={() => onContinue(true)}
          >
            {messages.action.continue} <span aria-hidden="true">→</span>
          </Button>
        ) : null}
        <Button
          variant="text"
          type="button"
          disabled={!actionReady}
          onClick={() => onContinue(false)}
        >
          {messages.action.skip}
        </Button>
      </div>
    </section>
  )
}
