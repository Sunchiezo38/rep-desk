export interface FillBlankConfig {
  type: 'fill_blank'
  text: string // "D = ___² - 4·___·___"
  blanks: Array<{ id: string; correctAnswer: string; alternatives?: string[] }>
}

export interface MultipleChoiceConfig {
  type: 'multiple_choice'
  question: string
  options: string[]
  correctIndex: number
}

export interface MatchPairsConfig {
  type: 'match_pairs'
  left: string[]
  right: string[]
  correctPairs: number[] // right index for each left
}

export interface SortOrderConfig {
  type: 'sort_order'
  items: string[]
  correctOrder: number[]
}

export interface TrueFalseConfig {
  type: 'true_false'
  statements: Array<{ text: string; correct: boolean }>
}

export type ExerciseConfig = FillBlankConfig | MultipleChoiceConfig | MatchPairsConfig | SortOrderConfig | TrueFalseConfig

export interface ExerciseResult {
  exerciseId: string
  score: number // 0-1
  answers: Record<string, string>
  timestamp: number
}
