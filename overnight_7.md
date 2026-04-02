cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки — ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: ВСЕ МОДАЛЫ — ESCAPE + BACKDROP (20 мин)
grep -rn "Modal\|modal\|Dialog\|Palette" src/ --include="*.tsx" -l
Для КАЖДОГО найденного модала: добавь если нет:
useEffect(() => { const h = (e:KeyboardEvent) => { if(e.key==='Escape') onClose() }; window.addEventListener('keydown',h); return ()=>window.removeEventListener('keydown',h) }, [])
И backdrop click: onClick на overlay div → onClose (если target === overlay сам, не children).
git commit -am "Modals: escape + backdrop click on all"

БЛОК 2: ВСЕ JSON.PARSE — SAFE (15 мин)
grep -rn "JSON.parse" src/ --include="*.ts" --include="*.tsx"
Создай src/shared/utils.ts:
export function safeParse<T>(json: string|null|undefined, fallback: T): T { if(!json) return fallback; try { return JSON.parse(json) } catch { return fallback } }
Замени КАЖДЫЙ JSON.parse на safeParse с правильным fallback.
git commit -am "JSON safety: safeParse everywhere"

БЛОК 3: ВСЕ useEffect — CLEANUP (20 мин)
grep -rn "useEffect" src/ --include="*.tsx" -l
Для КАЖДОГО файла: прочитай все useEffect. Если есть setInterval/addEventListener/setTimeout без cleanup → ДОБАВЬ cleanup.
git commit -am "Memory: useEffect cleanup everywhere"

БЛОК 4: CONSOLE CLEANUP (10 мин)
grep -rn "console.log" src/ --include="*.ts" --include="*.tsx" | grep -v console.error | grep -v node_modules
УДАЛИ ВСЕ console.log.
grep -rn "TODO\|FIXME\|HACK\|XXX" src/ — реши или удали.
git commit -am "Cleanup: no console.log, no TODO"

БЛОК 5: PREVENT DEFAULT (10 мин)
В handleKeyDown: для Ctrl+S, Ctrl+D, Ctrl+K, Ctrl+P → e.preventDefault() ПЕРЕД нашей логикой. Иначе browser перехватывает.
git commit -am "Prevent default: Ctrl+S/D/K/P intercepted"

БЛОК 6: RESPONSIVE CHECK (15 мин)
При 1280×720:
1. Toolbar: если overflow → overflow-y:auto + max-height:calc(100vh-80px)
2. Top bar: если buttons overflow → уменьши gap, padding, скрой текст (только icons)
3. Modals: max-height:80vh + overflow-y:auto
4. Board: min-width 600px
git commit -am "Responsive: 1280x720 verified"

БЛОК 7: DARK THEME — EDGE CASES (15 мин)
Проверь dark theme для:
1. textarea/input: dark bg + light text + visible border
2. Dropdown/select: dark bg
3. Range slider: dark track
4. Color picker: border visible on dark
5. Eraser circle: visible on dark canvas
6. Selection box: visible on dark
7. Context menu: dark bg
git commit -am "Dark theme: edge cases fixed"

БЛОК 8: ФИНАЛ + TESTING_LOG UPDATE
npx tsc --noEmit && npm run build && npx vitest run && git push origin main
Обнови TESTING_LOG.md с финальными метриками.
git commit -am "TESTING_LOG: overnight final update" && git push origin main
