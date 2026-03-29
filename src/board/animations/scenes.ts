import type { MathScene } from './AnimationEngine'
import { drawAxes, drawGrid, drawFunction, drawText, drawArrow, easeInOut, easeOut, lerp } from './AnimationEngine'

// ════════════════════════════════════════
// Scene 1: Quadratic Formula derivation
// ════════════════════════════════════════
export const quadraticFormula: MathScene = {
  id: 'quadratic_formula',
  name: 'Квадратное уравнение',
  description: 'ax² + bx + c = 0 → формула дискриминанта → корни',
  duration: 8,
  render(ctx, w, _h, t) {
    void _h
    const cx = w / 2

    // Step 1: equation appears (0-0.15)
    if (t >= 0) {
      const op = Math.min(t / 0.15, 1)
      drawText(ctx, 'ax² + bx + c = 0', cx, 80, { size: 28, opacity: op, color: '#1a1a1a' })
    }

    // Step 2: discriminant (0.2-0.4)
    if (t >= 0.2) {
      const op = Math.min((t - 0.2) / 0.15, 1)
      drawText(ctx, 'D = b² − 4ac', cx, 150, { size: 24, opacity: op, color: '#2563eb' })
    }

    // Step 3: cases (0.4-0.6)
    if (t >= 0.4) {
      const op = Math.min((t - 0.4) / 0.15, 1)
      drawText(ctx, 'D > 0 → два корня', cx - 150, 220, { size: 16, opacity: op, color: '#16a34a', align: 'left' })
      drawText(ctx, 'D = 0 → один корень', cx - 150, 250, { size: 16, opacity: op * Math.min((t - 0.45) / 0.1, 1), color: '#ca8a04', align: 'left' })
      drawText(ctx, 'D < 0 → нет корней', cx - 150, 280, { size: 16, opacity: op * Math.min((t - 0.5) / 0.1, 1), color: '#dc2626', align: 'left' })
    }

    // Step 4: root formula (0.6-0.8)
    if (t >= 0.6) {
      const op = easeOut(Math.min((t - 0.6) / 0.2, 1))
      const scale = lerp(0.5, 1, op)
      ctx.save()
      ctx.translate(cx, 370)
      ctx.scale(scale, scale)
      drawText(ctx, 'x = (−b ± √D) / 2a', 0, 0, { size: 30, opacity: op, color: '#7c3aed' })
      ctx.restore()
    }

    // Step 5: example (0.8-1.0)
    if (t >= 0.8) {
      const op = easeInOut(Math.min((t - 0.8) / 0.2, 1))
      drawText(ctx, 'Пример: x² − 5x + 6 = 0', cx, 440, { size: 18, opacity: op, color: '#666' })
      drawText(ctx, 'D = 25 − 24 = 1', cx, 470, { size: 16, opacity: op * Math.min((t - 0.85) / 0.1, 1), color: '#2563eb' })
      drawText(ctx, 'x₁ = 2,  x₂ = 3', cx, 500, { size: 20, opacity: op * Math.min((t - 0.9) / 0.1, 1), color: '#16a34a' })
    }
  },
}

// ════════════════════════════════════════
// Scene 2: Parabola y=x² animation
// ════════════════════════════════════════
export const parabolaAnimation: MathScene = {
  id: 'parabola',
  name: 'Парабола y = x²',
  description: 'Анимация построения параболы с осями',
  duration: 6,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h / 2 + 50, scale = 30

    // Grid + axes
    if (t >= 0) {
      const gOp = Math.min(t / 0.1, 1)
      ctx.globalAlpha = gOp
      drawGrid(ctx, w, h, cx, cy, scale, '#f0f0f0')
      drawAxes(ctx, w, h, cx, cy)
      ctx.globalAlpha = 1
    }

    // Draw parabola progressively
    if (t >= 0.15) {
      const progress = easeInOut(Math.min((t - 0.15) / 0.5, 1))
      drawFunction(ctx, x => x * x, cx, cy, scale, -6, 6, '#ef4444', 3, progress)
    }

    // Label
    if (t >= 0.5) {
      const op = easeOut(Math.min((t - 0.5) / 0.2, 1))
      drawText(ctx, 'y = x²', cx + 120, cy - 200, { size: 22, opacity: op, color: '#ef4444' })
    }

    // Vertex highlight
    if (t >= 0.7) {
      const op = easeOut(Math.min((t - 0.7) / 0.15, 1))
      ctx.globalAlpha = op
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(cx, cy, 6, 0, Math.PI * 2)
      ctx.fill()
      drawText(ctx, 'Вершина (0, 0)', cx + 15, cy + 25, { size: 14, opacity: op, color: '#666', align: 'left' })
      ctx.globalAlpha = 1
    }

    // Axis of symmetry
    if (t >= 0.85) {
      const op = easeOut(Math.min((t - 0.85) / 0.15, 1))
      ctx.setLineDash([5, 5])
      ctx.strokeStyle = `rgba(37,99,235,${op})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx, 20)
      ctx.lineTo(cx, h - 20)
      ctx.stroke()
      ctx.setLineDash([])
      drawText(ctx, 'Ось симметрии', cx + 10, 50, { size: 12, opacity: op, color: '#2563eb', align: 'left' })
    }
  },
}

// ════════════════════════════════════════
// Scene 3: sin(x) wave animation
// ════════════════════════════════════════
export const sinWave: MathScene = {
  id: 'sin_wave',
  name: 'Синусоида y = sin(x)',
  description: 'Плавное построение синусоиды с отметками',
  duration: 6,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h / 2, scale = 40

    drawGrid(ctx, w, h, cx, cy, scale, '#f0f0f0')
    drawAxes(ctx, w, h, cx, cy)

    // Draw sin progressively
    if (t >= 0.1) {
      const progress = easeInOut(Math.min((t - 0.1) / 0.5, 1))
      drawFunction(ctx, x => Math.sin(x), cx, cy, scale, -8, 8, '#2563eb', 3, progress)
    }

    // Mark key points
    if (t >= 0.6) {
      const op = easeOut(Math.min((t - 0.6) / 0.2, 1))
      const points = [
        { x: 0, y: 0, label: '0' },
        { x: Math.PI / 2, y: 1, label: 'π/2' },
        { x: Math.PI, y: 0, label: 'π' },
        { x: 3 * Math.PI / 2, y: -1, label: '3π/2' },
        { x: 2 * Math.PI, y: 0, label: '2π' },
      ]
      ctx.globalAlpha = op
      for (const p of points) {
        const px = cx + p.x * scale, py = cy - p.y * scale
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(px, py, 4, 0, Math.PI * 2)
        ctx.fill()
        drawText(ctx, p.label, px, py - 12, { size: 11, color: '#666', opacity: op })
      }
      ctx.globalAlpha = 1
    }

    // Title
    if (t >= 0.4) {
      drawText(ctx, 'y = sin(x)', w - 80, 40, { size: 20, opacity: easeOut(Math.min((t - 0.4) / 0.2, 1)), color: '#2563eb' })
    }
  },
}

// ════════════════════════════════════════
// Scene 4: Pythagorean theorem
// ════════════════════════════════════════
export const pythagorean: MathScene = {
  id: 'pythagorean',
  name: 'Теорема Пифагора',
  description: 'a² + b² = c² — визуальное доказательство',
  duration: 8,
  render(ctx, w, h, t) {
    const cx = w / 2 - 50, cy = h / 2
    const a = 120, b = 160

    // Draw triangle (0-0.2)
    if (t >= 0) {
      const p = easeOut(Math.min(t / 0.2, 1))
      ctx.strokeStyle = '#1a1a1a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + b * p, cy)
      ctx.lineTo(cx + b * p, cy - a * p)
      ctx.closePath()
      ctx.stroke()

      // Right angle mark
      if (p > 0.9) {
        ctx.strokeStyle = '#666'
        ctx.lineWidth = 1
        ctx.strokeRect(cx + b - 15, cy - 15, 15, 15)
      }
    }

    // Labels (0.25-0.4)
    if (t >= 0.25) {
      const op = Math.min((t - 0.25) / 0.15, 1)
      drawText(ctx, 'a', cx + b + 15, cy - a / 2, { size: 20, opacity: op, color: '#ef4444' })
      drawText(ctx, 'b', cx + b / 2, cy + 25, { size: 20, opacity: op, color: '#2563eb' })
      drawText(ctx, 'c', cx + b / 2 - 20, cy - a / 2 - 10, { size: 20, opacity: op, color: '#7c3aed' })
    }

    // Squares on sides (0.4-0.7)
    if (t >= 0.4) {
      const p = easeInOut(Math.min((t - 0.4) / 0.2, 1))
      // a² square
      ctx.fillStyle = 'rgba(239,68,68,0.15)'
      ctx.fillRect(cx + b, cy - a, a * p, a * p)
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1
      ctx.strokeRect(cx + b, cy - a, a * p, a * p)
      if (p > 0.8) drawText(ctx, 'a²', cx + b + a / 2, cy - a / 2, { size: 16, color: '#ef4444' })
    }
    if (t >= 0.5) {
      const p = easeInOut(Math.min((t - 0.5) / 0.2, 1))
      ctx.fillStyle = 'rgba(37,99,235,0.15)'
      ctx.fillRect(cx, cy, b * p, b * p)
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 1
      ctx.strokeRect(cx, cy, b * p, b * p)
      if (p > 0.8) drawText(ctx, 'b²', cx + b / 2, cy + b / 2 + 5, { size: 16, color: '#2563eb' })
    }

    // Formula (0.75-1.0)
    if (t >= 0.75) {
      const op = easeOut(Math.min((t - 0.75) / 0.15, 1))
      const scale = lerp(0.5, 1, op)
      ctx.save()
      ctx.translate(cx + 40, h - 60)
      ctx.scale(scale, scale)
      drawText(ctx, 'a² + b² = c²', 0, 0, { size: 32, opacity: op, color: '#1a1a1a' })
      ctx.restore()
    }
  },
}

// ════════════════════════════════════════
// Scene 5: Unit circle & trig
// ════════════════════════════════════════
export const unitCircle: MathScene = {
  id: 'unit_circle',
  name: 'Единичная окружность',
  description: 'sin и cos на единичной окружности',
  duration: 8,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h / 2, r = 150

    drawAxes(ctx, w, h, cx, cy, '#aaa')

    // Circle
    if (t >= 0.05) {
      const p = easeInOut(Math.min((t - 0.05) / 0.2, 1))
      ctx.strokeStyle = '#333'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2 * p)
      ctx.stroke()
    }

    // Rotating radius (0.3-1.0)
    if (t >= 0.3) {
      const angle = easeInOut(Math.min((t - 0.3) / 0.6, 1)) * Math.PI * 2
      const px = cx + r * Math.cos(angle)
      const py = cy - r * Math.sin(angle)

      // Radius line
      ctx.strokeStyle = '#333'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke()

      // Point
      ctx.fillStyle = '#ef4444'
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill()

      // cos projection (horizontal)
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2; ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, cy); ctx.stroke()
      ctx.setLineDash([])
      // cos line on x-axis
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke()

      // sin projection (vertical)
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx, py); ctx.stroke()
      ctx.setLineDash([])
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, py); ctx.stroke()

      // Labels
      const cosVal = Math.cos(angle).toFixed(2)
      const sinVal = Math.sin(angle).toFixed(2)
      drawText(ctx, `cos = ${cosVal}`, cx + (px - cx) / 2, cy + 20, { size: 13, color: '#2563eb' })
      drawText(ctx, `sin = ${sinVal}`, cx - 50, cy - (cy - py) / 2, { size: 13, color: '#ef4444' })
    }
  },
}

// ════════════════════════════════════════
// Scene 6: Derivative as tangent slope
// ════════════════════════════════════════
export const derivativeTangent: MathScene = {
  id: 'derivative_tangent',
  name: 'Производная как наклон',
  description: 'Касательная к f(x) = x² в точке',
  duration: 7,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h * 0.7, scale = 50

    drawGrid(ctx, w, h, cx, cy, scale, '#f0f0f0')
    drawAxes(ctx, w, h, cx, cy)

    // f(x) = x²
    drawFunction(ctx, x => x * x, cx, cy, scale, -5, 5, '#333', 2)
    drawText(ctx, 'f(x) = x²', w - 100, 40, { size: 16, color: '#333' })

    // Moving point (0.2-1.0)
    if (t >= 0.2) {
      const xPos = lerp(-3, 3, easeInOut(Math.min((t - 0.2) / 0.7, 1)))
      const yPos = xPos * xPos
      const px = cx + xPos * scale
      const py = cy - yPos * scale

      // Tangent line: slope = 2x
      const slope = 2 * xPos
      const tangentLen = 3
      const tx1 = px - tangentLen * scale
      const ty1 = py + tangentLen * slope * scale
      const tx2 = px + tangentLen * scale
      const ty2 = py - tangentLen * slope * scale

      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(tx1, ty1); ctx.lineTo(tx2, ty2); ctx.stroke()

      // Point
      ctx.fillStyle = '#2563eb'
      ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill()

      // Slope label
      drawText(ctx, `f'(${xPos.toFixed(1)}) = ${(2 * xPos).toFixed(1)}`, px + 15, py - 15, {
        size: 14, color: '#ef4444', align: 'left',
      })
    }
  },
}

// ════════════════════════════════════════
// Scene 7: Area under curve (integral)
// ════════════════════════════════════════
export const integralArea: MathScene = {
  id: 'integral_area',
  name: 'Интеграл — площадь',
  description: '∫f(x)dx как площадь под графиком',
  duration: 7,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h * 0.65, scale = 40
    const fn = (x: number) => Math.sin(x) * 1.5 + 1.5

    drawGrid(ctx, w, h, cx, cy, scale, '#f0f0f0')
    drawAxes(ctx, w, h, cx, cy)

    // Fill area under curve progressively (0.2-0.7)
    if (t >= 0.2) {
      const p = easeInOut(Math.min((t - 0.2) / 0.5, 1))
      const xStart = 0, xEnd = lerp(0, 6, p)
      ctx.fillStyle = 'rgba(37,99,235,0.2)'
      ctx.beginPath()
      ctx.moveTo(cx + xStart * scale, cy)
      for (let x = xStart; x <= xEnd; x += 0.05) {
        ctx.lineTo(cx + x * scale, cy - fn(x) * scale)
      }
      ctx.lineTo(cx + xEnd * scale, cy)
      ctx.closePath()
      ctx.fill()
    }

    // Curve
    drawFunction(ctx, fn, cx, cy, scale, -2, 8, '#333', 2)

    // Label
    if (t >= 0.6) {
      const op = easeOut(Math.min((t - 0.6) / 0.2, 1))
      drawText(ctx, '∫₀⁶ f(x) dx = S', w / 2, 50, { size: 24, opacity: op, color: '#2563eb' })
    }

    // Riemann rectangles hint (0.8-1.0)
    if (t >= 0.8) {
      const op = easeOut(Math.min((t - 0.8) / 0.15, 1))
      const numRects = 8
      const dx = 6 / numRects
      ctx.globalAlpha = op * 0.5
      for (let i = 0; i < numRects; i++) {
        const x = i * dx
        const y = fn(x)
        ctx.fillStyle = i % 2 === 0 ? '#3b82f6' : '#60a5fa'
        ctx.fillRect(cx + x * scale, cy - y * scale, dx * scale - 1, y * scale)
      }
      ctx.globalAlpha = 1
    }
  },
}

// ════════════════════════════════════════
// Scene 8: Linear transformation (matrix)
// ════════════════════════════════════════
export const linearTransform: MathScene = {
  id: 'linear_transform',
  name: 'Линейное преобразование',
  description: 'Вращение точек матрицей',
  duration: 6,
  render(ctx, w, h, t) {
    const cx = w / 2, cy = h / 2, scale = 30

    drawGrid(ctx, w, h, cx, cy, scale, '#f0f0f0')
    drawAxes(ctx, w, h, cx, cy)

    // Original square vertices
    const orig = [[1, 0], [0, 1], [-1, 0], [0, -1]]
    const angle = easeInOut(Math.min(t / 0.8, 1)) * Math.PI / 4 // rotate 45°
    const cos = Math.cos(angle), sin = Math.sin(angle)
    const scaleF = lerp(1, 1.5, easeInOut(Math.min(t / 0.8, 1)))

    // Transform matrix: rotation + scale
    const transformed = orig.map(([x, y]) => [
      (cos * x - sin * y) * scaleF,
      (sin * x + cos * y) * scaleF,
    ])

    // Draw original (fading out)
    const origOp = lerp(1, 0.3, Math.min(t / 0.5, 1))
    ctx.globalAlpha = origOp
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i < orig.length; i++) {
      const px = cx + orig[i][0] * scale * 3, py = cy - orig[i][1] * scale * 3
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath(); ctx.stroke()
    ctx.globalAlpha = 1

    // Draw transformed
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let i = 0; i < transformed.length; i++) {
      const px = cx + transformed[i][0] * scale * 3, py = cy - transformed[i][1] * scale * 3
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath(); ctx.stroke()

    // Basis vectors
    if (t >= 0.3) {
      const op = Math.min((t - 0.3) / 0.2, 1)
      ctx.globalAlpha = op
      drawArrow(ctx, cx, cy, cx + transformed[0][0] * scale * 3, cy - transformed[0][1] * scale * 3, '#2563eb', 3)
      drawArrow(ctx, cx, cy, cx + transformed[1][0] * scale * 3, cy - transformed[1][1] * scale * 3, '#16a34a', 3)
      ctx.globalAlpha = 1
    }

    // Labels
    if (t >= 0.5) {
      const op = easeOut(Math.min((t - 0.5) / 0.2, 1))
      drawText(ctx, `θ = ${Math.round(angle * 180 / Math.PI)}°`, w - 80, 40, { size: 16, opacity: op, color: '#666' })
      drawText(ctx, `scale = ${scaleF.toFixed(2)}`, w - 80, 60, { size: 14, opacity: op, color: '#666' })
    }
  },
}

// ── Export all scenes ──

export const ALL_SCENES: MathScene[] = [
  quadraticFormula,
  parabolaAnimation,
  sinWave,
  pythagorean,
  unitCircle,
  derivativeTangent,
  integralArea,
  linearTransform,
]
