import { useState, type FormEvent } from 'react'
import { Button, MoneyInput, NoticeBar } from '../../components/ui'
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

type MoneyField = keyof MoneyDraft
type MoneyErrors = Partial<Record<MoneyField | 'form', string>>

const MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/

function validMoney(value: string): boolean {
  return MONEY_PATTERN.test(value) && Number.isFinite(Number(value))
}

function isEmpty(value: string): boolean {
  return value.trim() === ''
}

function validateMoneyField(
  field: MoneyField,
  money: MoneyDraft,
): string | undefined {
  // replacement is optional
  if (field === 'replacement' && isEmpty(money.replacement)) {
    return undefined
  }
  if (!validMoney(money[field])) {
    return messages.savings.moneyError
  }
  if (
    field === 'target' &&
    validMoney(money.current) &&
    Number(money.target) > Number(money.current)
  ) {
    return messages.savings.targetError
  }
  return undefined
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
  const [touched, setTouched] = useState<Partial<Record<MoneyField, boolean>>>(
    {},
  )
  const [calculating, setCalculating] = useState(false)

  const updateMoney = (field: MoneyField, value: string) => {
    setMoney((current) => ({ ...current, [field]: value }))
    // Re-validate if already touched
    if (touched[field]) {
      const err = validateMoneyField(field, { ...money, [field]: value })
      setErrors((current) => ({
        ...current,
        [field]: err,
        form: undefined,
      }))
    } else {
      setErrors((current) => ({
        ...current,
        [field]: undefined,
        form: undefined,
      }))
    }
    onCalculationChange(undefined)
  }

  const handleBlur = (field: MoneyField) => {
    setTouched((current) => ({ ...current, [field]: true }))
    const err = validateMoneyField(field, money)
    setErrors((current) => ({ ...current, [field]: err }))
  }

  // Only show errors for touched fields
  const visibleErrors: MoneyErrors = { form: errors.form }
  for (const key of ['current', 'target', 'replacement'] as MoneyField[]) {
    if (touched[key]) {
      visibleErrors[key] = errors[key]
    }
  }

  const handleCalculate = async (event: FormEvent) => {
    event.preventDefault()

    // Touch all fields
    setTouched({ current: true, target: true, replacement: true })

    const nextErrors: MoneyErrors = {}
    for (const field of ['current', 'target', 'replacement'] as const) {
      const err = validateMoneyField(field, money)
      if (err) nextErrors[field] = err
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const request: SavingsRequest = {
      behaviour,
      current_weekly: Number(money.current),
      target_weekly: Number(money.target),
      replacement_weekly: isEmpty(money.replacement)
        ? 0
        : Number(money.replacement),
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
        <MoneyInput
          id="current-weekly"
          label={messages.savings.current}
          hint={messages.savings.moneyHint}
          value={money.current}
          onChange={(e) => updateMoney('current', e.target.value)}
          onFieldBlur={() => handleBlur('current')}
          error={visibleErrors.current}
        />
        <MoneyInput
          id="target-weekly"
          label={messages.savings.target}
          hint={messages.savings.moneyHint}
          value={money.target}
          onChange={(e) => updateMoney('target', e.target.value)}
          onFieldBlur={() => handleBlur('target')}
          error={visibleErrors.target}
        />
        <MoneyInput
          id="replacement-weekly"
          label={messages.savings.replacement}
          hint={messages.savings.moneyHint}
          value={money.replacement}
          onChange={(e) => updateMoney('replacement', e.target.value)}
          onFieldBlur={() => handleBlur('replacement')}
          error={visibleErrors.replacement}
        />
        {errors.form ? (
          <NoticeBar variant="error" role="alert">
            {errors.form}
          </NoticeBar>
        ) : null}
        <Button
          variant="secondary"
          fullWidth
          type="submit"
          loading={calculating}
        >
          {calculating ? messages.common.loading : messages.savings.calculate}
        </Button>
      </form>
    </section>
  )
}
