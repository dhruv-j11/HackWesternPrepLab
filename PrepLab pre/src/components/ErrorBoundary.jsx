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
        <div className="min-h-screen flex items-center justify-center bg-neutral p-8">
          <div className="bg-white rounded-lg p-8 max-w-2xl card-elevation">
            <h1 className="text-2xl font-bold mb-4 text-danger">Something went wrong</h1>
            <p className="text-gray-700 mb-4">
              An error occurred while loading the application. Please refresh the page.
            </p>
            <details className="mb-4">
              <summary className="cursor-pointer text-sm text-gray-600 mb-2">Error details</summary>
              <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto">
                {this.state.error?.toString()}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-accent1 text-white rounded-lg font-semibold hover:bg-opacity-90"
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

