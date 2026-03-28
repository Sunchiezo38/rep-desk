import { useCallback, useEffect, useState } from 'react'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { Toolbar } from '../shared/Toolbar'
import { PagePanel } from '../shared/PagePanel'
import type { Tool } from '../board/types'

const TOOLBAR_WIDTH = 56
const PAGE_PANEL_HEIGHT = 72

export function App() {
  const [boardState] = useState(() => new BoardState())
  const [currentPageId, setCurrentPageId] = useState(
    () => boardState.getPages()[0].id,
  )
  const [activeTool, setActiveTool] = useState<Tool>('pen')
  const [activeColor, setActiveColor] = useState('#000000')
  const [activeWidth, setActiveWidth] = useState(2)
  const [activeFontSize, setActiveFontSize] = useState(20)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [, setPageVersion] = useState(0)

  const updateSize = useCallback(() => {
    const availableWidth = window.innerWidth - TOOLBAR_WIDTH
    const availableHeight = window.innerHeight - PAGE_PANEL_HEIGHT
    const targetRatio = 16 / 9
    const availableRatio = availableWidth / availableHeight
    let width: number
    let height: number
    if (availableRatio > targetRatio) {
      height = availableHeight
      width = height * targetRatio
    } else {
      width = availableWidth
      height = width / targetRatio
    }
    setCanvasSize({ width: Math.floor(width), height: Math.floor(height) })
  }, [])

  useEffect(() => {
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [updateSize])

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
        if (e.key === 'ArrowLeft' && idx > 0)
          setCurrentPageId(pages[idx - 1].id)
        else if (e.key === 'ArrowRight' && idx < pages.length - 1)
          setCurrentPageId(pages[idx + 1].id)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [boardState, currentPageId])

  const handleAddPage = useCallback(() => {
    const page = boardState.addPage()
    if (page) {
      setCurrentPageId(page.id)
      setPageVersion(v => v + 1)
    }
  }, [boardState])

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
        <div className="flex flex-1 items-center justify-center">
          <Board
            width={canvasSize.width}
            height={canvasSize.height}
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
          onPageSelect={setCurrentPageId}
          onAddPage={handleAddPage}
        />
      </div>
    </div>
  )
}
