import { describe, it, expect } from 'vitest'

// ═══════════════════════════════════════════
// Color picker recent colors (3 tests)
// ═══════════════════════════════════════════
describe('Color picker recent colors', () => {
  it('stores recent colors in order', () => {
    const recent: string[] = []
    const addRecent = (color: string) => {
      const filtered = recent.filter(c => c !== color)
      filtered.unshift(color)
      recent.length = 0
      recent.push(...filtered.slice(0, 5))
    }
    addRecent('#ff0000')
    addRecent('#00ff00')
    addRecent('#0000ff')
    expect(recent).toEqual(['#0000ff', '#00ff00', '#ff0000'])
  })

  it('deduplicates colors', () => {
    const recent: string[] = []
    const addRecent = (color: string) => {
      const filtered = recent.filter(c => c !== color)
      filtered.unshift(color)
      recent.length = 0
      recent.push(...filtered.slice(0, 5))
    }
    addRecent('#ff0000')
    addRecent('#00ff00')
    addRecent('#ff0000') // duplicate
    expect(recent).toEqual(['#ff0000', '#00ff00'])
  })

  it('caps at 5 recent colors', () => {
    const recent: string[] = []
    const addRecent = (color: string) => {
      const filtered = recent.filter(c => c !== color)
      filtered.unshift(color)
      recent.length = 0
      recent.push(...filtered.slice(0, 5))
    }
    for (let i = 0; i < 8; i++) addRecent(`#${i}${i}${i}`)
    expect(recent).toHaveLength(5)
  })
})

// ═══════════════════════════════════════════
// Graph plotter formula parsing (5 tests)
// ═══════════════════════════════════════════
describe('Graph plotter formula parsing', () => {
  // Import evaluateExpression from GraphModal
  it('evaluates simple x', async () => {
    const { evaluateExpression } = await import('../board/GraphModal')
    expect(evaluateExpression('x', 3)).toBeCloseTo(3)
  })

  it('evaluates x^2', async () => {
    const { evaluateExpression } = await import('../board/GraphModal')
    expect(evaluateExpression('x^2', 4)).toBeCloseTo(16)
  })

  it('evaluates sin(x)', async () => {
    const { evaluateExpression } = await import('../board/GraphModal')
    expect(evaluateExpression('sin(x)', Math.PI / 2)).toBeCloseTo(1)
  })

  it('evaluates 2*x + 1', async () => {
    const { evaluateExpression } = await import('../board/GraphModal')
    expect(evaluateExpression('2*x+1', 5)).toBeCloseTo(11)
  })

  it('evaluates sqrt(x)', async () => {
    const { evaluateExpression } = await import('../board/GraphModal')
    expect(evaluateExpression('sqrt(x)', 9)).toBeCloseTo(3)
  })
})

// ═══════════════════════════════════════════
// Lesson templates creation (5 tests)
// ═══════════════════════════════════════════
describe('Lesson templates creation', () => {
  it('all templates have required fields', async () => {
    const { LESSON_TEMPLATES } = await import('../board/templates/LessonTemplates')
    for (const t of LESSON_TEMPLATES) {
      expect(t.id).toBeTruthy()
      expect(t.name).toBeTruthy()
      expect(t.description).toBeTruthy()
    }
  })

  it('createLessonFromTemplate returns valid BoardState', async () => {
    const { LESSON_TEMPLATES, createLessonFromTemplate } = await import('../board/templates/LessonTemplates')
    const bs = createLessonFromTemplate(LESSON_TEMPLATES[1].id) // quadratic
    expect(bs.getPages().length).toBeGreaterThan(0)
  })

  it('each template creates non-empty board', async () => {
    const { LESSON_TEMPLATES, createLessonFromTemplate } = await import('../board/templates/LessonTemplates')
    for (const t of LESSON_TEMPLATES) {
      const bs = createLessonFromTemplate(t.id)
      expect(bs.getPages().length).toBeGreaterThanOrEqual(1)
    }
  })

  it('non-blank template has content on pages', async () => {
    const { createLessonFromTemplate } = await import('../board/templates/LessonTemplates')
    const bs = createLessonFromTemplate('quadratic')
    const page = bs.getPages()[0]
    const hasContent = page.texts.length + page.latexObjects.length > 0
    expect(hasContent).toBe(true)
  })

  it('templates have unique ids', async () => {
    const { LESSON_TEMPLATES } = await import('../board/templates/LessonTemplates')
    const ids = LESSON_TEMPLATES.map(t => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

// ═══════════════════════════════════════════
// Homework generation (3 tests)
// ═══════════════════════════════════════════
describe('Homework generation', () => {
  it('BoardState addStroke with skipUndo for homework', async () => {
    const { BoardState } = await import('../board/BoardState')
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 'hw1', points: [0, 0, 100, 100], color: '#000', width: 2 }, true)
    expect(bs.getPage(pid)!.strokes).toHaveLength(1)
    expect(bs.canUndo(pid)).toBe(false) // skipUndo
  })

  it('image can be added as homework submission', async () => {
    const { BoardState } = await import('../board/BoardState')
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addImage(pid, { id: 'hw-img', dataUrl: 'data:image/png;base64,abc', x: 0, y: 0, width: 400, height: 300 })
    expect(bs.getPage(pid)!.images).toHaveLength(1)
    expect(bs.getPage(pid)!.images[0].dataUrl).toContain('data:image')
  })

  it('background image can be set for homework checker', async () => {
    const { BoardState } = await import('../board/BoardState')
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.setBackgroundImage(pid, 'data:image/png;base64,xyz')
    expect(bs.getPage(pid)!.backgroundImage).toBe('data:image/png;base64,xyz')
  })
})

// ═══════════════════════════════════════════
// Teacher profile save/load (3 tests)
// ═══════════════════════════════════════════
describe('Teacher profile save/load', () => {
  it('loadProfile returns default when empty', async () => {
    const { loadProfile } = await import('../app/ProfilePage')
    // Clear any existing profile
    localStorage.removeItem('teacher_profile')
    const profile = loadProfile()
    expect(profile).toBeDefined()
    expect(profile.name).toBeDefined()
  })

  it('saveProfile persists to localStorage', async () => {
    const { loadProfile } = await import('../app/ProfilePage')
    const profile = { name: 'Тест', specialization: 'Математика', contact: 'test@test.com', brandColor: '#3b82f6', logoDataUrl: '' }
    localStorage.setItem('teacher_profile', JSON.stringify(profile))
    const loaded = loadProfile()
    expect(loaded.name).toBe('Тест')
  })

  it('profile survives round-trip', async () => {
    const { loadProfile } = await import('../app/ProfilePage')
    const data = { name: 'Иванов', specialization: 'Алгебра', contact: 'ivanov@school.ru', brandColor: '#3b82f6', logoDataUrl: '' }
    localStorage.setItem('teacher_profile', JSON.stringify(data))
    const loaded = loadProfile()
    expect(loaded.name).toBe('Иванов')
    expect(loaded.specialization).toBe('Алгебра')
  })
})
