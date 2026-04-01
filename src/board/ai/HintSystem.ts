export interface HintCard {
  id: string
  taskId: string
  x: number
  y: number
  hints: string[]
  currentHint: number
  topic: string
}

export function createHintCard(taskId: string, topic: string, hints: string[], x: number, y: number): HintCard {
  return {
    id: crypto.randomUUID(),
    taskId,
    x, y,
    hints,
    currentHint: 0,
    topic,
  }
}

export function nextHint(card: HintCard): HintCard {
  if (card.currentHint < card.hints.length - 1) {
    return { ...card, currentHint: card.currentHint + 1 }
  }
  return card
}

export function prevHint(card: HintCard): HintCard {
  if (card.currentHint > 0) {
    return { ...card, currentHint: card.currentHint - 1 }
  }
  return card
}

export function isLastHint(card: HintCard): boolean {
  return card.currentHint >= card.hints.length - 1
}

// Generate default hints for common math topics
export function generateHints(topic: string, difficulty: number): string[] {
  const hints: Record<string, string[]> = {
    'Линейные уравнения': [
      'Перенесите все слагаемые с x в одну сторону, числа — в другую',
      'Приведите подобные слагаемые',
      'Разделите обе части на коэффициент при x',
    ],
    'Квадратные уравнения': [
      'Определите коэффициенты a, b и c',
      'Вычислите дискриминант D = b² - 4ac',
      'Если D ≥ 0, найдите корни по формуле x = (-b ± √D) / 2a',
    ],
    'Системы уравнений': [
      'Выразите одну переменную через другую из первого уравнения',
      'Подставьте полученное выражение во второе уравнение',
      'Решите получившееся уравнение с одной переменной',
    ],
    'Тригонометрия': [
      'Вспомните определения sin, cos, tan через стороны треугольника',
      'Проверьте таблицу значений для стандартных углов',
      'Используйте основное тождество sin²α + cos²α = 1',
    ],
    'Производные': [
      'Определите тип функции (степенная, тригонометрическая, сложная)',
      'Примените соответствующее правило дифференцирования',
      'Упростите результат',
    ],
    'Интегралы': [
      'Определите тип подынтегральной функции',
      'Используйте таблицу интегралов или метод подстановки',
      'Не забудьте прибавить константу C',
    ],
    'Геометрия': [
      'Нарисуйте чертёж и обозначьте все известные величины',
      'Определите какую формулу нужно применить',
      'Подставьте значения и вычислите',
    ],
    'Проценты': [
      'Переведите проценты в дробь (разделите на 100)',
      'Определите что является целым, а что — частью',
      'Составьте пропорцию или используйте формулу',
    ],
  }

  // Return topic-specific hints or generic
  if (hints[topic]) return hints[topic]

  // Generic hints based on difficulty
  if (difficulty <= 2) return ['Внимательно прочитайте условие задачи', 'Определите что дано и что нужно найти', 'Примените подходящую формулу']
  if (difficulty <= 4) return ['Разбейте задачу на шаги', 'Проверьте промежуточные вычисления', 'Сравните ответ с условием — логичен ли он?']
  return ['Попробуйте нестандартный подход', 'Есть ли скрытые связи между данными?', 'Проверьте частные случаи']
}
