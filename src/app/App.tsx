import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { Toolbar } from '../shared/Toolbar'
import { PagePanel } from '../shared/PagePanel'
import type { Tool } from '../board/types'

const PAGE_HEIGHT = 3000

export function App() {
  const [boardState] = useState(() => new BoardState())
  const [currentPageId, setCurrentPageId] = useState(
    () => boardState.getPages()[0].id,
  )
  const [activeTool, setActiveTool] = useState<Tool>('pen')
  const [activeColor, setActiveColor] = useState('#000000')
  const [activeWidth, setActiveWidth] = useState(2)
  const [activeFontSize, setActiveFontSize] = useState(20)
  const [canvasWidth, setCanvasWidth] = useState(0)
  const [, setPageVersion] = useState(0)

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const scrollPositions = useRef(new Map<string, number>())

  // Measure container width (accounts for scrollbar)
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        setCanvasWidth(Math.floor(entry.contentRect.width))
      }
    })
    ro.observe(container)
    return () => ro.disconnect()
  }, [])

  // Prevent Ctrl+scroll (browser zoom) on the canvas area
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) e.preventDefault()
    }
    container.addEventListener('wheel', handleWheel, { passive: false })
    return () => container.removeEventListener('wheel', handleWheel)
  }, [])

  // Save current scroll, then switch page
  const switchPage = useCallback(
    (newPageId: string) => {
      if (scrollContainerRef.current) {
        scrollPositions.current.set(
          currentPageId,
          scrollContainerRef.current.scrollTop,
        )
      }
      setCurrentPageId(newPageId)
    },
    [currentPageId],
  )

  // Restore scroll position before paint (avoids flash)
  useLayoutEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollPositions.current.get(currentPageId) ?? 0
    }
  }, [currentPageId])

  const handleAddPage = useCallback(() => {
    const page = boardState.addPage()
    if (page) {
      switchPage(page.id)
      setPageVersion(v => v + 1)
    }
  }, [boardState, switchPage])

  // Hotkeys + arrow key page navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return

      // Page navigation
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const pages = boardState.getPages()
        const idx = pages.findIndex(p => p.id === currentPageId)
        if (e.key === 'ArrowLeft' && idx > 0) switchPage(pages[idx - 1].id)
        else if (e.key === 'ArrowRight' && idx < pages.length - 1)
          switchPage(pages[idx + 1].id)
        return
      }

      // Tool hotkeys
      const toolMap: Record<string, Tool> = {
        v: 'select',
        b: 'pen',
        e: 'eraser',
        t: 'text',
        f: 'latex',
        l: 'line',
        c: 'circle',
        r: 'rect',
      }
      const key = e.key.toLowerCase()
      if (toolMap[key]) {
        setActiveTool(toolMap[key])
        return
      }

      // New page
      if (key === 'n') {
        handleAddPage()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [boardState, currentPageId, switchPage, handleAddPage])

  const pages = boardState.getPages()

  return (
    <div className="flex h-screen w-screen bg-gray-100">
      <Toolbar
        activeTool={activeTool}
        activeColor={activeColor}
        activeWidth={activeWidth}
        activeFontSize={activeFontSize}
        onToolChange={setActiveTool}
        onColorChange={setActiveColor}
        onWidthChange={setActiveWidth}
        onFontSizeChange={setActiveFontSize}
      />
      <div className="flex flex-1 flex-col">
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden"
        >
          <Board
            width={canvasWidth}
            height={PAGE_HEIGHT}
            activeTool={activeTool}
            activeColor={activeColor}
            activeWidth={activeWidth}
            activeFontSize={activeFontSize}
            boardState={boardState}
            currentPageId={currentPageId}
            scrollContainerRef={scrollContainerRef}
          />
        </div>
        <PagePanel
          pages={pages}
          currentPageId={currentPageId}
          onPageSelect={switchPage}
          onAddPage={handleAddPage}
        />
      </div>
    </div>
  )
}
