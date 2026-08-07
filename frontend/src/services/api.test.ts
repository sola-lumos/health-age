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

  it('returns the active source attribution contract', async () => {
    const response = {
      sources: [
        {
          id: 'opendosm-death-sex-ethnic-2024',
          title: 'Annual deaths by sex and ethnicity, Malaysia',
          publisher: 'Department of Statistics Malaysia',
          landingPageUrl:
            'https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic',
          downloadUrl:
            'https://storage.dosm.gov.my/demography/death_sex_ethnic.csv',
          licence: 'CC BY 4.0',
        },
      ],
    }
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(response)))

    await expect(getSources()).resolves.toEqual(response)
  })
})
