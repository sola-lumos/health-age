import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { WelcomeScreen } from './WelcomeScreen'

describe('welcome screen', () => {
  it('keeps the internal source registry and API diagnostics out of the public journey', () => {
    render(
      <WelcomeScreen
        onStart={vi.fn()}
        onViewGoal={vi.fn()}
      />,
    )

    expect(screen.queryByText('Method, sources and licences')).not.toBeInTheDocument()
    expect(screen.queryByText('WHO STEPS candidate source')).not.toBeInTheDocument()
    expect(screen.queryByText(/API ok/i)).not.toBeInTheDocument()
  })
})
