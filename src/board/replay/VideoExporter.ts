import { BoardState } from '../BoardState'

export class VideoExporter {
  static async exportVideo(
    events: { timestamp: number; type: string; data: unknown; pageNumber?: number }[],
    options: { width?: number; height?: number; fps?: number; speed?: number; onProgress?: (pct: number) => void } = {}
  ): Promise<Blob> {
    const { width = 1280, height = 720, fps = 15, speed = 1, onProgress } = options

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!

    const stream = canvas.captureStream(fps)
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm'
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 1_500_000 })
    const chunks: Blob[] = []
    recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
    recorder.start(1000)

    const boardState = new BoardState()
    const totalMs = events.length > 0 ? events[events.length - 1].timestamp : 0
    const frameMs = 1000 / fps / speed
    let appliedIdx = 0

    for (let t = 0; t <= totalMs; t += frameMs) {
      while (appliedIdx < events.length && events[appliedIdx].timestamp <= t) {
        VideoExporter.applyEvent(boardState, events[appliedIdx])
        appliedIdx++
      }
      VideoExporter.renderFrame(ctx, boardState, width, height)
      onProgress?.(Math.min(100, Math.round((t / totalMs) * 100)))
      await new Promise(r => setTimeout(r, 10)) // yield to browser
    }

    recorder.stop()
    await new Promise<void>(r => { recorder.onstop = () => r() })
    return new Blob(chunks, { type: 'video/webm' })
  }

  private static applyEvent(board: BoardState, event: { type: string; data: unknown }): void {
    const page = board.getPages()[0]
    if (!page) return
    const d = event.data as Record<string, unknown>
    switch (event.type) {
      case 'stroke_end':
        board.addStroke(page.id, d as never, true)
        break
      case 'text_add':
        board.addText(page.id, d as never, true)
        break
      case 'text_delete':
        board.removeText(page.id, d.id as string)
        break
      case 'latex_add':
        board.addLatex(page.id, d as never, true)
        break
      case 'latex_delete':
        board.removeLatex(page.id, d.id as string)
        break
      case 'shape_add':
        board.addShape(page.id, d as never, true)
        break
      case 'shape_delete':
        board.removeShape(page.id, d.id as string)
        break
      case 'erase':
        board.removeStroke(page.id, d.id as string)
        break
    }
  }

  private static renderFrame(ctx: CanvasRenderingContext2D, board: BoardState, w: number, h: number): void {
    // Background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    // Dot grid
    ctx.fillStyle = '#d0d0d0'
    for (let x = 20; x < w; x += 20) {
      for (let y = 20; y < h; y += 20) {
        ctx.beginPath()
        ctx.arc(x, y, 0.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const page = board.getPages()[0]
    if (!page) return
    // Strokes
    for (const s of page.strokes) {
      if (s.points.length < 4) continue
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.width
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.globalAlpha = s.isHighlighter ? 0.35 : 1
      ctx.beginPath()
      ctx.moveTo(s.points[0], s.points[1])
      for (let i = 2; i < s.points.length; i += 2) {
        ctx.lineTo(s.points[i], s.points[i + 1])
      }
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    // Texts
    for (const t of page.texts) {
      const weight = t.fontWeight === 'bold' ? 'bold' : ''
      const style = t.fontStyle === 'italic' ? 'italic' : ''
      ctx.font = `${style} ${weight} ${t.fontSize}px ${t.fontFamily || 'sans-serif'}`.trim()
      ctx.fillStyle = t.color
      ctx.fillText(t.text, t.x, t.y + t.fontSize)
      if (t.textDecoration === 'underline') {
        const metrics = ctx.measureText(t.text)
        ctx.beginPath()
        ctx.strokeStyle = t.color
        ctx.lineWidth = 1
        ctx.moveTo(t.x, t.y + t.fontSize + 2)
        ctx.lineTo(t.x + metrics.width, t.y + t.fontSize + 2)
        ctx.stroke()
      }
    }
    // LaTeX objects (render as placeholder text since we cannot run KaTeX in canvas)
    for (const l of page.latexObjects) {
      ctx.font = '16px serif'
      ctx.fillStyle = '#333'
      ctx.fillText(l.latex, l.x, l.y + 16)
    }
    // Shapes
    for (const s of page.shapes) {
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.width
      ctx.beginPath()
      const p = s.params as unknown as Record<string, number>
      switch (s.shapeType) {
        case 'line':
        case 'arrow':
          ctx.moveTo(p.x1, p.y1)
          ctx.lineTo(p.x2, p.y2)
          ctx.stroke()
          if (s.shapeType === 'arrow') {
            const angle = Math.atan2(p.y2 - p.y1, p.x2 - p.x1)
            const headLen = 10
            ctx.moveTo(p.x2, p.y2)
            ctx.lineTo(p.x2 - headLen * Math.cos(angle - Math.PI / 6), p.y2 - headLen * Math.sin(angle - Math.PI / 6))
            ctx.moveTo(p.x2, p.y2)
            ctx.lineTo(p.x2 - headLen * Math.cos(angle + Math.PI / 6), p.y2 - headLen * Math.sin(angle + Math.PI / 6))
            ctx.stroke()
          }
          break
        case 'rect':
          ctx.strokeRect(p.x, p.y, p.w, p.h)
          break
        case 'circle':
          ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2)
          ctx.stroke()
          break
      }
    }
  }

  static download(blob: Blob, filename = 'lesson_replay.webm'): void {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }
}
