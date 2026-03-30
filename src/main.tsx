import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import { App } from './app/App'
import { ThemeProvider } from './shared/ThemeProvider'
import { ErrorBoundary } from './shared/ErrorBoundary'

// Remove loading screen
document.getElementById('app-loader')?.remove()

// GitHub Pages SPA redirect
const redirect = window.location.search.match(/^\?\/(.*)\/?$/)
if (redirect) {
  const path = redirect[1].replace(/~and~/g, '&')
  window.history.replaceState(null, '', window.location.pathname + '?' + path)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
