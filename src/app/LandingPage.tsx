import { useState, useEffect, useRef } from 'react'

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref])
  return visible
}

function FadeIn({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export function LandingPage({ onStart }: { onStart: (lessonId: string) => void }) {
  const goDemo = () => onStart(crypto.randomUUID())
  const [mounted, setMounted] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setMounted(true)) }, [])

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>

      {/* ── Navbar ── */}
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${mounted ? 'opacity-100' : 'opacity-0 -translate-y-2'}`}
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-primary) 85%, transparent)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-white" style={{ backgroundColor: 'var(--accent)' }}>R</div>
            <span className="text-sm font-semibold tracking-tight">Rep Desk</span>
          </div>
          <button
            onClick={goDemo}
            className="rounded-lg px-4 py-1.5 text-sm font-medium text-white transition-all hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Попробовать
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <header className="relative mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 sm:pt-36 lg:px-8 lg:pt-44">
        <div className={`text-center transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Онлайн-доска для{' '}
            <span style={{ color: 'var(--accent)' }}>репетиторов</span>
            <br className="hidden sm:inline" /> по математике
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: 'var(--text-secondary)' }}>
            Рисуйте формулы, записывайте голос, получайте конспект автоматически. Всё в одном окне браузера.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              onClick={goDemo}
              className="rounded-xl px-8 py-3 text-base font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] sm:text-lg"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Попробовать бесплатно &rarr;
            </button>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Без регистрации. Без оплаты.</span>
          </div>
        </div>

        {/* Animated formula */}
        <div className={`mx-auto mt-12 max-w-md text-center transition-all duration-1000 delay-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          <div
            className="inline-block overflow-hidden whitespace-nowrap font-mono text-2xl font-light tracking-wide sm:text-3xl"
            style={{
              color: 'var(--text-muted)',
              borderRight: '2px solid var(--accent)',
              animation: 'typeFormula 2.5s steps(18) forwards, blink 0.7s step-end infinite',
            }}
          >
            ax² + bx + c = 0
          </div>
          <style>{`
            @keyframes typeFormula { from { width: 0 } to { width: 100% } }
            @keyframes blink { 50% { border-color: transparent } }
          `}</style>
        </div>

        {/* Floating math symbols */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {['\u03C0', '\u222B', '\u03A3', '\u221A', '\u221E', '\u0394', '\u03B1', '\u00B1'].map((s, i) => (
            <span key={i} className="absolute text-4xl md:text-6xl font-mono select-none"
              style={{
                color: 'var(--text-primary)',
                opacity: 0.04,
                left: `${10 + (i * 12) % 80}%`,
                top: `${15 + (i * 17) % 70}%`,
                transform: `rotate(${-15 + i * 7}deg)`,
              }}
            >{s}</span>
          ))}
        </div>
      </header>

      {/* ── Problem / Solution ── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl p-6" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <h2 className="mb-4 text-lg font-semibold">Проблема</h2>
              <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {['Конспект вручную = 20 мин после каждого урока', '5 программ: Zoom + Paint + WhatsApp + Календарь', 'Результат урока теряется после закрытия Zoom', 'Родитель не видит прогресс ребёнка'].map((t, i) => (
                  <li key={i} className="flex gap-2.5"><span className="mt-0.5 text-red-400">✕</span>{t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border p-6" style={{ borderColor: 'color-mix(in srgb, var(--accent) 20%, var(--border))', backgroundColor: 'var(--bg-secondary)' }}>
              <h2 className="mb-4 text-lg font-semibold">Решение</h2>
              <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {['Конспект генерируется автоматически за 0 минут', 'Одна платформа: доска + запись + конспект + аналитика', 'Все уроки сохраняются, можно воспроизвести', 'Отчёт для родителя в один клик'].map((t, i) => (
                  <li key={i} className="flex gap-2.5"><span className="mt-0.5" style={{ color: 'var(--accent)' }}>✓</span>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── Features (6 cards) ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="mb-2 text-center text-2xl font-bold sm:text-3xl">Всё для урока</h2>
            <p className="mb-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Один инструмент вместо пяти</p>
          </FadeIn>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: '✏️', title: 'Тетрадная доска', desc: 'Клетка, формулы LaTeX, фигуры, графики. Как в тетради.' },
              { icon: '🎤', title: 'Запись урока', desc: 'Голос записывается. Ученик переслушивает объяснение.' },
              { icon: '📄', title: 'Автоконспект', desc: 'AI превращает запись + доску в конспект для родителя.' },
              { icon: '📊', title: 'Аналитика', desc: 'Прогресс ученика в графиках. Слабые и сильные темы.' },
              { icon: '🔗', title: 'Совместная доска', desc: 'Ученик видит доску в реальном времени по ссылке.' },
              { icon: '📱', title: 'Работает везде', desc: 'Браузер, планшет, телефон. Без установки.' },
            ].map((f, i) => (
              <FadeIn key={i} delay={i * 80}>
                <div
                  className="group rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}
                >
                  <div className="mb-3 text-2xl">{f.icon}</div>
                  <h3 className="mb-1 text-sm font-semibold">{f.title}</h3>
                  <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="mb-12 text-center text-2xl font-bold sm:text-3xl">Как это работает</h2>
        </FadeIn>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-4">
          {[
            { n: '1', title: 'Создайте урок', desc: 'Один клик — доска готова. Поделитесь ссылкой.' },
            { n: '2', title: 'Проведите урок', desc: 'Рисуйте, объясняйте, давайте задания. Всё записывается.' },
            { n: '3', title: 'Получите конспект', desc: 'AI создаёт конспект. Отправьте ученику и родителю.' },
          ].map((s, i) => (
            <FadeIn key={i} delay={i * 120}>
              <div className="relative text-center">
                {i < 2 && (
                  <div className="absolute left-[calc(50%+24px)] top-4 hidden h-px sm:block" style={{ width: 'calc(100% - 48px)', backgroundImage: 'repeating-linear-gradient(90deg, var(--border) 0, var(--border) 6px, transparent 6px, transparent 12px)' }} />
                )}
                <div className="relative mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: 'var(--accent)' }}>{s.n}</div>
                <h3 className="mb-1 text-sm font-semibold">{s.title}</h3>
                <p className="mx-auto max-w-[200px] text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16" style={{ backgroundColor: 'var(--accent)' }}>
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">Начните прямо сейчас</h2>
          <p className="mb-8 text-sm text-white/70">Бесплатно. Без регистрации. Без ограничений.</p>
          <button
            onClick={goDemo}
            className="rounded-xl bg-white px-8 py-3 text-base font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ color: 'var(--accent)' }}
          >
            Открыть доску &rarr;
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs sm:flex-row sm:px-6 lg:px-8" style={{ color: 'var(--text-muted)' }}>
        <span>Rep Desk &copy; {new Date().getFullYear()}</span>
        <span>repdesk@example.com</span>
      </footer>
    </div>
  )
}
