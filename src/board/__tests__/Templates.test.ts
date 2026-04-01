import { describe, it, expect } from 'vitest'
import { ADVANCED_TEMPLATES } from '../templates/AdvancedTemplates'
import { LESSON_TEMPLATES, createLessonFromTemplate } from '../templates/LessonTemplates'

describe('Advanced Templates', () => {
  for (const template of ADVANCED_TEMPLATES) {
    it(`${template.name} generates non-empty data`, () => {
      const data = template.generate()
      const hasContent = data.shapes.length > 0 || data.texts.length > 0
      expect(hasContent).toBe(true)
    })
  }
})

describe('Lesson Templates', () => {
  it('has at least 5 templates', () => {
    expect(LESSON_TEMPLATES.length).toBeGreaterThanOrEqual(5)
  })

  for (const template of LESSON_TEMPLATES) {
    it(`${template.name} creates valid BoardState`, () => {
      const board = createLessonFromTemplate(template.id)
      expect(board.getPages().length).toBeGreaterThanOrEqual(1)
      if (template.id !== 'blank') {
        const page1 = board.getPages()[0]
        const hasContent = page1.texts.length > 0 || page1.latexObjects.length > 0
        expect(hasContent).toBe(true)
      }
    })
  }
})
