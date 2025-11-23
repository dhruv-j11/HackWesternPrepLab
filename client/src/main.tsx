import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SessionProvider } from './lib/sessionContext'
import { ErrorBoundary } from './components/preInterview/ErrorBoundary'
import './index.css'
import './styles/layout.css'
import './styles/components.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SessionProvider>
        <App />
      </SessionProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
