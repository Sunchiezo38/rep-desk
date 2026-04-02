import { useEffect } from 'react'
import type { ShapeObject, TextObject } from '../types'

interface TemplateResult {
  shapes: ShapeObject[]
  texts: TextObject[]
  gridType?: 'grid' | 'blank'
}

type TemplateGenerator = () => TemplateResult

const TEMPLATES: { name: string; description: string; generate: TemplateGenerator }[] = [
  {
    name: 'Координатная плоскость',
    description: 'Оси X/Y с делениями (-10..10)',
    generate: () => {
      const shapes: ShapeObject[] = []
      const texts: TextObject[] = []
      const cx = 400, cy = 400, step = 30
      // X axis
      shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx - 320, y1: cy, x2: cx + 320, y2: cy }, color: '#333', width: 2 })
      // Y axis
      shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx, y1: cy - 320, x2: cx, y2: cy + 320 }, color: '#333', width: 2 })
      // Tick marks + labels
      for (let i = -10; i <= 10; i++) {
        if (i === 0) continue
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx + i * step, y1: cy - 4, x2: cx + i * step, y2: cy + 4 }, color: '#666', width: 1 })
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx - 4, y1: cy - i * step, x2: cx + 4, y2: cy - i * step }, color: '#666', width: 1 })
        if (i % 2 === 0) {
          texts.push({ id: crypto.randomUUID(), text: String(i), x: cx + i * step - 5, y: cy + 8, fontSize: 10, color: '#666', fontFamily: 'sans-serif' })
          texts.push({ id: crypto.randomUUID(), text: String(i), x: cx + 8, y: cy - i * step - 5, fontSize: 10, color: '#666', fontFamily: 'sans-serif' })
        }
      }
      texts.push({ id: crypto.randomUUID(), text: 'x', x: cx + 330, y: cy + 5, fontSize: 14, color: '#333', fontFamily: 'serif' })
      texts.push({ id: crypto.randomUUID(), text: 'y', x: cx + 5, y: cy - 335, fontSize: 14, color: '#333', fontFamily: 'serif' })
      return { shapes, texts, gridType: 'blank' as const }
    },
  },
  {
    name: 'Числовая прямая',
    description: 'Горизонтальная ось (0..20)',
    generate: () => {
      const shapes: ShapeObject[] = []
      const texts: TextObject[] = []
      const y = 300, x0 = 50, step = 35
      shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: x0, y1: y, x2: x0 + 20 * step + 20, y2: y }, color: '#333', width: 2 })
      for (let i = 0; i <= 20; i++) {
        const x = x0 + i * step
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: x, y1: y - 6, x2: x, y2: y + 6 }, color: '#333', width: 1 })
        texts.push({ id: crypto.randomUUID(), text: String(i), x: x - 4, y: y + 10, fontSize: 12, color: '#333', fontFamily: 'sans-serif' })
      }
      return { shapes, texts, gridType: 'blank' as const }
    },
  },
  {
    name: 'Тригонометрический круг',
    description: 'Единичная окружность с углами',
    generate: () => {
      const shapes: ShapeObject[] = []
      const texts: TextObject[] = []
      const cx = 400, cy = 400, r = 150
      shapes.push({ id: crypto.randomUUID(), shapeType: 'circle', params: { cx, cy, radius: r }, color: '#1E88E5', width: 2 })
      shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx - 180, y1: cy, x2: cx + 180, y2: cy }, color: '#333', width: 1 })
      shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: cx, y1: cy - 180, x2: cx, y2: cy + 180 }, color: '#333', width: 1 })
      const angles = [
        { deg: 0, label: '0°', cos: '1', sin: '0' },
        { deg: 90, label: '90°', cos: '0', sin: '1' },
        { deg: 180, label: '180°', cos: '-1', sin: '0' },
        { deg: 270, label: '270°', cos: '0', sin: '-1' },
      ]
      for (const a of angles) {
        const rad = (a.deg * Math.PI) / 180
        const px = cx + r * Math.cos(rad)
        const py = cy - r * Math.sin(rad)
        texts.push({ id: crypto.randomUUID(), text: a.label, x: px + 5, y: py - 15, fontSize: 11, color: '#E53935', fontFamily: 'sans-serif' })
      }
      return { shapes, texts, gridType: 'blank' as const }
    },
  },
  {
    name: 'Таблица 4x4',
    description: 'Сетка для заполнения',
    generate: () => {
      const shapes: ShapeObject[] = []
      const x0 = 100, y0 = 200, cellW = 120, cellH = 40, cols = 4, rows = 4
      for (let c = 0; c <= cols; c++) {
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: x0 + c * cellW, y1: y0, x2: x0 + c * cellW, y2: y0 + rows * cellH }, color: '#333', width: 1 })
      }
      for (let r = 0; r <= rows; r++) {
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: x0, y1: y0 + r * cellH, x2: x0 + cols * cellW, y2: y0 + r * cellH }, color: '#333', width: 1 })
      }
      return { shapes, texts: [] }
    },
  },
  { name: 'Чистая клетка', description: 'Новая страница с сеткой', generate: () => ({ shapes: [], texts: [], gridType: 'grid' as const }) },
  { name: 'Чистая без клетки', description: 'Новая страница без сетки', generate: () => ({ shapes: [], texts: [], gridType: 'blank' as const }) },
  {
    name: 'Линованная',
    description: 'Горизонтальные линии (как тетрадь)',
    generate: () => {
      const shapes: ShapeObject[] = []
      for (let y = 60; y < 2900; y += 30) {
        shapes.push({ id: crypto.randomUUID(), shapeType: 'line', params: { x1: 20, y1: y, x2: 780, y2: y }, color: '#cbd5e1', width: 0.5 })
      }
      return { shapes, texts: [], gridType: 'blank' as const }
    },
  },
]

export function TemplatesModal({
  onApply,
  onCancel,
}: {
  onApply: (result: TemplateResult) => void
  onCancel: () => void
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="max-h-[80vh] w-[500px] overflow-y-auto rounded-lg p-6 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Шаблоны доски</h2>
        <div className="grid grid-cols-2 gap-3">
          {TEMPLATES.map(t => (
            <button
              key={t.name}
              className="rounded-lg border p-4 text-left transition-shadow hover:shadow-md hover:border-blue-400"
              style={{ borderColor: 'var(--border)' }}
              onClick={() => onApply(t.generate())}
            >
              <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{t.name}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.description}</div>
            </button>
          ))}
        </div>
        <button className="mt-4 w-full rounded py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }} onClick={onCancel}>
          Закрыть
        </button>
      </div>
    </div>
  )
}
