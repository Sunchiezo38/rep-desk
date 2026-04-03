# Merge Recommendation — Rep Desk

## Status

**There is no merge to perform.** The repository has a single branch (`master`). No `gemini` branch exists — not locally, not on the remote (github.com/Sunchiezo38/rep-desk). The `codex-fork` directory is a stale local copy pointing to the same remote and same branch.

## Current State

The `master` branch is the golden core:
- 107 source files, 21,096 lines
- 410 unit tests, 133 E2E tests — all passing
- TypeScript 0 errors, build OK
- Production-ready (dist/ deployable to Netlify)

## If a Gemini Branch is Created Later

### Preferred Base: master (current)

**Why:** master has 543 passing tests, clean types, and 50+ working features. Any experimental branch should fork FROM this, not replace it.

### Files to NEVER overwrite from an experimental branch:
1. `src/board/BoardState.ts` — 48 methods, all tested
2. `src/board/Board.tsx` — 2,311 lines, 23+ element types
3. `src/app/App.tsx` — routing logic
4. `src/board/types.ts` — type definitions
5. `src/shared/ThemeProvider.tsx` — theme system

### Files safe to port FROM an experimental branch:
- New modals/widgets (if they don't break existing imports)
- New AI modules (independent)
- CSS additions (additive only)
- New test files

### Safe Port Order:
1. CSS additions first (lowest risk)
2. New standalone components (no Board.tsx changes)
3. New AI modules
4. Board.tsx additions (highest risk — test after each)

### Test Order After Each Step:
1. `npx tsc --noEmit` (must be 0 errors)
2. `npx vitest run` (must be 410+ pass)
3. `npm run build` (must succeed)
4. Manual smoke test: landing → board → draw → save

## Immediate Next Steps (no merge needed)

1. **Wire 7 AI modules to UI** — 3,892 lines of working code sitting unused:
   - EquationSolver → command palette action
   - GeometryCalculator → command palette action
   - UnitConverter → command palette action
   - MathReference → command palette action
   - Problem generators → practice mode integration
   - HomeworkGenerator → end-of-lesson flow
   - HintSystem → board context menu

2. **Fix protractor** — canvas rendering for the protractor shape

3. **Code-split** — LessonPage.tsx (1,751 lines) could extract timer, search, and overlay logic
