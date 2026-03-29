/**
 * Canvas-based math animation engine.
 * Renders frame-by-frame mathematical animations similar to 3Blue1Brown/Manim,
 * but entirely in the browser using HTML5 Canvas.
 */

export interface AnimationKeyframe {
  t: number // 0..1 normalized time
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) => void
}

export interface MathScene {
  id: string
  name: string
  description: string
  duration: number // seconds
  render: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void
}

// ── Easing functions ──

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

export function easeIn(t: number): number {
  return t * t * t
}

// ── Drawing helpers ──

export function drawArrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color = '#333', width = 2) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const headLen = 12
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - headLen * Math.cos(angle - 0.4), y2 - headLen * Math.sin(angle - 0.4))
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - headLen * Math.cos(angle + 0.4), y2 - headLen * Math.sin(angle + 0.4))
  ctx.stroke()
}

export function drawAxes(ctx: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, color = '#555') {
  drawArrow(ctx, 40, cy, w - 20, cy, color)
  drawArrow(ctx, cx, h - 20, cx, 20, color)
  ctx.fillStyle = color
  ctx.font = '14px sans-serif'
  ctx.fillText('x', w - 18, cy + 18)
  ctx.fillText('y', cx + 8, 18)
}

export function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, step: number, color = '#e8e8e8') {
  ctx.strokeStyle = color
  ctx.lineWidth = 0.5
  for (let x = cx % step; x < w; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
  }
  for (let y = cy % step; y < h; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
  }
}

export function drawFunction(
  ctx: CanvasRenderingContext2D,
  fn: (x: number) => number,
  cx: number, cy: number, scale: number,
  xMin: number, xMax: number,
  color: string, width: number,
  revealProgress = 1, // 0..1 — how much of the curve to draw
) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  let started = false
  const totalSteps = Math.ceil((xMax - xMin) / 0.05)
  const drawSteps = Math.ceil(totalSteps * revealProgress)
  let step = 0

  for (let x = xMin; x <= xMax && step < drawSteps; x += 0.05, step++) {
    const y = fn(x)
    if (!isFinite(y) || Math.abs(y) > 50) {
      started = false
      continue
    }
    const px = cx + x * scale
    const py = cy - y * scale
    if (!started) { ctx.moveTo(px, py); started = true }
    else ctx.lineTo(px, py)
  }
  ctx.stroke()
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string, x: number, y: number,
  opts: { size?: number; color?: string; align?: CanvasTextAlign; font?: string; opacity?: number } = {},
) {
  const { size = 16, color = '#333', align = 'center', font = 'sans-serif', opacity = 1 } = opts
  ctx.globalAlpha = opacity
  ctx.fillStyle = color
  ctx.font = `${size}px ${font}`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
  ctx.globalAlpha = 1
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

// ── Animation player ──

export class AnimationPlayer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private scene: MathScene
  private startTime = 0
  private animId = 0
  private _playing = false
  private _speed = 1
  private onFrame?: () => void

  constructor(canvas: HTMLCanvasElement, scene: MathScene, onFrame?: () => void) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.scene = scene
    this.onFrame = onFrame
  }

  play() {
    if (this._playing) return
    this._playing = true
    this.startTime = performance.now()
    this.tick()
  }

  pause() {
    this._playing = false
    cancelAnimationFrame(this.animId)
  }

  setSpeed(s: number) { this._speed = s }

  isPlaying() { return this._playing }

  getProgress(): number {
    if (!this._playing && this.startTime === 0) return 0
    const elapsed = (performance.now() - this.startTime) / 1000 * this._speed
    return Math.min(elapsed / this.scene.duration, 1)
  }

  renderAt(t: number) {
    const { ctx, canvas } = this
    const w = canvas.width, h = canvas.height
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    this.scene.render(ctx, w, h, Math.max(0, Math.min(1, t)))
  }

  private tick = () => {
    if (!this._playing) return
    const elapsed = (performance.now() - this.startTime) / 1000 * this._speed
    const t = elapsed / this.scene.duration
    this.renderAt(Math.min(t, 1))
    this.onFrame?.()
    if (t < 1) {
      this.animId = requestAnimationFrame(this.tick)
    } else {
      this._playing = false
    }
  }

  destroy() {
    this.pause()
  }
}
