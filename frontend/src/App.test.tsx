import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { ACTIVE_GOAL_STORAGE_KEY } from './services/goalStorage'

const assessmentResponse = {
  population_context: {
    status: 'available',
    title: 'Registered deaths in Malaysia',
    summary: 'A verified all-age population observation for the selected sex.',
    value: 5.3,
    unit: 'deaths per 1,000 population',
    data_as_of: '2024-01-01',
    source_id: 'opendosm-death-sex-ethnic-2024',
    limitation: 'This is an all-age population rate, not a personal probability.',
    reason: null,
  },
  lifestyle_flags: [],
  recommendations: [],
  unavailable_features: [
    {
      id: 'lifestyle_evidence_rules',
      title: 'Lifestyle evidence rules',
      explanation:
        'Lifestyle flags remain unavailable until the candidate evidence is accepted.',
      source_ids: ['who-steps-candidate'],
    },
    {
      id: 'lifestyle-recommendations',
      title: 'Lifestyle recommendations awaiting approval',
      explanation:
        'Mentor approval is required before the candidate evidence source can be enabled.',
      source_ids: ['who-guideline-candidate'],
    },
  ],
  eligible_savings_behaviours: ['sugary_drinks'],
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
      dataAsOf: '2024',
      retrievedAt: '2026-08-02',
      sha256: '3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde',
      enabledFeatures: ['general_mortality_context'],
      approvalStatus: 'approved',
      snapshotPath: 'raw/death_sex_ethnic_2024.csv',
      runtimeStatus: 'enabled',
      availableFeatures: ['general_mortality_context'],
    },
  ],
  registryStatus: 'available',
  reason: null,
}

let currentAssessmentResponse = assessmentResponse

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

  it('explains why every required assessment answer is requested', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start assessment/i }))
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /a short lifestyle check/i }),
      ).toHaveFocus()
    })

    const fields = [
      ['Age', /confirm this prototype's 40 to 60 audience/i],
      [
        'Sex category used by the dataset',
        /select the matching female or male series/i,
      ],
      ['Tobacco use status', /tobacco spending calculation/i],
      ['Days with alcohol in a usual week', /alcohol spending calculation/i],
      [
        'Days with physical activity in a usual week',
        /future evidence-linked guidance/i,
      ],
      [
        'Fruit and vegetable servings on a usual day',
        /future evidence-linked guidance/i,
      ],
      [
        'Days with sugary drinks in a usual week',
        /sugary-drink spending calculation/i,
      ],
    ] as const

    for (const [label, description] of fields) {
      expect(screen.getByLabelText(label)).toHaveAccessibleDescription(description)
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
        name: /make one healthier choice feel financially real/i,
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
    await screen.findByRole('heading', { name: /see the evidence clearly/i })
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

  it('separates gated evidence, calculates additional investment, and saves one goal', async () => {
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
      await screen.findByRole('heading', { name: /see the evidence clearly/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Malaysian mortality context')).toBeInTheDocument()
    expect(screen.getByText('Lifestyle observations')).toBeInTheDocument()
    expect(
      screen.getByText(/lifestyle flags remain disabled until the mentor accepts/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/maintenance guidance:/i)).not.toBeInTheDocument()
    expect(
      screen.getByText(/filters to the selected dataset sex and the overall row/i),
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
    expect(
      screen.getByText('Lifestyle recommendations awaiting approval'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /choose my first action/i }))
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
      screen.getByLabelText('Healthier replacement cost each week'),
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
