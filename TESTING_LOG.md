# Rep Desk — Testing Log

**Date:** 2026-04-04
**Files:** 108 (src/*.ts + *.tsx + *.css)
**Lines:** ~21 250
**Build:** OK (5.8s, ~2.9 MB dist, ~290 KB gzip)
**TSC:** 0 errors
**Vitest:** 410/410 passed (16 files, 2.7s)
**Playwright:** 103 E2E tests (4 spec files)

## Unit Tests (Vitest)

| Suite | Tests |
|-------|-------|
| BoardState | serialization, undo/redo, multi-page, object CRUD |
| EquationSolver | linear, quadratic, systems |
| ShapeRecognition | geometry detection |
| ProblemGenerator | 14 topics × 5 levels |
| Templates | lesson templates |
| Achievements | badge logic |
| Analytics | metrics computation |
| ConspectusService | board→markdown, escapeHtml |
| **Total** | **410 passed** |

## E2E Tests (Playwright)

| Spec | Tests | Status |
|------|-------|--------|
| quick-10.spec.ts | 10 | All pass |
| playwright-20.spec.ts | 20 | All pass |
| e2e-full-50.spec.ts | 50 | All pass |
| browser-tests.spec.ts | 23 | All pass |
| **Total** | **103** | **All pass** |

Coverage: landing, board, pen, highlighter, eraser, text, LaTeX, line, arrow, circle, rect, graph, hand pan, zoom, dark mode, hybrid theme, timer, export, search, undo/redo, select, copy/paste, context menu, command palette, presentation mode, student join, notes, flashcards, keyboard shortcuts.

## Deploy

```
npm run build → dist/ (2.9 MB)
Netlify: drag dist/ to netlify.com/drop
```

## Bundle

| Chunk | Size | Gzip |
|-------|------|------|
| vendor (React) | 130 KB | 42 KB |
| katex | 264 KB | 77 KB |
| konva | 307 KB | 94 KB |
| index (app) | 966 KB | 274 KB |
