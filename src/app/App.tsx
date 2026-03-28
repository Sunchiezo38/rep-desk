import { useCallback, useEffect, useState } from 'react'
import { Board } from '../board/Board'
import { Toolbar } from '../shared/Toolbar'
import { PagePanel } from '../shared/PagePanel'

const TOOLBAR_WIDTH = 56
const PAGE_PANEL_HEIGHT = 72

export function App() {
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })

  const updateSize = useCallback(() => {
    const availableWidth = window.innerWidth - TOOLBAR_WIDTH
    const availableHeight = window.innerHeight - PAGE_PANEL_HEIGHT

    // Maintain 16:9 aspect ratio within available space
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

  return (
    <div className="flex h-screen w-screen bg-gray-100">
      <Toolbar />
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center">
          <Board width={canvasSize.width} height={canvasSize.height} />
        </div>
        <PagePanel />
      </div>
    </div>
  )
}
