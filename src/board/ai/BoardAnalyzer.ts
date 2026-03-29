import type { BoardState } from '../BoardState'

export interface BoardAnalysis {
  pages: Array<{
    number: number
    texts: Array<{ text: string; y: number }>
    formulas: Array<{ latex: string; y: number }>
  }>
  allFormulas: string[]
  totalStrokes: number
  totalTexts: number
}

export function analyzeBoard(boardState: BoardState): BoardAnalysis {
  const pages = boardState.getPages()
  const allFormulas: string[] = []
  let totalStrokes = 0
  let totalTexts = 0

  const analyzed = pages.map(p => {
    totalStrokes += p.strokes.length
    totalTexts += p.texts.length

    const formulas = p.latexObjects.map(l => {
      allFormulas.push(l.latex)
      return { latex: l.latex, y: l.y }
    })

    // Extract inline $...$ from texts
    for (const t of p.texts) {
      const matches = t.text.matchAll(/\$([^$]+)\$/g)
      for (const m of matches) {
        allFormulas.push(m[1])
        formulas.push({ latex: m[1], y: t.y })
      }
    }

    return {
      number: p.pageNumber,
      texts: p.texts.map(t => ({ text: t.text, y: t.y })),
      formulas,
    }
  })

  return { pages: analyzed, allFormulas, totalStrokes, totalTexts }
}

export function generateLocalConspectus(analysis: BoardAnalysis): string {
  let md = `# Конспект урока\n\n`
  md += `**Дата:** ${new Date().toLocaleDateString('ru-RU')}\n\n---\n\n`

  for (const page of analysis.pages) {
    if (page.texts.length === 0 && page.formulas.length === 0) continue
    md += `## Страница ${page.number}\n\n`

    const items = [
      ...page.texts.map(t => ({ y: t.y, type: 'text' as const, content: t.text })),
      ...page.formulas.map(f => ({ y: f.y, type: 'formula' as const, content: f.latex })),
    ]
    items.sort((a, b) => a.y - b.y)

    for (const item of items) {
      if (item.type === 'formula') {
        md += `$$${item.content}$$\n\n`
      } else {
        md += `${item.content}\n\n`
      }
    }
  }

  if (analysis.allFormulas.length > 0) {
    md += `## Формулы урока\n\n`
    for (const f of analysis.allFormulas) {
      md += `- $${f}$\n`
    }
    md += '\n'
  }

  md += `---\n\n*Конспект собран автоматически из содержимого доски*\n`
  return md
}
