cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки — ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: ТЕСТЫ — BOARDSTATE FULL COVERAGE (25 мин)
Создай src/board/__tests__/BoardStateComplete.test.ts:
Для КАЖДОГО из 19 типов объектов: test add → length=1, test remove → length=0. (38 тестов)
test serialize/deserialize round-trip с ВСЕМИ типами (1 тест)
test clearPage очищает ВСЕ (1 тест)
test duplicatePage копирует ВСЕ (1 тест)
test undo/redo для 5 основных типов (5 тестов)
Итого: 45 тестов.
git commit -am "Tests: BoardState 45 complete CRUD tests"

БЛОК 2: ТЕСТЫ — PROBLEM GENERATORS COMPLETE (20 мин)
src/board/__tests__/ProblemGeneratorsComplete.test.ts:
Для КАЖДОГО из 17 generators × difficulty 1,3,5 (не все 5 — для скорости):
test(`${topic} difficulty ${d}`, () => { const p = gen(d); expect(p.problem).toBeTruthy(); expect(p.answer).toBeTruthy() })
17 × 3 = 51 тест.
git commit -am "Tests: 51 problem generator tests"

БЛОК 3: ТЕСТЫ — AI MODULES (20 мин)
src/board/__tests__/AIModules.test.ts:
BoardAnalyzer: detect 5 topics (квадратные, линейные, тригонометрия, производные, геометрия) — 5 тестов
HomeworkGenerator: generate → has problems — 2 теста
EquationSolver: linear, quadratic, system — 3 теста
GeometryCalculator: rectangle, triangle, circle — 3 теста
UnitConverter: cm→m, kg→g, deg→rad — 3 теста
SpacedRepetition: SM-2 quality=5 → interval grows, quality=0 → interval=0 — 2 теста
LessonQualityScore: empty→0, full→high — 2 теста
Итого: 20 тестов.
git commit -am "Tests: 20 AI module tests"

БЛОК 4: ТЕСТЫ — UTILITIES (15 мин)
src/__tests__/utils.test.ts:
safeParse: valid JSON → parsed, invalid → fallback, null → fallback (3 теста)
Douglas-Peucker simplify: reduces points (2 теста)
formatTime: seconds → HH:MM:SS (3 теста)
Итого: 8 тестов.
git commit -am "Tests: 8 utility tests"

БЛОК 5: TYPE SAFETY — STRICT MODE (20 мин)
Проверь tsconfig.json: strict: true. Если нет → включи.
Запусти npx tsc --noEmit. Почини ВСЕ ошибки.
Типичные: missing null checks, implicit any, untyped parameters.
Для каждой ошибки: добавь правильный тип, null check, или type assertion.
git commit -am "TypeScript strict: all errors fixed"

БЛОК 6: BUNDLE SIZE OPTIMIZATION (20 мин)
npm run build — покажи размер каждого chunk.
Если main > 300KB:
1. Проверь что React.lazy используется для тяжёлых pages
2. Dynamic import для mathjs: const math = await import('mathjs')
3. Dynamic import для jszip: const JSZip = (await import('jszip')).default
4. Tree-shaking: import {evaluate} from 'mathjs' вместо import * as math from 'mathjs'
5. Удали неиспользуемые зависимости: npx depcheck
git commit -am "Bundle: optimized chunk sizes"

БЛОК 7: MEMORY LEAK CHECK (15 мин)
Проверь ВСЕ useEffect в проекте:
grep -rn "useEffect" src/ --include="*.tsx" --include="*.ts"
Для КАЖДОГО: есть ли cleanup return? setInterval → clearInterval? addEventListener → removeEventListener? setTimeout → clearTimeout? WebSocket → disconnect?
Если cleanup отсутствует → ДОБАВЬ.
git commit -am "Memory: all useEffect cleanups verified"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && npx vitest run && git push origin main
echo "Tests total:" && npx vitest run 2>&1 | grep "Tests" | tail -1
