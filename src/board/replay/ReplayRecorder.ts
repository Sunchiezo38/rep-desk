export interface ReplayEvent {
  timestamp: number
  type: 'stroke_start' | 'stroke_point' | 'stroke_end' | 'text_add' | 'latex_add' | 'shape_add' | 'shape_end' | 'page_switch' | 'erase'
  data: unknown
}

export class ReplayRecorder {
  private events: ReplayEvent[] = []
  private startTime = 0
  private saveTimer: ReturnType<typeof setTimeout> | null = null
  private lastPointTime = 0

  start() {
    this.startTime = Date.now()
    this.events = []
  }

  record(type: ReplayEvent['type'], data: unknown) {
    // Throttle stroke_point to every 30ms
    if (type === 'stroke_point') {
      const now = Date.now()
      if (now - this.lastPointTime < 30) return
      this.lastPointTime = now
    }
    this.events.push({ timestamp: Date.now() - this.startTime, type, data })
  }

  getEvents(): ReplayEvent[] {
    return this.events
  }

  getElapsed(): number {
    return this.startTime ? Date.now() - this.startTime : 0
  }

  serialize(): string {
    return JSON.stringify(this.events)
  }

  save(lessonId: string) {
    if (this.saveTimer) clearTimeout(this.saveTimer)
    this.saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(`replay_${lessonId}`, this.serialize())
      } catch { /* quota */ }
    }, 10_000)
  }

  saveNow(lessonId: string) {
    try {
      localStorage.setItem(`replay_${lessonId}`, this.serialize())
    } catch { /* quota */ }
  }

  saveSnapshot(lessonId: string, pageNumber: number, dataUrl: string) {
    try {
      const key = `snapshots_${lessonId}`
      const existing = JSON.parse(localStorage.getItem(key) ?? '[]')
      existing.push({ timestamp: this.getElapsed(), pageNumber, dataUrl })
      localStorage.setItem(key, JSON.stringify(existing))
    } catch { /* quota */ }
  }

  static loadSnapshots(lessonId: string): Array<{ timestamp: number; pageNumber: number; dataUrl: string }> {
    try {
      const raw = localStorage.getItem(`snapshots_${lessonId}`)
      if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return []
  }

  static load(lessonId: string): ReplayEvent[] {
    try {
      const raw = localStorage.getItem(`replay_${lessonId}`)
      if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return []
  }
}
