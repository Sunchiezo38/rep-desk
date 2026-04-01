import { analyzeBoard, type BoardAnalysis } from './BoardAnalyzer'
import { PROBLEM_TOPICS, type Problem } from './problems/index'
import type { BoardState } from '../BoardState'

export interface HomeworkSet {
  title: string
  problems: Problem[]
  difficulty: number
  estimatedMinutes: number
  topics: string[]
}

const TOPIC_TO_GENERATOR: Record<string, string> = {
  'Квадратные уравнения': 'quadratic',
  'Линейные уравнения': 'linear',
  'Системы уравнений': 'systems',
  'Тригонометрия': 'trigonometry',
  'Производные': 'derivatives',
  'Интегралы': 'integrals',
  'Геометрия': 'geometry',
  'Проценты': 'percentages',
  'Дроби': 'fractions',
  'Неравенства': 'inequalities',
  'Логарифмы': 'logarithms',
  'Степени и корни': 'powers',
  'Прогрессии': 'sequences',
}

/** Detect topics from formulas present on the board */
function detectTopics(analysis: BoardAnalysis): string[] {
  const formulas = (analysis.formulas ?? []).join(' ')
  const detected: string[] = []

  if (/x\^2|x\^{2}|ax\^2/.test(formulas)) detected.push('Квадратные уравнения')
  if (/\\frac|\//.test(formulas) && !/\\int|\\log/.test(formulas)) detected.push('Дроби')
  if (/\\sin|\\cos|\\tan|\\tg|\\ctg/.test(formulas)) detected.push('Тригонометрия')
  if (/\\int/.test(formulas)) detected.push('Интегралы')
  if (/\\frac\{d/.test(formulas) || /f'\(/.test(formulas) || /\\prime/.test(formulas)) detected.push('Производные')
  if (/\\log|\\ln|\\lg/.test(formulas)) detected.push('Логарифмы')
  if (/\\sqrt|\\^{/.test(formulas) && detected.length === 0) detected.push('Степени и корни')
  if (/\\geq|\\leq|<|>/.test(formulas)) detected.push('Неравенства')
  if (/\\begin\{cases\}|\\left\\{/.test(formulas)) detected.push('Системы уравнений')
  if (/\\triangle|\\angle|\\perp|\\parallel/.test(formulas)) detected.push('Геометрия')
  if (/%/.test(formulas)) detected.push('Проценты')
  if (/a_n|a_{n}|d\s*=|q\s*=/.test(formulas)) detected.push('Прогрессии')

  // If we only have simple x equations and nothing else matched
  if (detected.length === 0 && /[=]/.test(formulas) && /x/.test(formulas)) {
    detected.push('Линейные уравнения')
  }

  return detected
}

export function generateHomework(boardState: BoardState, difficulty = 2, count = 5): HomeworkSet {
  const analysis = analyzeBoard(boardState)
  return generateHomeworkFromAnalysis(analysis, difficulty, count)
}

export function generateHomeworkFromAnalysis(analysis: BoardAnalysis, difficulty = 2, count = 5): HomeworkSet {
  const problems: Problem[] = []
  const topics = detectTopics(analysis)
  const usedTopics = topics.filter(t => TOPIC_TO_GENERATOR[t])

  if (usedTopics.length === 0) {
    // Fallback: generate mixed problems
    const fallbackTopics = ['linear', 'quadratic', 'fractions']
    for (let i = 0; i < count; i++) {
      const topicId = fallbackTopics[i % fallbackTopics.length]
      const gen = PROBLEM_TOPICS.find(t => t.id === topicId)
      if (gen) problems.push(gen.generate(difficulty))
    }
  } else {
    const perTopic = Math.ceil(count / usedTopics.length)
    for (const topic of usedTopics) {
      const genId = TOPIC_TO_GENERATOR[topic]
      const gen = PROBLEM_TOPICS.find(t => t.id === genId)
      if (!gen) continue
      for (let i = 0; i < perTopic && problems.length < count; i++) {
        problems.push(gen.generate(difficulty))
      }
    }
  }

  return {
    title: `Домашнее задание: ${topics.length > 0 ? topics.join(', ') : 'Разные темы'}`,
    problems: problems.slice(0, count),
    difficulty,
    estimatedMinutes: count * 5,
    topics,
  }
}

export function homeworkToHTML(hw: HomeworkSet, studentName?: string, teacherName?: string): string {
  let html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<style>
  body{font-family:'Segoe UI',sans-serif;max-width:700px;margin:0 auto;padding:30px;color:#1a1a1a;line-height:1.8}
  h1{font-size:20px;text-align:center;margin-bottom:4px}
  .meta{text-align:center;color:#666;font-size:12px;margin-bottom:20px}
  .problem{margin:16px 0;padding:12px 16px;border-left:3px solid #3b82f6;background:#f8fafc;border-radius:0 8px 8px 0}
  .problem-num{font-weight:700;color:#3b82f6;margin-right:8px}
  .solution-space{border:1px dashed #ccc;border-radius:8px;min-height:80px;margin:8px 0;padding:8px;color:#999;font-size:12px}
  .answers{page-break-before:always;margin-top:30px;padding-top:20px;border-top:2px solid #e2e8f0}
  .answers h2{font-size:14px;color:#666}
  .answer-item{font-size:12px;color:#666;margin:4px 0}
  @media print{.solution-space{min-height:120px}}
</style></head><body>
<h1>Домашнее задание</h1>
<div class="meta">`
  if (studentName) html += `Ученик: ${studentName} &middot; `
  if (teacherName) html += `Преподаватель: ${teacherName} &middot; `
  html += `${new Date().toLocaleDateString('ru')} &middot; ~${hw.estimatedMinutes} мин</div>\n`

  hw.problems.forEach((p, i) => {
    html += `<div class="problem"><span class="problem-num">${i + 1}.</span> ${p.problem.replace(/\$/g, '')}</div>\n`
    html += `<div class="solution-space">Решение:</div>\n`
  })

  html += `<div class="answers"><h2>Ответы</h2>\n`
  hw.problems.forEach((p, i) => {
    html += `<div class="answer-item">${i + 1}. ${p.answer.replace(/\$/g, '')}</div>\n`
  })
  html += `</div></body></html>`
  return html
}

export function homeworkToMarkdown(hw: HomeworkSet): string {
  let md = `# ${hw.title}\n\n`
  md += `**Дата:** ${new Date().toLocaleDateString('ru')}\n`
  md += `**Сложность:** ${hw.difficulty}/5\n`
  md += `**Время:** ~${hw.estimatedMinutes} мин\n\n---\n\n`
  hw.problems.forEach((p, i) => {
    md += `**${i + 1}.** ${p.problem}\n\n`
  })
  md += `---\n\n## Ответы\n\n`
  hw.problems.forEach((p, i) => {
    md += `${i + 1}. ${p.answer}\n`
  })
  return md
}
