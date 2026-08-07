import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { SourceEntry } from '../types'
import { SourceReferences } from './SourceReferences'

const sources: SourceEntry[] = [
  {
    id: 'opendosm',
    title: 'Annual deaths by sex and ethnicity, Malaysia',
    publisher: 'Department of Statistics Malaysia',
    landingPageUrl: 'https://example.com/opendosm',
    downloadUrl: null,
    licence: 'CC BY 4.0',
    dataAsOf: '2024',
    retrievedAt: '2026-08-02',
    sha256: 'checksum',
    enabledFeatures: ['general_mortality_context'],
    approvalStatus: 'approved',
    snapshotPath: 'raw/deaths.csv',
    runtimeStatus: 'enabled',
    availableFeatures: ['general_mortality_context'],
  },
  {
    id: 'candidate',
    title: 'Unused candidate source',
    publisher: 'World Health Organization',
    landingPageUrl: 'https://example.com/candidate',
    downloadUrl: null,
    licence: 'CC BY-NC-SA 3.0 IGO',
    dataAsOf: null,
    retrievedAt: null,
    sha256: null,
    enabledFeatures: [],
    approvalStatus: 'pending_mentor_approval',
    snapshotPath: null,
    runtimeStatus: 'pending_mentor_approval',
    availableFeatures: [],
  },
]

describe('source references', () => {
  it('shows compact attribution only for evidence used by the displayed result', () => {
    render(<SourceReferences sourceIds={['opendosm']} sources={sources} />)

    expect(screen.getByText('Data source:')).toBeVisible()
    expect(
      screen.getByText('Department of Statistics Malaysia · CC BY 4.0'),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'View source' })).toHaveAttribute(
      'href',
      'https://example.com/opendosm',
    )
    expect(screen.queryByText('Unused candidate source')).not.toBeInTheDocument()
  })

  it('does not expose an internal source id when attribution is unavailable', () => {
    render(<SourceReferences sourceIds={['internal-source-id']} sources={[]} />)

    expect(screen.getByText('Attribution unavailable.')).toBeVisible()
    expect(screen.queryByText('internal-source-id')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
