/**
 * Simple heuristic to detect if a stroke looks like handwritten text
 * (as opposed to a drawing/shape). Does NOT do OCR — just detection.
 * Full OCR would require Tesseract.js (lazy-loaded).
 */

export function looksLikeText(points: number[]): boolean {
  if (points.length < 20) return false

  const xs: number[] = [], ys: number[] = []
  for (let i = 0; i < points.length; i += 2) { xs.push(points[i]); ys.push(points[i + 1]) }

  const w = Math.max(...xs) - Math.min(...xs)
  const h = Math.max(...ys) - Math.min(...ys)

  // Text is usually wider than tall
  if (h === 0 || w / h < 2) return false

  // Text has many direction changes
  let dirChanges = 0
  for (let i = 2; i < xs.length - 2; i++) {
    const dx1 = xs[i] - xs[i - 1]
    const dx2 = xs[i + 1] - xs[i]
    if (dx1 * dx2 < 0) dirChanges++
  }

  const changeRatio = dirChanges / xs.length
  return changeRatio > 0.15 && points.length > 50
}

export function getStrokeBoundingBox(points: number[]): { x: number; y: number; w: number; h: number } {
  const xs: number[] = [], ys: number[] = []
  for (let i = 0; i < points.length; i += 2) { xs.push(points[i]); ys.push(points[i + 1]) }
  const minX = Math.min(...xs), minY = Math.min(...ys)
  return { x: minX, y: minY, w: Math.max(...xs) - minX, h: Math.max(...ys) - minY }
}
