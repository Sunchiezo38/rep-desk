import { useState, useMemo } from 'react'
import type { GridType } from '../board/types'
import { useTheme } from '../shared/ThemeProvider'
import { showToast } from '../shared/Toast'

interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  defaultGrid: GridType
  compactToolbar: boolean
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem('app_settings')
    if (raw) {
      return { theme: 'light', defaultGrid: 'dots', compactToolbar: false, ...JSON.parse(raw) }
    }
  } catch { /* ignore */ }
  return { theme: 'light', defaultGrid: 'dots', compactToolbar: false }
}

function saveSettings(s: AppSettings): void {
  localStorage.setItem('app_settings', JSON.stringify(s))
}

function getStorageSize(): string {
  let total = 0
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!
    total += localStorage.getItem(key)!.length * 2 // UTF-16
  }
  return (total / 1024 / 1024).toFixed(1)
}

const GRID_OPTIONS: { value: GridType; label: string }[] = [
  { value: 'dots', label: 'Точки' },
  { value: 'grid', label: 'Клетка' },
  { value: 'grid-lg', label: 'Крупная клетка' },
  { value: 'lined', label: 'Линейка' },
  { value: 'millimeter', label: 'Миллиметровка' },
  { value: 'isometric', label: 'Изометрия' },
  { value: 'blank', label: 'Чистый лист' },
]

export function SettingsPage({ onBack }: { onBack: () => void }) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings)
  const { theme: currentTheme, toggleTheme } = useTheme()
  const storageSize = useMemo(() => getStorageSize(), [])
  const [confirmClear, setConfirmClear] = useState(false)

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value }
      saveSettings(next)
      return next
    })
  }

  const handleThemeChange = (value: 'light' | 'dark' | 'system') => {
    update('theme', value)
    // Apply theme: for 'system', check prefers-color-scheme; otherwise set directly
    if (value === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const target = prefersDark ? 'dark' : 'light'
      if (currentTheme !== target) toggleTheme()
    } else {
      if (currentTheme !== value) toggleTheme()
    }
  }

  const handleExportAll = () => {
    const data: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!
      data[key] = localStorage.getItem(key)!
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rep-desk-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Данные экспортированы', 'success')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as Record<string, string>
        for (const [key, value] of Object.entries(data)) {
          if (typeof key === 'string' && typeof value === 'string') {
            localStorage.setItem(key, value)
          }
        }
        showToast('Данные импортированы. Перезагрузите страницу.', 'success')
      } catch {
        showToast('Ошибка: неверный формат файла', 'error')
      }
    }
    reader.readAsText(file)
    // Reset input so same file can be re-imported
    e.target.value = ''
  }

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    localStorage.clear()
    showToast('Все данные удалены', 'info')
    window.location.reload()
  }

  const storageMB = parseFloat(storageSize)
  const storageMax = 5 // localStorage typical max ~5 MB
  const storagePercent = Math.min((storageMB / storageMax) * 100, 100)

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Настройки</h1>
          <button
            className="rounded border px-4 py-2 text-sm"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            onClick={onBack}
          >
            &larr; Назад
          </button>
        </div>

        {/* Section: Внешний вид */}
        <div className="mb-6 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
          <h2 className="mb-4 text-lg font-semibold">Внешний вид</h2>

          {/* Theme selector */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Тема оформления
            </label>
            <div className="flex gap-3">
              {(['light', 'dark', 'system'] as const).map(opt => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm ${
                    settings.theme === opt ? 'border-blue-500 bg-blue-50 text-blue-700' : ''
                  }`}
                  style={settings.theme !== opt ? { borderColor: 'var(--border)' } : undefined}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={opt}
                    checked={settings.theme === opt}
                    onChange={() => handleThemeChange(opt)}
                    className="sr-only"
                  />
                  {opt === 'light' ? '☀️ Светлая' : opt === 'dark' ? '🌙 Тёмная' : '💻 Системная'}
                </label>
              ))}
            </div>
          </div>

          {/* Default grid type */}
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Сетка по умолчанию
            </label>
            <select
              className="w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
              value={settings.defaultGrid}
              onChange={e => update('defaultGrid', e.target.value as GridType)}
            >
              {GRID_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Compact toolbar toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Компактная панель</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Уменьшить размер кнопок инструментов</div>
            </div>
            <button
              className={`relative h-6 w-11 rounded-full transition-colors ${
                settings.compactToolbar ? 'bg-blue-500' : ''
              }`}
              style={!settings.compactToolbar ? { backgroundColor: 'var(--bg-tertiary)' } : undefined}
              onClick={() => update('compactToolbar', !settings.compactToolbar)}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.compactToolbar ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Section: Данные */}
        <div className="mb-6 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
          <h2 className="mb-4 text-lg font-semibold">Данные</h2>

          {/* Storage usage meter */}
          <div className="mb-4">
            <div className="mb-1 flex items-center justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Использовано хранилище</span>
              <span className="font-medium">{storageSize} МБ / {storageMax} МБ</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${storagePercent}%`,
                  backgroundColor: storagePercent > 80 ? '#ef4444' : storagePercent > 50 ? '#f59e0b' : '#3b82f6',
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {/* Export */}
            <button
              className="w-full rounded border px-4 py-2.5 text-sm font-medium hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
              onClick={handleExportAll}
            >
              Экспортировать все данные (JSON)
            </button>

            {/* Import */}
            <label
              className="block w-full cursor-pointer rounded border px-4 py-2.5 text-center text-sm font-medium hover:bg-[var(--bg-hover)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            >
              Импортировать данные
              <input type="file" accept=".json" className="hidden" onChange={handleImport} />
            </label>

            {/* Clear all data */}
            <button
              className={`w-full rounded px-4 py-2.5 text-sm font-medium text-white ${
                confirmClear ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'
              }`}
              onClick={handleClearAll}
            >
              {confirmClear ? 'Точно удалить? Нажмите ещё раз' : 'Очистить все данные'}
            </button>
            {confirmClear && (
              <button
                className="w-full text-xs"
                style={{ color: 'var(--text-secondary)' }}
                onClick={() => setConfirmClear(false)}
              >
                Отмена
              </button>
            )}
          </div>
        </div>

        {/* Section: О приложении */}
        <div className="rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
          <h2 className="mb-4 text-lg font-semibold">О приложении</h2>
          <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <div className="flex justify-between">
              <span>Версия</span>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>1.0.0</span>
            </div>
            <p className="leading-relaxed">
              Rep Desk — интерактивная доска для репетиторов. Рисуйте, пишите формулы,
              добавляйте графики и экспортируйте результат в PNG.
            </p>
            <a
              href="mailto:feedback@repdesk.app"
              className="mt-2 inline-block text-blue-500 hover:underline"
            >
              Написать отзыв или сообщить об ошибке
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
