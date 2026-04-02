cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && npx vitest run && git push.

БЛОК 1: Тесты BoardState FULL. Для КАЖДОГО из 19 типов: test add -> length=1, test remove -> length=0. (38 тестов). test serialize/deserialize round-trip (1). test clearPage (1). test duplicatePage (1). test undo/redo для stroke, text, latex, shape, sticker (5). Итого 46 тестов.
git commit -am "Tests: BoardState 46 complete CRUD"

БЛОК 2: Тесты Problem Generators. ВСЕ 17 generators x difficulty 1,3,5. test problem not empty, answer not empty. 17x3=51 тестов.
git commit -am "Tests: 51 problem generator tests"

БЛОК 3: Тесты AI modules. BoardAnalyzer detect 5 topics (5). HomeworkGenerator (2). EquationSolver linear+quadratic+system (3). GeometryCalc rect+triangle+circle (3). UnitConverter cm-m, kg-g, deg-rad (3). SpacedRepetition SM-2 (2). Итого 18 тестов.
git commit -am "Tests: 18 AI module tests"

БЛОК 4: Тесты utilities. safeParse valid/invalid/null (3). formatTime (3). Douglas-Peucker simplify (2). Итого 8.
git commit -am "Tests: 8 utility tests"

БЛОК 5: TypeScript strict. Проверь tsconfig strict:true. Если нет -- включи. npx tsc --noEmit. Почини ВСЕ ошибки: missing null checks, implicit any, untyped params.
git commit -am "TypeScript strict mode"

БЛОК 6: Bundle optimization. npm run build -- покажи chunks. Dynamic import для mathjs: const math = await import('mathjs'). Dynamic import для jszip. Tree-shaking: named imports.
git commit -am "Bundle: optimized imports"

БЛОК 7: Memory leak check. grep useEffect во всех tsx. Для каждого: cleanup return? setInterval->clearInterval? addEventListener->removeEventListener? WebSocket->disconnect? Если нет cleanup -- ДОБАВЬ.
git commit -am "Memory: useEffect cleanups"

БЛОК 8: JSON safety. grep JSON.parse во всех ts/tsx. Создай safeParse utility. Замени ВСЕ JSON.parse на safeParse с fallback.
git commit -am "JSON safety: safeParse everywhere"
