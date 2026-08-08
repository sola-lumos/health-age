import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { ACTIVE_GOAL_STORAGE_KEY } from './services/goalStorage'
import type { AssessmentResponse } from './types'

const assessmentResponse: AssessmentResponse = {
  population_context: {
    status: 'available',
    title: 'Registered deaths in Malaysia',
    summary: 'A verified all-age population observation for the selected sex.',
    value: 5.3,
    unit: 'deaths per 1,000 population',
    data_as_of: '2024-01-01',
    source_id: 'opendosm-death-sex-ethnic-2024',
    limitation: 'This is an all-age population rate, not a personal probability.',
  },
  lifestyle_flags: [],
  population_statistics: [],
  recommendations: [],
  eligible_savings_behaviours: ['sugary_drinks'],
}

const tobaccoAssessmentResponse: AssessmentResponse = {
  ...assessmentResponse,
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
      source_ids: ['who-tobacco-health-effects-2019'],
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
      source_ids: ['who-global-health-estimates-2021'],
      limitation: 'This is a population estimate. It does not predict your health.',
    },
  ],
  recommendations: [
    {
      id: 'make_a_quit_plan',
      title: 'Make a quit plan',
      explanation:
        'Choose a quit date, prepare for triggers and ask someone you trust or a quit-support service for help.',
      steps: [],
      source_ids: ['who-tobacco-cessation-guideline-2024'],
    },
  ],
  eligible_savings_behaviours: ['tobacco_products'],
}

const additionalInvestmentResponse = {
  behaviour: 'sugary_drinks',
  label: 'additional_investment',
  periods: {
    weekly: { gross: 10, replacement: 15, net: -5 },
    monthly: { gross: 43.33, replacement: 65, net: -21.67 },
    annual: { gross: 520, replacement: 780, net: -260 },
  },
}

const sourcesResponse = {
  sources: [
    {
      id: 'opendosm-death-sex-ethnic-2024',
      title: 'Annual deaths by sex and ethnicity, Malaysia',
      publisher: 'Department of Statistics Malaysia',
      landingPageUrl:
        'https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic',
      downloadUrl: 'https://storage.dosm.gov.my/demography/death_sex_ethnic.csv',
      licence: 'CC BY 4.0',
    },
    {
      id: 'who-tobacco-health-effects-2019',
      title: 'Tobacco is deadly in any form',
      publisher: 'World Health Organization',
      landingPageUrl: 'https://iris.who.int/handle/10665/324846',
      downloadUrl: null,
      licence: 'CC BY-NC-SA 3.0 IGO',
    },
    {
      id: 'who-tobacco-cessation-guideline-2024',
      title: 'WHO clinical treatment guideline for tobacco cessation in adults',
      publisher: 'World Health Organization',
      landingPageUrl: 'https://iris.who.int/handle/10665/377825',
      downloadUrl: null,
      licence: 'CC BY-NC-SA 3.0 IGO',
    },
    {
      id: 'who-global-health-estimates-2021',
      title: 'Global Health Estimates 2021',
      publisher: 'World Health Organization',
      landingPageUrl: 'https://www.who.int/data/global-health-estimates',
      downloadUrl: null,
      licence: 'CC BY-NC-SA 3.0 IGO',
    },
  ],
}

let currentAssessmentResponse: AssessmentResponse = assessmentResponse

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('public journey', () => {
  beforeEach(() => {
    currentAssessmentResponse = assessmentResponse
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        const path = typeof input === 'string' ? input : input.toString()
        if (path === '/api/sources') {
          return jsonResponse(sourcesResponse)
        }
        if (path === '/api/assessment' && init?.method === 'POST') {
          return jsonResponse(currentAssessmentResponse)
        }
        if (path === '/api/savings' && init?.method === 'POST') {
          return jsonResponse(additionalInvestmentResponse)
        }
        return jsonResponse({ detail: 'Not found' }, 404)
      }),
    )
  })

  it('presents the approved MAHA brand at first use', () => {
    render(<App />)

    expect(screen.getByText('MAHA')).toBeInTheDocument()
    expect(screen.getByText('Middle Age Health Action')).toBeInTheDocument()
  })

  it('connects current tobacco use to context and a selectable quit plan', async () => {
    currentAssessmentResponse = tobaccoAssessmentResponse
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await user.type(screen.getByLabelText('Age'), '48')
    await user.selectOptions(
      screen.getByLabelText('Sex category used by the dataset'),
      'female',
    )
    await user.selectOptions(screen.getByLabelText('Tobacco use status'), 'current')
    await user.type(screen.getByLabelText('Days with alcohol in a usual week'), '0')
    await user.type(
      screen.getByLabelText('Days with physical activity in a usual week'),
      '3',
    )
    await user.type(
      screen.getByLabelText('Fruit and vegetable servings on a usual day'),
      '2.5',
    )
    await user.type(
      screen.getByLabelText('Days with sugary drinks in a usual week'),
      '0',
    )
    await user.click(screen.getByRole('button', { name: /review my context/i }))

    expect(
      await screen.findByRole('heading', { name: /your health context/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/WHO estimated about 41,500 deaths/i)).toBeVisible()

    await user.click(screen.getByRole('button', { name: /choose my first action/i }))

    expect(
      screen.getByRole('heading', { name: /choose one realistic next step/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Make a quit plan')).toBeVisible()
    expect(screen.getByText(/choose a quit date, prepare for triggers/i)).toBeVisible()
    await user.click(screen.getByRole('radio', { name: /make a quit plan/i }))
    expect(screen.getByRole('radio', { name: /make a quit plan/i })).toBeChecked()
    expect(screen.getByText('Tobacco products')).toBeVisible()
  })

  it('keeps invalid assessment answers on screen with field-level feedback', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /a short lifestyle check/i }),
      ).toHaveFocus()
    })
    await user.click(screen.getByRole('button', { name: /review my context/i }))

    const age = screen.getByLabelText('Age')
    expect(age).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(age).toHaveFocus())
    expect(screen.getByText('Enter an age from 40 to 60.')).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalledWith(
      '/api/assessment',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('keeps the assessment form free of explanatory helper paragraphs', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /a short lifestyle check/i }),
      ).toHaveFocus()
    })

    expect(screen.queryByText(/why requested:/i)).not.toBeInTheDocument()

    for (const label of [
      'Age',
      'Sex category used by the dataset',
      'Tobacco use status',
      'Days with alcohol in a usual week',
      'Days with physical activity in a usual week',
      'Days with sugary drinks in a usual week',
    ]) {
      expect(screen.getByLabelText(label)).not.toHaveAttribute('aria-describedby')
    }
  })

  it('returns to the previous screen without discarding valid answers', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await user.type(screen.getByLabelText('Age'), '48')
    await user.click(screen.getByRole('button', { name: /^back$/i }))

    expect(
      screen.getByRole('heading', {
        name: /middle age health action mentor/i,
      }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    expect(screen.getByLabelText('Age')).toHaveValue(48)
  })

  it('completes without a savings projection when no spending behaviour is eligible', async () => {
    currentAssessmentResponse = {
      ...assessmentResponse,
      eligible_savings_behaviours: [],
    }
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await user.type(screen.getByLabelText('Age'), '48')
    await user.selectOptions(
      screen.getByLabelText('Sex category used by the dataset'),
      'female',
    )
    await user.selectOptions(screen.getByLabelText('Tobacco use status'), 'never')
    await user.type(screen.getByLabelText('Days with alcohol in a usual week'), '0')
    await user.type(
      screen.getByLabelText('Days with physical activity in a usual week'),
      '3',
    )
    await user.type(
      screen.getByLabelText('Fruit and vegetable servings on a usual day'),
      '2.5',
    )
    await user.type(
      screen.getByLabelText('Days with sugary drinks in a usual week'),
      '0',
    )
    await user.click(screen.getByRole('button', { name: /review my context/i }))
    await screen.findByRole('heading', { name: /your health context/i })
    await user.click(screen.getByRole('button', { name: /choose my first action/i }))

    expect(
      screen.getByText(/no spending-linked behaviour was reported/i),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: /continue without a calculation/i }),
    )

    expect(
      await screen.findByText(/review complete.*no eligible spending behaviour/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /save goal on this device/i }),
    ).not.toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalledWith(
      '/api/savings',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('omits internal readiness, calculates additional investment, and saves one goal', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /a short lifestyle check/i }),
      ).toHaveFocus()
    })
    await user.type(screen.getByLabelText('Age'), '48')
    await user.selectOptions(
      screen.getByLabelText('Sex category used by the dataset'),
      'female',
    )
    await user.selectOptions(screen.getByLabelText('Tobacco use status'), 'former')
    await user.type(screen.getByLabelText('Days with alcohol in a usual week'), '0')
    await user.type(
      screen.getByLabelText('Days with physical activity in a usual week'),
      '3',
    )
    await user.type(
      screen.getByLabelText('Fruit and vegetable servings on a usual day'),
      '2.5',
    )
    await user.type(
      screen.getByLabelText('Days with sugary drinks in a usual week'),
      '4',
    )
    await user.click(screen.getByRole('button', { name: /review my context/i }))

    expect(
      await screen.findByRole('heading', { name: /your health context/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Malaysia population data')).toBeInTheDocument()
    expect(screen.getByText('What your answers mean')).toBeInTheDocument()
    expect(
      screen.getByText(/do not have enough approved evidence to interpret/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: /unavailable evidence features/i }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText(/mentor/i)).not.toBeInTheDocument()
    expect(
      screen.getByText(/verified DOSM dataset for the sex selected/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Department of Statistics Malaysia · CC BY 4.0'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'View source' }),
    ).toHaveAttribute(
      'href',
      'https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic',
    )
    expect(screen.getAllByRole('link', { name: 'View source' })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /choose my first action/i }))
    expect(screen.getByText('No recommendation available')).toBeInTheDocument()
    expect(
      await screen.findByText(/no health recommendation is enabled/i),
    ).toBeInTheDocument()
    await user.click(screen.getByLabelText('Sugary drinks'))
    await user.click(
      screen.getByRole('button', { name: /continue to savings and goal/i }),
    )

    await user.type(screen.getByLabelText('Current weekly spending'), '20')
    await user.type(screen.getByLabelText('Target weekly spending'), '10')
    await user.type(
      screen.getByLabelText('Healthier replacement cost each week (optional)'),
      '15',
    )
    await user.click(screen.getByRole('button', { name: /calculate direct savings/i }))

    expect(
      await screen.findByText('Additional investment in the healthier change'),
    ).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'RM -5.00' })).toBeInTheDocument()

    await user.type(
      screen.getByLabelText('Weekly behavioural target'),
      'Choose water on 3 weekdays',
    )
    await user.type(screen.getByLabelText('Target date'), '2026-09-01')
    await user.click(screen.getByRole('button', { name: /save goal on this device/i }))

    expect(
      await screen.findByText('Your active goal was saved on this device.'),
    ).toBeInTheDocument()
    const stored = window.localStorage.getItem(ACTIVE_GOAL_STORAGE_KEY)
    expect(stored).not.toBeNull()
    expect(JSON.parse(stored as string)).toMatchObject({
      schema_version: 1,
      action: { id: 'sugary_drinks', kind: 'savings_target' },
      weekly_target: 'Choose water on 3 weekdays',
      savings_snapshot: { label: 'additional_investment' },
    })

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/assessment',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            age: 48,
            dataset_sex: 'female',
            lifestyle_answers: {
              tobacco_use: 'former',
              alcohol_days_per_week: 0,
              physical_activity_days_per_week: 3,
              fruit_vegetable_servings_per_day: 2.5,
              sugary_drink_days_per_week: 4,
            },
          }),
        }),
      )
    })
  })
})
