export function LandingPage({ onStart }: { onStart: (lessonId: string) => void }) {
  const handleStart = () => {
    const id = crypto.randomUUID()
    onStart(id)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <span className="text-lg font-bold text-gray-800">Rep Desk</span>
          <button
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
            onClick={handleStart}
          >
            Начать урок
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-20 text-center">
        <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-tight text-gray-900">
          Онлайн-доска для репетиторов по математике
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-gray-500">
          Проводите уроки, рисуйте формулы на доске, получайте конспект автоматически
        </p>
        <button
          className="mt-8 rounded-lg bg-blue-500 px-8 py-3 text-base font-medium text-white shadow-lg hover:bg-blue-600"
          onClick={handleStart}
        >
          Начать урок
        </button>
      </section>

      {/* Features */}
      <section className="border-t border-gray-100 bg-gray-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-gray-800">
            Возможности
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <FeatureCard
              title="Интерактивная доска"
              description="Рисование, текст, LaTeX-формулы, фигуры, сетка. Всё как в тетради, но удобнее."
            />
            <FeatureCard
              title="Автоматический конспект"
              description="Запись урока, расшифровка речи и генерация конспекта с формулами одной кнопкой."
            />
            <FeatureCard
              title="Realtime-синхронизация"
              description="Учитель и ученик видят одну доску. WebSocket-соединение с мгновенной передачей."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-gray-800">
            Как это работает
          </h2>
          <div className="space-y-6">
            <Step n={1} title="Создайте урок" text="Нажмите 'Начать урок' — откроется доска с записью." />
            <Step n={2} title="Пригласите ученика" text="Скопируйте ссылку и отправьте ученику. Он присоединится к доске." />
            <Step n={3} title="Получите конспект" text="Завершите урок — система расшифрует запись и сгенерирует конспект с формулами." />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-6 py-6 text-center text-sm text-gray-400">
        Rep Desk &copy; 2026
      </footer>
    </div>
  )
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="mb-2 text-lg font-semibold text-gray-800">{title}</h3>
      <p className="text-sm leading-relaxed text-gray-500">{description}</p>
    </div>
  )
}

function Step({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-bold text-white">
        {n}
      </div>
      <div>
        <h4 className="font-semibold text-gray-800">{title}</h4>
        <p className="text-sm text-gray-500">{text}</p>
      </div>
    </div>
  )
}
