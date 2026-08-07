import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  ActiveGoalV1,
  AssessmentRequest,
  AssessmentResponse,
} from '../../types'
import { useJourneyController } from './useJourneyController'

const api = vi.hoisted(() => ({
  getHealth: vi.fn(),
  getSources: vi.fn(),
  submitAssessment: vi.fn(),
}))

const goalStorage = vi.hoisted(() => ({
  loadActiveGoal: vi.fn(),
}))

vi.mock('../../services/api', () => api)
vi.mock('../../services/goalStorage', () => goalStorage)

const request: AssessmentRequest = {
  age: 48,
  dataset_sex: 'female',
  lifestyle_answers: {
    tobacco_use: 'never',
    alcohol_days_per_week: 0,
    physical_activity_days_per_week: 3,
    fruit_vegetable_servings_per_day: 4,
    sugary_drink_days_per_week: 2,
  },
}

const assessment: AssessmentResponse = {
  population_context: {
    status: 'unavailable',
    title: 'Population context unavailable',
    summary: null,
    value: null,
    unit: null,
    data_as_of: null,
    source_id: null,
    limitation: 'No personal estimate is produced.',
    reason: 'Test fixture',
  },
  lifestyle_flags: [],
  recommendations: [],
  unavailable_features: [],
  eligible_savings_behaviours: ['sugary_drinks'],
}

const savedGoal: ActiveGoalV1 = {
  schema_version: 1,
  saved_at: '2026-08-08T00:00:00.000Z',
  action: {
    id: 'sugary_drinks',
    label: 'Sugary drinks spending target',
    kind: 'savings_target',
  },
  weekly_target: 'Choose water on 3 weekdays',
  target_date: '2026-09-01',
}

describe('MAHA journey controller', () => {
  beforeEach(() => {
    api.getHealth.mockResolvedValue({ status: 'ok', version: '0.1.0' })
    api.getSources.mockResolvedValue({
      sources: [],
      registryStatus: 'available',
      reason: null,
    })
    api.submitAssessment.mockResolvedValue(assessment)
    goalStorage.loadActiveGoal.mockReturnValue({ status: 'empty' })
  })

  it('uses named transitions and preserves the assessment draft when navigating back', () => {
    const { result } = renderHook(() => useJourneyController())

    expect(result.current.screen).toBe('welcome')
    expect(result.current.step).toBe(1)

    act(() => result.current.start())
    act(() =>
      result.current.updateDraft({
        ...result.current.draft,
        age: '48',
      }),
    )
    act(() => result.current.goBack())
    act(() => result.current.start())

    expect(result.current.screen).toBe('assessment')
    expect(result.current.draft.age).toBe('48')
  })

  it('rejects transitions whose prerequisites or source screen are invalid', async () => {
    const { result } = renderHook(() => useJourneyController())

    await act(async () => result.current.submitAssessment(request))
    expect(api.submitAssessment).not.toHaveBeenCalled()
    expect(result.current.screen).toBe('welcome')

    act(() => result.current.continueToAction())
    expect(result.current.screen).toBe('welcome')

    act(() => result.current.continueToSavings(true))
    expect(result.current.screen).toBe('welcome')

    act(() => result.current.viewGoal())
    expect(result.current.screen).toBe('welcome')

    act(() => result.current.start())
    await act(async () => result.current.submitAssessment(request))
    expect(result.current.screen).toBe('context')

    act(() => result.current.continueToSavings(true))
    expect(result.current.screen).toBe('context')

    act(() => result.current.continueToAction())
    expect(result.current.screen).toBe('action')

    act(() => result.current.start())
    expect(result.current.screen).toBe('action')
  })

  it('coordinates assessment, action, savings, back, and goal updates', async () => {
    const { result } = renderHook(() => useJourneyController())

    act(() => result.current.start())
    await act(async () => result.current.submitAssessment(request))
    expect(result.current.screen).toBe('context')
    expect(result.current.step).toBe(3)

    act(() => result.current.continueToAction())
    act(() => result.current.selectBehaviour('sugary_drinks'))
    act(() => result.current.continueToSavings(true))
    expect(result.current.screen).toBe('savings')
    expect(result.current.step).toBe(5)

    act(() => result.current.goBack())
    expect(result.current.screen).toBe('action')

    act(() => result.current.goalSaved(savedGoal))
    expect(result.current.activeGoal).toEqual(savedGoal)
  })

  it('keeps assessment failures on the assessment screen', async () => {
    api.submitAssessment.mockRejectedValueOnce(new Error('offline'))
    const { result } = renderHook(() => useJourneyController())

    act(() => result.current.start())
    await act(async () => result.current.submitAssessment(request))

    expect(result.current.screen).toBe('assessment')
    expect(result.current.requestError).toMatch(/could not review your context/i)
    expect(result.current.submitting).toBe(false)
  })

  it('does not apply an assessment response after the user leaves the screen', async () => {
    let resolveAssessment: (value: AssessmentResponse) => void = () => undefined
    api.submitAssessment.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveAssessment = resolve
        }),
    )
    const { result } = renderHook(() => useJourneyController())

    act(() => result.current.start())
    let pending: Promise<void> | undefined
    act(() => {
      pending = result.current.submitAssessment(request)
    })
    expect(result.current.submitting).toBe(true)

    act(() => result.current.goBack())
    expect(result.current.screen).toBe('welcome')

    resolveAssessment(assessment)
    await act(async () => pending)
    expect(result.current.screen).toBe('welcome')
    expect(result.current.assessment).toBeUndefined()
    expect(result.current.submitting).toBe(false)
  })

  it('opens a restored savings goal without requiring an assessment', async () => {
    goalStorage.loadActiveGoal.mockReturnValue({
      status: 'loaded',
      goal: savedGoal,
    })
    const { result } = renderHook(() => useJourneyController())

    await waitFor(() => expect(result.current.activeGoal).toEqual(savedGoal))
    act(() => result.current.viewGoal())

    expect(result.current.screen).toBe('savings')
    expect(result.current.step).toBe(5)
    expect(result.current.selectedBehaviour).toBe('sugary_drinks')
  })
})
