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

  // Arrow key page navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const pages = boardState.getPages()
        const idx = pages.findIndex(p => p.id === currentPageId)
        if (e.key === 'ArrowLeft' && idx > 0) switchPage(pages[idx - 1].id)
        else if (e.key === 'ArrowRight' && idx < pages.length - 1)
          switchPage(pages[idx + 1].id)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [boardState, currentPageId, switchPage])

  const handleAddPage = useCallback(() => {
    const page = boardState.addPage()
    if (page) {
      switchPage(page.id)
      setPageVersion(v => v + 1)
    }
  }, [boardState, switchPage])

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
