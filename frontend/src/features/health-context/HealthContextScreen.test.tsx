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
  it('shows current tobacco meaning and the matched WHO estimate separately', () => {
    render(
      <HealthContextScreen
        assessment={{
          population_context: {
            status: 'available',
            title: 'Registered deaths in Malaysia',
            summary: 'A verified population observation.',
            value: 5.3,
            unit: 'deaths per 1,000 population',
            data_as_of: '2024-01-01',
            source_id: 'opendosm',
            limitation: 'Population context only.',
          },
          lifestyle_flags: [
            {
              id: 'current_tobacco_use',
              area: 'tobacco',
              title: 'Current tobacco use',
              explanation:
                'You said you currently use tobacco. Tobacco can harm the heart, lungs and blood vessels, and can cause cancer.',
              associated_conditions: [
                'Heart disease',
                'Stroke',
                'Lung disease',
                'Cancer',
              ],
              source_ids: ['who-tobacco-health'],
              recommendation_id: 'make_a_quit_plan',
            },
          ],
          population_statistics: [
            {
              id: 'malaysia_ischaemic_heart_disease_deaths_2021',
              title: 'Heart disease in Malaysia',
              statement:
                'WHO estimated about 41,500 deaths from ischaemic heart disease in Malaysia in 2021.',
              geography: 'Malaysia',
              data_as_of: '2021',
              value: 41505.5115688158,
              display_value: 'about 41,500',
              unit: 'estimated deaths',
              source_ids: ['who-ghe'],
              limitation:
                'This is a population estimate. It does not predict your health.',
            },
          ],
          recommendations: [],
          eligible_savings_behaviours: ['tobacco_products'],
        }}
        sources={[
          source('opendosm', 'Department of Statistics Malaysia'),
          source('who-tobacco-health', 'World Health Organization'),
          source('who-ghe', 'World Health Organization'),
        ]}
        onContinue={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Your health context' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/general information, not a diagnosis/i)).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Current tobacco use' }),
    ).toBeVisible()
    expect(screen.getByText('Heart disease')).toBeVisible()
    expect(screen.getByText('Stroke')).toBeVisible()
    expect(screen.getByText('Lung disease')).toBeVisible()
    expect(screen.getByText('Cancer')).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Heart disease in Malaysia' }),
    ).toBeVisible()
    expect(screen.getByText(/WHO estimated about 41,500 deaths/i)).toBeVisible()
    expect(screen.getByText(/does not predict your health/i)).toBeVisible()
  })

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
          },
          lifestyle_flags: [],
          population_statistics: [],
          recommendations: [],
          eligible_savings_behaviours: [],
        }}
        sources={[]}
        onContinue={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: /no lifestyle results available/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/do not have enough approved evidence to interpret/i),
    ).toBeInTheDocument()
  })

  it('keeps internal source diagnostics out of the unavailable state', () => {
    render(
      <HealthContextScreen
        assessment={{
          population_context: {
            status: 'unavailable',
            title: 'Malaysia crude death rate by sex',
            summary: null,
            value: null,
            unit: null,
            data_as_of: null,
            source_id: 'opendosm',
            limitation: 'No population result is shown.',
          },
          lifestyle_flags: [],
          population_statistics: [],
          recommendations: [],
          eligible_savings_behaviours: [],
        }}
        sources={[]}
        onContinue={vi.fn()}
      />,
    )

    expect(
      screen.getByText(/population data could not be loaded right now/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/checksum_mismatch/i)).not.toBeInTheDocument()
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
          },
          lifestyle_flags: [],
          population_statistics: [],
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
