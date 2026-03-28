import type { Stroke } from './types'

export class BoardState {
  private strokes: Stroke[] = []

  addStroke(stroke: Stroke): void {
    this.strokes.push(stroke)
  }

  removeStroke(id: string): void {
    this.strokes = this.strokes.filter(s => s.id !== id)
  }

  getStrokes(): Stroke[] {
    return this.strokes
  }
}
