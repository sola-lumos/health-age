import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SavingsGoalScreen } from './SavingsGoalScreen'

describe('goal persistence feedback', () => {
  it('keeps the goal visible and reports when browser storage is unavailable', async () => {
    const user = userEvent.setup()
    const onGoalSaved = vi.fn()
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    render(
      <SavingsGoalScreen
        behaviour="sugary_drinks"
        onGoalSaved={onGoalSaved}
      />,
    )

    await user.type(
      screen.getByLabelText('Weekly behavioural target'),
      'Choose water on 3 weekdays',
    )
    await user.type(screen.getByLabelText('Target date'), '2026-09-01')
    await user.click(screen.getByRole('button', { name: /save goal on this device/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      /could not be saved in this browser/i,
    )
    expect(onGoalSaved).toHaveBeenCalledWith(
      expect.objectContaining({
        action: expect.objectContaining({
          id: 'sugary_drinks',
          kind: 'savings_target',
        }),
        weekly_target: 'Choose water on 3 weekdays',
        target_date: '2026-09-01',
      }),
    )
  })
})
