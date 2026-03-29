export interface GeoPoint { id: string; x: number; y: number; label: string }
export interface GeoSegment { id: string; pointA: string; pointB: string; showLength: boolean }
export interface GeoCircle { id: string; center: string; radius: number }

export interface GeometryState {
  points: GeoPoint[]
  segments: GeoSegment[]
  circles: GeoCircle[]
}

let labelIndex = 0
const LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function createPoint(x: number, y: number): GeoPoint {
  const label = LABELS[labelIndex % LABELS.length]
  labelIndex++
  return { id: crypto.randomUUID(), x, y, label }
}

export function createSegment(a: string, b: string): GeoSegment {
  return { id: crypto.randomUUID(), pointA: a, pointB: b, showLength: true }
}

export function createCircleByRadius(center: string, radius: number): GeoCircle {
  return { id: crypto.randomUUID(), center, radius }
}

export function distance(a: GeoPoint, b: GeoPoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

export function midpoint(a: GeoPoint, b: GeoPoint): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

export function perpendicularFoot(
  px: number, py: number,
  x1: number, y1: number,
  x2: number, y2: number,
): { x: number; y: number } {
  const dx = x2 - x1, dy = y2 - y1
  const t = ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)
  return { x: x1 + t * dx, y: y1 + t * dy }
}

export function circumscribedCircle(
  a: GeoPoint, b: GeoPoint, c: GeoPoint,
): { cx: number; cy: number; radius: number } | null {
  const ax = a.x, ay = a.y, bx = b.x, by = b.y, cx2 = c.x, cy2 = c.y
  const D = 2 * (ax * (by - cy2) + bx * (cy2 - ay) + cx2 * (ay - by))
  if (Math.abs(D) < 1e-10) return null
  const ux = ((ax * ax + ay * ay) * (by - cy2) + (bx * bx + by * by) * (cy2 - ay) + (cx2 * cx2 + cy2 * cy2) * (ay - by)) / D
  const uy = ((ax * ax + ay * ay) * (cx2 - bx) + (bx * bx + by * by) * (ax - cx2) + (cx2 * cx2 + cy2 * cy2) * (bx - ax)) / D
  return { cx: ux, cy: uy, radius: Math.hypot(ax - ux, ay - uy) }
}

export function resetLabels() { labelIndex = 0 }
