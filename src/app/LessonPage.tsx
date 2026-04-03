import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type Konva from 'konva'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { Toolbar } from '../shared/Toolbar'
import { ShortcutsModal } from '../shared/ShortcutsModal'
import { WebSocketClient, type WSStatus } from '../board/sync/WebSocketClient'
import { ReplayRecorder } from '../board/replay/ReplayRecorder'
import { InviteLinkModal } from '../shared/InviteLinkModal'
import { showToast } from '../shared/Toast'
import { NotesPanel } from '../shared/NotesPanel'
import { ContextMenu } from '../shared/ContextMenu'
import { Minimap } from '../shared/Minimap'
import { TouchHandler } from '../board/input/TouchHandler'
import { useTheme } from '../shared/ThemeProvider'
import { ManimLibraryModal } from '../board/manim/ManimLibraryModal'
import { exportAllPagesHTML } from '../services/MultiPageHtmlExport'
import { CalculatorWidget } from '../shared/CalculatorWidget'
import { TimerWidget } from '../shared/TimerWidget'
import { NotebookModal } from '../board/NotebookModal'
import type { AudioRecorder } from '../audio/AudioRecorder'
import type { Tool } from '../board/types'
import { CommandPaletteV2, createDefaultCommands } from '../shared/CommandPaletteV2'
import { AdaptivePracticeModal } from '../board/tools/AdaptivePractice'
import { SpacedRepetitionModal, getDueCardCount, autoCreateCards } from '../board/tools/SpacedRepetition'
import { LessonEndSummary } from '../shared/LessonEndSummary'
import { HomeworkNotification, type HomeworkSubmission } from '../shared/HomeworkUpload'
import { type HistoryEntry, HistoryPanel } from '../shared/HistoryPanel'
import { safeParse } from '../shared/safeParse'
import { FractionModal } from '../board/FractionModal'
import { handleTeacherHotkey } from '../shared/hotkeys'
import { EquationSolverModal } from '../board/ai/EquationSolverModal'
import { GeometryCalcModal } from '../board/ai/GeometryCalcModal'
import { UnitConverterModal } from '../board/ai/UnitConverterModal'
import { MathReferenceModal } from '../board/ai/MathReferenceModal'
import { ProblemGeneratorModal } from '../board/ai/ProblemGeneratorModal'
import { HomeworkModal } from '../board/ai/HomeworkModal'

export function LessonPage({
  lessonId,
  lessonTitle,
  readOnly = false,
  audioRecorder,
  onBack,
  onEndLesson,
  onViewConspectus,
}: {
  lessonId: string
  lessonTitle?: string
  readOnly?: boolean
  audioRecorder?: AudioRecorder
  onBack: () => void
  onEndLesson?: (pageSnapshots: string[]) => void
  onViewConspectus?: () => void
}) {
  const { theme, toggleTheme } = useTheme()
  const boardWidth = 3000
  const boardHeight = 3000
  const [boardState] = useState(() => {
    const bs = new BoardState()
    const saved = safeParse(localStorage.getItem(`board_${lessonId}`), null)
    if (saved !== null) {
      bs.deserialize(saved)
    } else {
      const backup = safeParse(localStorage.getItem(`board_backup_${lessonId}`), null)
      if (backup !== null) {
        bs.deserialize(backup)
        showToast('Восстановлено из резервной копии', 'success')
      }
    }
    return bs
  })
  const [replayRecorder] = useState(() => {
    const r = new ReplayRecorder()
    if (!readOnly) r.start()
    return r
  })
  const [currentPageId, setCurrentPageId] = useState(
    () => boardState.getPages()[0].id,
  )
  const [activeTool, setActiveTool] = useState<Tool>('pen')
  const [activeColor, setActiveColor] = useState(() => theme === 'dark' ? '#FFFFFF' : '#000000')
  const [activeWidth, setActiveWidth] = useState(2)
  const [activeFontSize, setActiveFontSize] = useState(20)
  const [activeFontFamily, setActiveFontFamily] = useState('sans-serif')
  const [activeLineDash, setActiveLineDash] = useState<number[]>([])
  const [eraserSize, setEraserSize] = useState(20)
  const [highlighterWidth, setHighlighterWidth] = useState(20)
  const [textBold, setTextBold] = useState(false)
  const [textItalic, setTextItalic] = useState(false)
  const [textUnderline, setTextUnderline] = useState(false)
  const [shapeFill, setShapeFill] = useState(false)
  const [annotationType, setAnnotationType] = useState<string>('check')
  const [annotationSize, setAnnotationSize] = useState(30)
  const [isSpaceHeld, setIsSpaceHeld] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(100)
  const [, setVersion] = useState(0)
  const bump = useCallback(() => setVersion(v => v + 1), [])

  // ── Shortcuts trainer: show contextual tips once ──
  const showShortcutTip = useCallback((key: string, message: string) => {
    const lsKey = `shortcuts_shown_${key}`
    if (localStorage.getItem(lsKey)) return
    localStorage.setItem(lsKey, '1')
    showToast(`💡 ${message}`, 'info')
  }, [])

  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const [showManim, setShowManim] = useState(false)
  const [showNotebookModal, setShowNotebookModal] = useState(false)
  const [presentationMode, setPresentationMode] = useState(false)
  const [showMinimap, setShowMinimap] = useState(true)
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0, w: 0, h: 0 })
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [pointerMode, setPointerMode] = useState(false)
  const [focusedNotebook, setFocusedNotebook] = useState<string | null>(null)
  const [showNotes, setShowNotes] = useState(false)
  const pointerTrailRef = useRef<number[]>([])
  const [pointerTrail, setPointerTrail] = useState<number[]>([])
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [showCalculator, setShowCalculator] = useState(false)
  const [showTimer, setShowTimer] = useState(false)
  const [showPractice, setShowPractice] = useState(false)
  const [showFlashcards, setShowFlashcards] = useState(false)
  const [showEndSummary, setShowEndSummary] = useState(false)
  const [showHistoryPanel, setShowHistoryPanel] = useState(false)
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [showFractionModal, setShowFractionModal] = useState(false)
  const [showSolverModal, setShowSolverModal] = useState(false)
  const [showGeometryModal, setShowGeometryModal] = useState(false)
  const [showConverterModal, setShowConverterModal] = useState(false)
  const [showReferenceModal, setShowReferenceModal] = useState(false)
  const [showProblemsModal, setShowProblemsModal] = useState(false)
  const [showHomeworkModal, setShowHomeworkModal] = useState(false)
  const [showAiMenu, setShowAiMenu] = useState(false)
  const [showMultTable, setShowMultTable] = useState(false)
  const [multHighlight, setMultHighlight] = useState<{r: number; c: number} | null>(null)
  const [showCoordAxes, setShowCoordAxes] = useState(false)
  const [coordAxesPos, setCoordAxesPos] = useState({ x: 200, y: 100 })
  const [showNumberLine, setShowNumberLine] = useState(false)
  const [numberLinePos, setNumberLinePos] = useState({ x: 200, y: 300 })
  const [numberLinePoints, setNumberLinePoints] = useState<number[]>([])
  const [showVersions, setShowVersions] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Array<{type: string, id: string, text: string}>>([])
  const [searchIndex, setSearchIndex] = useState(0)
  const [dueCards, setDueCards] = useState(() => getDueCardCount())
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<HomeworkSubmission[]>([])
  const [desmosEmbeds, setDesmosEmbeds] = useState<Array<{id: string; x: number; y: number; w: number; h: number}>>([])
  const [pomodoroActive, setPomodoroActive] = useState(false)
  const [pomodoroPhase, setPomodoroPhase] = useState<'work' | 'break'>('work')
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60)
  const [pomodoroCount, setPomodoroCount] = useState(0)
  const [reactionEmoji, setReactionEmoji] = useState<string | null>(null)
  const [wsStatus, setWsStatus] = useState<WSStatus>('disconnected')
  const prevWsStatus = useRef<WSStatus>('disconnected')
  // ── Lesson timer (starts on Play or first stroke, persists across refresh) ──
  const [timerStarted, setTimerStarted] = useState(() => !!localStorage.getItem(`timer_${lessonId}`))
  const [recSeconds, setRecSeconds] = useState(() => {
    const saved = localStorage.getItem(`timer_${lessonId}`)
    if (saved) return Math.floor((Date.now() - Number(saved)) / 1000)
    return 0
  })
  const [timerPaused, setTimerPaused] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const startLessonTimer = useCallback(() => {
    if (localStorage.getItem(`timer_${lessonId}`)) return
    localStorage.setItem(`timer_${lessonId}`, String(Date.now()))
    setTimerStarted(true)
  }, [lessonId])
  useEffect(() => {
    if (readOnly || timerPaused || !timerStarted) return
    const id = setInterval(() => setRecSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [readOnly, lessonId, timerPaused, timerStarted])

  // Countdown timer
  useEffect(() => {
    if (countdown === null || countdown <= 0) return
    const id = setInterval(() => {
      setCountdown(c => {
        if (c === null) return null
        if (c <= 1) { showToast('Время вышло!', 'error'); return null }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [countdown])

  // Pomodoro timer
  useEffect(() => {
    if (!pomodoroActive) return
    const id = setInterval(() => {
      setPomodoroSeconds(prev => {
        if (prev <= 1) {
          // Beep
          try { const a = new AudioContext(); const o = a.createOscillator(); o.frequency.value = 800; o.connect(a.destination); o.start(); setTimeout(() => o.stop(), 200) } catch { /* ignore */ }
          if (pomodoroPhase === 'work') {
            setPomodoroPhase('break')
            setPomodoroCount(c => c + 1)
            return 5 * 60
          } else {
            setPomodoroPhase('work')
            return 25 * 60
          }
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [pomodoroActive, pomodoroPhase])

  // Emoji reactions polling
  useEffect(() => {
    if (readOnly) return
    const id = setInterval(() => {
      const raw = localStorage.getItem(`reaction_${lessonId}`)
      if (!raw) return
      try {
        const data = JSON.parse(raw) as { emoji: string; timestamp: number }
        if (Date.now() - data.timestamp < 5000) {
          setReactionEmoji(data.emoji)
          localStorage.removeItem(`reaction_${lessonId}`)
          setTimeout(() => setReactionEmoji(null), 2000)
        } else {
          localStorage.removeItem(`reaction_${lessonId}`)
        }
      } catch { /* ignore */ }
    }, 2000)
    return () => clearInterval(id)
  }, [readOnly, lessonId])

  const timerStr =`${String(Math.floor(recSeconds / 3600)).padStart(2, '0')}:${String(Math.floor((recSeconds % 3600) / 60)).padStart(2, '0')}:${String(recSeconds % 60).padStart(2, '0')}`

  // ── Auto-save to localStorage (debounced 2s) ──
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSavedJson = useRef<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const saveBoard = useCallback(() => {
    setSaveStatus('saving')
    try {
      const data = JSON.stringify(boardState.serialize())
      // Only write if actually changed
      if (data === lastSavedJson.current) { setSaveStatus('saved'); return }
      const prev = localStorage.getItem(`board_${lessonId}`)
      if (prev) localStorage.setItem(`board_backup_${lessonId}`, prev)
      localStorage.setItem(`board_${lessonId}`, data)
      lastSavedJson.current = data
      setSaveStatus('saved')
    } catch {
      setSaveStatus('unsaved')
    }
  }, [lessonId, boardState])
  useEffect(() => {
    setSaveStatus('unsaved')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(saveBoard, 2000)
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current) }
  }, [saveBoard])
  const handleManualSave = useCallback(() => {
    saveBoard()
    showToast('Сохранено', 'success')
  }, [saveBoard])

  // ── Image import ──
  const addImageFromFile = useCallback((file: File, x = 100, y = 100) => {
    if (file.size > 100 * 1024 * 1024) { showToast('Файл слишком большой (макс. 100MB)', 'error'); return }
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxW = 400
        const scale = img.width > maxW ? maxW / img.width : 1
        boardState.addImage(currentPageId, {
          id: crypto.randomUUID(),
          dataUrl: reader.result as string,
          x, y,
          width: img.width * scale,
          height: img.height * scale,
        })
        bump()
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  }, [boardState, currentPageId, bump])

  const handleImageImport = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = () => {
      const file = input.files?.[0]
      if (file) addImageFromFile(file)
    }
    input.click()
  }, [addImageFromFile])

  // Smart paste: image, latex, or text
  useEffect(() => {
    if (readOnly) return
    const handlePaste = (e: ClipboardEvent) => {
      // Skip if focus is in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      const items = e.clipboardData?.items
      if (!items) return

      // Check for image first
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault()
          const file = item.getAsFile()
          if (file) addImageFromFile(file)
          return
        }
      }

      // Check for text
      const textItem = Array.from(items).find(i => i.type === 'text/plain')
      if (textItem) {
        textItem.getAsString(text => {
          if (!text.trim()) return
          e.preventDefault()
          const c = scrollContainerRef.current
          const scale = zoomLevel / 100
          const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
          const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500

          // Detect LaTeX
          if (text.includes('\\frac') || text.includes('\\sqrt') || text.includes('\\int') || /\$[^$]+\$/.test(text)) {
            const latex = text.replace(/^\$|\$$/g, '')
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            showToast('Формула вставлена', 'success')
            bump()
          } else {
            boardState.addText(currentPageId, { id: crypto.randomUUID(), text, x, y, fontSize: 20, color: '#000000', fontFamily: 'sans-serif' })
            showToast('Текст вставлен', 'success')
            bump()
          }
        })
      }
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [readOnly, addImageFromFile, boardState, currentPageId, bump, zoomLevel])

  // ── Periodic snapshot capture (every 60s) ──
  useEffect(() => {
    if (readOnly) return
    const id = setInterval(() => {
      const stage = stageRef.current
      if (!stage) return
      const page = boardState.getPage(currentPageId)
      if (!page) return
      const dataUrl = stage.toDataURL({ pixelRatio: 1 })
      replayRecorder.saveSnapshot(lessonId, page.pageNumber, dataUrl)
    }, 60_000)
    return () => clearInterval(id)
  }, [readOnly, lessonId, boardState, currentPageId, replayRecorder])

  // ── Board versioning: auto-snapshots every 5 min ──
  useEffect(() => {
    if (readOnly) return
    const id = setInterval(() => {
      try {
        const data = JSON.stringify(boardState.serialize())
        const versionKey = `board_v_${lessonId}_${Date.now()}`
        localStorage.setItem(versionKey, data)
        // Keep max 10 versions
        const allKeys: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i)
          if (k && k.startsWith(`board_v_${lessonId}_`)) allKeys.push(k)
        }
        allKeys.sort()
        while (allKeys.length > 10) {
          const oldest = allKeys.shift()
          if (oldest) localStorage.removeItem(oldest)
        }
      } catch { /* localStorage full */ }
    }, 5 * 60 * 1000)
    return () => clearInterval(id)
  }, [readOnly, lessonId, boardState])

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const scrollPositions = useRef(new Map<string, { left: number; top: number }>())
  const isPanning = useRef(false)
  const panStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 })
  const stageRef = useRef<Konva.Stage | null>(null)
  const wsRef = useRef<WebSocketClient | null>(null)
  const boardStateRef = useRef(boardState)

  // ── WebSocket ──
  useEffect(() => {
    const wsUrl = `ws://localhost:8000/ws/lesson/${lessonId}?role=teacher`
    const ws = new WebSocketClient(
      wsUrl,
      (data) => {
        const bs = boardStateRef.current
        const type = data.type as string
        if (type === 'board_event') {
          const eventType = data.event_type as string
          const payload = data.payload
          if (!payload || typeof payload !== 'object') return
          const p = payload as Record<string, unknown>
          if (!p.id || typeof p.id !== 'string') return
          const pages = bs.getPages()
          const pageNum = data.page_number as number
          const page = pages.find(pg => pg.pageNumber === pageNum)
          if (!page) return
          if (eventType === 'add_stroke') {
            bs.addStroke(page.id, p as unknown as Parameters<typeof bs.addStroke>[1], true)
          } else if (eventType === 'add_text') {
            bs.addText(page.id, p as unknown as Parameters<typeof bs.addText>[1], true)
          } else if (eventType === 'add_latex') {
            bs.addLatex(page.id, p as unknown as Parameters<typeof bs.addLatex>[1], true)
          } else if (eventType === 'add_shape') {
            bs.addShape(page.id, p as unknown as Parameters<typeof bs.addShape>[1], true)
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
        } else if (type === 'homework_submit') {
          const payload = data.payload as { studentName: string; imageDataUrl: string }
          setHomeworkSubmissions(prev => [...prev, {
            id: crypto.randomUUID(),
            studentName: payload.studentName,
            imageDataUrl: payload.imageDataUrl,
            timestamp: Date.now(),
            status: 'pending',
          }])
          showToast(`Домашнее задание от ${payload.studentName}`, 'success')
        } else if (type === 'participant_joined' || type === 'participant_left') {
          // no-op: handled silently
        }
      },
      (status) => {
        setWsStatus(status)
        if (status === 'connected' && prevWsStatus.current !== 'connected') {
          showToast('Подключено', 'success')
        }
        prevWsStatus.current = status
      },
    )
    ws.connect()
    wsRef.current = ws
    return () => ws.disconnect()
  }, [lessonId, bump]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Board event handler (send to WS) ──
  const currentPageIdRef = useRef(currentPageId)
  currentPageIdRef.current = currentPageId

  const handleBoardEvent = useCallback((eventType: string, payload: unknown) => {
    // Notebook zoom: handle locally, don't send over WS
    if (eventType === 'notebook_zoom') {
      const nb = payload as { id: string; x: number; y: number; width: number; height: number }
      const targetZoom = 150
      const sc = targetZoom / 100
      const c = scrollContainerRef.current
      if (c) {
        const cx = nb.x + nb.width / 2
        const cy = nb.y + nb.height / 2
        setZoomLevel(targetZoom)
        setTimeout(() => {
          c.scrollLeft = cx * sc - c.clientWidth / 2
          c.scrollTop = cy * sc - c.clientHeight / 2
        }, 50)
      }
      setFocusedNotebook(nb.id)
      showToast('Двойной клик для выхода', 'info')
      return
    }

    // Auto-start lesson timer on first board action (stroke, text, shape, etc.)
    startLessonTimer()

    const ws = wsRef.current
    if (!ws) return
    const pages = boardState.getPages()
    const page = pages.find(p => p.id === currentPageIdRef.current)
    if (!page) return
    ws.sendBoardEvent(eventType, payload, page.pageNumber)

    // Track history entries
    setHistoryEntries(prev => {
      const entry: HistoryEntry = {
        id: crypto.randomUUID(),
        index: prev.length,
        type: eventType,
        label: eventType.replace(/_/g, ' '),
        timestamp: Date.now(),
      }
      return [...prev, entry]
    })
    setHistoryIndex(prev => prev + 1)
  }, [boardState, startLessonTimer])

  // ── Cursor move (throttled 50ms) ──
  const lastCursorSent = useRef(0)
  const handleCursorMove = useCallback((x: number, y: number) => {
    const now = Date.now()
    if (now - lastCursorSent.current < 50) return
    lastCursorSent.current = now
    wsRef.current?.send({ type: 'cursor_move', payload: { x, y, role: 'teacher' } })
  }, [])

  // ── Beforeunload warning when board has content ──
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      const pages = boardState.getPages()
      const hasContent = pages.some(
        p =>
          p.strokes.length > 0 ||
          p.texts.length > 0 ||
          p.latexObjects.length > 0 ||
          p.shapes.length > 0,
      )
      if (hasContent) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [boardState])

  // ── Ctrl+scroll zoom ──
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault()
        const container = scrollContainerRef.current
        if (!container) return
        const rect = container.getBoundingClientRect()
        const cursorXInContainer = e.clientX - rect.left
        const cursorYInContainer = e.clientY - rect.top

        setZoomLevel(prev => {
          const oldScale = prev / 100
          const delta = e.deltaY > 0 ? -10 : 10
          const next = Math.min(200, Math.max(25, prev + delta))
          const newScale = next / 100

          // Keep cursor position stable
          const boardX = (container.scrollLeft + cursorXInContainer) / oldScale
          const boardY = (container.scrollTop + cursorYInContainer) / oldScale
          requestAnimationFrame(() => {
            container.scrollLeft = boardX * newScale - cursorXInContainer
            container.scrollTop = boardY * newScale - cursorYInContainer
          })

          return next
        })
      }
    }
    document.addEventListener('wheel', handleWheel, { passive: false })
    return () => document.removeEventListener('wheel', handleWheel)
  }, [])

  // ── Pinch-to-zoom (touch) ──
  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    const handler = new TouchHandler(el, {
      onZoom: delta => setZoomLevel(z => Math.min(200, Math.max(25, z + delta))),
      onPan: () => {},
    })
    return () => handler.destroy()
  }, [])

  // ── Space key ──
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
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

  // ── Pan (only for hand tool, space+drag, or middle-click — NEVER for select) ──
  const handleContainerPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button === 1 || (e.button === 0 && isSpaceHeld) || (e.button === 0 && activeTool === 'hand')) {
        isPanning.current = true
        panStart.current = {
          x: e.clientX,
          y: e.clientY,
          scrollLeft: scrollContainerRef.current?.scrollLeft ?? 0,
          scrollTop: scrollContainerRef.current?.scrollTop ?? 0,
        }
        e.preventDefault()
        scrollContainerRef.current?.setPointerCapture(e.pointerId)
      }
    },
    [isSpaceHeld, activeTool],
  )
  const handleContainerPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPanning.current) return
    const container = scrollContainerRef.current
    if (container) {
      container.scrollLeft = panStart.current.scrollLeft - (e.clientX - panStart.current.x)
      container.scrollTop = panStart.current.scrollTop - (e.clientY - panStart.current.y)
    }
  }, [])
  const handleContainerPointerUp = useCallback(() => {
    if (isPanning.current) isPanning.current = false
  }, [])

  // ── Page switching ──
  const switchPage = useCallback(
    (newPageId: string) => {
      if (scrollContainerRef.current)
        scrollPositions.current.set(currentPageId, {
          left: scrollContainerRef.current.scrollLeft,
          top: scrollContainerRef.current.scrollTop,
        })
      setCurrentPageId(newPageId)
      // Broadcast page switch
      const pages = boardState.getPages()
      const page = pages.find(p => p.id === newPageId)
      if (page) wsRef.current?.sendPageSwitch(page.pageNumber)
    },
    [currentPageId, boardState],
  )

  // Scroll to center on first mount
  const initialScrollDone = useRef(false)
  useLayoutEffect(() => {
    const c = scrollContainerRef.current
    if (!c) return
    const saved = scrollPositions.current.get(currentPageId)
    if (saved) {
      c.scrollLeft = saved.left
      c.scrollTop = saved.top
    } else if (!initialScrollDone.current) {
      // Center the viewport on the board
      const scale = zoomLevel / 100
      c.scrollLeft = (boardWidth * scale - c.clientWidth) / 2
      c.scrollTop = (boardHeight * scale - c.clientHeight) / 2
      initialScrollDone.current = true
    }
  }, [currentPageId, zoomLevel, boardWidth, boardHeight])

  const handleAddPage = useCallback(() => {
    const page = boardState.addPage()
    if (page) {
      switchPage(page.id)
      wsRef.current?.sendPageAdd()
      bump()
    }
  }, [boardState, switchPage, bump])

  // ── Undo / Redo ──
  const handleUndo = useCallback(() => {
    if (boardState.undo(currentPageId)) bump()
  }, [boardState, currentPageId, bump])
  const handleRedo = useCallback(() => {
    if (boardState.redo(currentPageId)) bump()
  }, [boardState, currentPageId, bump])

  // ── Export PNG ──
  const handleExport = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const page = boardState.getPage(currentPageId)
    if (!page) return

    // Calculate content bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    const expand = (x: number, y: number, w = 0, h = 0) => {
      minX = Math.min(minX, x); minY = Math.min(minY, y)
      maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h)
    }
    for (const s of page.strokes) {
      for (let i = 0; i < s.points.length; i += 2) expand(s.points[i], s.points[i + 1])
    }
    for (const t of page.texts) expand(t.x, t.y, 200, t.fontSize * 2)
    for (const l of page.latexObjects) expand(l.x, l.y, 100, 40)
    for (const sh of page.shapes) {
      const p = sh.params as unknown as Record<string, number>
      if ('x' in p && 'y' in p) expand(p.x, p.y, p.w ?? p.width ?? 100, p.h ?? p.height ?? 100)
      else if ('x1' in p && 'y1' in p) expand(Math.min(p.x1, p.x2), Math.min(p.y1, p.y2), Math.abs(p.x2 - p.x1), Math.abs(p.y2 - p.y1))
      else if ('cx' in p && 'radius' in p) expand(p.cx - p.radius, p.cy - p.radius, p.radius * 2, p.radius * 2)
    }
    for (const img of page.images) expand(img.x, img.y, img.width, img.height)
    for (const a of page.annotations) expand(a.x, a.y, 30, 30)
    for (const nb of page.notebooks) expand(nb.x, nb.y, nb.width, nb.height)
    for (const sn of page.stickyNotes) expand(sn.x, sn.y, sn.width ?? 180, sn.height ?? 120)

    if (minX === Infinity) {
      showToast('Доска пуста', 'error')
      return
    }
    const pad = 40
    const x = Math.max(0, minX - pad)
    const y = Math.max(0, minY - pad)
    const w = maxX - minX + pad * 2
    const h = maxY - minY + pad * 2

    const dataUrl = stage.toDataURL({ x, y, width: w, height: h, pixelRatio: 2 })
    const link = document.createElement('a')
    link.download = `page_${page.pageNumber}.png`
    link.href = dataUrl
    link.click()
  }, [boardState, currentPageId])

  // ── Hotkeys ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return

      // Prevent browser defaults for our shortcuts
      if ((e.ctrlKey || e.metaKey) && ['s', 'd', 'k', 'f'].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        setSearchOpen(prev => !prev)
        setSearchQuery('')
        setSearchResults([])
        setSearchIndex(0)
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        setShowCommandPalette(p => !p)
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        handleManualSave()
        return
      }
      if (handleTeacherHotkey(e, {
        undo: handleUndo,
        redo: handleRedo,
        setTool: setActiveTool,
        closeModal: () => setShowShortcuts(false),
      })) {
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault()
        setZoomLevel(100)
        return
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault()
        setZoomLevel(z => Math.min(200, z + 10))
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault()
        setZoomLevel(z => Math.max(25, z - 10))
        return
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const pages = boardState.getPages()
        const idx = pages.findIndex(p => p.id === currentPageId)
        if (e.key === 'ArrowLeft' && idx > 0) switchPage(pages[idx - 1].id)
        else if (e.key === 'ArrowRight' && idx < pages.length - 1)
          switchPage(pages[idx + 1].id)
        return
      }

      if (e.key === '?') { setShowShortcuts(prev => !prev); return }

      const toolMap: Record<string, Tool> = {
        h: 'highlighter', e: 'eraser', t: 'text',
        f: 'latex', l: 'line', c: 'circle', r: 'rect',
        g: 'graph', i: 'image', a: 'arrow',
      }
      const key = e.key.toLowerCase()
      if (toolMap[key]) { setActiveTool(toolMap[key]); return }
      if (key === 'n') handleAddPage()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [boardState, currentPageId, switchPage, handleAddPage, handleUndo, handleRedo, handleManualSave])

  const paletteCommands = useMemo(() => createDefaultCommands({
    pen: () => setActiveTool('pen'), eraser: () => setActiveTool('eraser'), text: () => setActiveTool('text'),
    formula: () => setActiveTool('latex'), select: () => setActiveTool('select'), hand: () => setActiveTool('hand'),
    highlighter: () => setActiveTool('highlighter'), line: () => setActiveTool('line'), arrow: () => setActiveTool('arrow'),
    circle: () => setActiveTool('circle'), rect: () => setActiveTool('rect'), graph: () => setActiveTool('graph'),
    image: () => handleImageImport(), undo: handleUndo, redo: handleRedo, save: handleManualSave,
    export_png: handleExport, new_page: handleAddPage, zoom_reset: () => setZoomLevel(100),
    shortcuts: () => setShowShortcuts(true), invite: () => setShowInvite(true),
    notes: () => setShowNotes(n => !n), presentation: () => { setPresentationMode(true); document.documentElement.requestFullscreen?.() },
    dark_theme: () => { if (theme === 'light') toggleTheme() }, light_theme: () => { if (theme === 'dark') toggleTheme() },
    dashboard: onBack, notebook: () => setShowNotebookModal(true),
    solver: () => setShowSolverModal(true),
    geometry_calc: () => setShowGeometryModal(true),
    converter: () => setShowConverterModal(true),
    reference: () => setShowReferenceModal(true),
    problems: () => setShowProblemsModal(true),
    homework: () => setShowHomeworkModal(true),
  }), [handleImageImport, handleUndo, handleRedo, handleManualSave, handleExport, handleAddPage, theme, toggleTheme, onBack])

  const effectiveTool = readOnly ? 'select' as Tool : activeTool

  return (
    <div className="h-screen w-screen">
      {/* Read-only banner */}
      {readOnly && (
        <div className="fixed top-0 left-14 right-0 h-8 z-[60] flex items-center justify-center gap-3 bg-amber-100 text-xs font-medium text-amber-800">
          Урок завершён. Доска в режиме просмотра.
          {onViewConspectus && (
            <button className="underline hover:no-underline" onClick={onViewConspectus}>
              Посмотреть конспект
            </button>
          )}
        </div>
      )}
      {/* Top bar */}
      <div className={`fixed ${readOnly ? 'top-8' : 'top-0'} left-14 right-0 h-11 z-50 flex items-center justify-between gap-2 px-4`} style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: 'var(--accent)' }}>RD</div>
          <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Rep Desk</span>
          <span className="mx-1 text-xs" style={{ color: 'var(--border)' }}>|</span>
          <span className="text-xs truncate max-w-[150px]" style={{ color: 'var(--text-muted)' }}>{lessonTitle || 'Без названия'}</span>
          {!readOnly && (
            <>
              {isRecording ? (
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                  <span className="text-xs font-medium text-red-600">REC</span>
                  <span className="text-xs tabular-nums text-red-400">{timerStr}</span>
                </div>
              ) : (
                <button
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs hover:bg-[var(--bg-hover)]"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={async () => {
                    if (audioRecorder) {
                      const ok = await audioRecorder.start()
                      if (ok) {
                        setIsRecording(true)
                        showToast('Запись начата', 'success')
                      } else {
                        showToast('Нет доступа к микрофону', 'error')
                      }
                    }
                  }}
                  title="Начать запись голоса"
                >
                  🎤 Записать
                </button>
              )}
              <div className="flex items-center gap-1">
                {!timerStarted ? (
                  <>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>🕐</span>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>00:00</span>
                    <button className="text-[10px] px-1 rounded hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={startLessonTimer} title="Старт таймера">▶</button>
                  </>
                ) : (
                  <>
                    <span className={`text-xs tabular-nums ${timerPaused ? 'animate-pulse text-amber-500' : ''}`} style={{ color: timerPaused ? undefined : 'var(--text-muted)' }}>{timerStr}</span>
                    <button className="text-[10px] px-1 rounded hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={() => setTimerPaused(p => !p)} title={timerPaused ? 'Продолжить' : 'Пауза'}>{timerPaused ? '▶' : '⏸'}</button>
                  </>
                )}
                <button className="text-[10px] px-1 rounded hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={() => {
                  const min = prompt('Минут на задачу:', '5')
                  if (min) setCountdown(parseInt(min) * 60)
                }} title="Таймер на задачу">⏱</button>
              </div>
              {countdown !== null && countdown > 0 && (
                <div className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium ${countdown <= 30 ? 'animate-pulse bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'}`}>
                  ⏱ {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                  <button className="text-[10px] ml-1" onClick={() => setCountdown(null)}>✕</button>
                </div>
              )}
              <button
                className={`rounded px-1.5 py-0.5 text-xs ${pomodoroActive ? (pomodoroPhase === 'work' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700') : 'hover:bg-[var(--bg-hover)]'}`}
                style={!pomodoroActive ? { color: 'var(--text-muted)' } : undefined}
                onClick={() => {
                  if (pomodoroActive) { setPomodoroActive(false); setPomodoroPhase('work'); setPomodoroSeconds(25 * 60) }
                  else { setPomodoroActive(true); setPomodoroPhase('work'); setPomodoroSeconds(25 * 60); setPomodoroCount(0) }
                }}
                title="Помодоро"
              >
                {pomodoroActive
                  ? `\uD83C\uDF45 ${pomodoroCount}/4 \u2014 ${String(Math.floor(pomodoroSeconds / 60)).padStart(2, '0')}:${String(pomodoroSeconds % 60).padStart(2, '0')}`
                  : '\uD83C\uDF45'}
              </button>
              <div className="flex items-center gap-1" title={wsStatus === 'connected' ? 'В сети' : 'Не в сети'}>
                <span className={`h-2 w-2 rounded-full ${wsStatus === 'connected' ? 'bg-green-500' : ''}`} style={wsStatus !== 'connected' ? { backgroundColor: 'var(--text-muted)' } : undefined} />
                <span className={`text-xs ${wsStatus === 'connected' ? 'text-green-600' : ''}`} style={wsStatus !== 'connected' ? { color: 'var(--text-muted)' } : undefined}>
                  {wsStatus === 'connected' ? 'В сети' : 'Не в сети'}
                </span>
              </div>
            </>
          )}
          {!readOnly && (
            <button
              className={`rounded px-1.5 py-0.5 text-xs ${pointerMode ? 'bg-red-100 text-red-600' : 'hover:bg-[var(--bg-hover)]'}`}
              style={!pointerMode ? { color: 'var(--text-muted)' } : undefined}
              onClick={() => { setPointerMode(p => !p); pointerTrailRef.current = []; setPointerTrail([]) }}
              title="Режим указки"
            >
              Указка
            </button>
          )}
          <button
            className="rounded px-1.5 py-0.5 text-xs hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={toggleTheme}
            title={theme === 'light' ? 'Тёмная тема' : theme === 'dark' ? 'Гибридная тема' : 'Светлая тема'}
          >
            {theme === 'light' ? '\uD83C\uDF19' : theme === 'dark' ? '\uD83C\uDF13' : '\u2600\uFE0F'}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {!readOnly && (
            <>
              <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={handleManualSave} title="Сохранить (Ctrl+S)">
                💾{' '}
                <span className={`text-[10px] ${saveStatus === 'saved' ? '' : saveStatus === 'saving' ? 'animate-pulse text-amber-500' : 'text-red-500'}`}>
                  {saveStatus === 'saved' ? '✓' : saveStatus === 'saving' ? '⏳' : '!'}
                </span>
              </button>
              <span style={{ color: 'var(--border)' }}>|</span>
              <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowInvite(true)} title="Пригласить ученика">🔗</button>
              <button className={`rounded px-2 py-1 text-xs ${showNotes ? 'bg-amber-100 text-amber-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showNotes ? undefined : 'var(--text-secondary)' }} onClick={() => setShowNotes(n => !n)} title="Заметки">📝</button>
              <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowManim(true)} title="Manim анимации">🎬</button>
              <span className="mx-0.5 h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />
              <button className={`rounded px-2 py-1 text-xs ${showCalculator ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showCalculator ? undefined : 'var(--text-secondary)' }} onClick={() => setShowCalculator(c => !c)} title="Калькулятор">🧮</button>
              <button className={`rounded px-2 py-1 text-xs ${showTimer ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showTimer ? undefined : 'var(--text-secondary)' }} onClick={() => setShowTimer(t => !t)} title="Таймер">⏱️</button>
              <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowPractice(true)} title="Практика">🎯</button>
              <button className="relative rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => { setDueCards(getDueCardCount()); setShowFlashcards(true) }} title="Карточки">
                🃏{dueCards > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">{dueCards}</span>}
              </button>
              <button className={`rounded px-2 py-1 text-xs ${showHistoryPanel ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showHistoryPanel ? undefined : 'var(--text-secondary)' }} onClick={() => setShowHistoryPanel(h => !h)} title="История">🕐</button>
              <span className="mx-0.5 h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />
              <button className={`rounded px-2 py-1 text-xs ${showCoordAxes ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showCoordAxes ? undefined : 'var(--text-secondary)' }} onClick={() => setShowCoordAxes(c => !c)} title="Координатные оси">📐 Оси</button>
              <button className={`rounded px-2 py-1 text-xs ${showNumberLine ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showNumberLine ? undefined : 'var(--text-secondary)' }} onClick={() => setShowNumberLine(n => !n)} title="Числовая прямая">↔</button>
              <button className={`rounded px-2 py-1 text-xs ${showVersions ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showVersions ? undefined : 'var(--text-secondary)' }} onClick={() => setShowVersions(v => !v)} title="Версии доски">📸</button>
              <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowFractionModal(true)} title="Визуализация дроби">&#189;</button>
              <button className={`rounded px-2 py-1 text-xs ${showMultTable ? 'bg-blue-100 text-blue-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showMultTable ? undefined : 'var(--text-secondary)' }} onClick={() => setShowMultTable(m => !m)} title="Таблица умножения">&#215;&#8801;</button>
              <div className="relative">
                <button className={`rounded px-2 py-1 text-xs ${showAiMenu ? 'bg-purple-100 text-purple-700' : ''} hover:bg-[var(--bg-hover)]`} style={{ color: showAiMenu ? undefined : 'var(--text-secondary)' }} onClick={() => setShowAiMenu(m => !m)} title="AI инструменты">🧠</button>
                {showAiMenu && (
                  <div className="absolute right-0 top-full mt-1 z-[200] w-52 rounded-lg border shadow-lg py-1" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowSolverModal(true); setShowAiMenu(false) }}>🔢 Решить уравнение</button>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowGeometryModal(true); setShowAiMenu(false) }}>📐 Геометрия</button>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowConverterModal(true); setShowAiMenu(false) }}>🔄 Конвертер</button>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowReferenceModal(true); setShowAiMenu(false) }}>📖 Справочник</button>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowProblemsModal(true); setShowAiMenu(false) }}>🎲 Задачи</button>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { setShowHomeworkModal(true); setShowAiMenu(false) }}>📝 ДЗ</button>
                  </div>
                )}
              </div>
              <span className="mx-0.5 h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />
            </>
          )}
          <div className="relative">
            <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => setShowExportMenu(m => !m)} title="Экспорт">📥</button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 z-[200] w-48 rounded-lg border shadow-lg py-1" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { handleExport(); setShowExportMenu(false) }}>PNG текущей страницы</button>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-primary)' }} onClick={() => { exportAllPagesHTML(boardState, lessonTitle || 'Урок'); setShowExportMenu(false) }}>HTML все страницы</button>
              </div>
            )}
          </div>
          <button className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-secondary)' }} onClick={() => { setPresentationMode(true); document.documentElement.requestFullscreen?.() }} title="Презентация">▶️</button>
          {!readOnly && onEndLesson && (
            <button
              className="rounded bg-red-500 px-3 py-1 text-xs font-medium text-white hover:bg-red-600"
              onClick={() => {
                autoCreateCards(boardState)
                setDueCards(getDueCardCount())
                setShowEndSummary(true)
              }}
            >
              Завершить урок
            </button>
          )}
          <button
            className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onBack}
          >
            &larr;
          </button>
        </div>
      </div>

      <div className={`fixed bottom-0 left-0 top-0 z-50 ${readOnly ? 'pointer-events-none opacity-50' : ''}`}>
        <Toolbar
          activeTool={activeTool}
          activeColor={activeColor}
          activeWidth={activeWidth}
          activeFontSize={activeFontSize}
          activeFontFamily={activeFontFamily}
          canUndo={boardState.canUndo(currentPageId)}
          canRedo={boardState.canRedo(currentPageId)}
          onToolChange={tool => {
            setActiveTool(tool)
            if (tool === 'select') showShortcutTip('select_v', 'Нажмите V для быстрого переключения')
          }}
          onColorChange={setActiveColor}
          onWidthChange={setActiveWidth}
          onFontSizeChange={setActiveFontSize}
          onFontFamilyChange={setActiveFontFamily}
          onUndo={() => { handleUndo(); showShortcutTip('undo_ctrlz', 'Используйте Ctrl+Z для быстрой отмены') }}
          onRedo={handleRedo}
          onExport={handleExport}
          onImageImport={handleImageImport}
          activeLineDash={activeLineDash}
          onLineDashChange={setActiveLineDash}
          eraserSize={eraserSize}
          onEraserSizeChange={setEraserSize}
          highlighterWidth={highlighterWidth}
          onHighlighterWidthChange={setHighlighterWidth}
          onAddNotebook={() => setShowNotebookModal(true)}
          onAddRuler={() => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale - 150 : 1350
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addRuler(currentPageId, { id: crypto.randomUUID(), x, y, width: 300, rotation: 0, type: 'ruler' })
            bump()
          }}
          onAddProtractor={() => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addRuler(currentPageId, { id: crypto.randomUUID(), x, y, width: 100, rotation: 0, type: 'protractor' })
            bump()
          }}
          onAddStickyNote={() => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale - 100 : 1400
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale - 75 : 1425
            const colors = ['#FFF9C4', '#F8BBD0', '#B3E5FC', '#C8E6C9', '#FFE0B2']
            boardState.addStickyNote(currentPageId, { id: crypto.randomUUID(), x, y, width: 200, height: 150, text: 'Заметка...', color: colors[Math.floor(Math.random() * colors.length)] })
            bump()
          }}
          onAddDesmos={() => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale - 250 : 1250
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale - 200 : 1300
            setDesmosEmbeds(prev => [...prev, { id: crypto.randomUUID(), x, y, w: 500, h: 400 }])
          }}
          shapeFill={shapeFill}
          onShapeFillChange={setShapeFill}
          annotationType={annotationType}
          onAnnotationTypeChange={setAnnotationType}
          annotationSize={annotationSize}
          onAnnotationSizeChange={setAnnotationSize}
          textBold={textBold}
          textItalic={textItalic}
          textUnderline={textUnderline}
          onTextBoldToggle={() => setTextBold(b => !b)}
          onTextItalicToggle={() => setTextItalic(i => !i)}
          onTextUnderlineToggle={() => setTextUnderline(u => !u)}
        />
      </div>


      <div
        ref={scrollContainerRef}
        data-board-area
        className={`absolute bottom-0 left-14 right-0 ${readOnly ? 'top-[72px]' : 'top-10'} overflow-auto`}
        style={{ background: 'var(--bg-secondary)', cursor: 'default' }}
        onScroll={e => {
          const c = e.currentTarget
          setScrollPos({ left: c.scrollLeft, top: c.scrollTop, w: c.clientWidth, h: c.clientHeight })
        }}
        onPointerDown={handleContainerPointerDown}
        onPointerMove={handleContainerPointerMove}
        onPointerUp={handleContainerPointerUp}
        onPointerMoveCapture={pointerMode ? (e) => {
          const boardEl = e.currentTarget.querySelector('[data-board-container]') as HTMLElement | null
          if (!boardEl) return
          const boardRect = boardEl.getBoundingClientRect()
          const scale = zoomLevel / 100
          const x = (e.clientX - boardRect.left) / scale
          const y = (e.clientY - boardRect.top) / scale
          pointerTrailRef.current.push(x, y)
          if (pointerTrailRef.current.length > 40) pointerTrailRef.current = pointerTrailRef.current.slice(-40)
          setPointerTrail(pointerTrailRef.current.slice())
        } : undefined}
        onContextMenu={e => {
          if (readOnly) return
          e.preventDefault()
          setContextMenu({ x: e.clientX, y: e.clientY })
        }}
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault()
          const file = e.dataTransfer.files[0]
          if (file) addImageFromFile(file, 100, 100)
        }}
      >
        <div>
          <Board
            width={boardWidth}
            height={boardHeight}
            activeTool={effectiveTool}
            activeColor={activeColor}
            activeWidth={activeWidth}
            activeLineDash={activeLineDash}
            eraserSize={eraserSize}
            shapeFill={shapeFill}
            textBold={textBold}
            textItalic={textItalic}
            textUnderline={textUnderline}
            annotationType={annotationType}
            activeFontSize={activeFontSize}
            activeFontFamily={activeFontFamily}
            boardState={boardState}
            currentPageId={currentPageId}
            isSpaceHeld={isSpaceHeld}
            zoomLevel={zoomLevel}
            onToolChange={readOnly ? () => {} : setActiveTool}
            onBoardEvent={readOnly ? undefined : handleBoardEvent}
            replayRecorder={readOnly ? undefined : replayRecorder}
            pointerTrail={pointerMode ? pointerTrail : undefined}
            onCursorMove={readOnly ? undefined : handleCursorMove}
            stageRef={stageRef}
            viewport={{ left: scrollPos.left, top: scrollPos.top, width: scrollPos.w || 800, height: scrollPos.h || 600 }}
          />
        </div>
      </div>

      {/* Desmos embeds */}
      {desmosEmbeds.map(emb => (
        <div
          key={emb.id}
          className="fixed z-[100] rounded-lg border shadow-xl overflow-hidden"
          style={{ left: 80, top: 50, width: emb.w, height: emb.h, backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex h-7 items-center justify-between px-2 cursor-move select-none"
            style={{ backgroundColor: 'var(--bg-toolbar)', borderBottom: '1px solid var(--border)' }}
            onPointerDown={e => {
              e.preventDefault()
              const el = e.currentTarget.parentElement!
              const startX = e.clientX - el.offsetLeft
              const startY = e.clientY - el.offsetTop
              const onMove = (ev: PointerEvent) => { el.style.left = (ev.clientX - startX) + 'px'; el.style.top = (ev.clientY - startY) + 'px' }
              const onUp = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp) }
              document.addEventListener('pointermove', onMove)
              document.addEventListener('pointerup', onUp)
            }}
          >
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Desmos</span>
            <button className="text-xs px-1 hover:text-red-500" style={{ color: 'var(--text-muted)' }} onClick={() => setDesmosEmbeds(prev => prev.filter(d => d.id !== emb.id))}>✕</button>
          </div>
          <iframe
            src="https://www.desmos.com/calculator"
            style={{ width: '100%', height: 'calc(100% - 28px)', border: 'none' }}
            title="Desmos Calculator"
          />
        </div>
      ))}

      {/* Empty board hint */}
      {!readOnly && (() => { const p = boardState.getPage(currentPageId); if (!p) return null; const empty = p.strokes.length === 0 && p.texts.length === 0 && p.latexObjects.length === 0 && p.shapes.length === 0 && p.images.length === 0 && p.notebooks.length === 0 && p.graphs.length === 0; if (!empty) return null; return (<div className='fixed z-30 pointer-events-none' style={{ left: 'calc(56px + 50%)', top: '50%', transform: 'translate(-50%, -50%)' }}><div className='text-center opacity-30'><div className='text-4xl mb-2'>✏️</div><p className='text-sm font-medium' style={{ color: 'var(--text-primary)' }}>Начните рисовать или нажмите T для текста</p><p className='text-xs mt-1' style={{ color: 'var(--text-muted)' }}>F — формула · N — новая страница · ? — подсказки</p></div></div>) })()}

      {/* Board search (Ctrl+F) */}
      {searchOpen && (
        <div className="fixed top-12 z-[150] flex items-center gap-2 rounded-lg border px-3 py-2 shadow-lg" style={{ left: 'calc(56px + 50%)', transform: 'translateX(-50%)', backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <input
            autoFocus
            className="w-56 rounded border px-2 py-1 text-xs focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            placeholder="Поиск..."
            value={searchQuery}
            onChange={e => {
              const q = e.target.value
              setSearchQuery(q)
              if (!q.trim()) { setSearchResults([]); setSearchIndex(0); return }
              const page = boardState.getPage(currentPageId)
              if (!page) return
              const results: Array<{type: string; id: string; text: string}> = []
              const lq = q.toLowerCase()
              for (const t of page.texts) {
                if (t.text.toLowerCase().includes(lq)) results.push({ type: 'text', id: t.id, text: t.text })
              }
              for (const l of page.latexObjects) {
                if (l.latex.toLowerCase().includes(lq)) results.push({ type: 'latex', id: l.id, text: l.latex })
              }
              for (const s of page.stickyNotes) {
                if (s.text.toLowerCase().includes(lq)) results.push({ type: 'sticky', id: s.id, text: s.text })
              }
              setSearchResults(results)
              setSearchIndex(0)
            }}
            onKeyDown={e => {
              e.stopPropagation()
              if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); setSearchResults([]) }
              if (e.key === 'Enter') setSearchIndex(i => (i + 1) % Math.max(1, searchResults.length))
            }}
          />
          <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {searchResults.length > 0 ? `${searchIndex + 1}/${searchResults.length}` : '0/0'}
          </span>
          <button className="text-xs hover:opacity-70" style={{ color: 'var(--text-muted)' }} onClick={() => setSearchIndex(i => (i - 1 + searchResults.length) % Math.max(1, searchResults.length))}>←</button>
          <button className="text-xs hover:opacity-70" style={{ color: 'var(--text-muted)' }} onClick={() => setSearchIndex(i => (i + 1) % Math.max(1, searchResults.length))}>→</button>
          <button className="text-xs hover:opacity-70" style={{ color: 'var(--text-muted)' }} onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchResults([]) }}>✕</button>
        </div>
      )}

      {/* WS reconnect banner */}
      {!readOnly && wsStatus === 'connecting' && (
        <div className="fixed top-10 left-14 right-0 z-40 flex items-center justify-center bg-amber-100 py-1 text-xs font-medium text-amber-800">
          Подключение потеряно. Переподключение...
        </div>
      )}
      {!readOnly && wsStatus === 'disconnected' && (
        <div className="fixed top-10 left-14 right-0 z-40 flex items-center justify-center py-1 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
          Работа в оффлайн-режиме
        </div>
      )}

      {/* Focused notebook: back button */}
      {focusedNotebook && (
        <button
          className="fixed top-12 left-16 z-50 flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors hover:opacity-80"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          onClick={() => { setFocusedNotebook(null); setZoomLevel(100) }}
        >
          &#8592; На доску
        </button>
      )}

      {/* Zoom controls */}
      <div className="fixed bottom-[80px] right-3 z-50 flex items-center gap-1 rounded-lg border px-1 py-0.5 shadow-sm" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <button className="flex h-7 w-7 items-center justify-center rounded transition-colors" style={{ color: 'var(--text-muted)' }} onClick={() => { setZoomLevel(z => Math.max(25, z - 10)); showShortcutTip('zoom_scroll', 'Используйте Ctrl+колёсико для масштабирования') }} title="Уменьшить">-</button>
        <button className="px-1 text-xs transition-colors" style={{ color: 'var(--text-muted)' }} onClick={() => setZoomLevel(100)} title="Сбросить масштаб">{zoomLevel}%</button>
        <button className="flex h-7 w-7 items-center justify-center rounded transition-colors" style={{ color: 'var(--text-muted)' }} onClick={() => setZoomLevel(z => Math.min(200, z + 10))} title="Увеличить">+</button>
        <button className="px-1 text-xs transition-colors" style={{ color: 'var(--text-muted)' }} onClick={() => {
          const c = scrollContainerRef.current
          if (!c) return
          const page = boardState.getPage(currentPageId)
          if (!page) return
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
          const expand = (x: number, y: number, w = 0, h = 0) => {
            minX = Math.min(minX, x); minY = Math.min(minY, y)
            maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h)
          }
          for (const s of page.strokes) for (let i = 0; i < s.points.length; i += 2) expand(s.points[i], s.points[i + 1])
          for (const t of page.texts) expand(t.x, t.y, 200, t.fontSize * 2)
          for (const l of page.latexObjects) expand(l.x, l.y, 200, 50)
          for (const s of page.shapes) {
            if ('x1' in s.params) { const p = s.params as { x1:number;y1:number;x2:number;y2:number }; expand(Math.min(p.x1,p.x2), Math.min(p.y1,p.y2), Math.abs(p.x2-p.x1), Math.abs(p.y2-p.y1)) }
            else if ('cx' in s.params) { const p = s.params as { cx:number;cy:number;radius:number }; expand(p.cx-p.radius, p.cy-p.radius, p.radius*2, p.radius*2) }
            else if ('x' in s.params) { const p = s.params as { x:number;y:number;w:number;h:number }; expand(p.x, p.y, p.w, p.h) }
          }
          for (const img of page.images) expand(img.x, img.y, img.width, img.height)
          for (const nb of page.notebooks) expand(nb.x, nb.y, nb.width, nb.height)
          for (const sn of page.stickyNotes) expand(sn.x, sn.y, sn.width, sn.height)
          for (const g of page.graphs) expand(g.x, g.y, g.width, g.height)
          for (const f of page.frames) expand(f.x, f.y, f.width, f.height)
          for (const tbl of page.tables) expand(tbl.x, tbl.y, tbl.width, tbl.height)
          if (minX === Infinity) { setZoomLevel(100); return }
          const pad = 40
          const contentW = maxX - minX + pad * 2
          const contentH = maxY - minY + pad * 2
          const scaleX = c.clientWidth / contentW
          const scaleY = c.clientHeight / contentH
          const newZoom = Math.min(200, Math.max(25, Math.round(Math.min(scaleX, scaleY) * 100)))
          setZoomLevel(newZoom)
          requestAnimationFrame(() => {
            const s = newZoom / 100
            c.scrollLeft = (minX - pad) * s
            c.scrollTop = (minY - pad) * s
          })
        }} title="Вписать содержимое">Вписать</button>
        <button className={`px-1 text-xs ${showMinimap ? 'text-blue-500' : ''}`} style={{ color: showMinimap ? undefined : 'var(--text-muted)' }} onClick={() => setShowMinimap(m => !m)} title="Миникарта">▪</button>
      </div>

      {/* Notes sidebar */}
      {showNotes && !readOnly && (
        <div className="fixed top-10 right-0 bottom-[72px] z-40">
          <NotesPanel lessonId={lessonId} elapsedSeconds={recSeconds} onClose={() => setShowNotes(false)} />
        </div>
      )}

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
      {showCommandPalette && <CommandPaletteV2 commands={paletteCommands} onClose={() => setShowCommandPalette(false)} />}
      {showInvite && <InviteLinkModal lessonId={lessonId} onClose={() => setShowInvite(false)} />}
      {showMinimap && !presentationMode && (
        <Minimap
          boardState={boardState}
          pageId={currentPageId}
          pageWidth={boardWidth}
          pageHeight={boardHeight}
          scrollLeft={scrollPos.left}
          scrollTop={scrollPos.top}
          viewportWidth={scrollPos.w || 800}
          viewportHeight={scrollPos.h || 600}
          zoomScale={zoomLevel / 100}
          onScrollTo={(x, y) => {
            const c = scrollContainerRef.current
            if (c) { c.scrollLeft = x; c.scrollTop = y }
          }}
        />
      )}

      {presentationMode && (
        <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-black"
          onKeyDown={e => {
            if (e.key === 'Escape') { setPresentationMode(false); document.exitFullscreen?.() }
            if (e.key === 'ArrowRight' || e.key === ' ') {
              const pages = boardState.getPages()
              const idx = pages.findIndex(p => p.id === currentPageId)
              if (idx < pages.length - 1) switchPage(pages[idx + 1].id)
            }
            if (e.key === 'ArrowLeft') {
              const pages = boardState.getPages()
              const idx = pages.findIndex(p => p.id === currentPageId)
              if (idx > 0) switchPage(pages[idx - 1].id)
            }
          }}
          tabIndex={0}
          ref={el => el?.focus()}
        >
          <div className="relative" style={{ width: '90vw', height: '85vh' }}>
            <Board
              width={boardWidth} height={boardHeight}
              activeTool="select" activeColor="#000" activeWidth={2}
              activeFontSize={20} activeFontFamily="sans-serif"
              boardState={boardState} currentPageId={currentPageId}
              isSpaceHeld={false} zoomLevel={Math.round(90 * window.innerWidth / boardWidth)}
              onToolChange={() => {}} stageRef={stageRef}
              pointerTrail={pointerTrail}
            />
          </div>
          <div className="mt-3 flex items-center gap-4 text-white text-sm">
            <button className="rounded px-3 py-1 hover:bg-white/10" onClick={() => {
              const pages = boardState.getPages(); const idx = pages.findIndex(p => p.id === currentPageId)
              if (idx > 0) switchPage(pages[idx - 1].id)
            }}>←</button>
            <span>{boardState.getPages().findIndex(p => p.id === currentPageId) + 1} / {boardState.getPages().length}</span>
            <button className="rounded px-3 py-1 hover:bg-white/10" onClick={() => {
              const pages = boardState.getPages(); const idx = pages.findIndex(p => p.id === currentPageId)
              if (idx < pages.length - 1) switchPage(pages[idx + 1].id)
            }}>→</button>
            <button className="ml-6 rounded px-3 py-1 text-gray-400 hover:bg-white/10 hover:text-white" onClick={() => { setPresentationMode(false); document.exitFullscreen?.() }}>Esc — выход</button>
          </div>
        </div>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={[
            { id: 'text', icon: '📝', label: 'Вставить текст', shortcut: 'T', onClick: () => setActiveTool('text') },
            { id: 'latex', icon: '∑', label: 'Вставить формулу', shortcut: 'F', onClick: () => setActiveTool('latex') },
            { id: 'image', icon: '🖼️', label: 'Вставить изображение', shortcut: 'I', onClick: handleImageImport },
            { id: 'notebook', icon: '📄', label: 'Создать тетрадку', onClick: () => setShowNotebookModal(true) },
          ]}
          onClose={() => setContextMenu(null)}
        />
      )}
      {showNotebookModal && (
        <NotebookModal
          onInsert={(w, h, bg) => {
            // Place notebook near center of current viewport
            const c = scrollContainerRef.current
            const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale - w / 2 : 1200
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale - h / 2 : 1200
            boardState.addNotebook(currentPageId, {
              id: crypto.randomUUID(),
              x, y, width: w, height: h, background: bg,
            })
            bump()
            setShowNotebookModal(false)
          }}
          onCancel={() => setShowNotebookModal(false)}
        />
      )}
      {showTimer && (
        <TimerWidget onClose={() => setShowTimer(false)} />
      )}
      {showCalculator && (
        <CalculatorWidget
          onInsertToBoard={(text) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addText(currentPageId, { id: crypto.randomUUID(), text, x, y, fontSize: 28, color: activeColor, fontFamily: 'monospace' })
            bump()
            showToast('Результат добавлен на доску', 'success')
          }}
          onClose={() => setShowCalculator(false)}
        />
      )}
      {showManim && (
        <ManimLibraryModal
          onInsertGif={(url, width, height) => {
            boardState.addGif(currentPageId, {
              id: crypto.randomUUID(),
              gifUrl: url,
              x: 100, y: 100,
              width, height,
            })
            bump()
            setShowManim(false)
          }}
          onClose={() => setShowManim(false)}
        />
      )}
      {showPractice && (
        <AdaptivePracticeModal onClose={() => setShowPractice(false)} />
      )}
      {showFlashcards && (
        <SpacedRepetitionModal boardState={boardState} onClose={() => { setShowFlashcards(false); setDueCards(getDueCardCount()) }} />
      )}
      {showMultTable && (
        <div
          className="fixed z-[100] rounded-lg border shadow-xl overflow-hidden"
          style={{ left: 100, top: 60, backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex h-7 items-center justify-between px-2 cursor-move select-none"
            style={{ backgroundColor: 'var(--bg-toolbar)', borderBottom: '1px solid var(--border)' }}
            onPointerDown={e => {
              e.preventDefault()
              const el = e.currentTarget.parentElement!
              const startX = e.clientX - el.offsetLeft
              const startY = e.clientY - el.offsetTop
              const onMove = (ev: PointerEvent) => { el.style.left = (ev.clientX - startX) + 'px'; el.style.top = (ev.clientY - startY) + 'px' }
              const onUp = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp) }
              document.addEventListener('pointermove', onMove)
              document.addEventListener('pointerup', onUp)
            }}
          >
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Таблица умножения</span>
            <button className="text-xs px-1 hover:text-red-500" style={{ color: 'var(--text-muted)' }} onClick={() => setShowMultTable(false)}>&#10005;</button>
          </div>
          <table style={{ borderCollapse: 'collapse', fontSize: 12 }}>
            <tbody>
              {Array.from({ length: 11 }, (_, r) => (
                <tr key={r}>
                  {Array.from({ length: 11 }, (_, c) => {
                    const isHeader = r === 0 || c === 0
                    const val = r === 0 && c === 0 ? '\u00D7' : r === 0 ? String(c) : c === 0 ? String(r) : String(r * c)
                    const highlighted = multHighlight && (multHighlight.r === r || multHighlight.c === c)
                    const isExact = multHighlight && multHighlight.r === r && multHighlight.c === c
                    return (
                      <td
                        key={c}
                        style={{
                          width: 28, height: 24, textAlign: 'center',
                          fontWeight: isHeader ? 700 : 400,
                          backgroundColor: isExact ? '#3b82f6' : highlighted ? '#dbeafe' : (r % 2 === 0 && !isHeader) ? 'var(--bg-secondary)' : 'var(--bg-card)',
                          color: isExact ? '#fff' : isHeader ? 'var(--text-primary)' : 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                          cursor: !isHeader ? 'pointer' : 'default',
                        }}
                        onClick={() => { if (!isHeader) setMultHighlight(multHighlight?.r === r && multHighlight?.c === c ? null : { r, c }) }}
                      >{val}</td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showFractionModal && (
        <FractionModal
          onInsert={(latex) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            bump()
            setShowFractionModal(false)
          }}
          onCancel={() => setShowFractionModal(false)}
        />
      )}
      {showSolverModal && (
        <EquationSolverModal
          onClose={() => setShowSolverModal(false)}
          onInsertLatex={(latex) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            bump()
          }}
        />
      )}
      {showGeometryModal && (
        <GeometryCalcModal
          onClose={() => setShowGeometryModal(false)}
          onInsertLatex={(latex) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            bump()
          }}
        />
      )}
      {showConverterModal && (
        <UnitConverterModal
          onClose={() => setShowConverterModal(false)}
          onInsertLatex={(latex) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            bump()
          }}
        />
      )}
      {showReferenceModal && (
        <MathReferenceModal
          onClose={() => setShowReferenceModal(false)}
          onInsertLatex={(latex) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex, x, y })
            bump()
          }}
        />
      )}
      {showProblemsModal && (
        <ProblemGeneratorModal
          onClose={() => setShowProblemsModal(false)}
          onInsertLatex={(text) => {
            const c = scrollContainerRef.current; const scale = zoomLevel / 100
            const x = c ? (c.scrollLeft + c.clientWidth / 2) / scale : 1500
            const y = c ? (c.scrollTop + c.clientHeight / 2) / scale : 1500
            boardState.addLatex(currentPageId, { id: crypto.randomUUID(), latex: text, x, y })
            bump()
          }}
        />
      )}
      {showHomeworkModal && (
        <HomeworkModal boardState={boardState} onClose={() => setShowHomeworkModal(false)} />
      )}
      {showEndSummary && onEndLesson && (
        <LessonEndSummary
          boardState={boardState}
          onClose={() => setShowEndSummary(false)}
          onEndLesson={() => {
            setShowEndSummary(false)
            const stage = stageRef.current
            const snapshots: string[] = []
            if (stage) snapshots.push(stage.toDataURL({ pixelRatio: 1 }))
            onEndLesson(snapshots)
          }}
        />
      )}
      {!readOnly && homeworkSubmissions.filter(s => s.status === 'pending').length > 0 && (
        <HomeworkNotification
          submissions={homeworkSubmissions}
          onPutOnBoard={(sub) => {
            boardState.addImage(currentPageId, {
              id: crypto.randomUUID(),
              dataUrl: sub.imageDataUrl,
              x: 100, y: 100, width: 400, height: 300,
            })
            setHomeworkSubmissions(prev => prev.map(s => s.id === sub.id ? { ...s, status: 'on_board' as const } : s))
            bump()
          }}
          onAccept={(id) => setHomeworkSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'accepted' as const } : s))}
          onRequestRevision={(id) => {
            setHomeworkSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'revision' as const } : s))
            wsRef.current?.send({ type: 'homework_feedback', payload: { submissionId: id, status: 'revision' } })
          }}
          onDismiss={(id) => setHomeworkSubmissions(prev => prev.filter(s => s.id !== id))}
        />
      )}
      {showHistoryPanel && (
        <div className="fixed bottom-[72px] left-14 right-0 z-[55]">
          <HistoryPanel
            entries={historyEntries}
            currentIndex={historyIndex}
            onSeekTo={(idx) => {
              const diff = idx - historyIndex
              if (diff > 0) {
                for (let i = 0; i < diff; i++) boardState.redo(currentPageId)
              } else {
                for (let i = 0; i < -diff; i++) boardState.undo(currentPageId)
              }
              setHistoryIndex(idx)
              bump()
            }}
            onClose={() => setShowHistoryPanel(false)}
          />
        </div>
      )}
      {showCoordAxes && (
        <div
          className="fixed z-[100]"
          style={{ left: coordAxesPos.x, top: coordAxesPos.y, cursor: 'move' }}
          onPointerDown={e => {
            e.preventDefault()
            const startX = e.clientX - coordAxesPos.x
            const startY = e.clientY - coordAxesPos.y
            const onMove = (ev: PointerEvent) => setCoordAxesPos({ x: ev.clientX - startX, y: ev.clientY - startY })
            const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
            window.addEventListener('pointermove', onMove)
            window.addEventListener('pointerup', onUp)
          }}
        >
          <div className="rounded-lg border shadow-lg" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between px-2 py-1 text-xs" style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <span>📐 Координатные оси</span>
              <button onClick={() => setShowCoordAxes(false)} className="hover:opacity-70">✕</button>
            </div>
            <canvas
              width={400}
              height={400}
              ref={el => {
                if (!el) return
                const ctx = el.getContext('2d')
                if (!ctx) return
                const w = 400, h = 400, rangeMin = -5, rangeMax = 5, range = rangeMax - rangeMin
                const unit = w / range
                const ox = (-rangeMin) * unit, oy = rangeMax * unit
                ctx.clearRect(0, 0, w, h)
                ctx.fillStyle = '#ffffff'
                ctx.fillRect(0, 0, w, h)
                // Grid
                ctx.strokeStyle = '#e0e0e0'
                ctx.lineWidth = 0.5
                for (let i = rangeMin; i <= rangeMax; i++) {
                  const px = (i - rangeMin) * unit
                  ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke()
                  const py = (rangeMax - i) * unit
                  ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke()
                }
                // Axes
                ctx.strokeStyle = '#333333'
                ctx.lineWidth = 2
                ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.stroke()
                ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke()
                // Arrows X
                ctx.beginPath(); ctx.moveTo(w - 8, oy - 5); ctx.lineTo(w, oy); ctx.lineTo(w - 8, oy + 5); ctx.stroke()
                // Arrows Y
                ctx.beginPath(); ctx.moveTo(ox - 5, 8); ctx.lineTo(ox, 0); ctx.lineTo(ox + 5, 8); ctx.stroke()
                // Numbers
                ctx.fillStyle = '#333333'
                ctx.font = '11px sans-serif'
                ctx.textAlign = 'center'
                for (let i = rangeMin; i <= rangeMax; i++) {
                  if (i === 0) continue
                  const px = (i - rangeMin) * unit
                  ctx.fillText(String(i), px, oy + 14)
                  const py = (rangeMax - i) * unit
                  ctx.textAlign = 'right'
                  ctx.fillText(String(i), ox - 6, py + 4)
                  ctx.textAlign = 'center'
                }
                ctx.fillText('0', ox - 8, oy + 14)
                ctx.font = '12px sans-serif'
                ctx.fillText('x', w - 4, oy - 8)
                ctx.fillText('y', ox + 12, 12)
              }}
            />
          </div>
        </div>
      )}
      {showNumberLine && (
        <div
          className="fixed z-[100]"
          style={{ left: numberLinePos.x, top: numberLinePos.y, cursor: 'move' }}
          onPointerDown={e => {
            if ((e.target as HTMLElement).tagName === 'CANVAS') return
            e.preventDefault()
            const startX = e.clientX - numberLinePos.x
            const startY = e.clientY - numberLinePos.y
            const onMove = (ev: PointerEvent) => setNumberLinePos({ x: ev.clientX - startX, y: ev.clientY - startY })
            const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
            window.addEventListener('pointermove', onMove)
            window.addEventListener('pointerup', onUp)
          }}
        >
          <div className="rounded-lg border shadow-lg" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between px-2 py-1 text-xs" style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <span>↔ Числовая прямая</span>
              <div className="flex items-center gap-1">
                <button onClick={() => setNumberLinePoints([])} className="hover:opacity-70 text-[10px]" title="Очистить точки">🗑</button>
                <button onClick={() => setShowNumberLine(false)} className="hover:opacity-70">✕</button>
              </div>
            </div>
            <canvas
              width={500}
              height={80}
              style={{ cursor: 'crosshair' }}
              onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect()
                const cx = e.clientX - rect.left
                const nlPad = 30, nlLineW = 500 - nlPad * 2
                const nlMin = -10, nlMax = 10, nlRange = nlMax - nlMin
                const val = Math.round(nlMin + (cx - nlPad) / nlLineW * nlRange)
                if (val >= nlMin && val <= nlMax) {
                  setNumberLinePoints(prev => prev.includes(val) ? prev.filter(p => p !== val) : [...prev, val])
                }
              }}
              ref={el => {
                if (!el) return
                const nCtx = el.getContext('2d')
                if (!nCtx) return
                const nw = 500, nh = 80, nPad = 30
                const nMin = -10, nMax = 10, nRange = nMax - nMin
                const nLineW = nw - nPad * 2
                const nLineY = 35
                nCtx.clearRect(0, 0, nw, nh)
                nCtx.fillStyle = '#ffffff'
                nCtx.fillRect(0, 0, nw, nh)
                nCtx.strokeStyle = '#333333'
                nCtx.lineWidth = 2
                nCtx.beginPath(); nCtx.moveTo(nPad, nLineY); nCtx.lineTo(nw - nPad, nLineY); nCtx.stroke()
                nCtx.beginPath(); nCtx.moveTo(nPad + 5, nLineY - 5); nCtx.lineTo(nPad, nLineY); nCtx.lineTo(nPad + 5, nLineY + 5); nCtx.stroke()
                nCtx.beginPath(); nCtx.moveTo(nw - nPad - 5, nLineY - 5); nCtx.lineTo(nw - nPad, nLineY); nCtx.lineTo(nw - nPad - 5, nLineY + 5); nCtx.stroke()
                nCtx.fillStyle = '#333333'
                nCtx.font = '10px sans-serif'
                nCtx.textAlign = 'center'
                for (let ni = nMin; ni <= nMax; ni++) {
                  const npx = nPad + ((ni - nMin) / nRange) * nLineW
                  const nTickH = ni === 0 ? 10 : 6
                  nCtx.lineWidth = ni === 0 ? 2 : 1
                  nCtx.beginPath(); nCtx.moveTo(npx, nLineY - nTickH); nCtx.lineTo(npx, nLineY + nTickH); nCtx.stroke()
                  nCtx.fillText(String(ni), npx, nLineY + nTickH + 12)
                }
                for (const nVal of numberLinePoints) {
                  const npx = nPad + ((nVal - nMin) / nRange) * nLineW
                  nCtx.beginPath()
                  nCtx.arc(npx, nLineY, 6, 0, Math.PI * 2)
                  nCtx.fillStyle = '#3b82f6'
                  nCtx.fill()
                  nCtx.fillStyle = '#333333'
                }
              }}
            />
          </div>
        </div>
      )}
      {reactionEmoji && (
        <div
          className="fixed inset-0 z-[500] pointer-events-none flex items-center justify-center"
        >
          <span
            style={{
              fontSize: 80,
              animation: 'reactionPop 2s ease-out forwards',
            }}
          >{reactionEmoji}</span>
          <style>{`@keyframes reactionPop { 0% { transform: scale(0); opacity: 1; } 30% { transform: scale(1.2); opacity: 1; } 100% { transform: scale(0); opacity: 0; } }`}</style>
        </div>
      )}
      {showVersions && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) setShowVersions(false) }}>
          <div className="w-full max-w-md rounded-xl p-5 shadow-2xl max-h-[70vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Версии доски</h3>
              <button onClick={() => setShowVersions(false)} className="text-xs hover:opacity-70" style={{ color: 'var(--text-muted)' }}>✕</button>
            </div>
            {(() => {
              const versions: Array<{key: string; ts: number; size: number}> = []
              for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i)
                if (k && k.startsWith(`board_v_${lessonId}_`)) {
                  const ts = parseInt(k.split('_').pop() || '0')
                  const data = localStorage.getItem(k)
                  versions.push({ key: k, ts, size: data ? data.length : 0 })
                }
              }
              versions.sort((a, b) => b.ts - a.ts)
              if (versions.length === 0) return <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Нет сохранённых версий. Автосохранение каждые 5 мин.</p>
              return versions.map(v => (
                <div key={v.key} className="flex items-center justify-between rounded-lg border px-3 py-2 mb-1.5" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{new Date(v.ts).toLocaleString('ru-RU')}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{Math.round(v.size / 1024)} KB</div>
                  </div>
                  <button
                    className="rounded px-2 py-1 text-xs hover:bg-[var(--bg-hover)]"
                    style={{ color: 'var(--accent)' }}
                    onClick={() => {
                      if (!confirm('Восстановить эту версию? Текущие изменения будут потеряны.')) return
                      const raw = localStorage.getItem(v.key)
                      if (raw) {
                        try {
                          boardState.deserialize(JSON.parse(raw))
                          bump()
                          setShowVersions(false)
                          showToast('Версия восстановлена', 'success')
                        } catch { showToast('Ошибка восстановления', 'error') }
                      }
                    }}
                  >Восстановить</button>
                </div>
              ))
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
