import { useRef, useEffect } from 'react'
import type { BoardState } from '../board/BoardState'

export function Minimap({
  boardState,
  pageId,
  pageWidth,
  pageHeight,
  scrollLeft,
  scrollTop,
  viewportWidth,
  viewportHeight,
  zoomScale,
  onScrollTo,
}: {
  boardState: BoardState
  pageId: string
  pageWidth: number
  pageHeight: number
  scrollLeft: number
  scrollTop: number
  viewportWidth: number
  viewportHeight: number
  zoomScale: number
  onScrollTo: (x: number, y: number) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mapW = 120
  const mapH = 90
  const scaleX = mapW / pageWidth
  const scaleY = mapH / pageHeight

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const page = boardState.getPage(pageId)
    if (!page) return

    ctx.clearRect(0, 0, mapW, mapH)

    // Background
    ctx.fillStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? '#1a1a2e' : '#f8f8f8'
    ctx.fillRect(0, 0, mapW, mapH)

    // Notebooks as white rects
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.strokeStyle = '#ccc'
    ctx.lineWidth = 0.5
    for (const nb of page.notebooks) {
      ctx.fillRect(nb.x * scaleX, nb.y * scaleY, nb.width * scaleX, nb.height * scaleY)
      ctx.strokeRect(nb.x * scaleX, nb.y * scaleY, nb.width * scaleX, nb.height * scaleY)
    }

    // Strokes as dots
    ctx.fillStyle = '#666'
    for (const s of page.strokes) {
      for (let i = 0; i < s.points.length; i += 20) {
        ctx.fillRect(s.points[i] * scaleX, s.points[i + 1] * scaleY, 1, 1)
      }
    }

    // Texts
    ctx.fillStyle = '#3b82f6'
    for (const t of page.texts) {
      ctx.fillRect(t.x * scaleX, t.y * scaleY, 8, 2)
    }

    // LaTeX
    ctx.fillStyle = '#8b5cf6'
    for (const l of page.latexObjects) {
      ctx.fillRect(l.x * scaleX, l.y * scaleY, 6, 2)
    }

    // Sticky notes
    for (const sn of page.stickyNotes) {
      ctx.fillStyle = sn.color
      ctx.fillRect(sn.x * scaleX, sn.y * scaleY, sn.width * scaleX, sn.height * scaleY)
    }

    // Viewport rect
    const vpX = (scrollLeft / zoomScale) * scaleX
    const vpY = (scrollTop / zoomScale) * scaleY
    const vpW = (viewportWidth / zoomScale) * scaleX
    const vpH = (viewportHeight / zoomScale) * scaleY
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 1.5
    ctx.strokeRect(vpX, vpY, vpW, vpH)
    ctx.fillStyle = 'rgba(59,130,246,0.06)'
    ctx.fillRect(vpX, vpY, vpW, vpH)
  })

  return (
    <div
      className="fixed bottom-20 right-3 z-40 rounded border shadow-sm"
      style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border)', opacity: 0.85 }}
    >
      <canvas
        ref={canvasRef}
        width={mapW}
        height={mapH}
        style={{ width: mapW, height: mapH, cursor: 'pointer', borderRadius: 4 }}
        onClick={e => {
          const rect = e.currentTarget.getBoundingClientRect()
          const mx = (e.clientX - rect.left) / scaleX
          const my = (e.clientY - rect.top) / scaleY
          onScrollTo(mx * zoomScale - viewportWidth / 2, my * zoomScale - viewportHeight / 2)
        }}
      />
    </div>
  )
}
