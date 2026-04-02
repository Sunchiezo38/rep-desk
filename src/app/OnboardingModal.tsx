import { useState, useEffect } from 'react'

const STEPS = [
  {
    title: 'Добро пожаловать в Rep Desk!',
    content: 'Онлайн-доска для репетиторов по математике. Проводите уроки, записывайте и получайте конспекты автоматически.',
  },
  {
    title: 'Как это работает',
    content: '',
    features: [
      { icon: '✏️', label: 'Доска', desc: 'Рисуйте, пишите формулы' },
      { icon: '🎙️', label: 'Запись', desc: 'Аудио записывается' },
      { icon: '📄', label: 'Конспект', desc: 'AI генерирует конспект' },
    ],
  },
  {
    title: 'Заполните профиль',
    content: 'Укажите имя — оно будет в конспектах для учеников.',
    hasInput: true,
  },
  {
    title: 'Готово!',
    content: 'Создайте первый урок и попробуйте все возможности.',
    hasCta: true,
  },
]

export function OnboardingModal({
  onComplete,
}: {
  onComplete: (name: string) => void
}) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem('onboarding_complete', 'true')
      onComplete(name)
    } else {
      setStep(s => s + 1)
    }
  }

  const handleSkip = () => {
    localStorage.setItem('onboarding_complete', 'true')
    onComplete(name)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') handleSkip() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50">
      <div className="w-[420px] rounded-xl p-8 shadow-2xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
        <h2 className="mb-3 text-xl font-bold">{current.title}</h2>

        {current.content && (
          <p className="mb-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{current.content}</p>
        )}

        {current.features && (
          <div className="mb-6 grid grid-cols-3 gap-4">
            {current.features.map(f => (
              <div key={f.label} className="text-center">
                <div className="mb-1 text-2xl">{f.icon}</div>
                <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{f.label}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{f.desc}</div>
              </div>
            ))}
          </div>
        )}

        {current.hasInput && (
          <input
            className="mb-4 w-full rounded border px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
            placeholder="Ваше имя"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        )}

        {/* Dots */}
        <div className="mb-4 flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-1.5 rounded-full ${i === step ? 'bg-blue-500' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        <div className="flex justify-between">
          <button className="text-xs hover:opacity-80" style={{ color: 'var(--text-muted)' }} onClick={handleSkip}>
            Пропустить
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button className="rounded border px-4 py-2 text-sm hover:bg-[var(--bg-hover)]" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }} onClick={() => setStep(s => s - 1)}>
                Назад
              </button>
            )}
            <button className="rounded bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600" onClick={handleNext}>
              {isLast ? (current.hasCta ? 'Создать демо-урок' : 'Готово') : 'Далее'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function isOnboardingComplete(): boolean {
  return localStorage.getItem('onboarding_complete') === 'true'
}
