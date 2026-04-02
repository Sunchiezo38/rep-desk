import { safeParse } from './safeParse'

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
  consecutiveQuizCorrect: number
  totalGeneratedTasks: number
  shapesInLesson: number
  colorsInLesson: number
  lateNightLessons: number
  earlyMorningLessons: number
  insightsOpened: number
  darkThemeDays: number
  languageSwitched: boolean
  distinctToolsUsed: number
  viewportWidth: number
  lessonsThisWeek: number
  perfectStreakTasks: number
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_lesson', name: 'Первый урок', description: 'Провести 1 урок', icon: '🏆', condition: s => s.totalLessons >= 1 },
  { id: 'writer', name: 'Писатель', description: '100 текстов за всё время', icon: '📝', condition: s => s.totalTexts >= 100 },
  { id: 'formulist', name: 'Формулист', description: '50 формул', icon: '🔢', condition: s => s.totalFormulas >= 50 },
  { id: 'sniper', name: 'Снайпер', description: '5 квизов подряд правильно', icon: '🎯', condition: s => s.consecutiveQuizCorrect >= 5 },
  { id: 'marathon', name: 'Марафонец', description: '15 уроков', icon: '📚', condition: s => s.totalLessons >= 15 },
  { id: 'star', name: 'Отличник', description: '90%+ правильных ответов', icon: '⭐', condition: s => s.totalQuizTotal > 0 && s.totalQuizCorrect / s.totalQuizTotal >= 0.9 },
  { id: 'artist', name: 'Художник', description: '1000 штрихов', icon: '✏️', condition: s => s.totalStrokes >= 1000 },
  { id: 'multipage', name: 'Мультистраничник', description: '15+ страниц за урок', icon: '📄', condition: s => s.pagesInLesson >= 15 },
  { id: 'patient', name: 'Терпеливый', description: '90+ мин урок', icon: '⏱', condition: s => s.maxLessonMinutes >= 90 },
  { id: 'streak', name: 'Серия', description: '5 уроков подряд', icon: '🔥', condition: s => s.consecutiveLessons >= 5 },
  { id: 'taskmaster', name: 'Задачник', description: '50 задач из генератора', icon: '🧮', condition: s => s.totalGeneratedTasks >= 50 },
  { id: 'explorer', name: 'Исследователь', description: '10+ инструментов', icon: '💡', condition: s => s.toolsUsed >= 10 },
  { id: 'geometer', name: 'Геометр', description: '20 фигур за урок', icon: '📐', condition: s => s.shapesInLesson >= 20 },
  { id: 'colorist', name: 'Колорист', description: '8+ цветов за урок', icon: '🎨', condition: s => s.colorsInLesson >= 8 },
  { id: 'legend', name: 'Легенда', description: '50 уроков', icon: '🏅', condition: s => s.totalLessons >= 50 },
  { id: 'owl', name: 'Сова', description: 'Урок начат после 21:00', icon: '🌙', condition: s => s.lateNightLessons >= 1 },
  { id: 'early_bird', name: 'Ранняя пташка', description: 'Урок начат до 9:00', icon: '🌅', condition: s => s.earlyMorningLessons >= 1 },
  { id: 'analyst', name: 'Аналитик', description: 'Открыть аналитику 5+ раз', icon: '📊', condition: s => s.insightsOpened >= 5 },
  { id: 'designer', name: 'Дизайнер', description: 'Тёмная тема 7+ дней', icon: '🎨', condition: s => s.darkThemeDays >= 7 },
  { id: 'polyglot', name: 'Полиглот', description: 'Сменить язык', icon: '🌍', condition: s => s.languageSwitched === true },
  { id: 'professor', name: 'Профессор', description: '100 уроков', icon: '🎓', condition: s => s.totalLessons >= 100 },
  { id: 'experimenter', name: 'Экспериментатор', description: '15+ разных инструментов', icon: '🧪', condition: s => s.distinctToolsUsed >= 15 },
  { id: 'mobile', name: 'Мобильный', description: 'Открыть на планшете', icon: '📱', condition: s => s.viewportWidth > 0 && s.viewportWidth < 1024 },
  { id: 'fire_week', name: 'Неделя огня', description: '7 уроков за неделю', icon: '🔥', condition: s => s.lessonsThisWeek >= 7 },
  { id: 'diamond', name: 'Бриллиант', description: '100% правильных за 10+ задач', icon: '💎', condition: s => s.perfectStreakTasks >= 10 },
]

const STORAGE_KEY = 'achievements_unlocked'

export function getUnlocked(): Set<string> {
  return new Set(safeParse(localStorage.getItem(STORAGE_KEY), [] as string[]))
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

export function triggerConfetti(): void {
  // Lightweight confetti using DOM animation (no external dependency)
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD']
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden'
  document.body.appendChild(container)

  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div')
    const color = colors[Math.floor(Math.random() * colors.length)]
    const x = Math.random() * 100
    const delay = Math.random() * 0.5
    const rotation = Math.random() * 360
    const size = 6 + Math.random() * 6
    piece.style.cssText = `
      position:absolute;left:${x}%;top:-10px;width:${size}px;height:${size}px;
      background:${color};border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      animation:confetti-fall 2.5s ${delay}s ease-in forwards;
      transform:rotate(${rotation}deg);
    `
    container.appendChild(piece)
  }

  // Add animation keyframes
  if (!document.getElementById('confetti-styles')) {
    const style = document.createElement('style')
    style.id = 'confetti-styles'
    style.textContent = `
      @keyframes confetti-fall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
      }
    `
    document.head.appendChild(style)
  }

  setTimeout(() => container.remove(), 3500)
}
