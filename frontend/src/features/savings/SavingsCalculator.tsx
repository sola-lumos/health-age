import { useState, type FormEvent } from 'react'
import { describedBy, Field } from '../../components/Field'
import { messages } from '../../content/en'
import { calculateSavings } from '../../services/api'
import type {
  SavingsBehaviourId,
  SavingsRequest,
  SavingsResponse,
} from '../../types'

interface SavingsCalculatorProps {
  behaviour: SavingsBehaviourId
  onCalculationChange: (calculation?: SavingsResponse) => void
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

export function SavingsCalculator({
  behaviour,
  onCalculationChange,
}: SavingsCalculatorProps) {
  const [money, setMoney] = useState<MoneyDraft>({
    current: '',
    target: '',
    replacement: '',
  })
  const [errors, setErrors] = useState<MoneyErrors>({})
  const [calculating, setCalculating] = useState(false)

  const updateMoney = (field: keyof MoneyDraft, value: string) => {
    setMoney((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }))
    onCalculationChange(undefined)
  }

  const handleCalculate = async (event: FormEvent) => {
    event.preventDefault()

    const nextErrors: MoneyErrors = {}
    for (const field of ['current', 'target', 'replacement'] as const) {
      if (!validMoney(money[field])) {
        nextErrors[field] = messages.savings.moneyError
      }
    }
    if (
      !nextErrors.current &&
      !nextErrors.target &&
      Number(money.target) > Number(money.current)
    ) {
      nextErrors.target = messages.savings.targetError
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const request: SavingsRequest = {
      behaviour,
      current_weekly: Number(money.current),
      target_weekly: Number(money.target),
      replacement_weekly: Number(money.replacement),
    }

    setCalculating(true)
    try {
      onCalculationChange(await calculateSavings(request))
    } catch {
      setErrors({ form: messages.savings.calculationError })
    } finally {
      setCalculating(false)
    }
  }

  return (
    <section className="calculator-panel" aria-labelledby="calculator-heading">
      <p className="separation-label">{messages.savings.projectionLabel}</p>
      <h2 id="calculator-heading">{messages.savings.directSavings}</h2>
      <p className="selected-behaviour">
        {messages.savings.forBehaviour}{' '}
        <strong>{messages.behaviours[behaviour]}</strong>
      </p>
      <form onSubmit={handleCalculate} noValidate>
        <MoneyField
          id="current-weekly"
          label={messages.savings.current}
          value={money.current}
          error={errors.current}
          onChange={(value) => updateMoney('current', value)}
        />
        <MoneyField
          id="target-weekly"
          label={messages.savings.target}
          value={money.target}
          error={errors.target}
          onChange={(value) => updateMoney('target', value)}
        />
        <MoneyField
          id="replacement-weekly"
          label={messages.savings.replacement}
          value={money.replacement}
          error={errors.replacement}
          onChange={(value) => updateMoney('replacement', value)}
        />
        {errors.form ? (
          <div className="notice notice-error" role="alert">
            {errors.form}
          </div>
        ) : null}
        <button
          className="secondary-button full-button"
          type="submit"
          disabled={calculating}
        >
          {calculating ? messages.common.loading : messages.savings.calculate}
        </button>
      </form>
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
