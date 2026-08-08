import { SourceReferences } from '../../components/SourceReferences'
import { Button } from '../../components/ui'
import { messages } from '../../content/en'
import type { AssessmentResponse, SourceEntry } from '../../types'

interface HealthContextScreenProps {
  assessment: AssessmentResponse
  sources: SourceEntry[]
  onContinue: () => void
}

export function HealthContextScreen({
  assessment,
  sources,
  onContinue,
}: HealthContextScreenProps) {
  const context = assessment.population_context
  const flags = assessment.lifestyle_flags
  const statistics = assessment.population_statistics

  return (
    <section className="screen">
      <p className="eyebrow">{messages.context.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.context.title}
      </h1>
      <p className="screen-intro">{messages.context.separation}</p>

      <div className="context-grid">
        <section
          className="context-section"
          aria-labelledby="population-heading"
        >
          <div className="section-title-row">
            <span className="section-number">01</span>
            <h2 id="population-heading">{messages.context.population}</h2>
          </div>
          {context.status === 'available' ? (
            <article className="context-card population-card">
              <p className="card-kicker">{messages.context.populationLabel}</p>
              <h3>{context.title}</h3>
              {context.value !== null ? (
                <p className="context-value">
                  {context.value} <span>{context.unit}</span>
                </p>
              ) : null}
              <p>{context.summary}</p>
              {context.data_as_of ? (
                <p>Data as of {context.data_as_of}</p>
              ) : null}
              {context.limitation ? (
                <p className="limitation">
                  Limitation: {context.limitation}
                </p>
              ) : null}
              <p className="method-description">
                <strong>{messages.context.mortalityMethodLabel}:</strong>{' '}
                {messages.context.mortalityMethod}
              </p>
              <SourceReferences
                sourceIds={
                  context.source_id ? [context.source_id] : undefined
                }
                sources={sources}
              />
            </article>
          ) : (
            <article className="notice notice-warning">
              <p className="card-kicker">
                {messages.context.featureUnavailable}
              </p>
              <h3>{context.title}</h3>
              <p>{messages.context.populationUnavailable}</p>
            </article>
          )}
        </section>

        <section
          className="context-section"
          aria-labelledby="lifestyle-heading"
        >
          <div className="section-title-row">
            <span className="section-number">02</span>
            <h2 id="lifestyle-heading">{messages.context.lifestyle}</h2>
          </div>
          {flags.length ? (
            <div className="flag-list">
              {flags.map((flag) => (
                <article className="context-card flag-card" key={flag.id}>
                  <p className="card-kicker">
                    {flag.area.replaceAll('_', ' ')}
                  </p>
                  <h3>{flag.title}</h3>
                  <p>{flag.explanation}</p>
                  {flag.associated_conditions.length ? (
                    <div className="associated-conditions">
                      <p className="condition-label">
                        {messages.context.associatedConditions}
                      </p>
                      <ul>
                        {flag.associated_conditions.map((condition) => (
                          <li key={condition}>{condition}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <SourceReferences
                    sourceIds={flag.source_ids}
                    sources={sources}
                  />
                </article>
              ))}
            </div>
          ) : (
            <article className="neutral-card">
              <h3>{messages.context.noFlagsTitle}</h3>
              <p>{messages.context.noFlags}</p>
            </article>
          )}
        </section>

        {statistics.length ? (
          <section
            className="context-section context-section-wide"
            aria-labelledby="statistics-heading"
          >
            <div className="section-title-row">
              <span className="section-number">03</span>
              <h2 id="statistics-heading">{messages.context.statistics}</h2>
            </div>
            <div className="statistic-list">
              {statistics.map((statistic) => (
                <article
                  className="context-card statistic-card"
                  key={statistic.id}
                >
                  <p className="card-kicker">
                    {messages.context.whoEstimateLabel}
                  </p>
                  <h3>{statistic.title}</h3>
                  <p>{statistic.statement}</p>
                  <p className="limitation">{statistic.limitation}</p>
                  <SourceReferences
                    sourceIds={statistic.source_ids}
                    sources={sources}
                  />
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="screen-actions">
        <Button variant="primary" type="button" onClick={onContinue}>
          {messages.context.choose} <span aria-hidden="true">→</span>
        </Button>
      </div>
    </section>
  )
}
