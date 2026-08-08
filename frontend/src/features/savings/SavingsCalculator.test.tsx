import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { calculateSavings } from '../../services/api'
import type { SavingsResponse } from '../../types'
import { SavingsCalculator } from './SavingsCalculator'

vi.mock('../../services/api', () => ({ calculateSavings: vi.fn() }))

const calculation: SavingsResponse = {
  behaviour: 'sugary_drinks',
  label: 'net_savings',
  periods: {
    weekly: { gross: 15, replacement: 5, net: 10 },
    monthly: { gross: 65, replacement: 21.67, net: 43.33 },
    annual: { gross: 780, replacement: 260, net: 520 },
  },
}

async function enterMoney(
  user: ReturnType<typeof userEvent.setup>,
  current: string,
  target: string,
  replacement: string,
) {
  await user.type(screen.getByLabelText('Current weekly spending'), current)
  await user.type(screen.getByLabelText('Target weekly spending'), target)
  await user.type(
    screen.getByLabelText('Healthier replacement cost each week (optional)'),
    replacement,
  )
}

function renderCalculator(onCalculationChange = vi.fn()) {
  render(
    <SavingsCalculator
      behaviour="sugary_drinks"
      onCalculationChange={onCalculationChange}
    />,
  )
  return onCalculationChange
}

describe('savings calculator', () => {
  beforeEach(() => vi.mocked(calculateSavings).mockReset())

  it('keeps invalid money values local to the calculator', async () => {
    const user = userEvent.setup()
    const onCalculationChange = renderCalculator()

    await user.click(
      screen.getByRole('button', { name: /calculate direct savings/i }),
    )

    expect(
      screen.getAllByText(/enter a valid RM amount with up to two decimal places/i),
    ).toHaveLength(2)
    expect(calculateSavings).not.toHaveBeenCalled()
    expect(onCalculationChange).not.toHaveBeenCalled()
  })

  it('rejects a target above current spending before the API call', async () => {
    const user = userEvent.setup()
    renderCalculator()
    await enterMoney(user, '10', '20', '0')

    await user.click(
      screen.getByRole('button', { name: /calculate direct savings/i }),
    )

    expect(
      screen.getByText(/target weekly spending cannot be higher/i),
    ).toBeInTheDocument()
    expect(calculateSavings).not.toHaveBeenCalled()
  })

  it('shows loading until a successful calculation returns', async () => {
    const user = userEvent.setup()
    let resolveCalculation: (value: SavingsResponse) => void = () => undefined
    vi.mocked(calculateSavings).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCalculation = resolve
        }),
    )
    const onCalculationChange = renderCalculator()
    await enterMoney(user, '20', '5', '5')

    await user.click(
      screen.getByRole('button', { name: /calculate direct savings/i }),
    )
    expect(screen.getByRole('button', { name: /loading/i })).toBeDisabled()

    resolveCalculation(calculation)
    await waitFor(() =>
      expect(onCalculationChange).toHaveBeenLastCalledWith(calculation),
    )
  })

  it('reports an API failure without emitting a result', async () => {
    const user = userEvent.setup()
    vi.mocked(calculateSavings).mockRejectedValue(new Error('offline'))
    const onCalculationChange = renderCalculator()
    await enterMoney(user, '20', '5', '5')

    await user.click(
      screen.getByRole('button', { name: /calculate direct savings/i }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /calculation could not be completed/i,
    )
    expect(onCalculationChange).not.toHaveBeenCalledWith(calculation)
  })

  it('emits a successful result and clears it when an input changes', async () => {
    const user = userEvent.setup()
    vi.mocked(calculateSavings).mockResolvedValue(calculation)
    const onCalculationChange = renderCalculator()
    await enterMoney(user, '20', '5', '5')

    await user.click(
      screen.getByRole('button', { name: /calculate direct savings/i }),
    )
    await waitFor(() =>
      expect(onCalculationChange).toHaveBeenLastCalledWith(calculation),
    )

    await user.type(screen.getByLabelText('Current weekly spending'), '0')
    expect(onCalculationChange).toHaveBeenLastCalledWith(undefined)
  })
})
