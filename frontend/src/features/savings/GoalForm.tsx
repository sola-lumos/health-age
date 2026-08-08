import { useState, type FormEvent } from 'react'
import { Button, Input } from '../../components/ui'
import { messages } from '../../content/en'
import { saveActiveGoal } from '../../services/goalStorage'
import type { ActiveGoalV1, SavingsResponse } from '../../types'

interface GoalFormProps {
  action: ActiveGoalV1['action']
  existingGoal?: ActiveGoalV1
  calculation?: SavingsResponse
  onGoalSaved: (goal: ActiveGoalV1) => void
}

type GoalField = 'weeklyTarget' | 'targetDate'

function validateGoalField(
  field: GoalField,
  values: { weeklyTarget: string; targetDate: string },
): string | undefined {
  switch (field) {
    case 'weeklyTarget':
      return values.weeklyTarget.trim()
        ? undefined
        : messages.goal.weeklyTargetError
    case 'targetDate':
      return values.targetDate ? undefined : messages.goal.targetDateError
  }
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
  const [targetDate, setTargetDate] = useState(
    existingGoal?.target_date ?? '',
  )
  const [errors, setErrors] = useState<{
    weeklyTarget?: string
    targetDate?: string
  }>({})
  const [touched, setTouched] = useState<
    Partial<Record<GoalField, boolean>>
  >({})
  const [saveMessage, setSaveMessage] = useState<{
    status: 'success' | 'error'
    text: string
  }>()

  const getValues = () => ({ weeklyTarget, targetDate })

  const handleBlur = (field: GoalField) => {
    setTouched((current) => ({ ...current, [field]: true }))
    const err = validateGoalField(field, getValues())
    setErrors((current) => ({ ...current, [field]: err }))
  }

  // Only show errors for touched fields
  const visibleErrors = {
    weeklyTarget: touched.weeklyTarget ? errors.weeklyTarget : undefined,
    targetDate: touched.targetDate ? errors.targetDate : undefined,
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    // Touch all
    setTouched({ weeklyTarget: true, targetDate: true })

    const vals = getValues()
    const nextErrors = {
      weeklyTarget: validateGoalField('weeklyTarget', vals),
      targetDate: validateGoalField('targetDate', vals),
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
        <Input
          id="weekly-target"
          label={messages.goal.weeklyTarget}
          type="text"
          maxLength={160}
          value={weeklyTarget}
          placeholder={messages.goal.weeklyTargetPlaceholder}
          onChange={(e) => {
            setWeeklyTarget(e.target.value)
            if (touched.weeklyTarget) {
              setErrors((current) => ({ ...current, weeklyTarget: undefined }))
            }
          }}
          onFieldBlur={() => handleBlur('weeklyTarget')}
          error={visibleErrors.weeklyTarget}
        />
        <Input
          id="target-date"
          label={messages.goal.targetDate}
          type="date"
          value={targetDate}
          onInput={(e) => {
            setTargetDate(e.currentTarget.value)
            if (touched.targetDate) {
              setErrors((current) => ({ ...current, targetDate: undefined }))
            }
          }}
          onFieldBlur={() => handleBlur('targetDate')}
          error={visibleErrors.targetDate}
        />
        <Button variant="primary" fullWidth type="submit">
          {messages.goal.save}
        </Button>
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
