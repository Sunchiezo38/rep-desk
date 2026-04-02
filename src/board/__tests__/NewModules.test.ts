import { describe, it, expect } from 'vitest'
import { createQuizQuestion, checkAnswer, getQuizStats, type QuizSession } from '../quiz/LiveQuiz'
import { createHintCard, nextHint, prevHint, isLastHint, generateHints } from '../ai/HintSystem'
import { reviewCard, createFlashCard, getDueCards } from '../ai/SpacedRepetition'
import { VoiceChat } from '../voice/VoiceChat'
import { ScreenShare } from '../voice/ScreenShare'
import { VideoExporter } from '../replay/VideoExporter'
import { collectFormulas, formulasToMarkdown, formulasToLatexSource } from '../../shared/FormulaCollector'
import { ACHIEVEMENTS, checkAchievements } from '../../shared/Achievements'

// ── Quiz ──
describe('LiveQuiz', () => {
  it('creates a quiz question', () => {
    const q = createQuizQuestion('number', 'What is 2+2?', '4')
    expect(q.id).toBeTruthy()
    expect(q.type).toBe('number')
    expect(q.correctAnswer).toBe('4')
    expect(q.timeLimit).toBe(60)
  })

  it('checks numeric answer correctly', () => {
    const q = createQuizQuestion('number', 'D=?', '1')
    expect(checkAnswer(q, '1')).toBe(true)
    expect(checkAnswer(q, '1.0')).toBe(true)
    expect(checkAnswer(q, '2')).toBe(false)
  })

  it('checks choice answer', () => {
    const q = createQuizQuestion('choice', 'Pick', 'B', { choices: ['A', 'B', 'C', 'D'] })
    expect(checkAnswer(q, 'B')).toBe(true)
    expect(checkAnswer(q, 'b')).toBe(true)
    expect(checkAnswer(q, 'A')).toBe(false)
  })

  it('calculates quiz stats', () => {
    const session: QuizSession = {
      id: '1', lessonId: 'l1', questions: [], startedAt: 0,
      answers: [
        { questionId: 'q1', studentName: 'A', answer: '1', correct: true, timeMs: 1000 },
        { questionId: 'q2', studentName: 'A', answer: '2', correct: false, timeMs: 2000 },
        { questionId: 'q3', studentName: 'A', answer: '3', correct: true, timeMs: 1500 },
      ],
    }
    const stats = getQuizStats([session])
    expect(stats.total).toBe(3)
    expect(stats.correct).toBe(2)
    expect(stats.accuracy).toBe(67)
  })

  it('handles empty quiz stats', () => {
    expect(getQuizStats([]).accuracy).toBe(0)
  })
})

// ── Hint System ──
describe('HintSystem', () => {
  it('creates hint card', () => {
    const card = createHintCard('task1', 'Алгебра', ['Hint 1', 'Hint 2', 'Hint 3'], 100, 200)
    expect(card.hints.length).toBe(3)
    expect(card.currentHint).toBe(0)
  })

  it('navigates hints forward and backward', () => {
    let card = createHintCard('t1', 'math', ['A', 'B', 'C'], 0, 0)
    expect(card.currentHint).toBe(0)
    card = nextHint(card)
    expect(card.currentHint).toBe(1)
    card = nextHint(card)
    expect(card.currentHint).toBe(2)
    expect(isLastHint(card)).toBe(true)
    card = nextHint(card) // should not go beyond
    expect(card.currentHint).toBe(2)
    card = prevHint(card)
    expect(card.currentHint).toBe(1)
  })

  it('generates topic-specific hints', () => {
    const hints = generateHints('Квадратные уравнения', 3)
    expect(hints.length).toBe(3)
    expect(hints[0]).toContain('a')
  })

  it('generates generic hints for unknown topic', () => {
    const hints = generateHints('Unknown Topic', 1)
    expect(hints.length).toBe(3)
  })
})

// ── Spaced Repetition ──
describe('SpacedRepetition', () => {
  it('creates a flash card with correct defaults', () => {
    const card = createFlashCard('x^2', 'Algebra')
    expect(card.easeFactor).toBe(2.5)
    expect(card.repetitions).toBe(0)
    expect(card.interval).toBe(0)
  })

  it('SM-2: correct answer increases interval', () => {
    let card = createFlashCard('x^2', 'Algebra')
    card = reviewCard(card, 4) // good
    expect(card.interval).toBe(1)
    expect(card.repetitions).toBe(1)
    card = reviewCard(card, 4)
    expect(card.interval).toBe(6)
    expect(card.repetitions).toBe(2)
    card = reviewCard(card, 4)
    expect(card.interval).toBeGreaterThan(6)
  })

  it('SM-2: incorrect answer resets', () => {
    let card = createFlashCard('sin x', 'Trig')
    card = reviewCard(card, 4)
    card = reviewCard(card, 4)
    expect(card.repetitions).toBe(2)
    card = reviewCard(card, 1) // fail
    expect(card.repetitions).toBe(0)
    expect(card.interval).toBe(1)
  })

  it('SM-2: ease factor stays above 1.3', () => {
    let card = createFlashCard('e^x', 'Analysis')
    for (let i = 0; i < 10; i++) card = reviewCard(card, 0)
    expect(card.easeFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('getDueCards returns overdue cards sorted', () => {
    const c1 = { ...createFlashCard('a', 't'), nextReview: Date.now() - 1000 }
    const c2 = { ...createFlashCard('b', 't'), nextReview: Date.now() + 100000 }
    const c3 = { ...createFlashCard('c', 't'), nextReview: Date.now() - 5000 }
    const due = getDueCards([c1, c2, c3])
    expect(due.length).toBe(2)
    expect(due[0].formula).toBe('c') // older due first
  })
})

// ── VoiceChat ──
describe('VoiceChat', () => {
  it('class exists and has required methods', () => {
    expect(VoiceChat).toBeDefined()
    expect(typeof VoiceChat.prototype.start).toBe('function')
    expect(typeof VoiceChat.prototype.toggleMute).toBe('function')
    expect(typeof VoiceChat.prototype.disconnect).toBe('function')
  })
})

// ── ScreenShare ──
describe('ScreenShare', () => {
  it('class exists and has required methods', () => {
    expect(ScreenShare).toBeDefined()
    const ss = new ScreenShare()
    expect(typeof ss.start).toBe('function')
    expect(typeof ss.stop).toBe('function')
    expect(ss.isSharing).toBe(false)
  })
})

// ── VideoExporter ──
describe('VideoExporter', () => {
  it('class exists with static methods', () => {
    expect(VideoExporter).toBeDefined()
    expect(typeof VideoExporter.exportVideo).toBe('function')
    expect(typeof VideoExporter.download).toBe('function')
  })
})

// ── FormulaCollector ──
describe('FormulaCollector', () => {
  it('collects formulas from mock board', () => {
    const mockBoard = {
      getPages: () => [
        { pageNumber: 1, latexObjects: [{ latex: 'x^2', x: 10, y: 20 }] },
        { pageNumber: 2, latexObjects: [{ latex: 'e^x', x: 30, y: 40 }, { latex: '\\pi', x: 50, y: 60 }] },
      ],
    }
    const formulas = collectFormulas(mockBoard as never)
    expect(formulas.length).toBe(3)
    expect(formulas[0].pageNumber).toBe(1)
  })

  it('generates markdown', () => {
    const formulas = [
      { latex: 'x^2', pageNumber: 1, x: 0, y: 0 },
      { latex: 'y=mx+b', pageNumber: 2, x: 0, y: 0 },
    ]
    const md = formulasToMarkdown(formulas)
    expect(md).toContain('Страница 1')
    expect(md).toContain('$$x^2$$')
  })

  it('generates LaTeX source', () => {
    const formulas = [
      { latex: 'a^2+b^2=c^2', pageNumber: 1, x: 0, y: 0 },
    ]
    expect(formulasToLatexSource(formulas)).toBe('a^2+b^2=c^2')
  })
})

// ── Achievements ──
describe('Achievements v2', () => {
  it('has 15 achievements', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(20)
  })

  it('checks achievements based on stats', () => {
    const unlocked = checkAchievements({
      totalLessons: 1, totalStrokes: 10, totalTexts: 5, totalFormulas: 2,
      totalQuizCorrect: 0, totalQuizTotal: 0, toolsUsed: 3, pagesInLesson: 2,
      maxLessonMinutes: 20, consecutiveLessons: 1, consecutiveQuizCorrect: 0,
      totalGeneratedTasks: 0, shapesInLesson: 0, colorsInLesson: 3,
      lateNightLessons: 0, earlyMorningLessons: 0, insightsOpened: 0, darkThemeDays: 0, languageSwitched: false,
      distinctToolsUsed: 3, viewportWidth: 1920, lessonsThisWeek: 1, perfectStreakTasks: 0,
    })
    expect(unlocked.some(a => a.id === 'first_lesson')).toBe(true)
  })
})
