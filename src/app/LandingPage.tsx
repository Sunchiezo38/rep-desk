export function LandingPage({ onStart }: { onStart: (lessonId: string) => void }) {
  const goDemo = () => onStart(crypto.randomUUID())

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Nav */}
      <header className="mx-auto max-w-5xl px-6 pt-8 pb-20">
        <nav className="mb-16 flex items-center justify-between">
          <span className="text-xl font-bold text-blue-600">Rep Desk</span>
          <button onClick={goDemo} className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white hover:bg-blue-600">
            Попробовать
          </button>
        </nav>
        <div className="text-center">
          <h1 className="mb-6 text-4xl font-bold leading-tight text-[color:var(--text-primary)] md:text-5xl">
            Онлайн-доска для репетиторов<br />по математике
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-[color:var(--text-secondary)]">
            Проводите уроки на тетрадной доске. Записывайте голос. Получайте PDF-конспект автоматически. Бесплатно.
          </p>
          <button onClick={goDemo} className="rounded-lg bg-blue-500 px-8 py-3 text-lg font-medium text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-600">
            Попробовать бесплатно &rarr;
          </button>
          <p className="mt-3 text-sm text-[color:var(--text-muted)]">Без регистрации. Без оплаты.</p>
        </div>
      </header>

      {/* Target audience */}
      <section className="mx-auto max-w-5xl px-6 mb-12 text-center">
        <p className="inline-block rounded-full px-5 py-2 text-sm font-medium" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent)' }}>
          Для репетиторов по математике 5–11 класс, подготовка к ОГЭ и ЕГЭ
        </p>
      </section>

      {/* Problem → Solution */}
      <section className="mx-auto max-w-5xl px-6 mb-20">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="mb-4 text-2xl font-bold text-[color:var(--text-primary)]">Проблема</h2>
            <ul className="space-y-3 text-[color:var(--text-secondary)]">
              <li className="flex gap-3"><span className="text-red-500">&#10007;</span>Конспект вручную = 20 мин после каждого урока</li>
              <li className="flex gap-3"><span className="text-red-500">&#10007;</span>5 программ: Zoom + Paint + WhatsApp + Календарь</li>
              <li className="flex gap-3"><span className="text-red-500">&#10007;</span>Результат урока теряется после закрытия Zoom</li>
              <li className="flex gap-3"><span className="text-red-500">&#10007;</span>Родитель не видит прогресс ребёнка</li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-2xl font-bold text-[color:var(--text-primary)]">Решение</h2>
            <ul className="space-y-3 text-[color:var(--text-secondary)]">
              <li className="flex gap-3"><span className="text-green-500">&#10003;</span>Конспект генерируется автоматически за 0 минут</li>
              <li className="flex gap-3"><span className="text-green-500">&#10003;</span>Одна платформа: доска + запись + конспект + аналитика</li>
              <li className="flex gap-3"><span className="text-green-500">&#10003;</span>Все уроки сохраняются, можно воспроизвести</li>
              <li className="flex gap-3"><span className="text-green-500">&#10003;</span>Отчёт для родителя в один клик</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-[color:var(--bg-secondary)] py-16 mb-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold text-[color:var(--text-primary)]">Всё для урока математики</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: '\u270F\uFE0F', title: 'Тетрадная доска', desc: 'Клетка, формулы LaTeX, фигуры, графики. Как в тетради, только удобнее.' },
              { icon: '\uD83C\uDFA4', title: 'Запись урока', desc: 'Голос записывается автоматически. Ученик может переслушать объяснение.' },
              { icon: '\uD83D\uDCC4', title: 'Автоконспект', desc: 'AI превращает запись + доску в конспект. Отправьте родителю.' },
              { icon: '\uD83D\uDCCA', title: 'Аналитика', desc: 'Прогресс ученика в графиках. Слабые и сильные темы.' },
              { icon: '\uD83C\uDFAC', title: 'Manim анимации', desc: '8 математических анимаций. Производная, Пифагор, интеграл.' },
              { icon: '\uD83D\uDCC8', title: 'Графики функций', desc: 'Интерактивный построитель с формулами и осями.' },
              { icon: '\uD83C\uDFAE', title: 'Квизы', desc: 'Создайте опрос на уроке. Ученик отвечает — вы видите результат.' },
              { icon: '\uD83D\uDD17', title: 'Совместная доска', desc: 'Отправьте ссылку ученику. Он видит доску в реальном времени.' },
              { icon: '\uD83D\uDCF1', title: 'Работает везде', desc: 'Браузер, планшет, телефон. Без установки.' },
            ].map((f, i) => (
              <div key={i} className="rounded-xl border border-[color:var(--border)] bg-[color:var(--bg-card)] p-6 shadow-sm">
                <div className="mb-3 text-3xl">{f.icon}</div>
                <h3 className="mb-2 font-semibold text-[color:var(--text-primary)]">{f.title}</h3>
                <p className="text-sm text-[color:var(--text-secondary)]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-4xl px-6 mb-20 text-center">
        <h2 className="mb-12 text-3xl font-bold text-[color:var(--text-primary)]">Как это работает</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { step: '1', title: 'Создайте урок', desc: 'Один клик — доска готова. Поделитесь ссылкой.' },
            { step: '2', title: 'Проведите урок', desc: 'Рисуйте, объясняйте, давайте задания. Всё записывается.' },
            { step: '3', title: 'Получите конспект', desc: 'AI создаёт конспект. Отправьте ученику и родителю.' },
          ].map((s, i) => (
            <div key={i}>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-500 text-xl font-bold text-white">{s.step}</div>
              <h3 className="mb-2 font-semibold text-[color:var(--text-primary)]">{s.title}</h3>
              <p className="text-sm text-[color:var(--text-secondary)]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-500 py-16 text-center">
        <h2 className="mb-4 text-3xl font-bold text-white">Начните прямо сейчас</h2>
        <p className="mb-8 text-blue-100">Бесплатно. Без регистрации. Без ограничений.</p>
        <button onClick={goDemo} className="rounded-lg bg-white px-8 py-3 text-lg font-semibold text-blue-600 shadow-lg transition hover:bg-blue-50">
          Открыть доску &rarr;
        </button>
      </section>

      {/* Footer */}
      <footer className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
        <span>Rep Desk &copy; {new Date().getFullYear()}</span>
        <span>Обратная связь: repdesk@example.com</span>
      </footer>
    </div>
  )
}
