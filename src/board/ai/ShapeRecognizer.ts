export interface RecognizedShape {
  type: 'line' | 'circle' | 'rect' | null
  confidence: number
  params: Record<string, number>
}

export function recognizeShape(points: number[]): RecognizedShape {
  if (points.length < 8) return { type: null, confidence: 0, params: {} }

  const xs: number[] = [], ys: number[] = []
  for (let i = 0; i < points.length; i += 2) { xs.push(points[i]); ys.push(points[i + 1]) }

  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const minY = Math.min(...ys), maxY = Math.max(...ys)
  const w = maxX - minX, h = maxY - minY
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2

  // Line detection: very narrow bounding box
  if (w < 15 || h < 15) {
    return {
      type: 'line',
      confidence: 0.8,
      params: { x1: xs[0], y1: ys[0], x2: xs[xs.length - 1], y2: ys[ys.length - 1] },
    }
  }

  // Circle detection: points roughly equidistant from center
  const avgRadius = xs.reduce((s, x, i) => s + Math.hypot(x - cx, ys[i] - cy), 0) / xs.length
  const radiusVariance = xs.reduce((s, x, i) => {
    const d = Math.hypot(x - cx, ys[i] - cy)
    return s + (d - avgRadius) ** 2
  }, 0) / xs.length
  const circleFit = 1 - Math.min(1, radiusVariance / (avgRadius * avgRadius + 1))

  // Rectangle detection: points cluster near edges
  const aspectRatio = Math.min(w, h) / Math.max(w, h)
  const edgeCount = xs.filter((x, i) => {
    const nearLeft = Math.abs(x - minX) < w * 0.15
    const nearRight = Math.abs(x - maxX) < w * 0.15
    const nearTop = Math.abs(ys[i] - minY) < h * 0.15
    const nearBottom = Math.abs(ys[i] - maxY) < h * 0.15
    return nearLeft || nearRight || nearTop || nearBottom
  }).length
  const rectFit = edgeCount / xs.length

  // Closed shape check
  const startEnd = Math.hypot(xs[0] - xs[xs.length - 1], ys[0] - ys[ys.length - 1])
  const isClosed = startEnd < Math.max(w, h) * 0.3

  if (!isClosed) {
    return {
      type: 'line',
      confidence: 0.6,
      params: { x1: xs[0], y1: ys[0], x2: xs[xs.length - 1], y2: ys[ys.length - 1] },
    }
  }

  if (circleFit > 0.85 && aspectRatio > 0.6) {
    return {
      type: 'circle',
      confidence: circleFit,
      params: { cx, cy, radius: avgRadius },
    }
  }

  if (rectFit > 0.6 && aspectRatio > 0.3) {
    return {
      type: 'rect',
      confidence: rectFit,
      params: { x: minX, y: minY, w, h },
    }
  }

  return { type: null, confidence: 0, params: {} }
}
