export interface NumberLineConfig {
  id: string
  x: number
  y: number
  min: number
  max: number
  step: number
  width: number
  points: Array<{ value: number; label?: string; color: string }>
}

export function createNumberLine(x = 100, y = 300): NumberLineConfig {
  return {
    id: crypto.randomUUID(),
    x, y,
    min: 0, max: 20, step: 1,
    width: 600,
    points: [],
  }
}

export interface CoordinateSystemConfig {
  id: string
  x: number
  y: number
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  gridStep: number
  size: number
  points: Array<{ x: number; y: number; label?: string; color: string }>
}

export function createCoordinateSystem(x = 100, y = 100): CoordinateSystemConfig {
  return {
    id: crypto.randomUUID(),
    x, y,
    xMin: -10, xMax: 10,
    yMin: -10, yMax: 10,
    gridStep: 1,
    size: 400,
    points: [],
  }
}
