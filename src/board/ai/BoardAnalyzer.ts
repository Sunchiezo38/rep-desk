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

  if (analysis.topics.length > 0 && analysis.topics[0] !== 'Общая математика') {
    md += `## Темы урока\n\n`
    analysis.topics.forEach(t => { md += `- ${t}\n` })
    md += '\n'
  }

  md += `---\n\n*Конспект сгенерирован автоматически — Rep Desk*\n`
  return md
}

// Keep backward compatibility
export function analyzeBoard(boardState: BoardState): BoardAnalysis {
  return new BoardAnalyzer().analyze(boardState)
}

export function generateLocalConspectus(boardState: BoardState, title: string): string {
  return generateSmartConspectus(boardState, title)
}
