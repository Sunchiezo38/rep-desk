import type { BoardState } from '../BoardState'

export interface BoardAnalysis {
  totalPages: number
  totalStrokes: number
  totalTexts: number
  totalFormulas: number
  topics: string[]
  formulas: string[]
  textContent: string[]
  complexity: 'basic' | 'medium' | 'advanced'
  estimatedGrade: string
  hasHomework: boolean
  homeworkItems: string[]
}

export class BoardAnalyzer {
  analyze(boardState: BoardState): BoardAnalysis {
    const pages = boardState.getPages()
    const analysis: BoardAnalysis = {
      totalPages: pages.length,
      totalStrokes: 0,
      totalTexts: 0,
      totalFormulas: 0,
      topics: [],
      formulas: [],
      textContent: [],
      complexity: 'basic',
      estimatedGrade: '5-6 класс',
      hasHomework: false,
      homeworkItems: [],
    }

    for (const page of pages) {
      analysis.totalStrokes += page.strokes?.length || 0
      analysis.totalTexts += page.texts?.length || 0
      analysis.totalFormulas += page.latexObjects?.length || 0

      for (const t of page.texts || []) {
        analysis.textContent.push(t.text)
      }
      for (const l of page.latexObjects || []) {
        analysis.formulas.push(l.latex)
      }
    }

    analysis.topics = this.detectTopics(analysis.textContent, analysis.formulas)
    analysis.complexity = this.estimateComplexity(analysis.formulas)
    analysis.estimatedGrade = this.estimateGrade(analysis.topics, analysis.formulas)

    // Detect homework tasks
    const homeworkKeywords = ['задача', 'задание', 'реши', 'найди', 'вычисли', 'докажи', 'упрости', 'разложи', 'построй', 'самостоятельн']
    const homeworkItems: string[] = []
    for (const text of analysis.textContent) {
      const lower = text.toLowerCase()
      if (homeworkKeywords.some(kw => lower.includes(kw))) {
        homeworkItems.push(text)
      }
    }
    analysis.hasHomework = homeworkItems.length > 0
    analysis.homeworkItems = homeworkItems

    return analysis
  }

  private detectTopics(texts: string[], formulas: string[]): string[] {
    const all = [...texts, ...formulas].join(' ').toLowerCase()
    const topics: string[] = []

    const topicKeywords: Record<string, string[]> = {
      'Квадратные уравнения': ['квадрат', 'дискриминант', 'x^2', 'ax^2', 'b^2-4ac'],
      'Линейные уравнения': ['линейн', 'ax+b', 'kx+b'],
      'Системы уравнений': ['систем', 'begin{cases}', 'подстановк', 'сложени'],
      'Тригонометрия': ['sin', 'cos', 'tan', 'ctg', 'тригонометр'],
      'Производные': ['производн', "f'(x)", 'касательн', 'дифференц'],
      'Интегралы': ['интеграл', '\\int', 'первообразн'],
      'Геометрия': ['площадь', 'периметр', 'треугольник', 'окружность', 'пифагор'],
      'Степени и корни': ['степен', '\\sqrt', 'корень', 'корн'],
      'Логарифмы': ['log', 'ln', 'логарифм'],
      'Проценты': ['процент', '%'],
      'Дроби': ['дроб', '\\frac', 'числител', 'знаменател'],
      'Неравенства': ['неравенств', '\\leq', '\\geq'],
      'Прогрессии': ['прогресс', 'арифметич', 'геометрич'],
      'Формулы сокращённого умножения': ['сокращён', '(a+b)^2', '(a-b)^2', 'a^2-b^2'],
      'Векторы': ['вектор', '\\vec', 'скалярн'],
    }

    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      if (keywords.some(kw => all.includes(kw))) {
        topics.push(topic)
      }
    }

    return topics.length > 0 ? topics : ['Общая математика']
  }

  private estimateComplexity(formulas: string[]): 'basic' | 'medium' | 'advanced' {
    const advanced = ['\\int', '\\lim', '\\sum', 'pmatrix', '\\partial']
    const medium = ['\\frac', '\\sqrt', 'x^2', 'sin', 'cos', 'log']

    if (formulas.some(f => advanced.some(a => f.includes(a)))) return 'advanced'
    if (formulas.some(f => medium.some(m => f.includes(m)))) return 'medium'
    return 'basic'
  }

  private estimateGrade(topics: string[], _formulas: string[]): string {
    if (topics.some(t => ['Интегралы', 'Производные', 'Векторы'].includes(t))) return '10-11 класс'
    if (topics.some(t => ['Тригонометрия', 'Логарифмы', 'Прогрессии'].includes(t))) return '9-10 класс'
    if (topics.some(t => ['Квадратные уравнения', 'Системы уравнений', 'Неравенства'].includes(t))) return '8-9 класс'
    if (topics.some(t => ['Степени и корни', 'Формулы сокращённого умножения'].includes(t))) return '7-8 класс'
    if (topics.some(t => ['Дроби', 'Проценты', 'Линейные уравнения'].includes(t))) return '5-7 класс'
    return '5-6 класс'
  }
}

// ── Smart Conspectus v3 ──

export function generateSmartConspectus(boardState: BoardState, lessonTitle: string, teacherName?: string): string {
  const analyzer = new BoardAnalyzer()
  const analysis = analyzer.analyze(boardState)

  const complexityRu = analysis.complexity === 'basic' ? 'Базовая' : analysis.complexity === 'medium' ? 'Средняя' : 'Продвинутая'

  let md = `# ${lessonTitle || analysis.topics[0] || 'Конспект урока'}\n\n`
  if (teacherName) md += `**Преподаватель:** ${teacherName}\n`
  md += `**Дата:** ${new Date().toLocaleDateString('ru')}\n`
  md += `**Уровень:** ${analysis.estimatedGrade}\n`
  md += `**Сложность:** ${complexityRu}\n\n`
  md += `---\n\n`

  const pages = boardState.getPages()
  for (const page of pages) {
    const items = [
      ...(page.texts || []).map(t => ({ y: t.y, type: 'text' as const, content: t.text, fontSize: t.fontSize || 20 })),
      ...(page.latexObjects || []).map(l => ({ y: l.y, type: 'formula' as const, content: l.latex, fontSize: 0 })),
    ].sort((a, b) => a.y - b.y)

    if (items.length === 0) continue

    md += `## Страница ${page.pageNumber}\n\n`
    for (const item of items) {
      if (item.type === 'formula') {
        md += `$$${item.content}$$\n\n`
      } else if (item.fontSize >= 24) {
        md += `### ${item.content}\n\n`
      } else {
        md += `${item.content}\n\n`
      }
    }
  }

  if (analysis.formulas.length > 0) {
    const unique = [...new Set(analysis.formulas)]
    md += `## Ключевые формулы\n\n`
    unique.forEach(f => { md += `- $${f}$\n` })
    md += '\n'
  }

  // Shapes/diagrams section
  const totalShapes = pages.reduce((s, p) => s + (p.shapes?.length || 0), 0)
  const totalArrows = pages.reduce((s, p) => s + (p.shapes?.filter(sh => sh.shapeType === 'arrow').length || 0), 0)
  const totalConnectors = pages.reduce((s, p) => s + (p.connectors?.length || 0), 0)
  if (totalShapes > 3) {
    md += `## Чертежи и схемы\n\n`
    md += `На доске использовано **${totalShapes}** фигур`
    if (totalArrows > 0) md += `, **${totalArrows}** стрелок`
    if (totalConnectors > 0) md += `, **${totalConnectors}** соединений`
    md += `.\n\n`
  }

  if (analysis.topics.length > 0 && analysis.topics[0] !== 'Общая математика') {
    md += `## Темы урока\n\n`
    analysis.topics.forEach(t => { md += `- ${t}\n` })
    md += '\n'
  }

  md += `---\n\n*Конспект сгенерирован автоматически — Rep Desk*\n`
  return md
}

// ── Lesson Quality Assessment ──

export interface LessonQuality {
  score: number          // 0-100
  completeness: number   // 0-33 (theory + examples + practice)
  structure: number      // 0-33 (titles + formulas + explanations)
  engagement: number     // 0-34 (annotations + exercises + quiz)
  recommendations: string[]
}

export function assessLessonQuality(boardState: BoardState): LessonQuality {
  const pages = boardState.getPages()
  let completeness = 0
  let structure = 0
  let engagement = 0
  const recommendations: string[] = []

  // Completeness: theory (large text), examples (formulas), practice (empty pages with title)
  const hasTheory = pages.some(p => p.texts.some(t => t.fontSize >= 24))
  const hasExamples = pages.some(p => p.latexObjects.length >= 2)
  const hasPractice = pages.length >= 3
  if (hasTheory) completeness += 11
  if (hasExamples) completeness += 11
  if (hasPractice) completeness += 11
  if (!hasTheory) recommendations.push('Добавьте заголовок темы (крупный текст)')
  if (!hasExamples) recommendations.push('Добавьте примеры с формулами')
  if (!hasPractice) recommendations.push('Добавьте страницу для самостоятельной работы')

  // Structure: headings, formulas, body text
  const totalTexts = pages.reduce((s, p) => s + p.texts.length, 0)
  const totalFormulas = pages.reduce((s, p) => s + p.latexObjects.length, 0)
  const hasHeadings = pages.some(p => p.texts.some(t => t.fontSize >= 24))
  if (hasHeadings) structure += 11
  if (totalTexts >= 3) structure += 11
  if (totalFormulas >= 2) structure += 11
  if (totalTexts < 3) recommendations.push('Добавьте больше текстовых пояснений')
  if (totalFormulas < 2) recommendations.push('Используйте LaTeX для ключевых формул')

  // Engagement: annotations, shapes (for visual), variety
  const totalAnnotations = pages.reduce((s, p) => s + p.annotations.length, 0)
  const totalShapes = pages.reduce((s, p) => s + p.shapes.length, 0)
  const totalStrokes = pages.reduce((s, p) => s + p.strokes.length, 0)
  if (totalAnnotations >= 1) engagement += 11
  if (totalShapes >= 2) engagement += 11
  if (totalStrokes >= 5) engagement += 12
  if (totalAnnotations === 0) recommendations.push('Используйте пометки (\u2713\u2717) для обратной связи')
  if (totalShapes < 2) recommendations.push('Добавьте фигуры для визуализации')

  const score = completeness + structure + engagement
  if (score >= 80) recommendations.unshift('Отличный урок!')

  return { score, completeness, structure, engagement, recommendations }
}

// ── Highlights in Conspectus ──

export function addHighlightsToConspectus(md: string, highlights: { timestamp: number; description: string }[]): string {
  if (highlights.length === 0) return md
  let section = '\n## Ключевые моменты\n\n'
  for (const h of highlights) {
    const min = Math.floor(h.timestamp / 60000)
    const sec = Math.floor((h.timestamp % 60000) / 1000)
    section += `- **${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}** — ${h.description}\n`
  }
  return md.replace('---\n\n*Конспект', section + '\n---\n\n*Конспект')
}

// Keep backward compatibility
export function analyzeBoard(boardState: BoardState): BoardAnalysis {
  return new BoardAnalyzer().analyze(boardState)
}

export function generateLocalConspectus(boardState: BoardState, title: string): string {
  return generateSmartConspectus(boardState, title)
}
