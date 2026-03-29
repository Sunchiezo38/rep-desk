export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  condition: (stats: AchievementStats) => boolean
}

export interface AchievementStats {
  totalLessons: number
  totalStrokes: number
  totalTexts: number
  totalFormulas: number
  totalQuizCorrect: number
  totalQuizTotal: number
  maxLessonMinutes: number
  toolsUsed: number
  pagesInLesson: number
  consecutiveLessons: number
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_lesson', name: 'Первый урок', description: '1 урок проведён', icon: '🏆', condition: s => s.totalLessons >= 1 },
  { id: 'writer', name: 'Писатель', description: '50 текстов', icon: '📝', condition: s => s.totalTexts >= 50 },
  { id: 'formulist', name: 'Формулист', description: '20 формул', icon: '🔢', condition: s => s.totalFormulas >= 20 },
  { id: 'sniper', name: 'Снайпер', description: '5 квизов подряд', icon: '🎯', condition: s => s.totalQuizCorrect >= 5 },
  { id: 'marathon', name: 'Марафонец', description: '10 уроков', icon: '📚', condition: s => s.totalLessons >= 10 },
  { id: 'star', name: 'Отличник', description: '90%+ квизы', icon: '⭐', condition: s => s.totalQuizTotal > 0 && s.totalQuizCorrect / s.totalQuizTotal >= 0.9 },
  { id: 'artist', name: 'Художник', description: '500 штрихов', icon: '✏️', condition: s => s.totalStrokes >= 500 },
  { id: 'multipage', name: 'Мультистраничник', description: '10+ страниц', icon: '📄', condition: s => s.pagesInLesson >= 10 },
  { id: 'patient', name: 'Терпеливый', description: '60+ мин урок', icon: '⏱', condition: s => s.maxLessonMinutes >= 60 },
  { id: 'streak', name: 'Серия', description: '3 урока подряд', icon: '🔥', condition: s => s.consecutiveLessons >= 3 },
  { id: 'explorer', name: 'Исследователь', description: '8+ инструментов', icon: '💡', condition: s => s.toolsUsed >= 8 },
]

const STORAGE_KEY = 'achievements_unlocked'

export function getUnlocked(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')) } catch { return new Set() }
}

export function checkAchievements(stats: AchievementStats): Achievement[] {
  const unlocked = getUnlocked()
  const newlyUnlocked: Achievement[] = []

  for (const a of ACHIEVEMENTS) {
    if (!unlocked.has(a.id) && a.condition(stats)) {
      unlocked.add(a.id)
      newlyUnlocked.push(a)
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlocked]))
  return newlyUnlocked
}
