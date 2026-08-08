import type { InputHTMLAttributes, ReactNode } from 'react'

interface ChoiceCardProps {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  compact?: boolean
  children: ReactNode
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'name' | 'value' | 'checked' | 'onChange'
  >
}

export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  compact = false,
  children,
  inputProps,
}: ChoiceCardProps) {
  const classes = [
    'choice-card',
    compact ? 'compact' : '',
    checked ? 'selected' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <label className={classes}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        {...inputProps}
      />
      <span className="choice-content">{children}</span>
      <span className="choice-indicator" aria-hidden="true" />
    </label>
  )
}
