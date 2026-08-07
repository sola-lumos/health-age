import { useState, type FormEvent } from 'react'
import { describedBy, Field } from '../../components/Field'
import { messages } from '../../content/en'
import { saveActiveGoal } from '../../services/goalStorage'
import type { ActiveGoalV1, SavingsResponse } from '../../types'

interface GoalFormProps {
  action: ActiveGoalV1['action']
  existingGoal?: ActiveGoalV1
  calculation?: SavingsResponse
  onGoalSaved: (goal: ActiveGoalV1) => void
}

export function GoalForm({
  action,
  existingGoal,
  calculation,
  onGoalSaved,
}: GoalFormProps) {
  const [weeklyTarget, setWeeklyTarget] = useState(
    existingGoal?.weekly_target ?? '',
  )
  const [targetDate, setTargetDate] = useState(existingGoal?.target_date ?? '')
  const [errors, setErrors] = useState<{
    weeklyTarget?: string
    targetDate?: string
  }>({})
  const [saveMessage, setSaveMessage] = useState<{
    status: 'success' | 'error'
    text: string
  }>()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    const nextErrors = {
      weeklyTarget: weeklyTarget.trim()
        ? undefined
        : messages.goal.weeklyTargetError,
      targetDate: targetDate ? undefined : messages.goal.targetDateError,
    }
    setErrors(nextErrors)
    if (nextErrors.weeklyTarget || nextErrors.targetDate) return

    const goal: ActiveGoalV1 = {
      schema_version: 1,
      saved_at: new Date().toISOString(),
      action,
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
    <section className="goal-panel" aria-labelledby="goal-heading">
      <div>
        <p className="eyebrow">{messages.goal.storageEyebrow}</p>
        <h2 id="goal-heading">{messages.goal.title}</h2>
        <p>{messages.goal.localOnly}</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="goal-focus">
          <span>{messages.goal.action}</span>
          <strong>{action.label}</strong>
        </div>
        <Field
          label={messages.goal.weeklyTarget}
          htmlFor="weekly-target"
          error={errors.weeklyTarget}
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
              setErrors((current) => ({
                ...current,
                weeklyTarget: undefined,
              }))
            }}
            aria-describedby={describedBy(
              'weekly-target',
              false,
              Boolean(errors.weeklyTarget),
            )}
            aria-invalid={Boolean(errors.weeklyTarget)}
          />
        </Field>
        <Field
          label={messages.goal.targetDate}
          htmlFor="target-date"
          error={errors.targetDate}
        >
          <input
            id="target-date"
            name="target-date"
            type="date"
            value={targetDate}
            onInput={(event) => {
              setTargetDate(event.currentTarget.value)
              setErrors((current) => ({
                ...current,
                targetDate: undefined,
              }))
            }}
            aria-describedby={describedBy(
              'target-date',
              false,
              Boolean(errors.targetDate),
            )}
            aria-invalid={Boolean(errors.targetDate)}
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
  )
}
