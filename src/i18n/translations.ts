const translations = {
  ru: {
    tools: {
      select: 'Указатель', pen: 'Карандаш', highlighter: 'Маркер',
      eraser: 'Ластик', text: 'Текст', formula: 'Формула',
      line: 'Линия', circle: 'Окружность', rect: 'Прямоугольник',
      graph: 'График', image: 'Изображение', annotate: 'Пометка',
    },
    actions: {
      newLesson: 'Новый урок', endLesson: 'Завершить урок',
      export: 'Экспорт', invite: 'Пригласить', save: 'Сохранить',
      undo: 'Отменить', redo: 'Повторить', back: 'Назад',
    },
    status: {
      recording: 'Запись', online: 'Подключён', offline: 'Не подключён',
      saved: 'Сохранено', saving: 'Сохранение...', unsaved: 'Не сохранено',
    },
    onboarding: {
      welcome: 'Добро пожаловать в Rep Desk!',
      howItWorks: 'Как это работает',
      fillProfile: 'Заполните профиль',
      ready: 'Готово!',
    },
  },
  en: {
    tools: {
      select: 'Select', pen: 'Pen', highlighter: 'Highlighter',
      eraser: 'Eraser', text: 'Text', formula: 'Formula',
      line: 'Line', circle: 'Circle', rect: 'Rectangle',
      graph: 'Graph', image: 'Image', annotate: 'Annotate',
    },
    actions: {
      newLesson: 'New Lesson', endLesson: 'End Lesson',
      export: 'Export', invite: 'Invite', save: 'Save',
      undo: 'Undo', redo: 'Redo', back: 'Back',
    },
    status: {
      recording: 'Recording', online: 'Online', offline: 'Offline',
      saved: 'Saved', saving: 'Saving...', unsaved: 'Unsaved',
    },
    onboarding: {
      welcome: 'Welcome to Rep Desk!',
      howItWorks: 'How it works',
      fillProfile: 'Fill your profile',
      ready: 'Ready!',
    },
  },
} as const

type Lang = keyof typeof translations
type TranslationKeys = typeof translations.ru

function getStoredLang(): Lang {
  const stored = localStorage.getItem('lang')
  if (stored === 'en') return 'en'
  return 'ru'
}

let currentLang: Lang = getStoredLang()

export function setLang(lang: Lang) {
  currentLang = lang
  localStorage.setItem('lang', lang)
}

export function getLang(): Lang {
  return currentLang
}

export function t(section: keyof TranslationKeys, key: string): string {
  const sect = translations[currentLang]?.[section] as Record<string, string> | undefined
  return sect?.[key] ?? key
}

export function toggleLang(): Lang {
  const next = currentLang === 'ru' ? 'en' : 'ru'
  setLang(next)
  return next
}
