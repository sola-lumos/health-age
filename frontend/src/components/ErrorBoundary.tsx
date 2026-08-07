import { Component, type ErrorInfo, type ReactNode } from 'react'
import { messages } from '../content/en'

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render failed', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="fatal-error">
          <p className="eyebrow">
            {messages.appName} — {messages.appNameExpanded}
          </p>
          <h1>Something interrupted this page</h1>
          <p>Your assessment answers have not been stored.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload the app
          </button>
        </main>
      )
    }

    return this.props.children
  }
}
