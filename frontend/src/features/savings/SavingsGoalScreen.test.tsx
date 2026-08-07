import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ActiveGoalV1 } from '../../types'
import { SavingsGoalScreen } from './SavingsGoalScreen'

const existingGoal: ActiveGoalV1 = {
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

describe('savings and goal composition', () => {
  it('keeps calculator, result, restored goal, and goal editor separate', () => {
    render(
      <SavingsGoalScreen
        behaviour="sugary_drinks"
        existingGoal={existingGoal}
        onGoalSaved={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: /direct behaviour savings/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /weekly, monthly and annual/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/currently saved goal/i)).toBeInTheDocument()
    expect(screen.getByDisplayValue('Choose water on 3 weekdays')).toBeVisible()
    expect(screen.getByRole('button', { name: /save goal/i })).toBeEnabled()
  })
})
