import type { BoardState } from '../BoardState'

export interface LessonQualityScore {
  total: number
  completeness: number
  structure: number
  engagement: number
  details: {
    hasText: boolean
    hasFormulas: boolean
    hasShapes: boolean
    hasImages: boolean
    multiplePages: boolean
    hasAnnotations: boolean
    hasFrames: boolean
    textCount: number
    formulaCount: number
    shapeCount: number
    strokeCount: number
    pageCount: number
  }
}

export function analyzeLessonQuality(boardState: BoardState): LessonQualityScore {
  const pages = boardState.getPages()
  const pageCount = pages.length

  let totalStrokes = 0
  let totalTexts = 0
  let totalLatex = 0
  let totalShapes = 0
  let totalImages = 0
  let totalAnnotations = 0
  let totalFrames = 0
  let totalGraphs = 0
  let totalTables = 0
  let totalStickyNotes = 0
  let pagesWithContent = 0

  for (const page of pages) {
    totalStrokes += page.strokes.length
    totalTexts += page.texts.length
    totalLatex += page.latexObjects.length
    totalShapes += page.shapes.length
    totalImages += page.images.length
    totalAnnotations += page.annotations.length
    totalFrames += page.frames.length
    totalGraphs += page.graphs.length
    totalTables += page.tables.length
    totalStickyNotes += page.stickyNotes.length

    const hasContent = page.strokes.length > 0 || page.texts.length > 0 ||
      page.latexObjects.length > 0 || page.shapes.length > 0
    if (hasContent) pagesWithContent++
  }

  // Completeness (0-100): how much content is on the board
  let completeness = 0
  if (totalStrokes > 0) completeness += 15
  if (totalStrokes > 10) completeness += 10
  if (totalTexts > 0) completeness += 15
  if (totalTexts > 3) completeness += 5
  if (totalLatex > 0) completeness += 15
  if (totalLatex > 2) completeness += 5
  if (totalShapes > 0) completeness += 10
  if (totalImages > 0) completeness += 5
  if (totalGraphs > 0) completeness += 10
  if (totalTables > 0) completeness += 5
  if (pagesWithContent > 1) completeness += 5
  completeness = Math.min(100, completeness)

  // Structure (0-100): organization and variety
  let structure = 0
  const contentTypes = [totalStrokes > 0, totalTexts > 0, totalLatex > 0, totalShapes > 0, totalImages > 0, totalGraphs > 0].filter(Boolean).length
  structure += contentTypes * 12 // up to 72 for variety
  if (totalFrames > 0) structure += 10 // using frames for organization
  if (totalAnnotations > 0) structure += 8 // using annotations
  if (pageCount > 1 && pagesWithContent === pageCount) structure += 10 // all pages used
  structure = Math.min(100, structure)

  // Engagement (0-100): interactive/visual elements
  let engagement = 0
  if (totalImages > 0) engagement += 15
  if (totalGraphs > 0) engagement += 20
  if (totalAnnotations > 0) engagement += 15
  if (totalStickyNotes > 0) engagement += 10
  if (totalTables > 0) engagement += 10
  if (totalLatex > 0) engagement += 15
  if (totalStrokes > 20) engagement += 15 // lots of drawing = active teaching
  engagement = Math.min(100, engagement)

  const total = Math.round(completeness * 0.4 + structure * 0.3 + engagement * 0.3)

  return {
    total,
    completeness,
    structure,
    engagement,
    details: {
      hasText: totalTexts > 0,
      hasFormulas: totalLatex > 0,
      hasShapes: totalShapes > 0,
      hasImages: totalImages > 0,
      multiplePages: pageCount > 1,
      hasAnnotations: totalAnnotations > 0,
      hasFrames: totalFrames > 0,
      textCount: totalTexts,
      formulaCount: totalLatex,
      shapeCount: totalShapes,
      strokeCount: totalStrokes,
      pageCount,
    },
  }
}

export function getScoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: 'Отлично', color: '#16a34a' }
  if (score >= 60) return { label: 'Хорошо', color: '#2563eb' }
  if (score >= 40) return { label: 'Нормально', color: '#d97706' }
  return { label: 'Нужна доработка', color: '#dc2626' }
}
