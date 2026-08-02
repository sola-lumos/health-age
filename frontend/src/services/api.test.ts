import { afterEach, describe, expect, it, vi } from 'vitest'
import { getSources } from './api'

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('source registry API', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('preserves an unavailable registry status for the interface', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({
          sources: [],
          registryStatus: 'unavailable',
          reason: 'The source registry is invalid.',
        }),
      ),
    )

    await expect(getSources()).resolves.toEqual({
      sources: [],
      registryStatus: 'unavailable',
      reason: 'The source registry is invalid.',
    })
  })

  it('returns the exact camelCase source registry contract', async () => {
    const response = {
      sources: [
        {
          id: 'opendosm-death-sex-ethnic-2024',
          title: 'Annual deaths by sex and ethnicity, Malaysia',
          publisher: 'Department of Statistics Malaysia',
          landingPageUrl:
            'https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic',
          downloadUrl: null,
          licence: 'CC BY 4.0',
          dataAsOf: '2024',
          retrievedAt: '2026-08-02',
          sha256: null,
          enabledFeatures: ['general_mortality_context'],
          approvalStatus: 'approved',
          snapshotPath: null,
          runtimeStatus: 'enabled',
          availableFeatures: ['general_mortality_context'],
        },
      ],
      registryStatus: 'available',
      reason: null,
    }
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(response)))

    await expect(getSources()).resolves.toEqual(response)
  })
})
