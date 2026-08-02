import { useMemo, useState, type FormEvent } from 'react'
import { describedBy, Field } from '../../components/Field'
import { messages } from '../../content/en'
import { calculateSavings } from '../../services/api'
import { saveActiveGoal } from '../../services/goalStorage'
import type {
  ActiveGoalV1,
  Recommendation,
  SavingsBehaviourId,
  SavingsRequest,
  SavingsResponse,
} from '../../types'

interface SavingsGoalScreenProps {
  behaviour?: SavingsBehaviourId
  recommendation?: Recommendation
  existingGoal?: ActiveGoalV1
  onGoalSaved: (goal: ActiveGoalV1) => void
}

interface MoneyDraft {
  current: string
  target: string
  replacement: string
}

type MoneyErrors = Partial<Record<keyof MoneyDraft | 'form', string>>

const MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/

function validMoney(value: string): boolean {
  return MONEY_PATTERN.test(value) && Number.isFinite(Number(value))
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
  const [money, setMoney] = useState<MoneyDraft>({
    current: '',
    target: '',
    replacement: '',
  })
  const [moneyErrors, setMoneyErrors] = useState<MoneyErrors>({})
  const [calculating, setCalculating] = useState(false)
  const [calculation, setCalculation] = useState<SavingsResponse>()
  const [weeklyTarget, setWeeklyTarget] = useState(existingGoal?.weekly_target ?? '')
  const [targetDate, setTargetDate] = useState(existingGoal?.target_date ?? '')
  const [goalErrors, setGoalErrors] = useState<{
    weeklyTarget?: string
    targetDate?: string
  }>({})
  const [saveMessage, setSaveMessage] = useState<{
    status: 'success' | 'error'
    text: string
  }>()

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
        label: `${messages.behaviours[behaviour]} spending target`,
        kind: 'savings_target' as const,
      }
    }
    return existingGoal?.action
  }, [behaviour, existingGoal, recommendation])

  const updateMoney = (field: keyof MoneyDraft, value: string) => {
    setMoney((current) => ({ ...current, [field]: value }))
    setMoneyErrors((current) => ({ ...current, [field]: undefined, form: undefined }))
    setCalculation(undefined)
  }

  const handleCalculate = async (event: FormEvent) => {
    event.preventDefault()
    if (!behaviour) return

    const errors: MoneyErrors = {}
    for (const field of ['current', 'target', 'replacement'] as const) {
      if (!validMoney(money[field])) {
        errors[field] = messages.savings.moneyError
      }
    }
    if (
      !errors.current &&
      !errors.target &&
      Number(money.target) > Number(money.current)
    ) {
      errors.target = messages.savings.targetError
    }
    setMoneyErrors(errors)
    if (Object.keys(errors).length) return

    const request: SavingsRequest = {
      behaviour,
      current_weekly: Number(money.current),
      target_weekly: Number(money.target),
      replacement_weekly: Number(money.replacement),
    }

    setCalculating(true)
    try {
      setCalculation(await calculateSavings(request))
    } catch {
      setMoneyErrors({ form: messages.savings.calculationError })
    } finally {
      setCalculating(false)
    }
  }

  const handleGoalSave = (event: FormEvent) => {
    event.preventDefault()
    if (!goalAction) return

    const errors = {
      weeklyTarget: weeklyTarget.trim()
        ? undefined
        : messages.goal.weeklyTargetError,
      targetDate: targetDate ? undefined : messages.goal.targetDateError,
    }
    setGoalErrors(errors)
    if (errors.weeklyTarget || errors.targetDate) return

    const goal: ActiveGoalV1 = {
      schema_version: 1,
      saved_at: new Date().toISOString(),
      action: goalAction,
      weekly_target: weeklyTarget.trim(),
      target_date: targetDate,
      ...(calculation ? { savings_snapshot: calculation } : {}),
    }
    const result = saveActiveGoal(goal)
    onGoalSaved(goal)
    setSaveMessage({
      status: result.ok ? 'success' : 'error',
      text: result.ok
        ? result.replaced
          ? messages.goal.replaced
          : messages.goal.saved
        : messages.goal.saveFailed,
    })
  }

  return (
    <section className="screen savings-screen">
      <p className="eyebrow">{messages.savings.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.savings.title}
      </h1>

      <div className="savings-layout">
        <section className="calculator-panel" aria-labelledby="calculator-heading">
          <p className="separation-label">Financial projection</p>
          <h2 id="calculator-heading">{messages.savings.directSavings}</h2>
          {behaviour ? (
            <>
              <p className="selected-behaviour">
                For <strong>{messages.behaviours[behaviour]}</strong>
              </p>
              <form onSubmit={handleCalculate} noValidate>
                <MoneyField
                  id="current-weekly"
                  label={messages.savings.current}
                  value={money.current}
                  error={moneyErrors.current}
                  onChange={(value) => updateMoney('current', value)}
                />
                <MoneyField
                  id="target-weekly"
                  label={messages.savings.target}
                  value={money.target}
                  error={moneyErrors.target}
                  onChange={(value) => updateMoney('target', value)}
                />
                <MoneyField
                  id="replacement-weekly"
                  label={messages.savings.replacement}
                  value={money.replacement}
                  error={moneyErrors.replacement}
                  onChange={(value) => updateMoney('replacement', value)}
                />
                {moneyErrors.form ? (
                  <div className="notice notice-error" role="alert">
                    {moneyErrors.form}
                  </div>
                ) : null}
                <button
                  className="secondary-button full-button"
                  type="submit"
                  disabled={calculating}
                >
                  {calculating
                    ? messages.common.loading
                    : messages.savings.calculate}
                </button>
              </form>
            </>
          ) : (
            <div className="neutral-card">
              <p>{messages.savings.noCalculator}</p>
            </div>
          )}
        </section>

        <section className="results-panel" aria-labelledby="results-heading">
          <p className="separation-label">Calculation result</p>
          <h2 id="results-heading">Weekly, monthly and annual</h2>
          {calculation ? (
            <SavingsResults result={calculation} />
          ) : (
            <div className="empty-result" aria-live="polite">
              <span aria-hidden="true">RM</span>
              <p>Your calculation will appear here.</p>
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
          <span>Target date: {existingGoal.target_date}</span>
        </section>
      ) : null}

      {goalAction ? (
        <section className="goal-panel" aria-labelledby="goal-heading">
          <div>
            <p className="eyebrow">Stored on this browser</p>
            <h2 id="goal-heading">{messages.goal.title}</h2>
            <p>{messages.goal.localOnly}</p>
          </div>
          <form onSubmit={handleGoalSave} noValidate>
            <div className="goal-focus">
              <span>{messages.goal.action}</span>
              <strong>{goalAction.label}</strong>
            </div>
            <Field
              label={messages.goal.weeklyTarget}
              htmlFor="weekly-target"
              error={goalErrors.weeklyTarget}
            >
              <input
                id="weekly-target"
                name="weekly-target"
                type="text"
                maxLength={160}
                value={weeklyTarget}
                placeholder={messages.goal.weeklyTargetPlaceholder}
                onChange={(event) => {
                  setWeeklyTarget(event.target.value)
                  setGoalErrors((current) => ({
                    ...current,
                    weeklyTarget: undefined,
                  }))
                }}
                aria-describedby={describedBy(
                  'weekly-target',
                  false,
                  Boolean(goalErrors.weeklyTarget),
                )}
                aria-invalid={Boolean(goalErrors.weeklyTarget)}
              />
            </Field>
            <Field
              label={messages.goal.targetDate}
              htmlFor="target-date"
              error={goalErrors.targetDate}
            >
              <input
                id="target-date"
                name="target-date"
                type="date"
                value={targetDate}
                onInput={(event) => {
                  setTargetDate(event.currentTarget.value)
                  setGoalErrors((current) => ({
                    ...current,
                    targetDate: undefined,
                  }))
                }}
                aria-describedby={describedBy(
                  'target-date',
                  false,
                  Boolean(goalErrors.targetDate),
                )}
                aria-invalid={Boolean(goalErrors.targetDate)}
              />
            </Field>
            <button className="primary-button full-button" type="submit">
              {messages.goal.save}
            </button>
            {saveMessage ? (
              <p
                className={`save-message ${saveMessage.status}`}
                role={saveMessage.status === 'error' ? 'alert' : 'status'}
              >
                {saveMessage.text}
              </p>
            ) : null}
          </form>
        </section>
      ) : null}
    </section>
  )
}

interface MoneyFieldProps {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
}

function MoneyField({ id, label, value, error, onChange }: MoneyFieldProps) {
  return (
    <Field
      label={label}
      htmlFor={id}
      hint={messages.savings.moneyHint}
      error={error}
    >
      <div className="money-input">
        <span aria-hidden="true">RM</span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={describedBy(id, true, Boolean(error))}
          aria-invalid={Boolean(error)}
        />
      </div>
    </Field>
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
      <div className="result-table" role="table" aria-label="Savings projection">
        <div className="result-row result-header" role="row">
          <span role="columnheader">Period</span>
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
