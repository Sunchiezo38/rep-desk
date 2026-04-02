cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && npx vitest run && git push.

БЛОК 1: Adaptive practice V2. Student решает задачи: 3 правильных подряд -> difficulty++. 2 неправильных -> difficulty--. Streak показать. Результаты с процентом. localStorage practice_results.
git commit -am "Adaptive practice difficulty"

БЛОК 2: Spaced repetition auto-cards. После урока: каждая формула с доски -> FlashCard автоматически. Notification на dashboard: N формул на повторение. SM-2 algorithm.
git commit -am "Spaced rep: auto-cards from lesson"

БЛОК 3: Lesson quality score. BoardAnalyzer: completeness (теория+примеры+самостоятельная), structure (заголовки+формулы+объяснения), engagement (quiz+exercises+annotations). Score 0-100. Показать после урока.
git commit -am "Lesson quality score 0-100"

БЛОК 4: Parent report V3. Секция Домашнее задание. Секция Рекомендуемые ресурсы (Khan Academy RU, 3Blue1Brown). SVG mini-chart в HTML. Telegram format.
git commit -am "Parent report v3"

БЛОК 5: Homework generator V2. BoardAnalyzer определяет тему -> ProblemGenerator генерит 5-10 задач. Опция Похожие задачи -- формулы с доски с другими коэффициентами. Export HTML print-friendly.
git commit -am "Homework gen v2: similar problems"

БЛОК 6: Teacher insights V2. Еще 2 графика: Темы по ученикам (stacked bar), Эффективность (scatter длительность vs задачи). Рекомендации: если мало формул -> Попробуйте LaTeX. Если < 30 мин -> Оптимально 40-50 мин.
git commit -am "Teacher insights: 7 charts"

БЛОК 7: Achievement 5 новых (итого 25). Сова -- урок после 21:00. Ранняя пташка -- до 9:00. Аналитик -- insights 5 раз. Дизайнер -- dark theme неделю. Полиглот -- переключил язык. confetti при unlock.
git commit -am "Achievements: 25 total"

БЛОК 8: ФИНАЛ. npx tsc --noEmit (0 errors). npm run build (0 errors). npx vitest run (ALL pass). git push origin main. find src/ -name "*.tsx" -o -name "*.ts" | wc -l. echo OVERNIGHT COMPLETE.
git commit -am "Overnight: final build"
