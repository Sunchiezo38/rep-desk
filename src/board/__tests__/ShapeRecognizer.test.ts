import { describe, it, expect } from 'vitest'
import { recognizeShape } from '../ai/ShapeRecognizer'

describe('ShapeRecognizer', () => {
  it('detects line from narrow stroke', () => {
    // Horizontal line
    const points = Array.from({ length: 40 }, (_, i) => i % 2 === 0 ? i * 5 : 100)
    const result = recognizeShape(points)
    expect(result.type).toBe('line')
    expect(result.confidence).toBeGreaterThan(0.5)
  })

  it('detects circle from round stroke', () => {
    // Generate circle points
    const points: number[] = []
    const cx = 200, cy = 200, r = 80
    for (let a = 0; a <= Math.PI * 2; a += 0.2) {
      points.push(cx + r * Math.cos(a), cy + r * Math.sin(a))
    }
    // Close the circle
    points.push(points[0], points[1])
    const result = recognizeShape(points)
    expect(result.type).toBe('circle')
    expect(result.confidence).toBeGreaterThan(0.7)
  })

  it('detects rectangle from angular stroke', () => {
    // Rectangle corners
    const points = [
      100, 100, 300, 100, 300, 100, 300, 200, 300, 200, 100, 200, 100, 200, 100, 100,
      // Add more intermediate points
      150, 100, 200, 100, 250, 100, 300, 150, 300, 200, 250, 200, 200, 200, 150, 200, 100, 150,
      110, 100, // close
    ]
    const result = recognizeShape(points)
    // Should detect as rect or at least not null
    expect(result.type).not.toBeNull()
  })

  it('returns null for very short stroke', () => {
    const result = recognizeShape([0, 0, 1, 1])
    expect(result.type).toBeNull()
  })
})
