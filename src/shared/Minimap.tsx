import { useRef, useEffect } from 'react'
import type { BoardState } from '../board/BoardState'

export function Minimap({
  boardState,
  pageId,
  pageWidth,
  pageHeight,
  scrollTop,
  viewportHeight,
  onScrollTo,
}: {
  boardState: BoardState
  pageId: string
  pageWidth: number
  pageHeight: number
  scrollTop: number
  viewportHeight: number
  onScrollTo: (y: number) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mapW = 100
  const mapH = Math.round((pageHeight / pageWidth) * mapW)
  const scale = mapW / pageWidth

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const page = boardState.getPage(pageId)
    if (!page) return

    ctx.clearRect(0, 0, mapW, mapH)

    // Background
    ctx.fillStyle = '#f8f8f8'
    ctx.fillRect(0, 0, mapW, mapH)

    // Strokes as dots
    ctx.fillStyle = '#666'
    for (const s of page.strokes) {
      for (let i = 0; i < s.points.length; i += 20) {
        ctx.fillRect(s.points[i] * scale, s.points[i + 1] * scale, 1, 1)
      }
    }

    // Texts as small rects
    ctx.fillStyle = '#3b82f6'
    for (const t of page.texts) {
      ctx.fillRect(t.x * scale, t.y * scale, 20 * scale, 4 * scale)
    }

    // Viewport rect
    const vpY = scrollTop * scale
    const vpH = viewportHeight * scale
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 1.5
    ctx.strokeRect(0, vpY, mapW, vpH)
  })

  return (
    <div className="fixed bottom-[82px] right-3 z-40 rounded border border-gray-300 bg-white/90 shadow-sm">
      <canvas
        ref={canvasRef}
        width={mapW}
        height={mapH}
        style={{ width: mapW, height: Math.min(mapH, 160), cursor: 'pointer' }}
        onClick={e => {
          const rect = e.currentTarget.getBoundingClientRect()
          const clickY = (e.clientY - rect.top) / scale
          onScrollTo(clickY - viewportHeight / 2)
        }}
      />
    </div>
  )
}
