import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type Konva from 'konva'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { PagePanel } from '../shared/PagePanel'
import { WebSocketClient, type WSStatus } from '../board/sync/WebSocketClient'
import type { Tool } from '../board/types'
import { useTheme } from '../shared/ThemeProvider'
import { StudentHomeworkButton } from '../shared/HomeworkUpload'
import { safeParse } from '../shared/safeParse'

const TOOLBAR_WIDTH = 56

function computeWidth(vw: number): number {
  if (vw > 1200) return 800
  if (vw > 900) return 700
  return vw - TOOLBAR_WIDTH - 20
}

export function StudentJoinPage({ lessonId }: { lessonId: string }) {
  const [studentName, setStudentName] = useState('')
  const [joined, setJoined] = useState(false)

  if (!joined) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="w-80 rounded-lg p-6 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
          <h2 className="mb-1 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Присоединиться к уроку
          </h2>
          <p className="mb-4 text-sm" style={{ color: 'var(--text-muted)' }}>ID: {lessonId}</p>
          <input
            className="mb-3 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            placeholder="Введите имя"
            value={studentName}
            onChange={e => setStudentName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && studentName.trim()) setJoined(true)
            }}
            autoFocus
          />
          <button
            className="w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-40"
            disabled={!studentName.trim()}
            onClick={() => setJoined(true)}
          >
            Войти
          </button>
        </div>
      </div>
    )
  }

  return <StudentBoard studentName={studentName} lessonId={lessonId} />
}

function StudentBoard({
  studentName,
  lessonId,
}: {
  studentName: string
  lessonId: string
}) {
  const [boardState] = useState(() => {
    const bs = new BoardState()
    const saved = safeParse(localStorage.getItem(`board_${lessonId}`), null)
    if (saved !== null) bs.deserialize(saved)
    return bs
  })
  const [boardLoaded] = useState(() => {
    return safeParse(localStorage.getItem(`board_${lessonId}`), null) !== null
  })
  const [currentPageId, setCurrentPageId] = useState(
    () => boardState.getPages()[0].id,
  )
  const { theme } = useTheme()
  const [activeTool, setActiveTool] = useState<Tool>('pen')
  const [activeColor, setActiveColor] = useState(() => theme === 'dark' ? '#FFFFFF' : '#000000')
  const [activeWidth, setActiveWidth] = useState(2)
  const [isSpaceHeld, setIsSpaceHeld] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(100)
  const [, setVersion] = useState(0)
  const bump = useCallback(() => setVersion(v => v + 1), [])
  const [wsStatus, setWsStatus] = useState<WSStatus>('disconnected')
  const [teacherCursor, setTeacherCursor] = useState<{ x: number; y: number } | null>(null)
  const [lessonEnded, setLessonEnded] = useState(false)

  const [boardWidth, setBoardWidth] = useState(() => computeWidth(window.innerWidth))
  useEffect(() => {
    const onResize = () => setBoardWidth(computeWidth(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const boardHeight = Math.round(boardWidth * 3.75)

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const scrollPositions = useRef(new Map<string, number>())
  const isPanning = useRef(false)
  const panStart = useRef({ y: 0, scrollTop: 0 })
  const stageRef = useRef<Konva.Stage | null>(null)
  const wsRef = useRef<WebSocketClient | null>(null)
  const boardStateRef = useRef(boardState)

  // ── WebSocket (role=student) ──
  useEffect(() => {
    const wsUrl = `ws://localhost:8000/ws/lesson/${lessonId}?role=student`
    const ws = new WebSocketClient(
      wsUrl,
      (data) => {
        const bs = boardStateRef.current
        const type = data.type as string
        if (type === 'board_event') {
          const eventType = data.event_type as string
          const payload = data.payload as Record<string, unknown>
          const pages = bs.getPages()
          const pageNum = data.page_number as number
          const page = pages.find(p => p.pageNumber === pageNum)
          if (!page) return
          if (eventType === 'add_stroke') {
            bs.addStroke(page.id, payload as never, true)
          } else if (eventType === 'add_text') {
            bs.addText(page.id, payload as never, true)
          } else if (eventType === 'add_latex') {
            bs.addLatex(page.id, payload as never, true)
          } else if (eventType === 'add_shape') {
            bs.addShape(page.id, payload as never, true)
          }
          bump()
        } else if (type === 'page_switch') {
          const pn = (data.payload as Record<string, number>).page_number
          const pages = bs.getPages()
          const page = pages.find(p => p.pageNumber === pn)
          if (page) setCurrentPageId(page.id)
        } else if (type === 'page_add') {
          bs.addPage()
          bump()
        } else if (type === 'cursor_move') {
          const p = data.payload as { x: number; y: number }
          setTeacherCursor(p)
        } else if (type === 'lesson_end') {
          setLessonEnded(true)
        }
      },
      setWsStatus,
    )
    ws.connect()
    wsRef.current = ws
    return () => ws.disconnect()
  }, [lessonId, bump])

  // ── Board event handler (send to WS) ──
  const currentPageIdRef = useRef(currentPageId)
  currentPageIdRef.current = currentPageId

  const handleBoardEvent = useCallback((eventType: string, payload: unknown) => {
    const ws = wsRef.current
    if (!ws) return
    const pages = boardState.getPages()
    const page = pages.find(p => p.id === currentPageIdRef.current)
    if (!page) return
    ws.sendBoardEvent(eventType, payload, page.pageNumber)
  }, [boardState])

  // Space key for panning
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault()
        setIsSpaceHeld(true)
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpaceHeld(false)
        isPanning.current = false
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  // Ctrl+scroll zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -10 : 10
        setZoomLevel(prev => Math.min(200, Math.max(25, prev + delta)))
      }
    }
    document.addEventListener('wheel', handleWheel, { passive: false })
    return () => document.removeEventListener('wheel', handleWheel)
  }, [])

  // Hotkeys: B / E only
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'b') setActiveTool('pen')
      if (e.key === 'e') setActiveTool('eraser')
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Pan
  const handleContainerPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button === 1 || (e.button === 0 && isSpaceHeld)) {
        isPanning.current = true
        panStart.current = {
          y: e.clientY,
          scrollTop: scrollContainerRef.current?.scrollTop ?? 0,
        }
        e.preventDefault()
        scrollContainerRef.current?.setPointerCapture(e.pointerId)
      }
    },
    [isSpaceHeld],
  )
  const handleContainerPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPanning.current) return
    const container = scrollContainerRef.current
    if (container)
      container.scrollTop = panStart.current.scrollTop - (e.clientY - panStart.current.y)
  }, [])
  const handleContainerPointerUp = useCallback(() => {
    if (isPanning.current) isPanning.current = false
  }, [])

  // Page switching
  const switchPage = useCallback(
    (newPageId: string) => {
      if (scrollContainerRef.current)
        scrollPositions.current.set(currentPageId, scrollContainerRef.current.scrollTop)
      setCurrentPageId(newPageId)
    },
    [currentPageId],
  )

  useLayoutEffect(() => {
    if (scrollContainerRef.current)
      scrollContainerRef.current.scrollTop = scrollPositions.current.get(currentPageId) ?? 0
  }, [currentPageId])

  const handleAddPage = useCallback(() => {
    const page = boardState.addPage()
    if (page) {
      switchPage(page.id)
      bump()
    }
  }, [boardState, switchPage, bump])

  const pages = boardState.getPages()

  return (
    <div className="h-screen w-screen">
      {/* Top bar */}
      <div className="fixed top-0 left-14 right-0 h-10 z-50 flex items-center justify-between px-4" style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Rep Desk</span>
          <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">Ученик</span>
          <div className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${wsStatus === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`} />
            <span className={`text-xs ${wsStatus === 'connected' ? 'text-green-600' : ''}`} style={{ color: wsStatus === 'connected' ? undefined : 'var(--text-muted)' }}>
              {wsStatus === 'connected' ? 'Подключён' : 'Оффлайн'}
            </span>
          </div>
        </div>
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{studentName}</span>
      </div>

      {wsStatus === 'disconnected' && !boardLoaded && (
        <div className="fixed top-10 left-14 right-0 z-40 flex flex-col items-center justify-center gap-1 py-3" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
          <span className="text-lg">⏳</span>
          <span className="text-xs font-medium">Ожидание преподавателя...</span>
          <span className="text-[10px]">Доска появится когда преподаватель начнёт урок</span>
        </div>
      )}
      {wsStatus === 'disconnected' && boardLoaded && (
        <div className="fixed top-10 left-14 right-0 z-40 flex items-center justify-center py-1 text-xs font-medium" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
          Оффлайн — показана последняя версия доски
        </div>
      )}

      {/* Student mini-toolbar */}
      <div className="fixed bottom-0 left-0 top-0 z-50 flex w-14 flex-col items-center gap-1.5 py-3" style={{ borderRight: '1px solid var(--border)', backgroundColor: 'var(--bg-toolbar)' }}>
        {([
          { id: 'pen' as Tool, label: '✏', title: 'Карандаш (B)' },
          { id: 'text' as Tool, label: 'T', title: 'Текст (T)' },
          { id: 'eraser' as Tool, label: '🧹', title: 'Ластик (E)' },
        ]).map(t => (
          <button
            key={t.id}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
              activeTool === t.id
                ? 'bg-blue-100 text-blue-700'
                : 'hover:bg-[var(--bg-hover)]'
            }`}
            style={activeTool !== t.id ? { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' } : undefined}
            onClick={() => setActiveTool(t.id)}
            title={t.title}
          >
            {t.label}
          </button>
        ))}

        <div className="my-1 w-8 border-t" style={{ borderColor: 'var(--border)' }} />

        {['#000000', '#E53935', '#1E88E5'].map(color => (
          <button
            key={color}
            className={`h-5 w-5 rounded-full transition-shadow ${
              activeColor === color
                ? 'ring-2 ring-blue-400 ring-offset-1'
                : 'hover:ring-1 hover:ring-gray-300 hover:ring-offset-1'
            }`}
            style={{ backgroundColor: color }}
            onClick={() => setActiveColor(color)}
          />
        ))}

        <div className="my-1 w-8 border-t" style={{ borderColor: 'var(--border)' }} />

        {[1, 2, 4].map(w => (
          <button
            key={w}
            className={`flex h-6 w-10 items-center justify-center rounded transition-colors ${
              activeWidth === w ? 'bg-blue-100' : 'hover:bg-[var(--bg-hover)]'
            }`}
            onClick={() => setActiveWidth(w)}
          >
            <div className="rounded-full bg-gray-700" style={{ width: 24, height: w }} />
          </button>
        ))}

        <div className="my-1 w-8 border-t" style={{ borderColor: 'var(--border)' }} />

        <StudentHomeworkButton
          studentName={studentName}
          onSubmit={(imageDataUrl) => {
            wsRef.current?.send({
              type: 'homework_submit',
              payload: { studentName, imageDataUrl },
            })
          }}
        />

        <div className="my-1 w-8 border-t" style={{ borderColor: 'var(--border)' }} />

        {['\uD83D\uDC4D', '\u2753', '\uD83E\uDD14', '\u2705', '\uD83C\uDF89'].map(emoji => (
          <button
            key={emoji}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-colors hover:bg-[var(--bg-hover)]"
            onClick={() => {
              localStorage.setItem(`reaction_${lessonId}`, JSON.stringify({ emoji, timestamp: Date.now() }))
            }}
            title="Реакция"
          >{emoji}</button>
        ))}
      </div>

      {/* Page panel */}
      <div className="fixed bottom-0 left-14 right-0 z-50">
        <PagePanel
          pages={pages}
          currentPageId={currentPageId}
          onPageSelect={switchPage}
          onAddPage={handleAddPage}
        />
      </div>

      {/* Board */}
      <div
        ref={scrollContainerRef}
        className="absolute bottom-[72px] left-14 right-0 top-10 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-slate-100 to-slate-200"
        style={{ cursor: 'default' }}
        onPointerDown={handleContainerPointerDown}
        onPointerMove={handleContainerPointerMove}
        onPointerUp={handleContainerPointerUp}
      >
        <div className="flex justify-center py-4">
          <Board
            width={boardWidth}
            height={boardHeight}
            activeTool={activeTool}
            activeColor={activeColor}
            activeWidth={activeWidth}
            activeFontSize={20}
            activeFontFamily="sans-serif"
            boardState={boardState}
            currentPageId={currentPageId}
            isSpaceHeld={isSpaceHeld}
            zoomLevel={zoomLevel}
            onToolChange={setActiveTool}
            onBoardEvent={handleBoardEvent}
            teacherCursor={teacherCursor}
            stageRef={stageRef}
          />
        </div>
      </div>

      {lessonEnded && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50">
          <div className="rounded-xl p-8 text-center shadow-xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Урок завершён</p>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>Спасибо за участие!</p>
          </div>
        </div>
      )}
    </div>
  )
}
