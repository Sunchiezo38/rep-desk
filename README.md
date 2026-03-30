# Rep Desk

Онлайн-доска для репетиторов по математике с автоматической генерацией конспектов.

## Quick Start

```bash
# Frontend only (no backend needed)
npm install && npm run dev
# → http://localhost:5173

# Full stack (Docker)
cp .env.production .env
docker compose -f docker-compose.prod.yml up
# → http://localhost

# With Manim animations
pip install manim
cd backend && uvicorn app.main:app --reload
```

## Features

| Category | Features |
|----------|----------|
| Board | Pen, highlighter, eraser, text, LaTeX (KaTeX), shapes (line/circle/rect), snap to grid |
| Math | Graph plotter, equation solver, 14-topic problem generator, math keyboard, formula sheet |
| Templates | 40+ math templates: coordinate plane, triangles, cube, unit circle, grids |
| Recording | Audio recording, replay engine, video export, AI shorts generator |
| Conspectus | Auto-generated markdown + KaTeX, board snapshots, professional HTML export |
| Collaboration | WebSocket sync, invite link, student follow mode, remote cursors, quick quiz |
| Analytics | SVG charts (bar/line/pie), lesson metrics, student progress, teacher insights, parent report |
| Animations | 8 canvas math scenes + Manim backend (8 Python scenes) |
| UI | Dark mode, command palette (Ctrl+K), notifications, onboarding, shortcuts overlay |
| Data | Auto-save (localStorage + IndexedDB), crash recovery, full archive export |
| Deploy | Docker Compose, Nginx, GitHub Actions CI |

## Hotkeys

| Key | Action | Key | Action |
|-----|--------|-----|--------|
| V | Select | Ctrl+Z | Undo |
| B | Pen | Ctrl+Y | Redo |
| H | Highlighter | Ctrl+0 | Reset zoom |
| E | Eraser | Ctrl+K | Command palette |
| T | Text | Space+Drag | Pan |
| F | LaTeX | Ctrl+Scroll | Zoom |
| L/C/R | Line/Circle/Rect | Shift | Constrain |
| G | Graph | Delete | Delete selected |
| N | New page | ? | Shortcuts |

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Konva.js, KaTeX, Tailwind CSS 4, Lucide
- **Backend:** Python 3.12, FastAPI, SQLAlchemy, PostgreSQL, Redis, Manim
- **Realtime:** WebSocket
- **AI:** Deepgram Nova-2 (STT), GPT-4o-mini (conspectus)
- **Tests:** Vitest (99 tests)
- **Deploy:** Docker Compose, Nginx, GitHub Actions

## Project Structure

```
src/
  app/           Pages: Landing, Dashboard, Lesson, Conspectus, Replay, Student, Profile, Analytics
  board/         Board canvas (Konva), BoardState, tools, templates, exercises
  board/ai/      Shape recognizer, equation solver, problem generator (14 topics)
  board/animations/ Canvas math animations (8 scenes)
  board/manim/   Manim library modal
  board/replay/  ReplayRecorder, ReplayPlayer, VideoExporter, HighlightDetector
  shared/        Toolbar, PagePanel, modals, Toast, charts, notifications
  services/      STT, Conspectus, Manim, ParentReport, ExportArchive
  i18n/          Translations (ru/en)

backend/
  app/auth/      JWT authentication
  app/board/     WebSocket manager
  app/lessons/   Lesson CRUD
  app/transcript/ STT (Deepgram)
  app/conspectus/ Conspectus (GPT-4o-mini)
  app/manim_renderer/ 8 Manim scenes + custom LaTeX renderer
```

## License

MIT
