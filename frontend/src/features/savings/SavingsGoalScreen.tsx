import { useMemo, useState } from 'react'
import { messages } from '../../content/en'
import type {
  ActiveGoalV1,
  Recommendation,
  SavingsBehaviourId,
  SavingsResponse,
} from '../../types'
import { GoalForm } from './GoalForm'
import { SavingsCalculator } from './SavingsCalculator'

interface SavingsGoalScreenProps {
  behaviour?: SavingsBehaviourId
  recommendation?: Recommendation
  existingGoal?: ActiveGoalV1
  onGoalSaved: (goal: ActiveGoalV1) => void
}

function formatRm(value: number): string {
  return `RM ${value.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function resultLabel(label: SavingsResponse['label']): string {
  if (label === 'net_savings') return messages.savings.positive
  if (label === 'additional_investment') return messages.savings.investment
  return messages.savings.noChange
}

export function SavingsGoalScreen({
  behaviour,
  recommendation,
  existingGoal,
  onGoalSaved,
}: SavingsGoalScreenProps) {
  const [calculation, setCalculation] = useState<SavingsResponse>()

  const goalAction = useMemo(() => {
    if (recommendation) {
      return {
        id: recommendation.id,
        label: recommendation.title,
        kind: 'health_action' as const,
      }
    }
    if (behaviour) {
      return {
        id: behaviour,
        label: `${messages.behaviours[behaviour]} ${messages.goal.spendingTargetSuffix}`,
        kind: 'savings_target' as const,
      }
    }
    return existingGoal?.action
  }, [behaviour, existingGoal, recommendation])

  return (
    <section className="screen savings-screen">
      <p className="eyebrow">{messages.savings.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.savings.title}
      </h1>

      <div className="savings-layout">
        {behaviour ? (
          <SavingsCalculator
            behaviour={behaviour}
            onCalculationChange={setCalculation}
          />
        ) : (
          <section
            className="calculator-panel"
            aria-labelledby="calculator-heading"
          >
            <p className="separation-label">{messages.savings.projectionLabel}</p>
            <h2 id="calculator-heading">{messages.savings.directSavings}</h2>
            <div className="neutral-card">
              <p>{messages.savings.noCalculator}</p>
            </div>
          </section>
        )}

        <section className="results-panel" aria-labelledby="results-heading">
          <p className="separation-label">{messages.savings.resultLabel}</p>
          <h2 id="results-heading">{messages.savings.periodsTitle}</h2>
          {calculation ? (
            <SavingsResults result={calculation} />
          ) : (
            <div className="empty-result" aria-live="polite">
              <span aria-hidden="true">RM</span>
              <p>{messages.savings.emptyResult}</p>
            </div>
          )}
          <p className="result-exclusions">{messages.savings.exclusions}</p>
        </section>
      </div>

      {existingGoal ? (
        <section className="existing-goal" aria-labelledby="existing-goal-heading">
          <p className="eyebrow">{messages.goal.existing}</p>
          <h2 id="existing-goal-heading">{existingGoal.action.label}</h2>
          <p>{existingGoal.weekly_target}</p>
          <span>
            {messages.goal.targetDateDisplay}: {existingGoal.target_date}
          </span>
        </section>
      ) : null}

      {goalAction ? (
        <GoalForm
          action={goalAction}
          existingGoal={existingGoal}
          calculation={calculation}
          onGoalSaved={onGoalSaved}
        />
      ) : null}
    </section>
  )
}

function SavingsResults({ result }: { result: SavingsResponse }) {
  const periods = [
    ['weekly', messages.savings.weekly],
    ['monthly', messages.savings.monthly],
    ['annual', messages.savings.annual],
  ] as const

  return (
    <div className={`savings-result ${result.label}`} aria-live="polite">
      <p className="result-label">{resultLabel(result.label)}</p>
      <div
        className="result-table"
        role="table"
        aria-label={messages.savings.tableLabel}
      >
        <div className="result-row result-header" role="row">
          <span role="columnheader">{messages.savings.period}</span>
          <span role="columnheader">{messages.savings.gross}</span>
          <span role="columnheader">{messages.savings.replacementLabel}</span>
          <span role="columnheader">{messages.savings.net}</span>
        </div>
        {periods.map(([key, label]) => {
          const period = result.periods[key]
          return (
            <div className="result-row" role="row" key={key}>
              <strong role="rowheader">{label}</strong>
              <span role="cell">{formatRm(period.gross)}</span>
              <span role="cell">{formatRm(period.replacement)}</span>
              <span role="cell">{formatRm(period.net)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
