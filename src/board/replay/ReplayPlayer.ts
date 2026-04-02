import type { ReplayEvent } from './ReplayRecorder'

export class ReplayPlayer {
  private events: ReplayEvent[]
  private currentIndex = 0
  private playing = false
  private speed = 1.0
  private onEvent: (event: ReplayEvent) => void
  private onProgress: () => void
  private timer: ReturnType<typeof setInterval> | null = null
  private startRealTime = 0
  private startEventTime = 0

  constructor(
    events: ReplayEvent[],
    onEvent: (e: ReplayEvent) => void,
    onProgress: () => void,
  ) {
    this.events = events
    this.onEvent = onEvent
    this.onProgress = onProgress
  }

  play() {
    if (this.playing || this.events.length === 0) return
    this.playing = true
    this.startRealTime = Date.now()
    this.startEventTime = this.events[this.currentIndex]?.timestamp ?? 0

    this.timer = setInterval(() => {
      if (!this.playing) return
      const realElapsed = (Date.now() - this.startRealTime) * this.speed
      const targetTime = this.startEventTime + realElapsed

      while (
        this.currentIndex < this.events.length &&
        this.events[this.currentIndex].timestamp <= targetTime
      ) {
        const evt = this.events[this.currentIndex]
        // Skip stroke_point events at 4x+ speed for performance
        if (this.speed >= 4 && evt.type === 'stroke_point') {
          this.currentIndex++
          continue
        }
        this.onEvent(evt)
        this.currentIndex++
      }

      this.onProgress()

      if (this.currentIndex >= this.events.length) {
        this.pause()
      }
    }, 16)
  }

  pause() {
    this.playing = false
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  seek(timestamp: number) {
    this.pause()
    this.currentIndex = 0
    // Find the right index
    while (
      this.currentIndex < this.events.length &&
      this.events[this.currentIndex].timestamp < timestamp
    ) {
      this.currentIndex++
    }
    this.onProgress()
  }

  setSpeed(speed: number) {
    const wasPlaying = this.playing
    if (wasPlaying) this.pause()
    this.speed = speed
    if (wasPlaying) this.play()
  }

  getProgress(): { current: number; total: number; index: number; count: number } {
    const current = this.events[this.currentIndex - 1]?.timestamp ?? 0
    const total = this.events.length > 0 ? this.events[this.events.length - 1].timestamp : 0
    return { current, total, index: this.currentIndex, count: this.events.length }
  }

  isPlaying(): boolean {
    return this.playing
  }

  destroy() {
    this.pause()
  }
}
