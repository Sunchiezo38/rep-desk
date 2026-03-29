/**
 * Touch handler for pinch-to-zoom, two-finger pan, and stylus support.
 * Attach to the scroll container element.
 */

export interface TouchHandlerCallbacks {
  onZoom: (delta: number) => void
  onPan: (dy: number) => void
}

export class TouchHandler {
  private el: HTMLElement
  private callbacks: TouchHandlerCallbacks
  private startDistance = 0
  private startMidY = 0
  private startScrollTop = 0
  private active = false

  constructor(el: HTMLElement, callbacks: TouchHandlerCallbacks) {
    this.el = el
    this.callbacks = callbacks

    this.handleTouchStart = this.handleTouchStart.bind(this)
    this.handleTouchMove = this.handleTouchMove.bind(this)
    this.handleTouchEnd = this.handleTouchEnd.bind(this)

    el.addEventListener('touchstart', this.handleTouchStart, { passive: false })
    el.addEventListener('touchmove', this.handleTouchMove, { passive: false })
    el.addEventListener('touchend', this.handleTouchEnd)
  }

  private getDistance(touches: TouchList): number {
    if (touches.length < 2) return 0
    const dx = touches[1].clientX - touches[0].clientX
    const dy = touches[1].clientY - touches[0].clientY
    return Math.hypot(dx, dy)
  }

  private getMidY(touches: TouchList): number {
    if (touches.length < 2) return touches[0].clientY
    return (touches[0].clientY + touches[1].clientY) / 2
  }

  private handleTouchStart(e: TouchEvent) {
    if (e.touches.length === 2) {
      e.preventDefault()
      this.active = true
      this.startDistance = this.getDistance(e.touches)
      this.startMidY = this.getMidY(e.touches)
      this.startScrollTop = this.el.scrollTop
    }
  }

  private handleTouchMove(e: TouchEvent) {
    if (!this.active || e.touches.length < 2) return
    e.preventDefault()

    const newDist = this.getDistance(e.touches)
    const newMidY = this.getMidY(e.touches)

    // Pinch zoom
    if (this.startDistance > 0) {
      const ratio = newDist / this.startDistance
      if (Math.abs(ratio - 1) > 0.02) {
        const delta = ratio > 1 ? 10 : -10
        this.callbacks.onZoom(delta)
        this.startDistance = newDist
      }
    }

    // Two-finger pan
    const panDy = this.startMidY - newMidY
    if (Math.abs(panDy) > 2) {
      this.el.scrollTop = this.startScrollTop + panDy
    }
  }

  private handleTouchEnd(e: TouchEvent) {
    if (e.touches.length < 2) {
      this.active = false
    }
  }

  destroy() {
    this.el.removeEventListener('touchstart', this.handleTouchStart)
    this.el.removeEventListener('touchmove', this.handleTouchMove)
    this.el.removeEventListener('touchend', this.handleTouchEnd)
  }
}

/**
 * Check if a pointer event is from a stylus (Apple Pencil, etc.)
 * Returns true for pen/stylus, false for touch/mouse.
 */
export function isStylusEvent(e: PointerEvent): boolean {
  return e.pointerType === 'pen'
}

/**
 * Get pressure-adjusted stroke width.
 * Returns a multiplier: baseWidth * getPressureMultiplier(e)
 */
export function getPressureMultiplier(e: PointerEvent): number {
  if (e.pointerType !== 'pen' || e.pressure === 0) return 1
  return 0.5 + e.pressure * 1.5
}

/**
 * Palm rejection: returns true if the touch should be ignored.
 */
export function isPalmTouch(e: TouchEvent): boolean {
  const touch = e.touches[0]
  if (!touch) return false
  // Large touch area = palm
  const radius = (touch as unknown as { radiusX?: number }).radiusX ?? 0
  return radius > 20
}
