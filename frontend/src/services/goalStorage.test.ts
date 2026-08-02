import { describe, expect, it } from 'vitest'
import type { ActiveGoalV1 } from '../types'
import {
  ACTIVE_GOAL_STORAGE_KEY,
  loadActiveGoal,
  saveActiveGoal,
} from './goalStorage'

const goal: ActiveGoalV1 = {
  schema_version: 1,
  saved_at: '2026-08-02T00:00:00.000Z',
  action: {
    id: 'sugary_drinks',
    label: 'Sugary drinks spending target',
    kind: 'savings_target',
  },
  weekly_target: 'Choose water on 3 weekdays',
  target_date: '2026-09-01',
}

describe('active goal storage', () => {
  it('saves, loads, and replaces the single versioned active goal', () => {
    expect(saveActiveGoal(goal)).toEqual({ ok: true, replaced: false })
    expect(loadActiveGoal()).toEqual({ status: 'loaded', goal })

    const replacement = {
      ...goal,
      weekly_target: 'Choose water on 5 weekdays',
    }
    expect(saveActiveGoal(replacement)).toEqual({ ok: true, replaced: true })
    expect(loadActiveGoal()).toEqual({
      status: 'loaded',
      goal: replacement,
    })
  })

  it('fails closed for invalid or inaccessible storage', () => {
    window.localStorage.setItem(ACTIVE_GOAL_STORAGE_KEY, '{invalid')
    expect(loadActiveGoal()).toEqual({ status: 'unavailable' })

    const blockedStorage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('Blocked', 'SecurityError')
      },
    } as unknown as Storage

    expect(saveActiveGoal(goal, blockedStorage)).toEqual({
      ok: false,
      replaced: false,
    })
  })
})
