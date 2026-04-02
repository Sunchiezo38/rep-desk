import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type Konva from 'konva'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { PagePanel } from '../shared/PagePanel'
import { ReplayRecorder, type ReplayEvent } from '../board/replay/ReplayRecorder'
import { ReplayPlayer } from '../board/replay/ReplayPlayer'
import type { Stroke, TextObject, LatexObject, ShapeObject } from '../board/types'

const TOOLBAR_WIDTH = 56

function computeWidth(vw: number): number {
  if (vw > 1200) return 800
  if (vw > 900) return 700
  return vw - TOOLBAR_WIDTH - 20
}

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const min = String(Math.floor(totalSec / 60)).padStart(2, '0')
  const sec = String(totalSec % 60).padStart(2, '0')
  return `${min}:${sec}`
}

export function ReplayPage({
  lessonId,
  onBack,
}: {
  lessonId: string
  onBack: () => void
}) {
  const [boardWidth, setBoardWidth] = useState(() => computeWidth(window.innerWidth))
  useEffect(() => {
    const onResize = () => setBoardWidth(computeWidth(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const boardHeight = Math.round(boardWidth * 3.75)

  const [boardState] = useState(() => new BoardState())
  const [currentPageId, setCurrentPageId] = useState(() => boardState.getPages()[0].id)
  const [, setVersion] = useState(0)
  const bump = useCallback(() => setVersion(v => v + 1), [])
  const stageRef = useRef<Konva.Stage | null>(null)

  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const [speed, setSpeed] = useState(1)

  const events = useRef<ReplayEvent[]>([])
  const playerRef = useRef<ReplayPlayer | null>(null)
  const boardStateRef = useRef(boardState)

  // Load replay events
  useEffect(() => {
    events.current = ReplayRecorder.load(lessonId)
    if (events.current.length > 0) {
      const total = events.current[events.current.length - 1].timestamp
      setProgress({ current: 0, total })
    }
  }, [lessonId])

  const applyEvent = useCallback((event: ReplayEvent) => {
    const bs = boardStateRef.current
    const pages = bs.getPages()
    const currentPage = pages[pages.length - 1]
    if (!currentPage) return

    switch (event.type) {
      case 'stroke_end': {
        const d = event.data as Stroke
        bs.addStroke(currentPage.id, d, true)
        bump()
        break
      }
      case 'text_add': {
        const d = event.data as TextObject
        bs.addText(currentPage.id, d, true)
        bump()
        break
      }
      case 'latex_add': {
        const d = event.data as LatexObject
        bs.addLatex(currentPage.id, d, true)
        bump()
        break
      }
      case 'shape_add': {
        const d = event.data as ShapeObject
        bs.addShape(currentPage.id, d, true)
        bump()
        break
      }
      case 'page_switch': {
        const pn = (event.data as { pageNumber: number }).pageNumber
        const page = bs.getPages().find(p => p.pageNumber === pn)
        if (page) setCurrentPageId(page.id)
        break
      }
      default:
        break
    }
  }, [bump])

  const handlePlay = useCallback(() => {
    if (!playerRef.current) {
      playerRef.current = new ReplayPlayer(
        events.current,
        applyEvent,
        () => {
          const p = playerRef.current?.getProgress()
          if (p) {
            setProgress({ current: p.current, total: p.total })
            if (p.index >= p.count) setPlaying(false)
          }
        },
      )
    }
    playerRef.current.play()
    setPlaying(true)
  }, [applyEvent])

  const handlePause = useCallback(() => {
    playerRef.current?.pause()
    setPlaying(false)
  }, [])

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    const targetTime = pct * progress.total
    // Reset board state and replay up to target
    boardState.deserialize({ pages: [{ id: boardState.getPages()[0].id, pageNumber: 1, gridType: 'grid', strokes: [], texts: [], latexObjects: [], shapes: [], graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [] }] })
    playerRef.current?.seek(0)
    // Re-apply all events up to target
    for (const evt of events.current) {
      if (evt.timestamp > targetTime) break
      applyEvent(evt)
    }
    playerRef.current?.seek(targetTime)
    setProgress(p => ({ ...p, current: targetTime }))
    bump()
  }, [progress.total, boardState, applyEvent, bump])

  const SPEEDS = [0.5, 1, 2, 4, 8] as const
  const handleSetSpeed = useCallback((s: number) => {
    setSpeed(s)
    playerRef.current?.setSpeed(s)
  }, [])

  // Key moments: detect significant events for seek bar markers
  const keyMoments = useMemo(() => {
    const moments: Array<{ time: number; type: string }> = []
    for (const evt of events.current) {
      if (['stroke_end', 'text_add', 'latex_add', 'shape_add', 'page_switch'].includes(evt.type)) {
        moments.push({ time: evt.timestamp, type: evt.type })
      }
    }
    return moments
  }, [events.current.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(events.current)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `replay_${lessonId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [lessonId])

  useEffect(() => {
    return () => playerRef.current?.destroy()
  }, [])

  const pages = boardState.getPages()
  const pct = progress.total > 0 ? (progress.current / progress.total) * 100 : 0

  if (events.current.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="text-center">
          <p className="text-lg" style={{ color: 'var(--text-muted)' }}>Нет данных воспроизведения для этого урока</p>
          <button className="mt-4 rounded bg-blue-500 px-4 py-2 text-sm text-white hover:bg-blue-600" onClick={onBack}>
            Назад
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 h-10 z-50 flex items-center justify-between px-4" style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="flex items-center gap-3">
          <button className="text-sm hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={onBack}>&larr; Назад</button>
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Воспроизведение урока</span>
        </div>
        <button className="rounded border px-3 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={handleExport}>
          Export JSON
        </button>
      </div>

      {/* Board */}
      <div className="absolute bottom-[120px] left-0 right-0 top-10 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex justify-center py-4">
          <Board
            width={boardWidth}
            height={boardHeight}
            activeTool="select"
            activeColor="#000000"
            activeWidth={2}
            activeFontSize={20}
            activeFontFamily="sans-serif"
            boardState={boardState}
            currentPageId={currentPageId}
            isSpaceHeld={false}
            zoomLevel={100}
            onToolChange={() => {}}
            stageRef={stageRef}
          />
        </div>
      </div>

      {/* Page panel */}
      <div className="fixed bottom-[72px] left-0 right-0 z-50">
        <PagePanel
          pages={pages}
          currentPageId={currentPageId}
          onPageSelect={setCurrentPageId}
          onAddPage={() => {}}
        />
      </div>

      {/* Player controls */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex h-[72px] flex-col gap-1 px-4 py-2" style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        {/* Seek bar with markers */}
        <div className="relative w-full" style={{ height: 16 }}>
          <input
            type="range"
            min={0}
            max={progress.total || 1}
            value={progress.current}
            onChange={e => {
              const targetTime = Number(e.target.value)
              boardState.deserialize({ pages: [{ id: boardState.getPages()[0].id, pageNumber: 1, gridType: 'grid', strokes: [], texts: [], latexObjects: [], shapes: [], graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [] }] })
              playerRef.current?.seek(0)
              for (const evt of events.current) {
                if (evt.timestamp > targetTime) break
                applyEvent(evt)
              }
              playerRef.current?.seek(targetTime)
              setProgress(p => ({ ...p, current: targetTime }))
              bump()
            }}
            className="w-full"
            style={{ accentColor: '#3b82f6' }}
          />
          {/* Key moment markers */}
          {progress.total > 0 && keyMoments.map((m, i) => (
            <div
              key={i}
              className="absolute top-0 h-3 w-0.5"
              style={{
                left: `${(m.time / progress.total) * 100}%`,
                backgroundColor: m.type === 'page_switch' ? '#f59e0b' : m.type === 'latex_add' ? '#ec4899' : '#3b82f6',
                opacity: 0.6,
              }}
              title={`${m.type} at ${formatTime(m.time)}`}
            />
          ))}
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-3">
          <button
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={playing ? handlePause : handlePlay}
          >
            {playing ? '⏸' : '▶'}
          </button>

          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {formatTime(progress.current)} / {formatTime(progress.total)}
          </span>

          {/* Speed buttons */}
          <div className="flex items-center gap-1">
            {SPEEDS.map(s => (
              <button
                key={s}
                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${speed === s ? 'bg-blue-100 text-blue-700' : 'hover:bg-[var(--bg-hover)]'}`}
                style={{ color: speed === s ? undefined : 'var(--text-muted)' }}
                onClick={() => handleSetSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
