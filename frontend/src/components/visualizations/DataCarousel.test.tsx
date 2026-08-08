import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchPopulationTrends } from '../../services/api'
import { DataCarousel } from './DataCarousel'

vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />,
  Bar: () => <div data-testid="bar-chart" />,
}))

vi.mock('../../services/api', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../services/api')>()
  return { ...original, fetchPopulationTrends: vi.fn() }
})

class VisibleIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = ''
  readonly thresholds = [0.3]

  constructor(callback: IntersectionObserverCallback) {
    queueMicrotask(() =>
      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        this,
      ),
    )
  }

  disconnect() {}
  observe() {}
  takeRecords() { return [] }
  unobserve() {}
}

describe('population data carousel', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', VisibleIntersectionObserver)
    vi.mocked(fetchPopulationTrends).mockResolvedValue({
      trend: {
        female: [{ year: 2024, abs: 50, rate: 5 }],
        male: [{ year: 2024, abs: 70, rate: 7 }],
        both: [{ year: 2024, abs: 120, rate: 6 }],
      },
      trendStartYear: 2024,
      trendEndYear: 2024,
      ethnicityYear: 2024,
      ethnicityRates: { overall: 6 },
      source: {
        id: 'test-source',
        title: 'Mortality source',
        publisher: 'Official publisher',
        landingPageUrl: 'https://example.test/source',
        downloadUrl: 'https://example.test/source.csv',
        licence: 'CC BY 4.0',
      },
    })
  })

  it('shows source attribution beside the charts', async () => {
    render(<DataCarousel />)

    expect(await screen.findByText(/official publisher.*cc by 4\.0/i)).toBeVisible()
    expect(screen.getByRole('link', { name: /view source/i })).toHaveAttribute(
      'href',
      'https://example.test/source',
    )
  })

  it('shows an unavailable state and retries a failed request', async () => {
    vi.mocked(fetchPopulationTrends)
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockResolvedValueOnce({
        trend: {
          female: [{ year: 2025, abs: 50, rate: 5 }],
          male: [{ year: 2025, abs: 70, rate: 7 }],
          both: [{ year: 2025, abs: 120, rate: 6 }],
        },
        trendStartYear: 2025,
        trendEndYear: 2025,
        ethnicityYear: 2025,
        ethnicityRates: { overall: 6 },
        source: {
          id: 'test-source',
          title: 'Mortality source',
          publisher: 'Official publisher',
          landingPageUrl: 'https://example.test/source',
          downloadUrl: 'https://example.test/source.csv',
          licence: 'CC BY 4.0',
        },
      })

    render(<DataCarousel />)

    expect(
      await screen.findByText(/population charts could not be loaded/i),
    ).toBeVisible()
    screen.getByRole('button', { name: /retry charts/i }).click()
    expect(await screen.findByText(/death rate.*2025–2025/i)).toBeVisible()
  })
})
