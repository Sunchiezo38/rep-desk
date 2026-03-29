export interface BoardLayer {
  id: string
  name: string
  visible: boolean
  locked: boolean
  opacity: number
  order: number
}

export class LayerManager {
  private layers: BoardLayer[] = []

  constructor() {
    this.layers.push({
      id: 'default',
      name: 'Основной',
      visible: true,
      locked: false,
      opacity: 1,
      order: 0,
    })
  }

  getLayers(): BoardLayer[] {
    return [...this.layers].sort((a, b) => a.order - b.order)
  }

  getLayer(id: string): BoardLayer | undefined {
    return this.layers.find(l => l.id === id)
  }

  addLayer(name: string): BoardLayer {
    const layer: BoardLayer = {
      id: crypto.randomUUID(),
      name,
      visible: true,
      locked: false,
      opacity: 1,
      order: this.layers.length,
    }
    this.layers.push(layer)
    return layer
  }

  removeLayer(id: string): boolean {
    if (this.layers.length <= 1) return false
    if (id === 'default') return false
    this.layers = this.layers.filter(l => l.id !== id)
    return true
  }

  toggleVisibility(id: string): void {
    const l = this.getLayer(id)
    if (l) l.visible = !l.visible
  }

  toggleLock(id: string): void {
    const l = this.getLayer(id)
    if (l) l.locked = !l.locked
  }

  setOpacity(id: string, opacity: number): void {
    const l = this.getLayer(id)
    if (l) l.opacity = Math.max(0, Math.min(1, opacity))
  }

  serialize(): BoardLayer[] {
    return this.layers.map(l => ({ ...l }))
  }

  deserialize(data: BoardLayer[]): void {
    this.layers = data.map(l => ({ ...l }))
  }
}
