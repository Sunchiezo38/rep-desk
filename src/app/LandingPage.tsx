import { useState, useEffect } from 'react'

export function LandingPage({ onStart }: { onStart: (lessonId: string) => void }) {
  const goDemo = () => onStart(crypto.randomUUID())
  const [visible, setVisible] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setVisible(true)) }, [])

  return (
    <div className="min-h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Subtle grid-paper background overlay */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `
            linear-gradient(var(--accent) 1px, transparent 1px),
            linear-gradient(90deg, var(--accent) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Nav */}
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white text-sm font-bold"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            RD
          </div>
          <span className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Rep Desk
          </span>
        </div>
        <button
          onClick={goDemo}
          className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Попробовать
        </button>
      </nav>

      {/* Hero */}
      <header
        className={`relative mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-32 transition-all duration-1000 delay-150 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {/* Decorative math symbols floating */}
        <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
          <span className="absolute left-[8%] top-[15%] text-6xl opacity-[0.04] rotate-12" style={{ color: 'var(--accent)' }}>∫</span>
          <span className="absolute right-[12%] top-[10%] text-5xl opacity-[0.05] -rotate-6" style={{ color: 'var(--accent)' }}>π</span>
          <span className="absolute left-[5%] bottom-[20%] text-7xl opacity-[0.03] rotate-[-15deg]" style={{ color: 'var(--accent)' }}>Σ</span>
          <span className="absolute right-[8%] bottom-[25%] text-4xl opacity-[0.04] rotate-[20deg]" style={{ color: 'var(--accent)' }}>√</span>
          <span className="absolute left-[45%] top-[5%] text-5xl opacity-[0.03] rotate-6" style={{ color: 'var(--accent)' }}>Δ</span>
          <span className="absolute right-[30%] bottom-[10%] text-6xl opacity-[0.04] -rotate-12" style={{ color: 'var(--accent)' }}>∞</span>
        </div>

        <div className="relative text-center">
          <div
            className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            Для репетиторов по математике 5–11 класс, подготовка к ОГЭ и ЕГЭ
          </div>

          <h1
            className="mx-auto mb-6 max-w-4xl text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl"
            style={{ color: 'var(--text-primary)' }}
          >
            Онлайн-доска для{' '}
            <span
              className="relative inline-block"
              style={{ color: 'var(--accent)' }}
            >
              репетиторов
              <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 200 8" preserveAspectRatio="none" height="6">
                <path d="M0 5 Q50 0 100 5 T200 5" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
              </svg>
            </span>
            <br className="hidden sm:inline" />{' '}
            по математике
          </h1>

          <p
            className="mx-auto mb-10 max-w-2xl text-base leading-relaxed sm:text-lg md:text-xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            Проводите уроки на тетрадной доске. Записывайте голос.
            Получайте PDF-конспект автоматически. Бесплатно.
          </p>

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={goDemo}
              className="group relative rounded-xl px-8 py-3.5 text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] sm:text-lg"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span className="relative z-10">Попробовать бесплатно &rarr;</span>
              <div
                className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ boxShadow: '0 8px 32px color-mix(in srgb, var(--accent) 35%, transparent)' }}
              />
            </button>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Без регистрации. Без оплаты.
            </span>
          </div>
        </div>
      </header>

      {/* Problem → Solution */}
      <section
        className={`mx-auto mb-24 max-w-6xl px-4 sm:px-6 lg:px-8 transition-all duration-1000 delay-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          {/* Problem */}
          <div
            className="rounded-2xl border p-6 sm:p-8"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-lg">
                &#10007;
              </div>
              <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
                Проблема
              </h2>
            </div>
            <ul className="space-y-3.5">
              {[
                'Конспект вручную = 20 мин после каждого урока',
                '5 программ: Zoom + Paint + WhatsApp + Календарь',
                'Результат урока теряется после закрытия Zoom',
                'Родитель не видит прогресс ребёнка',
              ].map((t, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-xs text-red-500">
                    &#10007;
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Solution */}
          <div
            className="rounded-2xl border p-6 sm:p-8"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 20%, var(--border))',
              backgroundColor: 'var(--bg-card)',
              boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 5%, transparent)',
            }}
          >
            <div className="mb-5 flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 10%, transparent)' }}
              >
                &#10003;
              </div>
              <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
                Решение
              </h2>
            </div>
            <ul className="space-y-3.5">
              {[
                'Конспект генерируется автоматически за 0 минут',
                'Одна платформа: доска + запись + конспект + аналитика',
                'Все уроки сохраняются, можно воспроизвести',
                'Отчёт для родителя в один клик',
              ].map((t, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    &#10003;
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        className="relative py-20"
        style={{ backgroundColor: 'var(--bg-secondary)' }}
      >
        {/* Top divider line */}
        <div className="absolute inset-x-0 top-0 h-px" style={{ backgroundColor: 'var(--border)' }} />

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <h2 className="mb-3 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Всё для урока математики
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Один инструмент вместо пяти
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: '\u270F\uFE0F', title: 'Тетрадная доска', desc: 'Клетка, формулы LaTeX, фигуры, графики. Как в тетради, только удобнее.', accent: true },
              { icon: '\uD83C\uDFA4', title: 'Запись урока', desc: 'Голос записывается автоматически. Ученик может переслушать объяснение.' },
              { icon: '\uD83D\uDCC4', title: 'Автоконспект', desc: 'AI превращает запись + доску в конспект. Отправьте родителю.', accent: true },
              { icon: '\uD83D\uDCCA', title: 'Аналитика', desc: 'Прогресс ученика в графиках. Слабые и сильные темы.' },
              { icon: '\uD83C\uDFAC', title: 'Manim анимации', desc: '8 математических анимаций. Производная, Пифагор, интеграл.' },
              { icon: '\uD83D\uDCC8', title: 'Графики функций', desc: 'Интерактивный построитель с формулами и осями.' },
              { icon: '\uD83C\uDFAE', title: 'Квизы', desc: 'Создайте опрос на уроке. Ученик отвечает — вы видите результат.' },
              { icon: '\uD83D\uDD17', title: 'Совместная доска', desc: 'Отправьте ссылку ученику. Он видит доску в реальном времени.', accent: true },
              { icon: '\uD83D\uDCF1', title: 'Работает везде', desc: 'Браузер, планшет, телефон. Без установки.' },
            ].map((f, i) => (
              <div
                key={i}
                className="group relative rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  borderColor: f.accent ? 'color-mix(in srgb, var(--accent) 15%, var(--border))' : 'var(--border)',
                  backgroundColor: 'var(--bg-card)',
                }}
              >
                {f.accent && (
                  <div
                    className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ boxShadow: '0 4px 20px color-mix(in srgb, var(--accent) 8%, transparent)' }}
                  />
                )}
                <div className="relative">
                  <div className="mb-3 text-2xl">{f.icon}</div>
                  <h3 className="mb-1.5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {f.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom divider */}
        <div className="absolute inset-x-0 bottom-0 h-px" style={{ backgroundColor: 'var(--border)' }} />
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-14 text-center">
          <h2 className="mb-3 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            Как это работает
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Три шага — от создания до конспекта
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {[
            { step: '1', title: 'Создайте урок', desc: 'Один клик — доска готова. Поделитесь ссылкой.' },
            { step: '2', title: 'Проведите урок', desc: 'Рисуйте, объясняйте, давайте задания. Всё записывается.' },
            { step: '3', title: 'Получите конспект', desc: 'AI создаёт конспект. Отправьте ученику и родителю.' },
          ].map((s, i) => (
            <div key={i} className="relative text-center">
              {/* Connector line between steps */}
              {i < 2 && (
                <div
                  className="absolute left-[calc(50%+28px)] top-5 hidden h-px sm:block"
                  style={{
                    width: 'calc(100% - 56px)',
                    backgroundImage: `repeating-linear-gradient(90deg, var(--border) 0, var(--border) 6px, transparent 6px, transparent 12px)`,
                  }}
                />
              )}
              <div
                className="relative mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full text-base font-bold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {s.step}
              </div>
              <h3 className="mb-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {s.title}
              </h3>
              <p className="mx-auto max-w-[220px] text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20">
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'var(--accent)' }}
        />
        {/* Grid pattern on CTA */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
            `,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
            Начните прямо сейчас
          </h2>
          <p className="mb-8 text-sm text-white/70 sm:text-base">
            Бесплатно. Без регистрации. Без ограничений.
          </p>
          <button
            onClick={goDemo}
            className="rounded-xl bg-white px-8 py-3.5 text-base font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] sm:text-lg"
            style={{ color: 'var(--accent)' }}
          >
            Открыть доску &rarr;
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-xs sm:flex-row sm:px-6 lg:px-8"
        style={{ color: 'var(--text-muted)' }}
      >
        <span>Rep Desk &copy; {new Date().getFullYear()}</span>
        <span>Обратная связь: repdesk@example.com</span>
      </footer>
    </div>
  )
}
