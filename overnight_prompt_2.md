cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && git push.

БЛОК 1: Problem Generator тема 16 Стереометрия. src/board/ai/problems/Stereometry.ts. difficulty 1: объем куба V=a^3. difficulty 2: объем призмы V=Sh. difficulty 3: объем пирамиды V=Sh/3. difficulty 4: объем конуса/цилиндра. difficulty 5: сечения. Рандомные числа, задача+steps+answer в LaTeX. 5 тестов.
git commit -am "Problem gen: stereometry"

БЛОК 2: Problem Generator тема 17 Координатная геометрия. CoordinateGeometry.ts. difficulty 1: расстояние между точками. difficulty 2: середина отрезка. difficulty 3: уравнение прямой. difficulty 4: расстояние от точки до прямой. difficulty 5: пересечение прямых. 5 тестов.
git commit -am "Problem gen: coordinate geometry"

БЛОК 3: Equation Solver -- кубические уравнения. Новый tab. x^3+ax^2+bx+c=0 с одним рациональным корнем. Подбор корня -- разложение -- решение квадратного. Пошаговое решение LaTeX.
git commit -am "Equation solver: cubic equations"

БЛОК 4: Math Reference темы 41-50. Стереометрия объемы, Координатная геометрия, Модуль числа свойства, Показательные уравнения, Показательные неравенства, Иррациональные уравнения, Текстовые задачи скорость-время, Задачи на смеси, Задачи на работу, Комбинаторика. Каждая 2-5 формул + tips.
git commit -am "Math reference: 50 topics"

БЛОК 5: Board Analyzer detect homework. Ищет ключевые слова задача/задание/реши/найди/вычисли/докажи. analysis.hasHomework=true, analysis.homeworkItems=[]. В lesson end: Обнаружено N заданий.
git commit -am "Board analyzer: detect homework"

БЛОК 6: Geometry Calculator V2 еще 5 фигур. Правильный шестиугольник (a->S,P), сектор (r,angle->S,arc), сегмент, усеченный конус (R,r,h->V,S), правильная пирамида. Итого 15.
git commit -am "Geometry calc: 15 shapes"

БЛОК 7: Geometry Templates еще 5. Правильная призма, усеченная пирамида, сфера с кругами, развертка куба, развертка цилиндра. Konva shapes + labels.
git commit -am "Templates: 5 stereometry"

БЛОК 8: Тесты для всего нового. Stereometry gen 5 diff (5), CoordGeom gen 5 diff (5), Cubic solver (3), Geometry calc 15 shapes (5). Итого 18 тестов.
git commit -am "Tests: 18 new for AI modules"
