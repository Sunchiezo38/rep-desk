import { safeParse } from '../../shared/safeParse'

export interface ReplayEvent {
  timestamp: number
  type: string
  data: unknown
  pageNumber?: number
}

export class ReplayRecorder {
  private events: ReplayEvent[] = []
  private startTime = 0
  private autoSaveTimer: ReturnType<typeof setInterval> | null = null
  private lastPointTime = 0
  private currentPageNumber = 1
  private lessonId: string | null = null

  start(lessonId?: string) {
    this.startTime = Date.now()
    this.events = []
    if (lessonId) {
      this.lessonId = lessonId
      this.startAutoSave(lessonId)
    }
  }

  stop() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer)
      this.autoSaveTimer = null
    }
    if (this.lessonId) {
      this.saveNow(this.lessonId)
    }
  }

  setPageNumber(pageNumber: number) {
    this.currentPageNumber = pageNumber
  }

  record(type: string, data: unknown, pageNumber?: number) {
    // Throttle stroke_point to every 30ms
    if (type === 'stroke_point') {
      const now = Date.now()
      if (now - this.lastPointTime < 30) return
      this.lastPointTime = now
    }
    this.events.push({
      timestamp: Date.now() - this.startTime,
      type,
      data,
      pageNumber: pageNumber ?? this.currentPageNumber,
    })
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

  private startAutoSave(lessonId: string) {
    if (this.autoSaveTimer) clearInterval(this.autoSaveTimer)
    this.autoSaveTimer = setInterval(() => {
      this.saveNow(lessonId)
    }, 30_000)
  }

  /** @deprecated Use start(lessonId) for auto-save. Kept for manual trigger. */
  save(lessonId: string) {
    this.saveNow(lessonId)
  }

  saveNow(lessonId: string) {
    try {
      localStorage.setItem(`replay_${lessonId}`, this.serialize())
    } catch { /* quota */ }
  }

  saveSnapshot(lessonId: string, pageNumber: number, dataUrl: string) {
    try {
      const key = `snapshots_${lessonId}`
      const existing = safeParse(localStorage.getItem(key), [] as Array<{ timestamp: number; pageNumber: number; dataUrl: string }>)
      existing.push({ timestamp: this.getElapsed(), pageNumber, dataUrl })
      localStorage.setItem(key, JSON.stringify(existing))
    } catch { /* quota */ }
  }

  static loadSnapshots(lessonId: string): Array<{ timestamp: number; pageNumber: number; dataUrl: string }> {
    const raw = localStorage.getItem(`snapshots_${lessonId}`)
    return safeParse(raw, [] as Array<{ timestamp: number; pageNumber: number; dataUrl: string }>)
  }

  static load(lessonId: string): ReplayEvent[] {
    const raw = localStorage.getItem(`replay_${lessonId}`)
    return safeParse(raw, [] as ReplayEvent[])
  }
}
