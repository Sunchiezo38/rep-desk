import { safeParse } from '../../shared/safeParse'

export interface FlashCard {
  id: string
  formula: string
  topic: string
  nextReview: number    // timestamp ms
  interval: number      // days
  easeFactor: number    // starts at 2.5
  repetitions: number
  createdAt: number
}

// SM-2 algorithm
// quality: 0=total fail, 1=wrong, 2=hard, 3=ok, 4=good, 5=perfect
export function reviewCard(card: FlashCard, quality: number): FlashCard {
  const updated = { ...card }

  if (quality >= 3) {
    // Correct response
    if (updated.repetitions === 0) {
      updated.interval = 1
    } else if (updated.repetitions === 1) {
      updated.interval = 6
    } else {
      updated.interval = Math.round(updated.interval * updated.easeFactor)
    }
    updated.repetitions++
  } else {
    // Incorrect - reset
    updated.repetitions = 0
    updated.interval = 1
  }

  // Update ease factor
  updated.easeFactor = updated.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  updated.easeFactor = Math.max(1.3, updated.easeFactor)

  // Set next review date
  updated.nextReview = Date.now() + updated.interval * 24 * 60 * 60 * 1000

  return updated
}

export function createFlashCard(formula: string, topic: string): FlashCard {
  return {
    id: crypto.randomUUID(),
    formula,
    topic,
    nextReview: Date.now(), // review immediately
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    createdAt: Date.now(),
  }
}

export function getDueCards(cards: FlashCard[]): FlashCard[] {
  const now = Date.now()
  return cards
    .filter(c => c.nextReview <= now)
    .sort((a, b) => a.nextReview - b.nextReview)
}

export function saveCards(cards: FlashCard[]): void {
  localStorage.setItem('flashcards', JSON.stringify(cards))
}

export function loadCards(): FlashCard[] {
  return safeParse(localStorage.getItem('flashcards'), [])
}

export function addFormulaCards(boardState: { getPages: () => { latexObjects: { latex: string }[] }[] }, topic: string): FlashCard[] {
  const existing = loadCards()
  const existingFormulas = new Set(existing.map(c => c.formula))
  const newCards: FlashCard[] = []

  for (const page of boardState.getPages()) {
    for (const obj of page.latexObjects) {
      if (!existingFormulas.has(obj.latex)) {
        newCards.push(createFlashCard(obj.latex, topic))
        existingFormulas.add(obj.latex)
      }
    }
  }

  const all = [...existing, ...newCards]
  saveCards(all)
  return all
}
