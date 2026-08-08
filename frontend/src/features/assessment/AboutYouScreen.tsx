import { useState, type FormEvent } from 'react'
import { Input, Select, Button, NoticeBar } from '../../components/ui'
import { messages } from '../../content/en'
import type { AssessmentDraft, AssessmentRequest } from '../../types'
import {
  toAssessmentRequest,
  validateAssessmentDraft,
  validateAssessmentField,
  type AssessmentFieldErrors,
} from './assessmentForm'

interface AboutYouScreenProps {
  draft: AssessmentDraft
  onDraftChange: (draft: AssessmentDraft) => void
  onSubmit: (request: AssessmentRequest) => void
  submitting: boolean
  requestError?: string
}

type FieldName = keyof AssessmentDraft

const SEX_OPTIONS = [
  { value: 'female', label: messages.assessment.female },
  { value: 'male', label: messages.assessment.male },
]

const TOBACCO_OPTIONS = [
  { value: 'never', label: messages.assessment.tobaccoNever },
  { value: 'former', label: messages.assessment.tobaccoFormer },
  { value: 'current', label: messages.assessment.tobaccoCurrent },
]

export function AboutYouScreen({
  draft,
  onDraftChange,
  onSubmit,
  submitting,
  requestError,
}: AboutYouScreenProps) {
  const [errors, setErrors] = useState<AssessmentFieldErrors>({})
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  )

  const update = (field: FieldName, value: string) => {
    onDraftChange({ ...draft, [field]: value })
    // Re-validate on change if already touched
    if (touched[field]) {
      const err = validateAssessmentField(field, value)
      setErrors((current) => ({ ...current, [field]: err }))
    }
  }

  const handleBlur = (field: FieldName) => {
    setTouched((current) => ({ ...current, [field]: true }))
    const err = validateAssessmentField(field, draft[field])
    setErrors((current) => ({ ...current, [field]: err }))
  }

  // Only show errors for touched fields (or on submit, all get touched)
  const visibleErrors: AssessmentFieldErrors = {}
  for (const key of Object.keys(errors) as FieldName[]) {
    if (touched[key]) {
      visibleErrors[key] = errors[key]
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    // Touch all fields before validating
    const allTouched: Record<string, boolean> = {}
    const allFields: FieldName[] = [
      'age',
      'datasetSex',
      'tobaccoUse',
      'alcoholDaysPerWeek',
      'physicalActivityDaysPerWeek',
      'fruitVegetableServingsPerDay',
      'sugaryDrinkDaysPerWeek',
    ]
    for (const f of allFields) allTouched[f] = true
    setTouched(allTouched)

    const nextErrors = validateAssessmentDraft(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    onSubmit(toAssessmentRequest(draft))
  }

  return (
    <section className="screen narrow-screen">
      <p className="eyebrow">{messages.assessment.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.assessment.title}
      </h1>
      <p className="screen-intro">{messages.assessment.intro}</p>

      {requestError ? (
        <NoticeBar variant="error" role="alert">
          <strong>Assessment unavailable</strong>
          <p>{requestError}</p>
        </NoticeBar>
      ) : null}

      <form className="assessment-form" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <h2 className="section-title">{messages.assessment.demographics}</h2>
          <div className="two-column-fields">
            <Input
              id="age"
              label={messages.assessment.age}
              type="number"
              inputMode="numeric"
              min="40"
              max="60"
              value={draft.age}
              onChange={(e) => update('age', e.target.value)}
              onFieldBlur={() => handleBlur('age')}
              error={visibleErrors.age}
            />
            <Select
              id="dataset-sex"
              label={messages.assessment.sex}
              options={SEX_OPTIONS}
              value={draft.datasetSex}
              onChange={(e) => update('datasetSex', e.target.value)}
              onFieldBlur={() => handleBlur('datasetSex')}
              error={visibleErrors.datasetSex}
            />
          </div>
        </fieldset>

        <fieldset>
          <h2 className="section-title">{messages.assessment.lifestyle}</h2>
          <Select
            id="tobacco-use"
            label={messages.assessment.tobacco}
            options={TOBACCO_OPTIONS}
            value={draft.tobaccoUse}
            onChange={(e) => update('tobaccoUse', e.target.value)}
            onFieldBlur={() => handleBlur('tobaccoUse')}
            error={visibleErrors.tobaccoUse}
          />

          <div className="two-column-fields">
            <Input
              id="alcohol-days"
              label={messages.assessment.alcoholDays}
              type="number"
              inputMode="numeric"
              min="0"
              max="7"
              step="1"
              value={draft.alcoholDaysPerWeek}
              onChange={(e) => update('alcoholDaysPerWeek', e.target.value)}
              onFieldBlur={() => handleBlur('alcoholDaysPerWeek')}
              error={visibleErrors.alcoholDaysPerWeek}
            />
            <Input
              id="activity-days"
              label={messages.assessment.physicalActivityDays}
              type="number"
              inputMode="numeric"
              min="0"
              max="7"
              step="1"
              value={draft.physicalActivityDaysPerWeek}
              onChange={(e) =>
                update('physicalActivityDaysPerWeek', e.target.value)
              }
              onFieldBlur={() => handleBlur('physicalActivityDaysPerWeek')}
              error={visibleErrors.physicalActivityDaysPerWeek}
            />
            <Input
              id="fruit-vegetable-servings"
              label={messages.assessment.fruitVegetableServings}
              hint={messages.assessment.fruitVegetableServingsHint}
              type="number"
              inputMode="decimal"
              min="0"
              max="20"
              step="0.1"
              value={draft.fruitVegetableServingsPerDay}
              onChange={(e) =>
                update('fruitVegetableServingsPerDay', e.target.value)
              }
              onFieldBlur={() => handleBlur('fruitVegetableServingsPerDay')}
              error={visibleErrors.fruitVegetableServingsPerDay}
            />
            <Input
              id="sugary-drink-days"
              label={messages.assessment.sugaryDrinkDays}
              type="number"
              inputMode="numeric"
              min="0"
              max="7"
              step="1"
              value={draft.sugaryDrinkDaysPerWeek}
              onChange={(e) =>
                update('sugaryDrinkDaysPerWeek', e.target.value)
              }
              onFieldBlur={() => handleBlur('sugaryDrinkDaysPerWeek')}
              error={visibleErrors.sugaryDrinkDaysPerWeek}
            />
          </div>
        </fieldset>

        <Button
          variant="primary"
          fullWidth
          type="submit"
          loading={submitting}
        >
          {submitting ? messages.common.loading : messages.assessment.submit}
        </Button>
      </form>
    </section>
  )
}
