cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если есть ошибки tsc или build — ПОЧИНИ ВСЕ до начала блоков. Потом делай 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: PROBLEM GENERATOR — ТЕМА 16: СТЕРЕОМЕТРИЯ (20 мин)
src/board/ai/problems/Stereometry.ts:
difficulty 1: объём куба/параллелепипеда (V=abc)
difficulty 2: объём призмы (V=Sh)
difficulty 3: объём пирамиды (V=Sh/3)
difficulty 4: объём конуса/цилиндра
difficulty 5: сечения тел (площадь сечения куба плоскостью)
Каждый: рандомные числа, задача + steps + answer в LaTeX.
5 тестов: каждый difficulty → assert problem not empty.
git commit -am "Problem gen: stereometry 5 difficulties"

БЛОК 2: PROBLEM GENERATOR — ТЕМА 17: КООРДИНАТНАЯ ГЕОМЕТРИЯ (20 мин)
src/board/ai/problems/CoordinateGeometry.ts:
difficulty 1: расстояние между точками
difficulty 2: середина отрезка
difficulty 3: уравнение прямой по 2 точкам
difficulty 4: расстояние от точки до прямой
difficulty 5: пересечение двух прямых
5 тестов.
git commit -am "Problem gen: coordinate geometry"

БЛОК 3: EQUATION SOLVER — КУБИЧЕСКИЕ УРАВНЕНИЯ (20 мин)
В EquationSolver: Tab "Кубическое уравнение".
x³ + px + q = 0 → метод Кардано (или подбор рациональных корней для простых случаев).
Для difficulty 1-3: один рациональный корень → разложить x³+ax²+bx+c = (x-x₁)(x²+dx+e) → решить квадратное.
Пошаговое решение с LaTeX. "Вставить на доску".
git commit -am "Equation solver: cubic equations"

БЛОК 4: MATH REFERENCE — ЕЩЁ 10 ТЕМ (20 мин)
Добавь темы 41-50: Стереометрия (объёмы), Координатная геометрия, Параметрические задачи, Модуль числа (свойства), Показательные уравнения, Показательные неравенства, Иррациональные уравнения, Текстовые задачи (скорость-время-расстояние), Задачи на смеси и сплавы, Задачи на работу. Каждая: 2-5 формул + tips.
git commit -am "Math reference: 50 topics total"

БЛОК 5: GEOMETRY TEMPLATES — ЕЩЁ 5 (15 мин)
Добавь шаблоны: правильная призма (hexagonal), усечённая пирамида, сфера с большими кругами, развёртка куба, развёртка цилиндра. Каждый: Konva shapes + text labels.
git commit -am "Templates: 5 stereometry templates"

БЛОК 6: BOARD ANALYZER — DETECT HOMEWORK (15 мин)
BoardAnalyzer: определять есть ли на доске "задания для ученика":
- Ищет ключевые слова: "задача", "задание", "реши", "найди", "вычисли", "докажи", "упростить"
- Если найдены → analysis.hasHomework = true, analysis.homeworkItems = [...found texts]
- Используется в lesson end: "Обнаружено 3 задания. Создать ДЗ?"
git commit -am "Board analyzer: detect homework items"

БЛОК 7: AUTO-CONSPECTUS — BOARD SCREENSHOTS (15 мин)
В generateSmartConspectus: вместо только текста и формул → также собирать данные о shapes/drawings. Добавь секцию "Чертежи и схемы" если на доске есть shapes (>3). Описание: "На странице N нарисовано: {count} фигур, {count} стрелок". Placeholders для скриншотов: "[Скриншот страницы N]".
git commit -am "Conspectus: shapes/drawings section"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && npx vitest run && git push origin main
