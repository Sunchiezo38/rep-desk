import type { Page } from '../board/types'

const DEMO_LESSON_ID = 'demo-welcome'

export function isDemoNeeded(): boolean {
  return !localStorage.getItem('repdesk_lessons') && !localStorage.getItem('onboarding_complete')
}

export function getDemoLessonId(): string {
  return DEMO_LESSON_ID
}

export function createDemoBoard(): { pages: Page[] } {
  return {
    pages: [
      // Page 1: Welcome + 3 LaTeX formulas + frame
      {
        id: 'demo-page-1',
        pageNumber: 1,
        gridType: 'grid',
        strokes: [
          { id: 's1', points: [100, 75, 200, 75, 300, 75, 400, 75, 500, 75], color: '#3b82f6', width: 3 },
        ],
        texts: [
          { id: 't1', text: 'Добро пожаловать в Rep Desk!', x: 100, y: 40, fontSize: 28, color: '#1a1a1a', fontFamily: 'sans-serif', fontWeight: 'bold' },
          { id: 't2', text: 'Интерактивная доска для репетитора', x: 100, y: 95, fontSize: 16, color: '#64748b', fontFamily: 'sans-serif' },
          { id: 't3', text: 'Примеры формул:', x: 100, y: 150, fontSize: 18, color: '#1e40af', fontFamily: 'sans-serif', fontWeight: 'bold' },
        ],
        latexObjects: [
          { id: 'l1', latex: 'E = mc^2', x: 120, y: 190 },
          { id: 'l2', latex: '\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}', x: 120, y: 260 },
          { id: 'l3', latex: 'a^2 + b^2 = c^2', x: 120, y: 340 },
        ],
        shapes: [
          { id: 'sh1', shapeType: 'rect', params: { x: 85, y: 175, w: 450, h: 230 }, color: '#3b82f6', width: 2, lineDash: [8, 4] },
        ],
        graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [],
      },
      // Page 2: Tools & hotkeys
      {
        id: 'demo-page-2',
        pageNumber: 2,
        gridType: 'grid',
        strokes: [],
        texts: [
          { id: 't4', text: 'Инструменты и горячие клавиши', x: 100, y: 40, fontSize: 24, color: '#1a1a1a', fontFamily: 'sans-serif', fontWeight: 'bold' },
          { id: 't5', text: 'B — Карандаш', x: 120, y: 100, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't6', text: 'H — Маркер', x: 120, y: 130, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't7', text: 'E — Ластик', x: 120, y: 160, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't8', text: 'T — Текст', x: 120, y: 190, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't9', text: 'F — Формула LaTeX', x: 120, y: 220, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't10', text: 'V — Указатель', x: 120, y: 250, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't11', text: 'Space — Перемещение', x: 120, y: 280, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't12', text: 'Ctrl+Z — Отменить', x: 120, y: 310, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't13', text: 'Ctrl+S — Сохранить', x: 120, y: 340, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't14', text: 'N — Новая страница', x: 120, y: 370, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't15', text: '? — Все горячие клавиши', x: 120, y: 400, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
          { id: 't16', text: 'Ctrl+K — Палитра команд', x: 120, y: 430, fontSize: 16, color: '#334155', fontFamily: 'monospace' },
        ],
        latexObjects: [],
        shapes: [],
        graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [],
      },
      // Page 3: Empty grid (practice)
      {
        id: 'demo-page-3',
        pageNumber: 3,
        gridType: 'grid',
        strokes: [],
        texts: [
          { id: 't17', text: 'Попробуйте сами!', x: 100, y: 40, fontSize: 20, color: '#94a3b8', fontFamily: 'sans-serif' },
        ],
        latexObjects: [],
        shapes: [],
        graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [],
      },
    ],
  }
}

export function saveDemoToLocalStorage(): void {
  const board = createDemoBoard()
  localStorage.setItem(`board_${DEMO_LESSON_ID}`, JSON.stringify(board))

  const lessons = [{
    id: DEMO_LESSON_ID,
    title: 'Демо: Добро пожаловать',
    status: 'active',
    inviteToken: 'demo1234',
    createdAt: new Date().toISOString(),
    startedAt: new Date().toISOString(),
  }]
  localStorage.setItem('repdesk_lessons', JSON.stringify(lessons))
}
