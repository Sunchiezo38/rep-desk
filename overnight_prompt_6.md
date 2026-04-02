cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && git push.

БЛОК 1: Dark theme ПОЛНАЯ проверка. Прочитай КАЖДЫЙ компонент. Если hardcoded bg-white -- замени на var(--bg-primary). Если text-black -- var(--text-primary). Проверь: Toolbar, TopBar, PagePanel, Board canvas, Grid dots, ВСЕ модалы, Context menu, Dashboard, Landing, Settings, Notifications, Command palette, Inputs, Tooltips. Default pen color белый в dark.
git commit -am "Dark theme: 100 percent coverage"

БЛОК 2: Responsive 1280x720. Toolbar overflow-y:auto если не помещается. Top bar compact: icons only если overflow. Modals max-h-80vh overflow-y-auto. Board min-width 600px.
git commit -am "Responsive: 1280x720 verified"

БЛОК 3: Все модалы Escape + backdrop. grep Modal/Dialog/Palette в tsx. Для каждого: useEffect keydown Escape -> onClose. Backdrop onClick -> onClose (if target===overlay).
git commit -am "Modals: escape and backdrop close"

БЛОК 4: Prevent default conflicts. handleKeyDown: Ctrl+S e.preventDefault -> save. Ctrl+D -> duplicate. Ctrl+K -> command palette. Ctrl+P -> export/print. Не дать браузеру перехватить.
git commit -am "Prevent default: Ctrl+S/D/K/P"

БЛОК 5: Console cleanup. grep console.log в ts/tsx -- УДАЛИ ВСЕ кроме console.error. grep TODO/FIXME/HACK -- реши или удали. grep document.body.style.cursor -- удали.
git commit -am "Cleanup: no console.log no TODO"

БЛОК 6: SEO final. index.html: title Rep Desk, meta description, og:title, og:description, og:image /og-image.svg, twitter:card, JSON-LD WebApplication schema. Favicon link. Manifest link.
git commit -am "SEO: complete meta tags"

БЛОК 7: README final. Честный список РАБОТАЮЩИХ фич. Tech stack. Quick start npm install && npm run dev. Deploy: npm run build + netlify drop. Hotkeys таблица. Тесты npx vitest run.
git commit -am "README: final honest docs"

БЛОК 8: TESTING_LOG final update. Все метрики. Все фичи с актуальными статусами. Known issues. Deploy instructions. Обнови test_checklist.xlsx.
git commit -am "TESTING_LOG: final comprehensive"
