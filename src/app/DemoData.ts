import type { Page } from '../board/types'

const DEMO_LESSON_ID = 'demo-quadratic-equations'

export function isDemoNeeded(): boolean {
  // First visit: no lessons in localStorage
  return !localStorage.getItem('repdesk_lessons') && !localStorage.getItem('onboarding_complete')
}

export function getDemoLessonId(): string {
  return DEMO_LESSON_ID
}

export function createDemoBoard(): { pages: Page[] } {
  return {
    pages: [
      {
        id: 'demo-page-1',
        pageNumber: 1,
        gridType: 'grid',
        strokes: [
          // Underline under title
          { id: 's1', points: [100, 75, 150, 75, 200, 75, 250, 75, 300, 75, 350, 75, 400, 75, 450, 75], color: '#3b82f6', width: 3, },
          // Arrow pointing to discriminant
          { id: 's2', points: [80, 240, 80, 260, 80, 280, 85, 290, 90, 295], color: '#ef4444', width: 2, },
          { id: 's3', points: [90, 295, 85, 285], color: '#ef4444', width: 2, },
          { id: 's4', points: [90, 295, 80, 290], color: '#ef4444', width: 2, },
        ],
        texts: [
          { id: 't1', text: 'Квадратные уравнения', x: 100, y: 40, fontSize: 28, color: '#1a1a1a', fontFamily: 'sans-serif' },
          { id: 't2', text: 'Общий вид:', x: 100, y: 100, fontSize: 16, color: '#666', fontFamily: 'sans-serif' },
          { id: 't3', text: 'Дискриминант:', x: 100, y: 200, fontSize: 16, color: '#666', fontFamily: 'sans-serif' },
          { id: 't4', text: 'Формула корней:', x: 100, y: 330, fontSize: 16, color: '#666', fontFamily: 'sans-serif' },
        ],
        latexObjects: [
          { id: 'l1', latex: 'ax^2 + bx + c = 0', x: 100, y: 130 },
          { id: 'l2', latex: 'D = b^2 - 4ac', x: 100, y: 240 },
          { id: 'l3', latex: 'x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}', x: 100, y: 370 },
        ],
        shapes: [
          // Box around the roots formula
          { id: 'sh1', shapeType: 'rect', params: { x: 85, y: 355, w: 320, h: 65 }, color: '#3b82f6', width: 2 },
        ],
        graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [],
      },
      {
        id: 'demo-page-2',
        pageNumber: 2,
        gridType: 'grid',
        strokes: [
          // Checkmark next to answer
          { id: 's5', points: [80, 420, 90, 430, 110, 400], color: '#22c55e', width: 3, },
        ],
        texts: [
          { id: 't5', text: 'Задача', x: 100, y: 40, fontSize: 28, color: '#1a1a1a', fontFamily: 'sans-serif' },
          { id: 't6', text: 'Решить уравнение:', x: 100, y: 90, fontSize: 16, color: '#666', fontFamily: 'sans-serif' },
          { id: 't7', text: 'Решение:', x: 100, y: 170, fontSize: 16, color: '#2563eb', fontFamily: 'sans-serif' },
          { id: 't8', text: 'Ответ:', x: 100, y: 380, fontSize: 16, color: '#16a34a', fontFamily: 'sans-serif' },
        ],
        latexObjects: [
          { id: 'l4', latex: '2x^2 - 5x + 3 = 0', x: 100, y: 110 },
          { id: 'l5', latex: 'D = (-5)^2 - 4 \\cdot 2 \\cdot 3 = 25 - 24 = 1', x: 120, y: 210 },
          { id: 'l6', latex: 'x_1 = \\frac{5 - 1}{4} = 1', x: 120, y: 280 },
          { id: 'l7', latex: 'x_2 = \\frac{5 + 1}{4} = \\frac{3}{2}', x: 120, y: 330 },
          { id: 'l8', latex: 'x_1 = 1, \\quad x_2 = 1.5', x: 120, y: 400 },
        ],
        shapes: [],
        graphs: [], annotations: [], images: [], voiceNotes: [], stickers: [], frames: [], gifs: [], notebooks: [], rulers: [], stickyNotes: [], connectors: [], flowchartBlocks: [], tables: [],
      },
    ],
  }
}

export function saveDemoToLocalStorage(): void {
  const board = createDemoBoard()
  localStorage.setItem(`board_${DEMO_LESSON_ID}`, JSON.stringify(board))

  // Create a lesson entry
  const lessons = [{
    id: DEMO_LESSON_ID,
    title: 'Демо: Квадратные уравнения',
    status: 'completed',
    inviteToken: 'demo1234',
    createdAt: new Date().toISOString(),
    startedAt: new Date().toISOString(),
    endedAt: new Date().toISOString(),
  }]
  localStorage.setItem('repdesk_lessons', JSON.stringify(lessons))
}
