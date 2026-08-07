import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { SourceEntry } from '../../types'
import { HealthContextScreen } from './HealthContextScreen'

function source(
  id: string,
  publisher: string,
): SourceEntry {
  return {
    id,
    title: `${publisher} source`,
    publisher,
    landingPageUrl: `https://example.com/${id}`,
    downloadUrl: null,
    licence: 'CC BY 4.0',
  }
}

describe('no lifestyle flags', () => {
  it('shows a neutral empty state without implying a healthy result', () => {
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
          eligible_savings_behaviours: [],
        }}
        sources={[]}
        onContinue={vi.fn()}
      />,
    )

    expect(
      screen.getByText(/no evidence-supported lifestyle observations are available/i),
    ).toBeInTheDocument()
  })

  it('attributes the displayed result without exposing operational readiness', () => {
    render(
      <HealthContextScreen
        assessment={{
          population_context: {
            status: 'available',
            title: 'Malaysia population result',
            summary: 'Displayed result.',
            value: 5.3,
            unit: 'per 1,000',
            data_as_of: '2024',
            source_id: 'opendosm',
            limitation: 'Population context only.',
            reason: null,
          },
          lifestyle_flags: [],
          recommendations: [],
          eligible_savings_behaviours: [],
        }}
        sources={[
          source('opendosm', 'Department of Statistics Malaysia'),
        ]}
        onContinue={vi.fn()}
      />,
    )

    expect(screen.getByText(/department of statistics malaysia/i)).toBeVisible()
    expect(screen.getAllByRole('link', { name: 'View source' })).toHaveLength(1)
    expect(screen.queryByText(/candidate publisher/i)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: /unavailable evidence features/i }),
    ).not.toBeInTheDocument()
  })
})
