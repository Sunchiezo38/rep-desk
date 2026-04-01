import type { BoardState } from '../board/BoardState'

export interface CollectedFormula {
  latex: string
  pageNumber: number
  x: number
  y: number
}

export function collectFormulas(boardState: BoardState): CollectedFormula[] {
  const formulas: CollectedFormula[] = []
  for (const page of boardState.getPages()) {
    for (const obj of page.latexObjects) {
      formulas.push({
        latex: obj.latex,
        pageNumber: page.pageNumber,
        x: obj.x,
        y: obj.y,
      })
    }
  }
  return formulas
}

export function formulasToMarkdown(formulas: CollectedFormula[]): string {
  if (formulas.length === 0) return '# Формулы урока\n\nФормулы не найдены.\n'

  let md = '# Формулы урока\n\n'
  let currentPage = -1
  for (const f of formulas) {
    if (f.pageNumber !== currentPage) {
      currentPage = f.pageNumber
      md += `## Страница ${currentPage}\n\n`
    }
    md += `$$${f.latex}$$\n\n`
  }
  md += '---\n*Собрано автоматически — Rep Desk*\n'
  return md
}

export function formulasToLatexSource(formulas: CollectedFormula[]): string {
  return formulas.map(f => f.latex).join('\n\n')
}

export function downloadMarkdown(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
