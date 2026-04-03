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
      </div>
    </div>
  )
}
