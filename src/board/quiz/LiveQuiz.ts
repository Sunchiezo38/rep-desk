export type QuizQuestionType = 'number' | 'choice' | 'yesno'

export interface QuizQuestion {
  id: string
  type: QuizQuestionType
  question: string
  options?: string[]           // for 'choice' type
  correctAnswer: string        // for 'number': the number string; for 'choice': option text; for 'yesno': 'true'/'false'
  timeLimit: number            // seconds
  statements?: { text: string; correct: boolean }[]  // for 'yesno' type: multiple statements
}

export interface QuizAnswer {
  questionId: string
  studentName: string
  answer: string
  correct: boolean
  timeMs: number
}

export interface QuizSession {
  id: string
  lessonId: string
  questions: QuizQuestion[]
  answers: QuizAnswer[]
  startedAt: number
}

export function createQuizQuestion(type: QuizQuestionType, question: string, correctAnswer: string, options?: {
  choices?: string[]
  statements?: { text: string; correct: boolean }[]
  timeLimit?: number
}): QuizQuestion {
  return {
    id: crypto.randomUUID(),
    type,
    question,
    correctAnswer,
    options: options?.choices,
    statements: options?.statements,
    timeLimit: options?.timeLimit ?? 60,
  }
}

export function checkAnswer(question: QuizQuestion, answer: string): boolean {
  if (question.type === 'number') {
    const expected = parseFloat(question.correctAnswer)
    const actual = parseFloat(answer)
    if (isNaN(expected) || isNaN(actual)) return question.correctAnswer.trim().toLowerCase() === answer.trim().toLowerCase()
    return Math.abs(expected - actual) < 0.001
  }
  if (question.type === 'choice') {
    return question.correctAnswer.trim().toLowerCase() === answer.trim().toLowerCase()
  }
  if (question.type === 'yesno') {
    return question.correctAnswer === answer
  }
  return false
}

export function saveQuizResults(lessonId: string, session: QuizSession): void {
  const key = `quiz_results_${lessonId}`
  let existing: QuizSession[]
  try { existing = JSON.parse(localStorage.getItem(key) || '[]') } catch { existing = [] }
  existing.push(session)
  localStorage.setItem(key, JSON.stringify(existing))
}

export function loadQuizResults(lessonId: string): QuizSession[] {
  try { return JSON.parse(localStorage.getItem(`quiz_results_${lessonId}`) || '[]') } catch { return [] }
}

export function getQuizStats(sessions: QuizSession[]): { total: number; correct: number; accuracy: number } {
  const answers = sessions.flatMap(s => s.answers)
  const correct = answers.filter(a => a.correct).length
  return { total: answers.length, correct, accuracy: answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0 }
}
