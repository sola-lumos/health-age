import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ACTIVE_GOAL_STORAGE_KEY } from '../../services/goalStorage'
import type { ActiveGoalV1 } from '../../types'
import { GoalForm } from './GoalForm'

const action: ActiveGoalV1['action'] = {
  id: 'sugary_drinks',
  label: 'Sugary drinks spending target',
  kind: 'savings_target',
}

const existingGoal: ActiveGoalV1 = {
  schema_version: 1,
  saved_at: '2026-08-08T00:00:00.000Z',
  action,
  weekly_target: 'Choose water twice a week',
  target_date: '2026-08-30',
}

async function enterGoal(user: ReturnType<typeof userEvent.setup>) {
  await user.type(
    screen.getByLabelText('Weekly behavioural target'),
    'Choose water on 3 weekdays',
  )
  await user.type(screen.getByLabelText('Target date'), '2026-09-01')
}

describe('goal form', () => {
  it('keeps required-field errors local to the form', async () => {
    const user = userEvent.setup()
    const onGoalSaved = vi.fn()
    render(<GoalForm action={action} onGoalSaved={onGoalSaved} />)

    await user.click(
      screen.getByRole('button', { name: /save goal on this device/i }),
    )

    expect(screen.getByText(/describe a weekly behavioural target/i)).toBeVisible()
    expect(screen.getByText(/choose a target date/i)).toBeVisible()
    expect(onGoalSaved).not.toHaveBeenCalled()
  })

  it('saves a new valid goal', async () => {
    const user = userEvent.setup()
    const onGoalSaved = vi.fn()
    render(<GoalForm action={action} onGoalSaved={onGoalSaved} />)
    await enterGoal(user)

    await user.click(
      screen.getByRole('button', { name: /save goal on this device/i }),
    )

    expect(screen.getByRole('status')).toHaveTextContent(/active goal was saved/i)
    expect(onGoalSaved).toHaveBeenCalledWith(
      expect.objectContaining({
        action,
        weekly_target: 'Choose water on 3 weekdays',
        target_date: '2026-09-01',
      }),
    )
  })

  it('reports when a valid goal replaces the existing saved goal', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      ACTIVE_GOAL_STORAGE_KEY,
      JSON.stringify(existingGoal),
    )
    render(
      <GoalForm
        action={action}
        existingGoal={existingGoal}
        onGoalSaved={vi.fn()}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /save goal on this device/i }),
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      /previous active goal was replaced/i,
    )
  })

  it('keeps a valid goal in memory when browser storage is unavailable', async () => {
    const user = userEvent.setup()
    const onGoalSaved = vi.fn()
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    render(<GoalForm action={action} onGoalSaved={onGoalSaved} />)
    await enterGoal(user)

    await user.click(
      screen.getByRole('button', { name: /save goal on this device/i }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      /could not be saved in this browser/i,
    )
    expect(onGoalSaved).toHaveBeenCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({ id: 'sugary_drinks' }),
        weekly_target: 'Choose water on 3 weekdays',
        target_date: '2026-09-01',
      }),
    )
  })
})
