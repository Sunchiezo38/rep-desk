import { useState, useCallback, useRef } from 'react'
import { LessonManager } from './LessonManager'
import { DashboardPage } from './DashboardPage'
import { LessonPage } from './LessonPage'
import { ConspectusPage } from './ConspectusPage'
import { StudentJoinPage } from './StudentJoinPage'
import { ProcessingDialog } from '../shared/ProcessingDialog'
import { AudioRecorder } from '../audio/AudioRecorder'
import { processAudioSTT } from '../services/SttService'
import { generateConspectus } from '../services/ConspectusService'

function getStudentJoinId(): string | null {
  const params = new URLSearchParams(window.location.search)
  if (params.get('role') === 'student') return params.get('lesson') ?? 'demo'
  const match = window.location.pathname.match(/\/join\/(.+)/)
  if (match) return match[1]
  return null
}

type View = 'dashboard' | 'lesson' | 'conspectus'

export function App() {
  const studentLessonId = getStudentJoinId()
  if (studentLessonId) return <StudentJoinPage lessonId={studentLessonId} />

  const [lessonManager] = useState(() => new LessonManager())
  const [view, setView] = useState<View>('dashboard')
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null)
  const [processingMsg, setProcessingMsg] = useState<string | null>(null)
  const [, setV] = useState(0)
  const audioRecorder = useRef(new AudioRecorder())

  const openLesson = useCallback(
    (id: string) => {
      const lesson = lessonManager.getLesson(id)
      if (!lesson) return
      if (lesson.status === 'draft') lessonManager.startLesson(id)
      setCurrentLessonId(id)
      setView('lesson')
      // Start recording
      audioRecorder.current.start()
    },
    [lessonManager],
  )

  const endLesson = useCallback(
    async (pageSnapshots: string[]) => {
      if (!currentLessonId) return
      const lesson = lessonManager.getLesson(currentLessonId)
      if (!lesson) return

      // Stop recording
      setProcessingMsg('Останавливаем запись...')
      const blob = await audioRecorder.current.stop()
      lesson.audioBlob = blob
      lesson.pageSnapshots = pageSnapshots

      // STT
      setProcessingMsg('Обработка записи...')
      const transcript = await processAudioSTT(blob, currentLessonId)
      lesson.transcript = transcript

      // Generate conspectus
      setProcessingMsg('Генерация конспекта...')
      const conspectus = await generateConspectus(
        transcript,
        lesson.title,
        pageSnapshots,
        currentLessonId,
      )
      conspectus.lessonId = lesson.id
      lesson.conspectus = conspectus

      // Mark completed
      lessonManager.endLesson(currentLessonId)
      setProcessingMsg(null)
      setView('conspectus')
      setV(v => v + 1)
    },
    [currentLessonId, lessonManager],
  )

  const currentLesson = currentLessonId
    ? lessonManager.getLesson(currentLessonId)
    : null

  return (
    <>
      {view === 'dashboard' && (
        <DashboardPage
          lessonManager={lessonManager}
          onOpenLesson={openLesson}
          onViewConspectus={id => {
            setCurrentLessonId(id)
            setView('conspectus')
          }}
        />
      )}

      {view === 'lesson' && currentLessonId && (
        <LessonPage
          lessonId={currentLessonId}
          lessonTitle={currentLesson?.title ?? 'Без названия'}
          onBack={() => {
            audioRecorder.current.stop()
            setView('dashboard')
          }}
          onEndLesson={endLesson}
        />
      )}

      {view === 'conspectus' && currentLesson?.conspectus && (
        <ConspectusPage
          conspectus={currentLesson.conspectus}
          pageSnapshots={currentLesson.pageSnapshots ?? []}
          onBack={() => setView('dashboard')}
        />
      )}

      {processingMsg && (
        <ProcessingDialog
          message={processingMsg}
          submessage="Это может занять несколько секунд"
        />
      )}
    </>
  )
}
