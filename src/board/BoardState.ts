import type { Stroke, Page } from './types'

export class BoardState {
  private pages: Page[] = []

  constructor() {
    this.pages.push({
      id: crypto.randomUUID(),
      pageNumber: 1,
      gridType: 'grid',
      strokes: [],
    })
  }

  getPages(): Page[] {
    return this.pages
  }

  getPage(id: string): Page | undefined {
    return this.pages.find(p => p.id === id)
  }

  addPage(): Page | null {
    if (this.pages.length >= 50) return null
    const page: Page = {
      id: crypto.randomUUID(),
      pageNumber: this.pages.length + 1,
      gridType: 'grid',
      strokes: [],
    }
    this.pages.push(page)
    return page
  }

  addStroke(pageId: string, stroke: Stroke): void {
    const page = this.getPage(pageId)
    if (page) page.strokes.push(stroke)
  }

  removeStroke(pageId: string, strokeId: string): void {
    const page = this.getPage(pageId)
    if (page) page.strokes = page.strokes.filter(s => s.id !== strokeId)
  }
}
