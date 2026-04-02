import React from 'react'

interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App crash:', error, info)
    try {
      // Emergency backup of all board data
      const keys = Object.keys(localStorage).filter(k => k.startsWith('board_'))
      for (const k of keys) {
        const data = localStorage.getItem(k)
        if (data) localStorage.setItem(`crash_${k}`, data)
      }
    } catch { /* ok */ }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen flex-col items-center justify-center p-8" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="mb-4 text-5xl">😵</div>
          <h1 className="mb-2 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Что-то пошло не так</h1>
          <p className="mb-4 max-w-md text-center" style={{ color: 'var(--text-muted)' }}>
            Произошла ошибка. Ваши данные сохранены. Попробуйте перезагрузить.
          </p>
          <pre className="mb-4 max-w-lg overflow-auto rounded bg-red-50 p-3 text-xs text-red-500">
            {this.state.error?.message}
          </pre>
          <div className="flex gap-3">
            <button onClick={() => window.location.reload()} className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
              Перезагрузить
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
