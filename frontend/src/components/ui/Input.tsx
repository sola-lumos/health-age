import type { InputHTMLAttributes, FocusEvent } from 'react'
import { Field } from '../Field'

type InputType = 'text' | 'number' | 'date' | 'email' | 'password'

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> {
  id: string
  label: string
  type?: InputType
  hint?: string
  error?: string
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
  onFieldBlur?: (e: FocusEvent<HTMLInputElement>) => void
}

export function Input({
  id,
  label,
  type = 'text',
  hint,
  error,
  className = '',
  onBlur,
  onFieldBlur,
  ...rest
}: InputProps) {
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
      <input
        id={id}
        name={id}
        type={type}
        className={className}
        aria-describedby={describedBy}
        aria-invalid={hasError || undefined}
        onBlur={onFieldBlur ?? onBlur}
        {...rest}
      />
    </Field>
  )
}
