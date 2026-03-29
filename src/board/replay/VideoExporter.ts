import type { ReplayEvent } from './ReplayRecorder'

export class VideoExporter {
  async exportVideo(events: ReplayEvent[], onProgress: (pct: number) => void): Promise<Blob> {
    const canvas = document.createElement('canvas')
    canvas.width = 1280; canvas.height = 720
    const ctx = canvas.getContext('2d')!
    const stream = canvas.captureStream(15)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm', videoBitsPerSecond: 2_000_000 })
    const chunks: Blob[] = []
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
    recorder.start(1000)

    const totalMs = events.length > 0 ? events[events.length - 1].timestamp : 1
    const strokes: Array<{ points: number[]; color: string; width: number }> = []

    for (let t = 0; t <= totalMs; t += 67) { // ~15fps
      for (const e of events) {
        if (e.timestamp > t) break
        if (e.type === 'stroke_end') {
          const d = e.data as { points?: number[]; color?: string; width?: number }
          if (d.points) strokes.push({ points: d.points, color: d.color ?? '#000', width: d.width ?? 2 })
        }
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720)
      const scale = 1280 / 800
      for (const s of strokes) {
        ctx.strokeStyle = s.color; ctx.lineWidth = s.width * scale; ctx.lineCap = 'round'; ctx.beginPath()
        for (let i = 0; i < s.points.length; i += 2) {
          const x = s.points[i] * scale, y = s.points[i + 1] * scale * (720 / 3000)
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      onProgress(Math.min((t / totalMs) * 100, 99))
      await new Promise(r => setTimeout(r, 10))
    }

    recorder.stop()
    await new Promise<void>(r => { recorder.onstop = () => r() })
    onProgress(100)
    return new Blob(chunks, { type: 'video/webm' })
  }
}
