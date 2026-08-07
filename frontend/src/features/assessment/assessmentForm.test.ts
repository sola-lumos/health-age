import { describe, expect, it } from 'vitest'
import type { AssessmentDraft } from '../../types'
import { toAssessmentRequest, validateAssessmentDraft } from './assessmentForm'

const validDraft: AssessmentDraft = {
  age: '48',
  datasetSex: 'female',
  tobaccoUse: 'former',
  alcoholDaysPerWeek: '1',
  physicalActivityDaysPerWeek: '3',
  fruitVegetableServingsPerDay: '2.5',
  sugaryDrinkDaysPerWeek: '4',
}

describe('assessment form boundary', () => {
  it('converts a valid UI draft into the backend request contract', () => {
    expect(toAssessmentRequest(validDraft)).toEqual({
      age: 48,
      dataset_sex: 'female',
      lifestyle_answers: {
        tobacco_use: 'former',
        alcohol_days_per_week: 1,
        physical_activity_days_per_week: 3,
        fruit_vegetable_servings_per_day: 2.5,
        sugary_drink_days_per_week: 4,
      },
    })
  })

  it('returns field errors for answers outside the assessment contract', () => {
    expect(
      validateAssessmentDraft({
        ...validDraft,
        age: '61',
        datasetSex: '',
        tobaccoUse: '',
        alcoholDaysPerWeek: '2.5',
        fruitVegetableServingsPerDay: '21',
      }),
    ).toEqual({
      age: 'Enter an age from 40 to 60.',
      datasetSex: 'Select the sex category used by the dataset.',
      tobaccoUse: 'Select the option that describes your tobacco use.',
      alcoholDaysPerWeek: 'Enter a whole number from 0 to 7.',
      fruitVegetableServingsPerDay: 'Enter a number from 0 to 20.',
    })
  })
})
