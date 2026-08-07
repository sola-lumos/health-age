import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { SourceEntry } from '../../types'
import { WelcomeScreen } from './WelcomeScreen'

function source(
  overrides: Partial<SourceEntry> & Pick<SourceEntry, 'id' | 'title'>,
): SourceEntry {
  return {
    publisher: 'World Health Organization',
    landingPageUrl: 'https://example.com/source',
    downloadUrl: null,
    licence: 'CC BY 4.0',
    dataAsOf: null,
    retrievedAt: null,
    sha256: null,
    enabledFeatures: [],
    approvalStatus: 'identified_not_snapshotted',
    snapshotPath: null,
    runtimeStatus: 'disabled',
    availableFeatures: [],
    ...overrides,
  }
}

describe('welcome evidence disclosure', () => {
  it('explains app availability separately from public source access', async () => {
    const user = userEvent.setup()
    render(
      <WelcomeScreen
        onStart={vi.fn()}
        onViewGoal={vi.fn()}
        sourceStatus="loaded"
        sources={[
          source({
            id: 'opendosm',
            title: 'Annual deaths',
            approvalStatus: 'approved',
            runtimeStatus: 'enabled',
            snapshotPath: 'raw/deaths.csv',
            availableFeatures: ['general_mortality_context'],
          }),
          source({ id: 'who-tobacco', title: 'Tobacco prevalence' }),
          source({
            id: 'who-steps',
            title: 'WHO STEPS',
            licence: 'CC BY-NC-SA 3.0 IGO',
            approvalStatus: 'pending_mentor_approval',
            runtimeStatus: 'pending_mentor_approval',
          }),
        ]}
      />,
    )

    await user.click(
      screen.getByText('Method, sources and licences', { selector: 'summary' }),
    )

    expect(
      screen.getByText(
        'MAHA uses verified local snapshots. A public source is not available in the app until it is imported, checked, and mapped to a feature.',
      ),
    ).toBeVisible()
    expect(screen.getByText('Available in MAHA')).toBeVisible()
    expect(screen.getByText('Verified local snapshot in use.')).toBeVisible()
    expect(screen.getByText('Source identified — not imported')).toBeVisible()
    expect(
      screen.getByText(
        'Openly licensed source; local snapshot and feature mapping not added.',
      ),
    ).toBeVisible()
    expect(screen.getByText('Licence review required')).toBeVisible()
    expect(
      screen.getByText(
        'Licence acceptance and a verified local snapshot are required.',
      ),
    ).toBeVisible()
    expect(
      screen.getAllByRole('link', { name: 'View official source' }),
    ).toHaveLength(3)
  })

  it('uses safe explanations for rejected or invalid registered sources', async () => {
    const user = userEvent.setup()
    render(
      <WelcomeScreen
        onStart={vi.fn()}
        onViewGoal={vi.fn()}
        sourceStatus="loaded"
        sources={[
          source({
            id: 'rejected',
            title: 'Rejected source',
            approvalStatus: 'rejected',
          }),
          source({
            id: 'invalid-snapshot',
            title: 'Invalid snapshot',
            approvalStatus: 'approved',
            runtimeStatus: 'checksum_mismatch',
          }),
        ]}
      />,
    )

    await user.click(
      screen.getByText('Method, sources and licences', { selector: 'summary' }),
    )

    expect(screen.getByText('Not approved for MAHA')).toBeVisible()
    expect(
      screen.getByText('This source is not approved for use in MAHA.'),
    ).toBeVisible()
    expect(screen.getByText('Temporarily unavailable')).toBeVisible()
    expect(
      screen.getByText(
        'The registered local snapshot is missing or did not pass verification.',
      ),
    ).toBeVisible()
  })
})
