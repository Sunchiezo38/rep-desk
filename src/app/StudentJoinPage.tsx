import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type Konva from 'konva'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { PagePanel } from '../shared/PagePanel'
import type { Tool } from '../board/types'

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
        <div className="w-80 rounded-lg bg-white p-6 shadow-lg">
          <h2 className="mb-1 text-lg font-semibold text-gray-800">
            Присоединиться к уроку
          </h2>
          <p className="mb-4 text-sm text-gray-500">ID: {lessonId}</p>
          <input
            className="mb-3 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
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
  void lessonId
  const [boardState] = useState(() => new BoardState())
  const [currentPageId, setCurrentPageId] = useState(
    () => boardState.getPages()[0].id,
  )
  const [activeTool, setActiveTool] = useState<Tool>('pen')
  const [activeColor, setActiveColor] = useState('#000000')
  const [activeWidth, setActiveWidth] = useState(2)
  const [isSpaceHeld, setIsSpaceHeld] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(100)
  const [, setVersion] = useState(0)
  const bump = useCallback(() => setVersion(v => v + 1), [])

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

  // Student tools: only pen and eraser
  const STUDENT_TOOLS: { id: Tool; label: string; title: string }[] = [
    { id: 'pen', label: 'P', title: 'Pen (B)' },
    { id: 'eraser', label: 'E', title: 'Eraser (E)' },
  ]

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
      <div className="fixed top-0 left-14 right-0 h-10 z-50 flex items-center justify-between px-4 border-b border-gray-300 bg-white">
        <span className="text-sm font-semibold text-gray-700">Rep Desk — Student</span>
        <span className="text-sm text-gray-500">{studentName}</span>
      </div>

      {/* Student mini-toolbar */}
      <div className="fixed bottom-0 left-0 top-0 z-50 flex w-14 flex-col items-center gap-1.5 border-r border-gray-300 bg-white py-3">
        {STUDENT_TOOLS.map(t => (
          <button
            key={t.id}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
              activeTool === t.id
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            onClick={() => setActiveTool(t.id)}
            title={t.title}
          >
            {t.label}
          </button>
        ))}

        <div className="my-1 w-8 border-t border-gray-200" />

        {/* Color */}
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

        <div className="my-1 w-8 border-t border-gray-200" />

        {/* Width */}
        {[1, 2, 4].map(w => (
          <button
            key={w}
            className={`flex h-6 w-10 items-center justify-center rounded transition-colors ${
              activeWidth === w ? 'bg-blue-100' : 'hover:bg-gray-100'
            }`}
            onClick={() => setActiveWidth(w)}
          >
            <div className="rounded-full bg-gray-700" style={{ width: 24, height: w }} />
          </button>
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
            stageRef={stageRef}
          />
        </div>
      </div>
    </div>
  )
}
