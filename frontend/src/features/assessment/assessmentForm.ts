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
