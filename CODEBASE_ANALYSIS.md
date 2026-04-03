# Rep Desk — Codebase Analysis Report

**Date:** 2026-04-04
**Branch:** master (only branch)
**Commit:** 49e6622

---

## SECTION 1: Repository Structure

```
rep-desk/
├── src/                    # 107 files, 21,096 lines
│   ├── app/                # 10 pages/views
│   ├── board/              # Canvas, state, AI, replay, tools
│   ├── shared/             # UI components, modals, widgets
│   ├── services/           # Conspectus, STT, HTML export
│   ├── audio/              # AudioRecorder
│   ├── assets/             # (empty — icons via lucide-react)
│   ├── __tests__/          # 4 test files
│   └── board/__tests__/    # 12 test files
├── e2e/                    # 5 Playwright spec files (133 tests)
├── public/                 # favicon, og-image, manifest, _redirects
├── dist/                   # Production build (2.9 MB)
└── index.html              # SEO-optimized entry
```

**Note:** There is NO gemini branch. The repository has only `master` and `gh-pages`. The codex-fork directory is a stale local copy of the same repo.

---

## SECTION 2: Architecture

**Stack:** React 18 + TypeScript + Vite 6 + Konva.js + KaTeX + Tailwind CSS 4

**Entry flow:**
```
main.tsx → ErrorBoundary → ThemeProvider → App
  App → LandingPage | DashboardPage | LessonPage | ConspectusPage | ReplayPage | ProfilePage | StudentJoinPage
  LessonPage → Board (Konva canvas) + Toolbar + 19 modals/panels
```

**State management:** Local React state (useState/useRef). No Redux/Zustand. BoardState class (804 lines) handles all board data with 48 methods.

**Persistence:** localStorage for board data, settings, profiles, notes, versions. Optional WebSocket for real-time sync (requires backend).

**Build:** Vite with manual chunks (vendor/katex/konva). 5.8s build time. Code-split by library.

---

## SECTION 3: File Inventory (Top 20 by size)

| # | File | Lines | Role |
|---|------|-------|------|
| 1 | board/Board.tsx | 2,311 | Canvas rendering (23+ element types) |
| 2 | app/LessonPage.tsx | 1,751 | Lesson orchestration (40+ state vars) |
| 3 | board/ai/MathReference.ts | 1,655 | Math topic data (30 topics, 100+ formulas) |
| 4 | board/ai/problems/generators.ts | 1,161 | Problem generation (14 topics × 5 levels) |
| 5 | board/BoardState.ts | 804 | Board state + undo/redo (48 methods) |
| 6 | shared/Toolbar.tsx | 496 | Tool panel UI |
| 7 | board/manim/scenes.ts | 479 | Manim animation data |
| 8 | app/StudentJoinPage.tsx | 418 | Student view |
| 9 | board/ai/EquationSolver.ts | 329 | Linear/quadratic/system solver |
| 10 | app/ReplayPage.tsx | 295 | Lesson replay with timeline |
| 11 | board/LatexModal.tsx | 292 | LaTeX formula editor |
| 12 | app/ProfilePage.tsx | 281 | Settings + profile |
| 13 | app/DashboardPage.tsx | 280 | Lesson list + stats |
| 14 | app/App.tsx | 272 | Routing + lesson lifecycle |
| 15 | app/ConspectusPage.tsx | 253 | Auto-generated lesson summary |
| 16 | board/ai/GeometryCalculator.ts | 243 | 10 geometric shape formulas |
| 17 | board/ai/BoardAnalyzer.ts | 232 | Topic/difficulty detection |
| 18 | app/LandingPage.tsx | 215 | Marketing page |
| 19 | board/tools/AdaptivePractice.tsx | 213 | Practice mode with scoring |
| 20 | board/ai/UnitConverter.ts | 201 | 6-category converter |

---

## SECTION 4: Feature Completeness

### Fully Working (verified via tests + manual review)
- Drawing: pen, highlighter, eraser, text, LaTeX, shapes, images, annotations
- Board: undo/redo (50 steps), copy/paste, multi-select, zoom 25-200%, pan, 7 grid types
- Pages: up to 50, duplicate, delete, reorder, background colors
- Modals: calculator, timer, notebook, ruler, sticker, fraction, coord axes, number line, mult table
- Lesson: timer + Pomodoro, audio recording, invite link, end → conspectus
- Export: PNG (smart bbox), HTML, Markdown, parent report
- UI: 3 themes, 30+ hotkeys, command palette, search Ctrl+F, shortcuts trainer
- Data: auto-save, versioning (5 min snapshots), backup/restore, import/export
- Student: join page, WebSocket sync, emoji reactions
- External: Desmos embed, Wolfram Alpha check, QR code invite

### Code Exists But NOT Wired to UI
These AI modules are fully implemented but not accessible via command palette:
- EquationSolver.ts (329 lines) — solve linear/quadratic/systems
- GeometryCalculator.ts (243 lines) — 10 shape formulas
- UnitConverter.ts (201 lines) — 6 categories
- MathReference.ts (1,655 lines) — 30 topics encyclopedia
- generators.ts (1,161 lines) — problem generation
- HomeworkGenerator.ts (133 lines) — auto-HW from board
- HintSystem.ts (170 lines) — step-by-step hints

**Total unwired but complete code: ~3,892 lines**

### Not Implemented
- Real backend (WebSocket, STT, AI conspectus) — graceful fallback to local
- Protractor canvas rendering (UI button exists, shape doesn't render)
- WebRTC voice chat

---

## SECTION 5: Test Coverage

| Type | Count | Framework |
|------|-------|-----------|
| Unit tests | 410 | Vitest 4.1.2 |
| E2E tests | 133 | Playwright 1.59.1 |
| **Total** | **543** | |

**Unit test areas:** BoardState mutations, equation solving, problem generation, geometry calculations, shape recognition, spaced repetition, template system, analytics, critical regressions.

**E2E test areas:** Landing, board creation, all drawing tools, undo/redo, copy/paste, shapes, pan/zoom, themes, timer, export, search, notebook, ruler, sticker, student join, full user journeys.

---

## SECTION 6: Build Health

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | OK (5.8s) |
| `npx vitest run` | 410/410 pass |
| Playwright | 133/133 pass |
| dist/ size | 2.9 MB |
| gzip total | ~503 KB |

---

## SECTION 7: Golden Core Files (most critical)

1. **src/board/BoardState.ts** — All board data logic. Touch with extreme care.
2. **src/board/Board.tsx** — All canvas rendering. 2,311 lines of visual logic.
3. **src/app/LessonPage.tsx** — Lesson orchestration hub. 1,751 lines.
4. **src/app/App.tsx** — Routing and lesson lifecycle. Entry point.
5. **src/board/types.ts** — Type definitions used everywhere.
6. **src/shared/Toolbar.tsx** — Tool panel. UI backbone.
7. **src/board/LatexModal.tsx** — LaTeX editor. Core for math features.
8. **src/board/GraphModal.tsx** — Graph plotter.
9. **src/shared/ThemeProvider.tsx** — Theme system.
10. **src/index.css** — CSS variables for all themes.

---

## SECTION 8: Risk Assessment

### High Risk (don't touch casually)
- `BoardState.ts` — Breaking serialization = data loss
- `Board.tsx` — Breaking rendering = blank canvas
- `LessonPage.tsx` — Breaking state = entire lesson view broken
- `App.tsx` — Breaking routing = app won't load
- `types.ts` — Breaking types = cascading TS errors

### Medium Risk
- `Toolbar.tsx` — UI regression
- `ConspectusService.ts` — Broken conspectus generation
- `ReplayRecorder.ts` / `ReplayPlayer.ts` — Replay broken

### Low Risk (safe to modify)
- AI modules (not wired to UI)
- Individual modals (FractionModal, etc.)
- Documentation files
- Test files
- CSS/styling

---

## SECTION 9: Contradictions Found

1. **README says "333 тестов"** → Actually **410 tests** (outdated count in some places)
2. **README lists "Achievements: 15 бейджей"** → Achievement system was deleted as dead code
3. **README lists "Calendar Widget"** → Deleted as dead code
4. **README lists "Notification Center"** → Deleted as dead code
5. **DEPLOY.md says "Total ~2.1 MB"** → Actually **2.9 MB**
6. **AI features listed as working** → Code complete but 7 modules NOT accessible from UI

---

## SECTION 10: Recommendation

This is a **single-branch production-ready codebase**. No merge is needed — there is no competing branch.

**Next priorities:**
1. Wire 7 AI modules to command palette (3,892 lines of working code sitting unused)
2. Implement protractor canvas rendering
3. Code-split LessonPage.tsx (1,751 lines — could benefit from extraction)
4. Consider React.lazy for heavy modals
