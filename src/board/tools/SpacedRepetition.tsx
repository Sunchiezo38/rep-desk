import { useState, useEffect, useCallback } from 'react'
import type { BoardState } from '../BoardState'
import { safeParse } from '../../shared/safeParse'

// SM-2 Algorithm implementation
interface FlashCard {
  id: string
  front: string // formula latex
  back: string  // description / context
  easeFactor: number // starts at 2.5
  interval: number   // days
  repetitions: number
  nextReview: number  // timestamp
  createdAt: number
}

const CARDS_KEY = 'spaced_repetition_cards'

function loadCards(): FlashCard[] {
  const raw = localStorage.getItem(CARDS_KEY)
  return safeParse(raw, [] as FlashCard[])
}

function saveCards(cards: FlashCard[]) {
  try { localStorage.setItem(CARDS_KEY, JSON.stringify(cards)) } catch { /* quota */ }
}

function sm2(card: FlashCard, quality: number): FlashCard {
  // quality: 0-5 (0=complete blackout, 5=perfect)
  const q = Math.max(0, Math.min(5, quality))
  let { easeFactor, interval, repetitions } = card

  if (q >= 3) {
    if (repetitions === 0) interval = 1
    else if (repetitions === 1) interval = 6
    else interval = Math.round(interval * easeFactor)
    repetitions++
  } else {
    repetitions = 0
    interval = 1
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)))

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    nextReview: Date.now() + interval * 86400000,
  }
}

export function getDueCardCount(): number {
  const cards = loadCards()
  const now = Date.now()
  return cards.filter(c => c.nextReview <= now).length
}

export function extractFormulasFromBoard(boardState: BoardState): string[] {
  const formulas: string[] = []
  for (const page of boardState.getPages()) {
    for (const latex of page.latexObjects) {
      if (latex.latex.trim() && !formulas.includes(latex.latex)) {
        formulas.push(latex.latex)
      }
    }
  }
  return formulas
}

export function autoCreateCards(boardState: BoardState): number {
  const formulas = extractFormulasFromBoard(boardState)
  const existing = loadCards()
  const existingFronts = new Set(existing.map(c => c.front))
  let added = 0

  for (const formula of formulas) {
    if (!existingFronts.has(formula)) {
      existing.push({
        id: crypto.randomUUID(),
        front: formula,
        back: 'Formula from lesson',
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: Date.now(),
        createdAt: Date.now(),
      })
      added++
    }
  }

  if (added > 0) saveCards(existing)
  return added
}

export function SpacedRepetitionModal({ boardState, onClose }: { boardState?: BoardState; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const [cards, setCards] = useState<FlashCard[]>(loadCards)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [mode, setMode] = useState<'review' | 'all'>('review')

  useEffect(() => { saveCards(cards) }, [cards])

  const dueCards = cards.filter(c => c.nextReview <= Date.now())
  const displayCards = mode === 'review' ? dueCards : cards
  const current = displayCards[currentIndex]

  const handleRate = useCallback((quality: number) => {
    if (!current) return
    setCards(prev => prev.map(c => c.id === current.id ? sm2(c, quality) : c))
    setShowAnswer(false)
    setCurrentIndex(i => {
      const next = mode === 'review'
        ? Math.min(i, dueCards.length - 2)
        : Math.min(i + 1, displayCards.length - 1)
      return Math.max(0, next)
    })
  }, [current, mode, dueCards.length, displayCards.length])

  const handleAutoCreate = useCallback(() => {
    if (!boardState) return
    const added = autoCreateCards(boardState)
    setCards(loadCards())
    if (added > 0) alert(`Added ${added} new cards from board formulas`)
  }, [boardState])

  const handleDeleteCard = useCallback(() => {
    if (!current) return
    setCards(prev => prev.filter(c => c.id !== current.id))
    setCurrentIndex(i => Math.max(0, i - 1))
  }, [current])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-[480px] rounded-xl bg-white p-6 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Spaced Repetition</h2>
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              {dueCards.length} due
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{cards.length} total</span>
            <button className="text-sm text-gray-400 hover:text-gray-600" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="mb-4 flex gap-2">
          <button
            className={`rounded px-3 py-1 text-xs font-medium ${mode === 'review' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}
            onClick={() => { setMode('review'); setCurrentIndex(0); setShowAnswer(false) }}
          >
            Due ({dueCards.length})
          </button>
          <button
            className={`rounded px-3 py-1 text-xs font-medium ${mode === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}
            onClick={() => { setMode('all'); setCurrentIndex(0); setShowAnswer(false) }}
          >
            All ({cards.length})
          </button>
          {boardState && (
            <button className="ml-auto rounded bg-green-100 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-200" onClick={handleAutoCreate}>
              + Import from board
            </button>
          )}
        </div>

        {displayCards.length === 0 ? (
          <div className="py-12 text-center" style={{ color: 'var(--text-muted)' }}>
            <div className="mb-2 text-3xl">{mode === 'review' ? '🎉' : '📭'}</div>
            <p className="text-sm">{mode === 'review' ? 'No cards due for review!' : 'No cards yet. Import formulas from the board.'}</p>
          </div>
        ) : (
          <>
            {/* Card */}
            <div
              className="mb-4 min-h-[160px] cursor-pointer rounded-xl border-2 p-6 text-center transition-all"
              style={{
                borderColor: showAnswer ? '#3b82f6' : 'var(--border)',
                backgroundColor: showAnswer ? '#eff6ff' : 'var(--bg-secondary)',
              }}
              onClick={() => setShowAnswer(true)}
            >
              <div className="mb-2 font-mono text-xl" style={{ wordBreak: 'break-word' }}>
                {current.front}
              </div>
              {showAnswer && (
                <div className="mt-4 border-t pt-3 text-sm" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
                  {current.back}
                  <div className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    EF: {current.easeFactor.toFixed(2)} | Interval: {current.interval}d | Reps: {current.repetitions}
                  </div>
                </div>
              )}
              {!showAnswer && <div className="mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>Click to reveal</div>}
            </div>

            {/* Rating buttons (SM-2 quality scale) */}
            {showAnswer && (
              <div className="mb-3 flex gap-2">
                {[
                  { q: 0, label: 'Again', cls: 'bg-red-100 text-red-700 hover:bg-red-200' },
                  { q: 2, label: 'Hard', cls: 'bg-orange-100 text-orange-700 hover:bg-orange-200' },
                  { q: 3, label: 'Good', cls: 'bg-green-100 text-green-700 hover:bg-green-200' },
                  { q: 5, label: 'Easy', cls: 'bg-blue-100 text-blue-700 hover:bg-blue-200' },
                ].map(({ q, label, cls }) => (
                  <button key={q} className={`flex-1 rounded-lg py-2 text-sm font-medium ${cls}`} onClick={() => handleRate(q)}>
                    {label}
                  </button>
                ))}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <button className="hover:text-blue-500" onClick={() => { setCurrentIndex(i => Math.max(0, i - 1)); setShowAnswer(false) }} disabled={currentIndex === 0}>
                ← Prev
              </button>
              <span>{currentIndex + 1} / {displayCards.length}</span>
              <div className="flex gap-2">
                <button className="text-red-400 hover:text-red-600" onClick={handleDeleteCard}>Delete</button>
                <button className="hover:text-blue-500" onClick={() => { setCurrentIndex(i => Math.min(displayCards.length - 1, i + 1)); setShowAnswer(false) }} disabled={currentIndex >= displayCards.length - 1}>
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
