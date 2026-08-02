import { SourceReferences } from '../../components/SourceReferences'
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
  const unavailable = assessment.unavailable_features
  const lifestyleRulesUnavailable = unavailable.some(
    (feature) => feature.id === 'lifestyle_evidence_rules',
  )

  return (
    <section className="screen">
      <p className="eyebrow">{messages.context.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.context.title}
      </h1>
      <p className="screen-intro">{messages.context.separation}</p>

      <div className="context-grid">
        <section className="context-section" aria-labelledby="population-heading">
          <div className="section-title-row">
            <span className="section-number">01</span>
            <h2 id="population-heading">{messages.context.population}</h2>
          </div>
          {context.status === 'available' ? (
            <article className="context-card population-card">
              <p className="card-kicker">Population observation</p>
              <h3>{context.title}</h3>
              {context.value !== null ? (
                <p className="context-value">
                  {context.value} <span>{context.unit}</span>
                </p>
              ) : null}
              <p>{context.summary}</p>
              {context.data_as_of ? <p>Data as of {context.data_as_of}</p> : null}
              {context.limitation ? (
                <p className="limitation">Limitation: {context.limitation}</p>
              ) : null}
              <p className="method-description">
                <strong>{messages.context.mortalityMethodLabel}:</strong>{' '}
                {messages.context.mortalityMethod}
              </p>
              <SourceReferences
                sourceIds={context.source_id ? [context.source_id] : undefined}
                sources={sources}
              />
            </article>
          ) : (
            <article className="notice notice-warning">
              <p className="card-kicker">Feature unavailable</p>
              <h3>{context.title}</h3>
              <p>{context.reason ?? context.summary}</p>
              <SourceReferences
                sourceIds={context.source_id ? [context.source_id] : undefined}
                sources={sources}
              />
            </article>
          )}
        </section>

        <section className="context-section" aria-labelledby="lifestyle-heading">
          <div className="section-title-row">
            <span className="section-number">02</span>
            <h2 id="lifestyle-heading">{messages.context.lifestyle}</h2>
          </div>
          {flags.length ? (
            <div className="flag-list">
              {flags.map((flag) => (
                <article className="context-card flag-card" key={flag.id}>
                  <p className="card-kicker">{flag.area.replaceAll('_', ' ')}</p>
                  <h3>{flag.title}</h3>
                  <p>{flag.explanation}</p>
                  <SourceReferences sourceIds={flag.source_ids} sources={sources} />
                </article>
              ))}
            </div>
          ) : (
            <article className="neutral-card">
              <p>
                {lifestyleRulesUnavailable
                  ? messages.context.emptyFlags
                  : messages.context.noFlags}
              </p>
              {!lifestyleRulesUnavailable ? (
                <p>{messages.context.maintenance}</p>
              ) : null}
            </article>
          )}
        </section>
      </div>

      {unavailable.length ? (
        <section className="unavailable-section" aria-labelledby="unavailable-heading">
          <div className="section-title-row">
            <span className="section-number">03</span>
            <h2 id="unavailable-heading">{messages.context.unavailable}</h2>
          </div>
          <div className="unavailable-grid">
            {unavailable.map((feature) => (
              <article className="notice notice-warning" key={feature.id}>
                <h3>{feature.title}</h3>
                <p>{feature.explanation}</p>
                <SourceReferences sourceIds={feature.source_ids} sources={sources} />
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <div className="screen-actions">
        <button className="primary-button" type="button" onClick={onContinue}>
          {messages.context.choose} <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  )
}
