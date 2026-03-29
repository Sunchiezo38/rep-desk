import { useState } from 'react'
import { AuthProvider, useAuth } from './AuthContext'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'
import { DashboardPage } from './DashboardPage'
import { LessonPage } from './LessonPage'

function AppRouter() {
  const { isAuthenticated } = useAuth()
  const [page, setPage] = useState<'login' | 'register' | 'dashboard' | 'lesson'>('login')
  const [lessonId, setLessonId] = useState<string | null>(null)

  if (!isAuthenticated) {
    return page === 'register' ? (
      <RegisterPage onSwitch={() => setPage('login')} />
    ) : (
      <LoginPage onSwitch={() => setPage('register')} />
    )
  }

  if (page === 'lesson' && lessonId) {
    return <LessonPage lessonId={lessonId} onBack={() => setPage('dashboard')} />
  }

  return (
    <DashboardPage
      onOpenLesson={id => {
        setLessonId(id)
        setPage('lesson')
      }}
    />
  )
}

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}
