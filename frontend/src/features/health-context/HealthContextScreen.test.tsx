import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HealthContextScreen } from './HealthContextScreen'

describe('no lifestyle flags', () => {
  it('shows neutral maintenance guidance only after enabled rules return no flags', () => {
    render(
      <HealthContextScreen
        assessment={{
          population_context: {
            status: 'unavailable',
            title: 'Population context unavailable',
            summary: null,
            value: null,
            unit: null,
            data_as_of: null,
            source_id: null,
            limitation: 'No population result is shown.',
            reason: 'No approved snapshot is available.',
          },
          lifestyle_flags: [],
          recommendations: [],
          unavailable_features: [],
          eligible_savings_behaviours: [],
        }}
        sources={[]}
        onContinue={vi.fn()}
      />,
    )

    expect(
      screen.getByText(/no evidence-supported lifestyle flags were identified/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/maintenance guidance:/i)).toBeInTheDocument()
  })
})
