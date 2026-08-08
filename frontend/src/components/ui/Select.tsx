import type { SelectHTMLAttributes, FocusEvent } from 'react'
import { Field } from '../Field'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  id: string
  label: string
  options: SelectOption[]
  placeholder?: string
  hint?: string
  error?: string
  onFieldBlur?: (e: FocusEvent<HTMLSelectElement>) => void
}

export function Select({
  id,
  label,
  options,
  placeholder = 'Select one',
  hint,
  error,
  onBlur,
  onFieldBlur,
  ...rest
}: SelectProps) {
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
      <select
        id={id}
        name={id}
        aria-describedby={describedBy}
        aria-invalid={hasError || undefined}
        onBlur={onFieldBlur ?? onBlur}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </Field>
  )
}
