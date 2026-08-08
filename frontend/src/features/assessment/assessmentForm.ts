import { messages } from '../../content/en'
import type {
  AssessmentDraft,
  AssessmentRequest,
  DatasetSex,
  TobaccoUse,
} from '../../types'

export type AssessmentFieldErrors = Partial<
  Record<keyof AssessmentDraft, string>
>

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

export function validateAssessmentDraft(
  draft: AssessmentDraft,
): AssessmentFieldErrors {
  const errors: AssessmentFieldErrors = {}
  for (const field of ASSESSMENT_FIELDS) {
    const err = validateAssessmentField(field, draft[field])
    if (err) errors[field] = err
  }
  return errors
}

type AssessmentField = keyof AssessmentDraft
const ASSESSMENT_FIELDS: AssessmentField[] = [
  'age',
  'datasetSex',
  'tobaccoUse',
  'alcoholDaysPerWeek',
  'physicalActivityDaysPerWeek',
  'fruitVegetableServingsPerDay',
  'sugaryDrinkDaysPerWeek',
]

export function validateAssessmentField(
  field: AssessmentField,
  value: string,
): string | undefined {
  switch (field) {
    case 'age':
      if (!wholeNumberInRange(value, 40, 60))
        return messages.assessment.ageError
      break
    case 'datasetSex':
      if (!value) return messages.assessment.sexError
      break
    case 'tobaccoUse':
      if (!value) return messages.assessment.tobaccoError
      break
    case 'alcoholDaysPerWeek':
    case 'physicalActivityDaysPerWeek':
    case 'sugaryDrinkDaysPerWeek':
      if (!wholeNumberInRange(value, 0, 7))
        return messages.assessment.frequencyError
      break
    case 'fruitVegetableServingsPerDay':
      if (!numberInRange(value, 0, 20))
        return messages.assessment.servingsError
      break
  }
  return undefined
}

export function toAssessmentRequest(draft: AssessmentDraft): AssessmentRequest {
  return {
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
  }
}
