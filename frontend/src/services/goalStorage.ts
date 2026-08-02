import type { ActiveGoalV1 } from '../types'

export const ACTIVE_GOAL_STORAGE_KEY =
  'middle-age-health-action.active-goal.v1'

export type GoalLoadResult =
  | { status: 'empty' }
  | { status: 'loaded'; goal: ActiveGoalV1 }
  | { status: 'unavailable' }

export interface GoalSaveResult {
  ok: boolean
  replaced: boolean
}

function isActiveGoalV1(value: unknown): value is ActiveGoalV1 {
  if (!value || typeof value !== 'object') return false
  const goal = value as Partial<ActiveGoalV1>
  return (
    goal.schema_version === 1 &&
    typeof goal.saved_at === 'string' &&
    typeof goal.weekly_target === 'string' &&
    typeof goal.target_date === 'string' &&
    Boolean(goal.action) &&
    typeof goal.action?.id === 'string' &&
    typeof goal.action?.label === 'string' &&
    (goal.action?.kind === 'health_action' ||
      goal.action?.kind === 'savings_target')
  )
}

function resolveStorage(storage?: Storage): Storage {
  if (storage) return storage
  return window.localStorage
}

export function loadActiveGoal(storage?: Storage): GoalLoadResult {
  try {
    const value = resolveStorage(storage).getItem(ACTIVE_GOAL_STORAGE_KEY)
    if (!value) return { status: 'empty' }

    const parsed: unknown = JSON.parse(value)
    if (!isActiveGoalV1(parsed)) return { status: 'empty' }
    return { status: 'loaded', goal: parsed }
  } catch {
    return { status: 'unavailable' }
  }
}

export function saveActiveGoal(
  goal: ActiveGoalV1,
  storage?: Storage,
): GoalSaveResult {
  try {
    const target = resolveStorage(storage)
    const replaced = target.getItem(ACTIVE_GOAL_STORAGE_KEY) !== null
    target.setItem(ACTIVE_GOAL_STORAGE_KEY, JSON.stringify(goal))
    return { ok: true, replaced }
  } catch {
    return { ok: false, replaced: false }
  }
}
