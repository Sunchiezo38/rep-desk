import { AuthProvider } from './AuthContext'
import { LessonPage } from './LessonPage'

export function App() {
  return (
    <AuthProvider>
      <LessonPage lessonId="local" onBack={() => {}} />
    </AuthProvider>
  )
}
