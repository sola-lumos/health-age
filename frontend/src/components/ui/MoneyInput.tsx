import type { InputHTMLAttributes, FocusEvent } from 'react'
import { Field } from '../Field'

interface MoneyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  id: string
  label: string
  currency?: string
  hint?: string
  error?: string
  onFieldBlur?: (e: FocusEvent<HTMLInputElement>) => void
}

export function MoneyInput({
  id,
  label,
  currency = 'RM',
  hint,
  error,
  onBlur,
  onFieldBlur,
  ...rest
}: MoneyInputProps) {
  const hasHint = Boolean(hint)
  const hasError = Boolean(error)
  const describedByIds = [
    hasHint ? `${id}-hint` : '',
    hasError ? `${id}-error` : '',
  ]
    .filter(Boolean)
    .join(' ')
  const describedBy = describedByIds || undefined

  return (
    <Field label={label} htmlFor={id} hint={hint} error={error}>
      <div className="money-input">
        <span aria-hidden="true">{currency}</span>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          aria-describedby={describedBy}
          aria-invalid={hasError || undefined}
          onBlur={onFieldBlur ?? onBlur}
          {...rest}
        />
      </div>
    </Field>
  )
}
