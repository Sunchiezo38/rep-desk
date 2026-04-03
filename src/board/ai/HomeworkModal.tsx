import { useState } from 'react'
import { generateHomework, homeworkToHTML, type HomeworkSet } from './HomeworkGenerator'
import type { BoardState } from '../BoardState'

export function HomeworkModal({ boardState, onClose }: { boardState: BoardState; onClose: () => void }) {
  const [difficulty, setDifficulty] = useState(2)
  const [count, setCount] = useState(5)
  const [homework, setHomework] = useState<HomeworkSet | null>(null)
  const [copied, setCopied] = useState(false)

  const handleGenerate = () => {
    const hw = generateHomework(boardState, difficulty, count)
    setHomework(hw)
    setCopied(false)
  }

  const handleCopy = () => {
    if (!homework) return
    const text = homework.problems.map((p, i) => `${i + 1}. ${p.problem}`).join('\n') +
      '\n\nОтветы:\n' + homework.problems.map((p, i) => `${i + 1}. ${p.answer}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadHTML = () => {
    if (!homework) return
    const html = homeworkToHTML(homework)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'homework.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-[520px] max-h-[80vh] overflow-y-auto rounded-xl p-6 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h2 className="mb-4 text-lg font-bold">📝 Создать домашнее задание</h2>
        {!homework ? (
          <>
            <div className="mb-3 rounded-lg p-3 text-xs" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
              Темы определяются автоматически по содержимому доски.
            </div>
            <div className="mb-3">
              <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Сложность:</div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(d => (
                  <button
                    key={d}
                    className="text-lg"
                    style={{ color: d <= difficulty ? 'var(--accent)' : 'var(--text-muted)', opacity: d <= difficulty ? 1 : 0.3 }}
                    onClick={() => setDifficulty(d)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Количество задач:</div>
              <div className="flex gap-2">
                {[5, 10, 15].map(n => (
                  <button
                    key={n}
                    className="rounded-lg px-4 py-2 text-sm font-medium"
                    style={{
                      backgroundColor: count === n ? 'var(--accent)' : 'var(--bg-tertiary)',
                      color: count === n ? '#fff' : 'var(--text-secondary)',
                    }}
                    onClick={() => setCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button className="w-full rounded-lg py-2 text-sm font-medium text-white" style={{ backgroundColor: 'var(--accent)' }} onClick={handleGenerate}>
              Сгенерировать ДЗ
            </button>
          </>
        ) : (
          <>
            <div className="mb-3 text-sm font-medium" style={{ color: 'var(--accent)' }}>{homework.title}</div>
            <div className="mb-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              {homework.problems.length} задач · ~{homework.estimatedMinutes} мин · сложность {homework.difficulty}/5
            </div>
            {homework.problems.map((p, i) => (
              <div key={i} className="mb-2 rounded-lg p-3 text-sm" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                <span className="font-bold" style={{ color: 'var(--accent)' }}>{i + 1}.</span>{' '}
                <span style={{ color: 'var(--text-primary)' }}>{p.problem}</span>
                <div className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>Ответ: {p.answer}</div>
              </div>
            ))}
            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-lg py-2 text-xs font-medium text-white" style={{ backgroundColor: 'var(--accent)' }} onClick={handleCopy}>
                {copied ? '✓ Скопировано' : 'Копировать'}
              </button>
              <button className="flex-1 rounded-lg py-2 text-xs font-medium text-white" style={{ backgroundColor: 'var(--accent)' }} onClick={handleDownloadHTML}>
                Скачать HTML
              </button>
            </div>
            <button className="mt-2 w-full rounded-lg py-2 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={() => setHomework(null)}>
              Новое ДЗ
            </button>
          </>
        )}
        <button className="mt-3 w-full rounded-lg py-2 text-xs" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={onClose}>Закрыть</button>
      </div>
    </div>
  )
}
