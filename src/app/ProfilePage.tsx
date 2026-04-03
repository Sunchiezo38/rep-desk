import { useState, useEffect } from 'react'
import { showToast } from '../shared/Toast'
import { safeParse } from '../shared/safeParse'
import { useTheme } from '../shared/ThemeProvider'

export interface TeacherProfile {
  name: string
  specialization: string
  contact: string
  brandColor: string
  logoDataUrl: string
}

const STORAGE_KEY = 'teacher_profile'

export function loadProfile(): TeacherProfile {
  const raw = localStorage.getItem(STORAGE_KEY)
  return safeParse(raw, null) ?? { name: '', specialization: '', contact: '', brandColor: '#3b82f6', logoDataUrl: '' }
}

function saveProfile(profile: TeacherProfile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

export function ProfilePage({ onBack }: { onBack: () => void }) {
  const [profile, setProfile] = useState(loadProfile)

  const update = (key: keyof TeacherProfile, value: string) => {
    setProfile(p => ({ ...p, [key]: value }))
  }

  const handleSave = () => {
    saveProfile(profile)
    showToast('Профиль сохранён', 'success')
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      update('logoDataUrl', reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Профиль</h1>
          <button className="rounded border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={onBack}>
            &larr; Назад
          </button>
        </div>

        <div className="space-y-4 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Имя преподавателя</label>
            <input
              className="w-full rounded border border-[var(--border)] px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              value={profile.name}
              onChange={e => update('name', e.target.value)}
              placeholder="Иванов Иван Иванович"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Специализация</label>
            <textarea
              className="w-full rounded border border-[var(--border)] px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              rows={2}
              value={profile.specialization}
              onChange={e => update('specialization', e.target.value)}
              placeholder="Математика 5-11 класс, ОГЭ/ЕГЭ"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Контакт (Telegram / телефон)</label>
            <input
              className="w-full rounded border border-[var(--border)] px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              value={profile.contact}
              onChange={e => update('contact', e.target.value)}
              placeholder="@teacher_math"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Цвет бренда</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                className="h-10 w-14 cursor-pointer rounded border"
                value={profile.brandColor}
                onChange={e => update('brandColor', e.target.value)}
              />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{profile.brandColor}</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Логотип</label>
            <div className="flex items-center gap-3">
              {profile.logoDataUrl && (
                <img src={profile.logoDataUrl} alt="Logo" className="h-12 w-12 rounded object-contain" />
              )}
              <label className="cursor-pointer rounded border border-dashed border-[var(--border)] px-4 py-2 text-xs hover:bg-[var(--bg-hover)]" style={{ color: 'var(--text-muted)' }}>
                Загрузить
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </label>
              {profile.logoDataUrl && (
                <button className="text-xs text-red-500" onClick={() => update('logoDataUrl', '')}>
                  Удалить
                </button>
              )}
            </div>
          </div>

          <button
            className="w-full rounded bg-blue-500 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
            onClick={handleSave}
          >
            Сохранить
          </button>
        </div>

        {/* Appearance */}
        <ThemeSection />

        {/* Default Grid */}
        <DefaultGridSection />

        {/* Data Management */}
        <DataSection />
      </div>
    </div>
  )
}

/* ── Theme Section ── */
function ThemeSection() {
  const { theme, toggleTheme } = useTheme()
  const themes: Array<{ id: string; label: string }> = [
    { id: 'light', label: 'Светлая' },
    { id: 'dark', label: 'Тёмная' },
    { id: 'hybrid', label: 'Гибридная' },
  ]
  return (
    <div className="mt-4 space-y-3 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Внешний вид</h3>
      <div className="flex gap-2">
        {themes.map(t => (
          <button
            key={t.id}
            className={`flex-1 rounded border px-3 py-2 text-xs font-medium transition-colors ${theme === t.id ? 'border-blue-500 bg-blue-50 text-blue-700' : ''}`}
            style={theme !== t.id ? { borderColor: 'var(--border)', color: 'var(--text-secondary)' } : undefined}
            onClick={() => { if (theme !== t.id) toggleTheme() }}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Default Grid Section ── */
function DefaultGridSection() {
  const [grid, setGrid] = useState(() => localStorage.getItem('default_grid') || 'dots')
  const grids = [
    { id: 'dots', label: 'Точки' },
    { id: 'grid', label: 'Сетка' },
    { id: 'lined', label: 'Линейки' },
    { id: 'blank', label: 'Пусто' },
  ]
  const handleChange = (id: string) => {
    setGrid(id)
    localStorage.setItem('default_grid', id)
    showToast('Сетка по умолчанию обновлена', 'success')
  }
  return (
    <div className="mt-4 space-y-3 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Сетка по умолчанию</h3>
      <div className="flex gap-2">
        {grids.map(g => (
          <button
            key={g.id}
            className={`flex-1 rounded border px-3 py-2 text-xs font-medium transition-colors ${grid === g.id ? 'border-blue-500 bg-blue-50 text-blue-700' : ''}`}
            style={grid !== g.id ? { borderColor: 'var(--border)', color: 'var(--text-secondary)' } : undefined}
            onClick={() => handleChange(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Data Management Section ── */
function DataSection() {
  const [storageSize, setStorageSize] = useState('...')

  useEffect(() => {
    let total = 0
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key) total += (localStorage.getItem(key) || '').length
    }
    const kb = (total * 2 / 1024).toFixed(1)
    const mb = (total * 2 / 1024 / 1024).toFixed(2)
    setStorageSize(total > 512 * 1024 ? `${mb} MB` : `${kb} KB`)
  }, [])

  const handleExport = () => {
    const data: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key) data[key] = localStorage.getItem(key) || ''
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `rep-desk-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    showToast('Данные экспортированы', 'success')
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result as string)
          if (typeof data !== 'object') throw new Error('bad format')
          for (const [k, v] of Object.entries(data)) {
            if (typeof v === 'string') localStorage.setItem(k, v)
          }
          showToast('Данные импортированы — перезагрузите страницу', 'success')
        } catch {
          showToast('Ошибка импорта', 'error')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleClear = () => {
    if (!confirm('Удалить все данные? Это действие необратимо.')) return
    localStorage.clear()
    showToast('Все данные удалены — перезагрузите страницу', 'info')
  }

  return (
    <div className="mt-4 space-y-3 rounded-lg p-6" style={{ backgroundColor: 'var(--bg-card)', boxShadow: 'var(--shadow)' }}>
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Данные</h3>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Используется хранилище: <strong style={{ color: 'var(--text-secondary)' }}>{storageSize}</strong>
      </p>
      <div className="flex gap-2">
        <button className="flex-1 rounded border px-3 py-2 text-xs font-medium hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={handleExport}>
          Экспорт
        </button>
        <button className="flex-1 rounded border px-3 py-2 text-xs font-medium hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={handleImport}>
          Импорт
        </button>
      </div>
      <button className="w-full rounded border border-red-300 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50" onClick={handleClear}>
        Очистить все данные
      </button>
    </div>
  )
}
