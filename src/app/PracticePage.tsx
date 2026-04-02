import { useState, useRef } from 'react'
import type Konva from 'konva'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'
import { PROBLEM_TOPICS, type Problem } from '../board/ai/problems/index'

export function PracticePage({ onBack }: { onBack: () => void }) {
  const [topicId, setTopicId] = useState(PROBLEM_TOPICS[0].id)
  const [difficulty, setDifficulty] = useState(2)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [solved, setSolved] = useState(0)
  const [total, setTotal] = useState(0)
  const [boardState] = useState(() => new BoardState())
  const stageRef = useRef<Konva.Stage | null>(null)

  const generate = () => {
    const topic = PROBLEM_TOPICS.find(t => t.id === topicId)!
    setProblem(topic.generate(difficulty))
    setShowAnswer(false)
    setTotal(t => t + 1)
    boardState.clearPage(boardState.getPages()[0].id)
  }

  const handleCheck = () => {
    setShowAnswer(true)
    setSolved(s => s + 1)
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-[300px] shrink-0 overflow-y-auto border-r p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
        <button className="mb-4 text-sm hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={onBack}>&larr; Назад</button>
        <h2 className="mb-3 text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Практика</h2>

        <select className="mb-2 w-full rounded border px-2 py-1.5 text-sm" value={topicId} onChange={e => setTopicId(e.target.value)}>
          {PROBLEM_TOPICS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>

        <div className="mb-3 flex gap-1">
          {[1,2,3,4,5].map(d => (
            <button key={d} className={`h-7 w-7 rounded text-xs ${d <= difficulty ? 'bg-yellow-400 text-white' : ''}`} style={d <= difficulty ? undefined : { backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
              onClick={() => setDifficulty(d)}>★</button>
          ))}
        </div>

        <button className="mb-4 w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600" onClick={generate}>
          {problem ? 'Следующая' : 'Начать'}
        </button>

        {problem && (
          <div className="rounded border p-3" style={{ borderColor: 'var(--border)' }}>
            <p className="mb-2 text-sm" style={{ color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: problem.problem.replace(/\$([^$]+)\$/g, '<code>$1</code>') }} />
            {!showAnswer ? (
              <button className="w-full rounded bg-green-500 py-1.5 text-xs text-white hover:bg-green-600" onClick={handleCheck}>
                Проверить ответ
              </button>
            ) : (
              <div className="mt-2 rounded bg-green-50 p-2 text-xs text-green-800">
                {problem.steps.map((s, i) => <p key={i}>{s}</p>)}
                <p className="mt-1 font-bold">{problem.answer}</p>
              </div>
            )}
          </div>
        )}

        <p className="mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>Решено: {solved}/{total}</p>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-auto bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="flex justify-center py-4">
          <Board
            width={600} height={2000}
            activeTool="pen" activeColor="#000" activeWidth={2}
            activeFontSize={20} activeFontFamily="sans-serif"
            boardState={boardState} currentPageId={boardState.getPages()[0].id}
            isSpaceHeld={false} zoomLevel={100}
            onToolChange={() => {}} stageRef={stageRef}
          />
        </div>
      </div>
    </div>
  )
}
