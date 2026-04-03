import { useState, useCallback, useRef } from 'react'
import { LessonManager } from './LessonManager'
import { safeParse } from '../shared/safeParse'
import { showToast } from '../shared/Toast'
import { DashboardPage } from './DashboardPage'
import { LessonPage } from './LessonPage'
import { ConspectusPage } from './ConspectusPage'
import { StudentJoinPage } from './StudentJoinPage'
import { LandingPage } from './LandingPage'
import { ReplayPage } from './ReplayPage'
import { ProfilePage } from './ProfilePage'
import { OnboardingModal, isOnboardingComplete } from './OnboardingModal'
import { loadProfile } from './ProfilePage'
import { isDemoNeeded, saveDemoToLocalStorage } from './DemoData'
import { ProcessingDialog } from '../shared/ProcessingDialog'
import { LoadingSpinner } from '../shared/LoadingSpinner'
import { AudioRecorder } from '../audio/AudioRecorder'
import { processAudioSTT } from '../services/SttService'
import { generateConspectus } from '../services/ConspectusService'

function getUrlParams() {
  const params = new URLSearchParams(window.location.search)
  return {
    lesson: params.get('lesson'),
    role: params.get('role'),
  }
}

type View = 'landing' | 'dashboard' | 'lesson' | 'conspectus' | 'replay' | 'profile'

export function App() {
  const urlParams = getUrlParams()

  // Mobile fallback for board (landing works on mobile)
  if (window.innerWidth < 768 && (urlParams.lesson || urlParams.role === 'student')) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="mb-4 text-5xl">📱</div>
        <h1 className="mb-3 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Rep Desk</h1>
        <p className="mb-6" style={{ color: 'var(--text-muted)' }}>Доска работает на компьютере или планшете. Откройте на устройстве с большим экраном.</p>
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          <p className="mb-1 font-medium">Ваша ссылка:</p>
          <p className="break-all font-mono text-xs">{window.location.href}</p>
          <button onClick={() => { navigator.clipboard.writeText(window.location.href); showToast('Ссылка скопирована', 'success') }} className="mt-2 rounded bg-blue-500 px-3 py-1 text-xs text-white">
            Копировать ссылку
          </button>
        </div>
      </div>
    )
  }

  // Student join route
  if (urlParams.role === 'student') {
    const lessonId = urlParams.lesson ?? 'demo'
    return <StudentJoinPage lessonId={lessonId} />
  }

  // If ?lesson= is present, go straight to lesson
  const initialView: View = urlParams.lesson ? 'lesson' : 'landing'
  const initialLessonId = urlParams.lesson

  return <TeacherApp initialView={initialView} initialLessonId={initialLessonId} />
}

function TeacherApp({
  initialView,
  initialLessonId,
}: {
  initialView: View
  initialLessonId: string | null
}) {
  const [lessonManager] = useState(() => {
    if (isDemoNeeded()) saveDemoToLocalStorage()
    return new LessonManager()
  })
  const [showOnboarding, setShowOnboarding] = useState(() => !isOnboardingComplete() && !initialLessonId)
  const [view, setView] = useState<View>(initialView)
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(initialLessonId)
  const [processingMsg, setProcessingMsg] = useState<string | null>(null)
  const [, setV] = useState(0)
  const [viewLoading, setViewLoading] = useState(false)
  const audioRecorder = useRef(new AudioRecorder())

  // Ensure lesson exists when opened via URL
  if (initialLessonId && !lessonManager.getLesson(initialLessonId)) {
    lessonManager.createLessonWithId(initialLessonId, 'Без названия')
    lessonManager.startLesson(initialLessonId)
  }

  const switchView = useCallback((v: View, lessonId?: string) => {
    setViewLoading(true)
    if (lessonId !== undefined) setCurrentLessonId(lessonId)
    requestAnimationFrame(() => {
      setView(v)
      setViewLoading(false)
    })
  }, [])

  const openLesson = useCallback(
    (id: string) => {
      const lesson = lessonManager.getLesson(id)
      if (!lesson) return
      if (lesson.status === 'draft') lessonManager.startLesson(id)
      switchView('lesson', id)
    },
    [lessonManager, switchView],
  )

  const handleLandingStart = useCallback(
    (lessonId: string) => {
      lessonManager.createLessonWithId(lessonId, '')
      lessonManager.startLesson(lessonId)
      // Update URL without reload
      window.history.pushState({}, '', `/?lesson=${lessonId}`)
      setCurrentLessonId(lessonId)
      setView('lesson')
    },
    [lessonManager],
  )

  const endLesson = useCallback(
    async (pageSnapshots: string[]) => {
      if (!currentLessonId) return
      const lesson = lessonManager.getLesson(currentLessonId)
      if (!lesson) return

      setProcessingMsg('Останавливаем запись...')
      const blob = await audioRecorder.current.stop()
      lesson.audioBlob = blob
      lesson.pageSnapshots = pageSnapshots

      // Try remote STT + conspectus, fallback to local
      let transcript: Awaited<ReturnType<typeof processAudioSTT>> | null = null
      let conspectus: Awaited<ReturnType<typeof generateConspectus>> | null = null
      try {
        setProcessingMsg('Обработка записи...')
        transcript = await processAudioSTT(blob, currentLessonId)
        lesson.transcript = transcript!

        setProcessingMsg('Генерация конспекта...')
        conspectus = await generateConspectus(transcript!, lesson.title, pageSnapshots, currentLessonId)
      } catch {
        // Fallback: generate local conspectus from board content
        setProcessingMsg('Генерация конспекта из доски...')
        const boardData = localStorage.getItem(`board_${currentLessonId}`)
        let md = `# ${lesson.title || 'Конспект урока'}\n\n**Дата:** ${new Date().toLocaleDateString('ru')}\n\n---\n\n`
        const parsedBoardData = safeParse<{ pages: Array<{ texts?: Array<{ y: number; text: string; fontSize: number }>; latexObjects?: Array<{ y: number; latex: string }>; pageNumber?: number }> }>(boardData, { pages: [] })
        if (parsedBoardData.pages.length > 0) {
          const { pages } = parsedBoardData
          for (const page of pages) {
            const items = [
              ...(page.texts || []).map((t) => ({ y: t.y, type: 'text' as const, content: t.text, fontSize: t.fontSize })),
              ...(page.latexObjects || []).map((f) => ({ y: f.y, type: 'formula' as const, content: f.latex })),
            ].sort((a, b) => a.y - b.y)
            if (items.length === 0) continue
            md += `## Страница ${page.pageNumber}\n\n`
            for (const item of items) {
              if (item.type === 'formula') md += `$$${item.content}$$\n\n`
              else if (item.fontSize >= 24) md += `### ${item.content}\n\n`
              else md += `${item.content}\n\n`
            }
          }
        }
        md += `\n---\n*Сгенерировано автоматически — Rep Desk*\n`
        conspectus = { id: crypto.randomUUID(), lessonId: currentLessonId, topic: lesson.title, markdown: md, keyPoints: [], formulas: [], createdAt: new Date() }
      }

      if (conspectus) {
        conspectus.lessonId = lesson.id
        lesson.conspectus = conspectus
      }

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
      {view === 'landing' && (
        <LandingPage onStart={handleLandingStart} />
      )}

      {view === 'dashboard' && (
        <DashboardPage
          lessonManager={lessonManager}
          onOpenLesson={openLesson}
          onViewConspectus={id => {
            setCurrentLessonId(id)
            setView('conspectus')
          }}
          onReplay={id => {
            setCurrentLessonId(id)
            setView('replay')
          }}
          onProfile={() => setView('profile')}
        />
      )}

      {view === 'lesson' && currentLessonId && (
        <LessonPage
          lessonId={currentLessonId}
          lessonTitle={currentLesson?.title ?? 'Без названия'}
          readOnly={currentLesson?.status === 'completed'}
          audioRecorder={audioRecorder.current}
          onBack={() => {
            audioRecorder.current.stop()
            window.history.pushState({}, '', '/')
            setView('dashboard')
          }}
          onEndLesson={currentLesson?.status !== 'completed' ? endLesson : undefined}
          onViewConspectus={currentLesson?.conspectus ? () => setView('conspectus') : undefined}
        />
      )}

      {view === 'replay' && currentLessonId && (
        <ReplayPage
          lessonId={currentLessonId}
          onBack={() => setView('dashboard')}
        />
      )}

      {view === 'profile' && (
        <ProfilePage onBack={() => setView('dashboard')} />
      )}

      {view === 'conspectus' && currentLesson?.conspectus && (
        <ConspectusPage
          conspectus={currentLesson.conspectus}
          pageSnapshots={currentLesson.pageSnapshots ?? []}
          onBack={() => setView('dashboard')}
        />
      )}

      {viewLoading && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <LoadingSpinner message="Загрузка..." />
        </div>
      )}

      {processingMsg && (
        <ProcessingDialog
          message={processingMsg}
          submessage="Это может занять несколько секунд"
        />
      )}

      {showOnboarding && (
        <OnboardingModal
          onComplete={(name) => {
            setShowOnboarding(false)
            if (name) {
              const profile = loadProfile()
              profile.name = name
              localStorage.setItem('teacher_profile', JSON.stringify(profile))
            }
            // Create demo lesson and open it
            const demoId = crypto.randomUUID()
            handleLandingStart(demoId)
          }}
        />
      )}
    </>
  )
}
