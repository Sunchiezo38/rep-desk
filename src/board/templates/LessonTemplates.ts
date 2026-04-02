import { BoardState } from '../BoardState'
import type { TextObject, LatexObject, ShapeObject, Page } from '../types'
import { safeParse } from '../../shared/safeParse'

export interface LessonTemplate {
  id: string
  name: string
  description: string
  icon: string
  pages: number
}

export const LESSON_TEMPLATES: LessonTemplate[] = [
  { id: 'blank', name: 'Пустой урок', description: 'Чистая доска', icon: '\u{1F4DD}', pages: 1 },
  { id: 'quadratic', name: 'Квадратные уравнения', description: 'Теория + примеры + самостоятельная', icon: '\u{1F4D0}', pages: 3 },
  { id: 'pythagorean', name: 'Теорема Пифагора', description: 'Теория + задачи + самостоятельная', icon: '\u{1F4CF}', pages: 3 },
  { id: 'trigonometry', name: 'Тригонометрия', description: 'Определения + формулы + задачи', icon: '\u{1F504}', pages: 3 },
  { id: 'derivative', name: 'Производная', description: 'Определение + правила + примеры', icon: '\u{1F4C8}', pages: 3 },
]

// ── helpers ──

function text(t: string, x: number, y: number, fontSize = 16, color = '#222'): TextObject {
  return { id: crypto.randomUUID(), text: t, x, y, fontSize, color, fontFamily: 'sans-serif' }
}

function latex(l: string, x: number, y: number): LatexObject {
  return { id: crypto.randomUUID(), latex: l, x, y }
}

function line(x1: number, y1: number, x2: number, y2: number, color = '#333', width = 2): ShapeObject {
  return { id: crypto.randomUUID(), shapeType: 'line', params: { x1, y1, x2, y2 }, color, width }
}

function emptyPage(pageNumber: number): Page {
  return {
    id: crypto.randomUUID(),
    pageNumber,
    gridType: 'dots',
    strokes: [],
    texts: [],
    latexObjects: [],
    shapes: [],
    graphs: [],
    annotations: [],
    images: [],
    voiceNotes: [],
    stickers: [],
    frames: [],
    gifs: [],
    notebooks: [],
    rulers: [],
    stickyNotes: [],
    connectors: [],
    flowchartBlocks: [],
    tables: [],
  }
}

// ── template builders ──

function buildQuadratic(): Page[] {
  // Page 1 — Теория
  const p1 = emptyPage(1)
  p1.texts.push(
    text('Квадратные уравнения', 1300, 100, 28),
    text('Три случая:', 1300, 520, 20),
    text('D > 0: два корня', 1300, 560, 16),
    text('D = 0: один корень', 1300, 590, 16),
    text('D < 0: нет корней', 1300, 620, 16),
  )
  p1.latexObjects.push(
    latex('ax^2 + bx + c = 0', 1300, 200),
    latex('D = b^2 - 4ac', 1300, 300),
    latex('x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}', 1250, 400),
  )

  // Page 2 — Примеры
  const p2 = emptyPage(2)
  p2.texts.push(text('Примеры', 1380, 100, 28))
  p2.latexObjects.push(
    latex('x^2 - 5x + 6 = 0', 1200, 200),
    latex('2x^2 + 3x - 2 = 0', 1200, 400),
    latex('x^2 + 4x + 4 = 0', 1200, 600),
  )

  // Page 3 — Самостоятельная
  const p3 = emptyPage(3)
  p3.texts.push(text('Реши самостоятельно', 1280, 100, 24))

  return [p1, p2, p3]
}

function buildPythagorean(): Page[] {
  // Page 1 — Теория
  const p1 = emptyPage(1)
  p1.texts.push(
    text('Теорема Пифагора', 1300, 100, 28),
    text('В прямоугольном треугольнике квадрат гипотенузы равен', 1100, 350, 16),
    text('сумме квадратов катетов.', 1100, 375, 16),
    text('a', 1230, 620, 16, '#E53935'),
    text('b', 1090, 510, 16, '#E53935'),
    text('c', 1250, 500, 16, '#1E88E5'),
  )
  p1.latexObjects.push(
    latex('a^2 + b^2 = c^2', 1300, 250),
  )
  // Right triangle
  const ax = 1120, ay = 600, bx = 1320, by = 600, cx2 = 1120, cy2 = 430
  p1.shapes.push(
    line(ax, ay, bx, by),           // bottom (a)
    line(ax, ay, cx2, cy2),          // left (b)
    line(cx2, cy2, bx, by, '#1E88E5'), // hypotenuse (c)
    // right-angle indicator
    line(ax, ay - 20, ax + 20, ay - 20, '#999', 1),
    line(ax + 20, ay - 20, ax + 20, ay, '#999', 1),
  )

  // Page 2 — Задачи
  const p2 = emptyPage(2)
  p2.texts.push(
    text('Задачи', 1380, 100, 28),
    text('1. Катеты прямоугольного треугольника равны 3 и 4. Найти гипотенузу.', 1100, 200, 16),
    text('2. Гипотенуза равна 13, один катет равен 5. Найти второй катет.', 1100, 350, 16),
    text('3. Лестница длиной 5 м приставлена к стене. Основание лестницы', 1100, 500, 16),
    text('   отстоит от стены на 3 м. На какой высоте лестница касается стены?', 1100, 525, 16),
  )

  // Page 3 — Самостоятельная
  const p3 = emptyPage(3)
  p3.texts.push(text('Реши самостоятельно', 1280, 100, 24))

  return [p1, p2, p3]
}

function buildTrigonometry(): Page[] {
  // Page 1 — Определения
  const p1 = emptyPage(1)
  p1.texts.push(text('Тригонометрия', 1300, 100, 28))
  p1.latexObjects.push(
    latex('\\sin \\alpha = \\frac{\\text{противолежащий катет}}{\\text{гипотенуза}}', 1100, 220),
    latex('\\cos \\alpha = \\frac{\\text{прилежащий катет}}{\\text{гипотенуза}}', 1100, 350),
    latex('\\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha} = \\frac{\\text{противолежащий катет}}{\\text{прилежащий катет}}', 1100, 480),
  )

  // Page 2 — Основные формулы
  const p2 = emptyPage(2)
  p2.texts.push(text('Основные формулы', 1280, 100, 28))
  p2.latexObjects.push(
    latex('\\sin^2 \\alpha + \\cos^2 \\alpha = 1', 1200, 220),
    latex('\\sin 2\\alpha = 2 \\sin \\alpha \\cos \\alpha', 1200, 340),
    latex('\\cos 2\\alpha = \\cos^2 \\alpha - \\sin^2 \\alpha', 1200, 460),
    latex('\\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}', 1200, 580),
  )

  // Page 3 — Задачи
  const p3 = emptyPage(3)
  p3.texts.push(text('Задачи', 1380, 100, 28))

  return [p1, p2, p3]
}

function buildDerivative(): Page[] {
  // Page 1 — Определение и правила
  const p1 = emptyPage(1)
  p1.texts.push(
    text('Производная', 1340, 100, 28),
    text('Определение:', 1200, 180, 20),
    text('Основные правила:', 1200, 380, 20),
  )
  p1.latexObjects.push(
    latex("f'(x) = \\lim_{\\Delta x \\to 0} \\frac{f(x + \\Delta x) - f(x)}{\\Delta x}", 1100, 240),
    latex("(f \\pm g)' = f' \\pm g'", 1100, 440),
    latex("(f \\cdot g)' = f'g + fg'", 1100, 530),
    latex("\\left(\\frac{f}{g}\\right)' = \\frac{f'g - fg'}{g^2}", 1100, 620),
  )

  // Page 2 — Таблица производных
  const p2 = emptyPage(2)
  p2.texts.push(text('Таблица производных', 1260, 100, 28))
  p2.latexObjects.push(
    latex("(x^n)' = n x^{n-1}", 1200, 200),
    latex("(\\sin x)' = \\cos x", 1200, 300),
    latex("(\\cos x)' = -\\sin x", 1200, 400),
    latex("(e^x)' = e^x", 1200, 500),
    latex("(\\ln x)' = \\frac{1}{x}", 1200, 600),
    latex("(\\tan x)' = \\frac{1}{\\cos^2 x}", 1200, 700),
  )

  // Page 3 — Примеры
  const p3 = emptyPage(3)
  p3.texts.push(text('Примеры', 1380, 100, 28))

  return [p1, p2, p3]
}

// ── main export ──

export function createLessonFromTemplate(templateId: string): BoardState {
  const board = new BoardState()

  if (templateId === 'blank') return board

  let pages: Page[]
  switch (templateId) {
    case 'quadratic':
      pages = buildQuadratic()
      break
    case 'pythagorean':
      pages = buildPythagorean()
      break
    case 'trigonometry':
      pages = buildTrigonometry()
      break
    case 'derivative':
      pages = buildDerivative()
      break
    default:
      return board
  }

  board.deserialize({ pages })
  return board
}

// ── custom template persistence ──

export function saveCustomTemplate(name: string, boardData: { pages: Page[] }): void {
  const templates = safeParse(localStorage.getItem('custom_templates'), [] as unknown[])
  templates.push({
    id: crypto.randomUUID(),
    name,
    data: boardData,
    createdAt: new Date().toISOString(),
  })
  localStorage.setItem('custom_templates', JSON.stringify(templates))
}

export function loadCustomTemplates(): { id: string; name: string; data: unknown; createdAt: string }[] {
  return safeParse(localStorage.getItem('custom_templates'), [] as { id: string; name: string; data: unknown; createdAt: string }[])
}
