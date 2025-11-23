import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white p-8">
          <div className="card p-8 max-w-2xl">
            <h1 className="text-2xl font-bold mb-4 text-black">Something went wrong</h1>
            <p className="text-black/70 mb-4">
              An error occurred while loading the application. Please refresh the page.
            </p>
            <details className="mb-4">
              <summary className="cursor-pointer text-sm text-black/60 mb-2">Error details</summary>
              <pre className="bg-black/5 p-4 rounded-xl text-xs overflow-auto border border-black/10">
                {this.state.error?.toString()}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary px-6 py-3"
            >
              Refresh Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

