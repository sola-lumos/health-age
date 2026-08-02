import { useState, type FormEvent } from 'react'
import { describedBy, Field } from '../../components/Field'
import { messages } from '../../content/en'
import type {
  AssessmentDraft,
  AssessmentRequest,
  DatasetSex,
  TobaccoUse,
} from '../../types'

interface AboutYouScreenProps {
  draft: AssessmentDraft
  onDraftChange: (draft: AssessmentDraft) => void
  onSubmit: (request: AssessmentRequest) => void
  submitting: boolean
  requestError?: string
}

type FieldName = keyof AssessmentDraft
type FieldErrors = Partial<Record<FieldName, string>>

function wholeNumberInRange(value: string, min: number, max: number): boolean {
  if (!/^\d+$/.test(value)) return false
  const number = Number(value)
  return Number.isInteger(number) && number >= min && number <= max
}

function numberInRange(value: string, min: number, max: number): boolean {
  if (value.trim() === '') return false
  const number = Number(value)
  return Number.isFinite(number) && number >= min && number <= max
}

function validate(draft: AssessmentDraft): FieldErrors {
  const errors: FieldErrors = {}
  if (!wholeNumberInRange(draft.age, 40, 60)) {
    errors.age = messages.assessment.ageError
  }
  if (!draft.datasetSex) {
    errors.datasetSex = messages.assessment.sexError
  }
  if (!draft.tobaccoUse) {
    errors.tobaccoUse = messages.assessment.tobaccoError
  }
  for (const field of [
    'alcoholDaysPerWeek',
    'physicalActivityDaysPerWeek',
    'sugaryDrinkDaysPerWeek',
  ] as const) {
    if (!wholeNumberInRange(draft[field], 0, 7)) {
      errors[field] = messages.assessment.frequencyError
    }
  }
  if (!numberInRange(draft.fruitVegetableServingsPerDay, 0, 20)) {
    errors.fruitVegetableServingsPerDay = messages.assessment.servingsError
  }
  return errors
}

export function AboutYouScreen({
  draft,
  onDraftChange,
  onSubmit,
  submitting,
  requestError,
}: AboutYouScreenProps) {
  const [errors, setErrors] = useState<FieldErrors>({})

  const update = (field: FieldName, value: string) => {
    onDraftChange({ ...draft, [field]: value })
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validate(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    onSubmit({
      age: Number(draft.age),
      dataset_sex: draft.datasetSex as DatasetSex,
      lifestyle_answers: {
        tobacco_use: draft.tobaccoUse as TobaccoUse,
        alcohol_days_per_week: Number(draft.alcoholDaysPerWeek),
        physical_activity_days_per_week: Number(
          draft.physicalActivityDaysPerWeek,
        ),
        fruit_vegetable_servings_per_day: Number(
          draft.fruitVegetableServingsPerDay,
        ),
        sugary_drink_days_per_week: Number(draft.sugaryDrinkDaysPerWeek),
      },
    })
  }

  return (
    <section className="screen narrow-screen">
      <p className="eyebrow">{messages.assessment.eyebrow}</p>
      <h1 data-screen-heading tabIndex={-1}>
        {messages.assessment.title}
      </h1>
      <p className="screen-intro">{messages.assessment.intro}</p>

      {requestError ? (
        <div className="notice notice-error" role="alert">
          <strong>Assessment unavailable</strong>
          <p>{requestError}</p>
        </div>
      ) : null}

      <form className="assessment-form" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>{messages.assessment.demographics}</legend>
          <div className="two-column-fields">
            <Field
              label={messages.assessment.age}
              htmlFor="age"
              hint={messages.assessment.ageHint}
              error={errors.age}
            >
              <input
                id="age"
                name="age"
                type="number"
                inputMode="numeric"
                min="40"
                max="60"
                value={draft.age}
                onChange={(event) => update('age', event.target.value)}
                aria-describedby={describedBy('age', true, Boolean(errors.age))}
                aria-invalid={Boolean(errors.age)}
              />
            </Field>
            <Field
              label={messages.assessment.sex}
              htmlFor="dataset-sex"
              hint={messages.assessment.sexHint}
              error={errors.datasetSex}
            >
              <select
                id="dataset-sex"
                name="dataset-sex"
                value={draft.datasetSex}
                onChange={(event) => update('datasetSex', event.target.value)}
                aria-describedby={describedBy(
                  'dataset-sex',
                  true,
                  Boolean(errors.datasetSex),
                )}
                aria-invalid={Boolean(errors.datasetSex)}
              >
                <option value="">Select one</option>
                <option value="female">{messages.assessment.female}</option>
                <option value="male">{messages.assessment.male}</option>
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend>{messages.assessment.lifestyle}</legend>
          <Field
            label={messages.assessment.tobacco}
            htmlFor="tobacco-use"
            hint={messages.assessment.tobaccoHint}
            error={errors.tobaccoUse}
          >
            <select
              id="tobacco-use"
              name="tobacco-use"
              value={draft.tobaccoUse}
              onChange={(event) => update('tobaccoUse', event.target.value)}
              aria-describedby={describedBy(
                'tobacco-use',
                true,
                Boolean(errors.tobaccoUse),
              )}
              aria-invalid={Boolean(errors.tobaccoUse)}
            >
              <option value="">Select one</option>
              <option value="never">{messages.assessment.tobaccoNever}</option>
              <option value="former">{messages.assessment.tobaccoFormer}</option>
              <option value="current">{messages.assessment.tobaccoCurrent}</option>
            </select>
          </Field>

          <div className="two-column-fields">
            <FrequencyField
              id="alcohol-days"
              label={messages.assessment.alcoholDays}
              hint={messages.assessment.alcoholDaysHint}
              value={draft.alcoholDaysPerWeek}
              error={errors.alcoholDaysPerWeek}
              onChange={(value) => update('alcoholDaysPerWeek', value)}
            />
            <FrequencyField
              id="activity-days"
              label={messages.assessment.physicalActivityDays}
              hint={messages.assessment.physicalActivityDaysHint}
              value={draft.physicalActivityDaysPerWeek}
              error={errors.physicalActivityDaysPerWeek}
              onChange={(value) => update('physicalActivityDaysPerWeek', value)}
            />
            <Field
              label={messages.assessment.fruitVegetableServings}
              htmlFor="fruit-vegetable-servings"
              hint={messages.assessment.fruitVegetableServingsHint}
              error={errors.fruitVegetableServingsPerDay}
            >
              <input
                id="fruit-vegetable-servings"
                name="fruit-vegetable-servings"
                type="number"
                inputMode="decimal"
                min="0"
                max="20"
                step="0.1"
                value={draft.fruitVegetableServingsPerDay}
                onChange={(event) =>
                  update('fruitVegetableServingsPerDay', event.target.value)
                }
                aria-describedby={describedBy(
                  'fruit-vegetable-servings',
                  true,
                  Boolean(errors.fruitVegetableServingsPerDay),
                )}
                aria-invalid={Boolean(errors.fruitVegetableServingsPerDay)}
              />
            </Field>
            <FrequencyField
              id="sugary-drink-days"
              label={messages.assessment.sugaryDrinkDays}
              hint={messages.assessment.sugaryDrinkDaysHint}
              value={draft.sugaryDrinkDaysPerWeek}
              error={errors.sugaryDrinkDaysPerWeek}
              onChange={(value) => update('sugaryDrinkDaysPerWeek', value)}
            />
          </div>
        </fieldset>

        <button className="primary-button full-button" type="submit" disabled={submitting}>
          {submitting ? messages.common.loading : messages.assessment.submit}
        </button>
      </form>
    </section>
  )
}

interface FrequencyFieldProps {
  id: string
  label: string
  hint: string
  value: string
  error?: string
  onChange: (value: string) => void
}

function FrequencyField({
  id,
  label,
  hint,
  value,
  error,
  onChange,
}: FrequencyFieldProps) {
  return (
    <Field
      label={label}
      htmlFor={id}
      hint={hint}
      error={error}
    >
      <input
        id={id}
        name={id}
        type="number"
        inputMode="numeric"
        min="0"
        max="7"
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={describedBy(id, true, Boolean(error))}
        aria-invalid={Boolean(error)}
      />
    </Field>
  )
}
