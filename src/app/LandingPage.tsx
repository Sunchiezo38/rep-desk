import { useState, useEffect, useRef } from 'react'
import { Pencil, Mic, FileText, BarChart3, Users, Globe } from 'lucide-react'

/* ── Scroll fade-in ── */
function FadeIn({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/* ── Landing ── */
export function LandingPage({ onStart }: { onStart: (lessonId: string) => void }) {
  const goDemo = () => onStart(crypto.randomUUID())
  const [mounted, setMounted] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setMounted(true)) }, [])

  return (
    <div
      className="h-screen overflow-y-auto overflow-x-hidden"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* ── Navbar ── */}
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${mounted ? 'opacity-100' : 'opacity-0 -translate-y-2'}`}
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 80%, transparent)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="text-lg font-bold tracking-tight">Rep Desk</span>
          <button
            onClick={goDemo}
            className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--accent)' }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            Попробовать
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <header className="mx-auto max-w-7xl px-4 pb-16 pt-24 text-center sm:px-6 lg:px-8">
        <div className={`transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight sm:text-5xl md:text-6xl">
            Онлайн-доска для
            <br />
            <span style={{ color: '#22c55e' }}>репетиторов</span>
            <br />
            по математике
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg" style={{ color: 'var(--text-secondary)' }}>
            Рисуйте формулы, записывайте голос, получайте конспект автоматически. Всё в одном окне браузера.
          </p>
          <div className="mt-8">
            <button
              onClick={goDemo}
              className="inline-flex rounded-xl px-8 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Попробовать бесплатно &rarr;
            </button>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              Без регистрации. Без оплаты.
            </p>
          </div>
        </div>

        {/* Typewriter formula */}
        <div className={`mt-6 transition-all duration-1000 delay-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          <span
            className="inline-block overflow-hidden whitespace-nowrap font-mono text-2xl tracking-wider"
            style={{
              color: 'var(--text-muted)',
              borderRight: '2px solid var(--accent)',
              animation: 'landingType 2.5s steps(20) forwards, landingBlink 0.7s step-end infinite',
            }}
          >
            ax² + bx + c = 0
          </span>
          <style>{`
            @keyframes landingType { from { width: 0 } to { width: 100% } }
            @keyframes landingBlink { 50% { border-color: transparent } }
          `}</style>
        </div>
      </header>

      {/* ── Problem / Solution ── */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
            {/* Problem */}
            <div className="rounded-2xl border p-6" style={{ backgroundColor: 'color-mix(in srgb, #ef4444 6%, var(--bg-primary))', borderColor: 'color-mix(in srgb, #ef4444 15%, var(--border))' }}>
              <h2 className="mb-4 text-xl font-bold">Проблема</h2>
              <ul className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {[
                  'Конспект вручную = 20 мин после каждого урока',
                  '5 программ: Zoom + Paint + WhatsApp + Календарь',
                  'Результат урока теряется после закрытия Zoom',
                  'Родитель не видит прогресс ребёнка',
                ].map((t, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-0.5 font-bold text-red-500">✗</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            {/* Solution */}
            <div className="rounded-2xl border p-6" style={{ backgroundColor: 'color-mix(in srgb, #22c55e 6%, var(--bg-primary))', borderColor: 'color-mix(in srgb, #22c55e 15%, var(--border))' }}>
              <h2 className="mb-4 text-xl font-bold">Решение</h2>
              <ul className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {[
                  'Конспект генерируется автоматически за 0 минут',
                  'Одна платформа: доска + запись + конспект + аналитика',
                  'Все уроки сохраняются, можно воспроизвести',
                  'Отчёт для родителя в один клик',
                ].map((t, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-0.5 font-bold text-green-500">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── Features ── */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold">Всё для урока</h2>
          <p className="mt-2 text-center" style={{ color: 'var(--text-secondary)' }}>Один инструмент вместо пяти</p>
        </FadeIn>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {([
            { Icon: Pencil, title: 'Тетрадная доска', desc: 'Клетка, формулы LaTeX, фигуры, графики. Как в тетради.' },
            { Icon: Mic, title: 'Запись урока', desc: 'Голос записывается. Ученик переслушивает объяснение.' },
            { Icon: FileText, title: 'Автоконспект', desc: 'AI превращает запись + доску в конспект для родителя.' },
            { Icon: BarChart3, title: 'Аналитика', desc: 'Прогресс ученика в графиках. Слабые и сильные темы.' },
            { Icon: Users, title: 'Совместная доска', desc: 'Ученик видит доску в реальном времени по ссылке.' },
            { Icon: Globe, title: 'Работает везде', desc: 'Браузер, планшет, телефон. Без установки.' },
          ] as const).map((f, i) => (
            <FadeIn key={i} delay={i * 80}>
              <div
                className="rounded-xl border p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--accent) 40%, var(--border))')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <f.Icon size={32} style={{ color: 'var(--accent)' }} />
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="mx-auto mt-16 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="text-3xl font-bold">Как это работает</h2>
          <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>Три простых шага</p>
        </FadeIn>
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            { n: '1', title: 'Создайте урок', desc: 'Один клик — доска готова. Поделитесь ссылкой с учеником.' },
            { n: '2', title: 'Проведите урок', desc: 'Рисуйте, объясняйте, давайте задания. Всё записывается.' },
            { n: '3', title: 'Получите конспект', desc: 'AI создаёт конспект. Отправьте ученику и родителю.' },
          ].map((s, i) => (
            <FadeIn key={i} delay={i * 120}>
              <div className="relative text-center">
                {/* Dashed connector line between steps */}
                {i < 2 && (
                  <div
                    className="absolute left-[calc(50%+28px)] top-5 hidden h-px sm:block"
                    style={{
                      width: 'calc(100% - 56px)',
                      backgroundImage: 'repeating-linear-gradient(90deg, var(--border) 0, var(--border) 6px, transparent 6px, transparent 12px)',
                    }}
                  />
                )}
                <div
                  className="relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {s.n}
                </div>
                <h3 className="mt-3 font-semibold">{s.title}</h3>
                <p className="mx-auto mt-1 max-w-[220px] text-sm" style={{ color: 'var(--text-secondary)' }}>{s.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <FadeIn className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl py-12 text-center text-white" style={{ backgroundColor: 'var(--accent)' }}>
          <h2 className="text-3xl font-bold">Начните прямо сейчас</h2>
          <p className="mt-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Бесплатно. Без регистрации. Без ограничений.</p>
          <button
            onClick={goDemo}
            className="mt-6 rounded-xl bg-white px-8 py-3 font-semibold transition-all hover:bg-blue-50 active:scale-[0.98]"
            style={{ color: 'var(--accent)' }}
          >
            Открыть доску &rarr;
          </button>
        </div>
      </FadeIn>

      {/* ── Footer ── */}
      <footer className="mx-auto mt-16 max-w-7xl border-t px-4 py-8 text-center text-sm sm:px-6 lg:px-8" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
        Rep Desk &copy; 2026
      </footer>
    </div>
  )
}
