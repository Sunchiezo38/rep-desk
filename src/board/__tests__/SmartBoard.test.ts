import { describe, it, expect } from 'vitest'
import { BoardAnalyzer, generateSmartConspectus } from '../ai/BoardAnalyzer'
import { generateHomeworkFromAnalysis, homeworkToMarkdown, homeworkToHTML } from '../ai/HomeworkGenerator'
import { addNotification, getNotifications, getUnreadCount, markAsRead, clearAll } from '../../shared/NotificationSystem'
import { BoardState } from '../BoardState'

// ── BoardAnalyzer ──
describe('BoardAnalyzer', () => {
  it('analyzes empty board', () => {
    const board = new BoardState()
    const analyzer = new BoardAnalyzer()
    const result = analyzer.analyze(board)
    expect(result.totalPages).toBe(1)
    expect(result.totalStrokes).toBe(0)
    expect(result.complexity).toBe('basic')
  })

  it('detects quadratic equations topic', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addText(page.id, { id: '1', text: 'Квадратные уравнения', x: 0, y: 0, fontSize: 24, color: '#000', fontFamily: 'sans-serif' })
    board.addLatex(page.id, { id: '2', latex: 'x^2 - 5x + 6 = 0', x: 0, y: 100 })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.topics).toContain('Квадратные уравнения')
  })

  it('detects trigonometry topic from formulas', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addLatex(page.id, { id: '1', latex: '\\sin \\alpha + \\cos \\beta', x: 0, y: 0 })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.topics).toContain('Тригонометрия')
  })

  it('estimates complexity as advanced for integrals', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addLatex(page.id, { id: '1', latex: '\\int_0^1 x^2 dx', x: 0, y: 0 })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.complexity).toBe('advanced')
  })

  it('estimates complexity as medium for fractions', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addLatex(page.id, { id: '1', latex: '\\frac{a+b}{c}', x: 0, y: 0 })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.complexity).toBe('medium')
  })

  it('estimates grade 10-11 for derivatives', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addText(page.id, { id: '1', text: 'Производные', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans-serif' })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.estimatedGrade).toBe('10-11 класс')
  })

  it('estimates grade 5-7 for fractions', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addText(page.id, { id: '1', text: 'Дроби обыкновенные', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans-serif' })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.estimatedGrade).toBe('5-7 класс')
  })

  it('counts strokes and formulas correctly', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addStroke(page.id, { id: 's1', points: [0, 0, 10, 10], color: '#000', width: 2 })
    board.addStroke(page.id, { id: 's2', points: [20, 20, 30, 30], color: '#f00', width: 2 })
    board.addLatex(page.id, { id: 'l1', latex: 'E=mc^2', x: 0, y: 0 })
    const result = new BoardAnalyzer().analyze(board)
    expect(result.totalStrokes).toBe(2)
    expect(result.totalFormulas).toBe(1)
  })
})

// ── Smart Conspectus ──
describe('generateSmartConspectus', () => {
  it('generates markdown with title and date', () => {
    const board = new BoardState()
    const page = board.getPages()[0]
    board.addText(page.id, { id: '1', text: 'Hello', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans-serif' })
    const md = generateSmartConspectus(board, 'Test Lesson', 'Учитель')
    expect(md).toContain('# Test Lesson')
    expect(md).toContain('**Преподаватель:** Учитель')
    expect(md).toContain('Hello')
  })
})

// ── HomeworkGenerator ──
describe('HomeworkGenerator', () => {
  it('generates homework from analysis with topics', () => {
    const analysis = {
      totalPages: 1, totalStrokes: 0, totalTexts: 1, totalFormulas: 1,
      topics: ['Квадратные уравнения'], formulas: ['x^2'], textContent: ['Тест'],
      complexity: 'medium' as const, estimatedGrade: '8-9 класс', hasHomework: false, homeworkItems: [],
    }
    const hw = generateHomeworkFromAnalysis(analysis, 2, 5)
    expect(hw.problems.length).toBe(5)
    expect(hw.title).toContain('Квадратные уравнения')
  })

  it('generates fallback homework when no topic matched', () => {
    const analysis = {
      totalPages: 1, totalStrokes: 0, totalTexts: 0, totalFormulas: 0,
      topics: ['Общая математика'], formulas: [], textContent: [],
      complexity: 'basic' as const, estimatedGrade: '5-6 класс', hasHomework: false, homeworkItems: [],
    }
    const hw = generateHomeworkFromAnalysis(analysis, 1, 3)
    expect(hw.problems.length).toBe(3)
  })

  it('generates valid markdown', () => {
    const analysis = {
      totalPages: 1, totalStrokes: 0, totalTexts: 0, totalFormulas: 0,
      topics: ['Линейные уравнения'], formulas: [], textContent: [],
      complexity: 'basic' as const, estimatedGrade: '5-7 класс', hasHomework: false, homeworkItems: [],
    }
    const hw = generateHomeworkFromAnalysis(analysis, 2, 3)
    const md = homeworkToMarkdown(hw)
    expect(md).toContain('Домашнее задание')
    expect(md).toContain('Ответы')
  })

  it('generates valid HTML', () => {
    const analysis = {
      totalPages: 1, totalStrokes: 0, totalTexts: 0, totalFormulas: 0,
      topics: ['Дроби'], formulas: [], textContent: [],
      complexity: 'basic' as const, estimatedGrade: '5-7 класс', hasHomework: false, homeworkItems: [],
    }
    const hw = generateHomeworkFromAnalysis(analysis, 1, 2)
    const html = homeworkToHTML(hw, 'Иван', 'Учитель')
    expect(html).toContain('Иван')
    expect(html).toContain('Учитель')
    expect(html).toContain('Ответы')
  })
})

// ── Notification System ──
describe('NotificationSystem', () => {
  it('adds and retrieves notifications', () => {
    clearAll()
    addNotification('lesson_start', 'Урок начат')
    addNotification('student_joined', 'Иван подключился')
    expect(getNotifications().length).toBe(2)
    expect(getUnreadCount()).toBe(2)
  })

  it('marks as read', () => {
    clearAll()
    const n = addNotification('auto_save', 'Сохранено')
    expect(getUnreadCount()).toBe(1)
    markAsRead(n.id)
    expect(getUnreadCount()).toBe(0)
  })

  it('clears all', () => {
    addNotification('lesson_end', 'Урок завершён')
    clearAll()
    expect(getNotifications().length).toBe(0)
  })
})
