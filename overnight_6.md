cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки — ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: WELCOME DEMO LESSON — КРАСИВЫЙ (25 мин)
Первый визит: demo lesson который показывает ВСЕ возможности доски.

Страница 1 "Знакомство с Rep Desk":
- Текст "Добро пожаловать в Rep Desk!" (fontSize 32, center)
- Текст "Это ваша онлайн-доска для уроков математики" (fontSize 18)
- 3 LaTeX формулы для демо: $ax^2+bx+c=0$, $D=b^2-4ac$, $x_{1,2}=\frac{-b\pm\sqrt{D}}{2a}$
- Shape: rect рамка вокруг формул (blue, dashed)
- Annotation: ⭐ рядом с формулой корней

Страница 2 "Инструменты":
- Текст "Нажмите ? для списка горячих клавиш" (fontSize 20)
- Текст "B — карандаш, E — ластик, T — текст, F — формула" (fontSize 16)
- Несколько demo strokes (нарисованная стрелка)

Страница 3 — пустая с клеткой "Ваша страница — попробуйте!"

createDemoLesson() → boardState с этими данными.
Вызывается при первом визите если localStorage пуст.

git commit -am "Welcome: beautiful 3-page demo lesson"

БЛОК 2: LOADING STATES — EVERYWHERE (20 мин)
Каждая страница/компонент при загрузке данных → показать loading:
1. Dashboard: "Загрузка уроков..." + spinner (пока читаем localStorage)
2. Board: "Загрузка доски..." (пока deserialize)
3. Conspectus: "Генерация конспекта..." (пока generateSmartConspectus)
4. Settings: "Загрузка настроек..."

Loading component:
function LoadingSpinner({text}: {text?: string}) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
      {text && <p className="mt-3 text-sm text-gray-400">{text}</p>}
    </div>
  )
}

Хотя localStorage синхронный и мгновенный — loading state предотвращает flash of empty content.
git commit -am "Loading states: spinners on all pages"

БЛОК 3: EMPTY STATES — КРАСИВЫЕ (20 мин)
Каждая пустая страница → красивое empty state:

Dashboard (нет уроков):
<div className="text-center py-16">
  <div className="text-5xl mb-4">📚</div>
  <h3 className="text-lg font-medium mb-2">Нет уроков</h3>
  <p className="text-sm text-gray-400 mb-6">Создайте первый урок для начала работы</p>
  <button className="px-6 py-2 bg-blue-500 text-white rounded-lg">Создать урок →</button>
</div>

Board (пустая страница):
Полупрозрачный текст по центру: "Начните рисовать или нажмите T для текста"
Исчезает при первом action.

Conspectus (нет конспекта):
"Конспект будет создан после завершения урока"

Notifications (пустые):
"Нет уведомлений"

Search (нет результатов):
"Ничего не найдено"
git commit -am "Empty states: beautiful placeholders"

БЛОК 4: TOAST SYSTEM — POLISH (15 мин)
Проверь toast notifications:
1. Появляются top-right
2. Авто-исчезают через 3 сек
3. Типы: success (зелёный), error (красный), info (серый)
4. Иконка: ✅ ❌ ℹ
5. Плавная анимация появления/исчезновения
6. Max 3 одновременных toast (старые удаляются)
7. Dark theme: тёмный фон toast
git commit -am "Toasts: polished with animation and dark theme"

БЛОК 5: FAVICON + MANIFEST FINAL (10 мин)
Проверь:
1. public/favicon.svg существует (синий квадрат с R)
2. public/manifest.json корректный
3. index.html: <link rel="icon"> + <link rel="manifest">
4. <meta name="theme-color" content="#3b82f6">
5. PWA installable (если manifest корректный)
git commit -am "Favicon + manifest: verified"

БЛОК 6: SEO + META FINAL (10 мин)
index.html:
<title>Rep Desk — Онлайн-доска для репетиторов по математике</title>
<meta name="description" content="Проводите уроки математики онлайн. Тетрадная доска, LaTeX формулы, автоматический конспект. Бесплатно.">
<meta property="og:title" content="Rep Desk — Онлайн-доска для репетиторов">
<meta property="og:description" content="Тетрадная доска + автоконспект. Бесплатно.">
<meta property="og:image" content="/og-image.svg">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Rep Desk","applicationCategory":"EducationApplication"}</script>
git commit -am "SEO: complete meta tags"

БЛОК 7: README FINAL (15 мин)
Обнови README.md с ФИНАЛЬНЫМ списком фич (только работающие), tech stack, quick start, deploy, hotkeys, API, contributing. Честный и полный.
git commit -am "README: final comprehensive"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && npx vitest run && git push origin main
echo "Overnight prompt 6 complete"
