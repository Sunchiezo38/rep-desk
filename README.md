# Rep Desk

Онлайн-доска для репетиторов по математике с автоматической генерацией конспектов.

## Quick Start

### Frontend (dev)
```bash
npm install
npm run dev
```

### Full Stack (Docker)
```bash
cp .env.example .env
docker compose up
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Health check: http://localhost:8000/api/health

## Hotkeys

| Key | Action |
|-----|--------|
| V | Select |
| B | Pen |
| E | Eraser |
| T | Text |
| F | LaTeX |
| L | Line |
| C | Circle |
| R | Rectangle |
| N | New page |
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| Space+Drag | Pan |
| Ctrl+Scroll | Zoom |
| Shift | Constrain shapes |
| Delete | Delete selected |
| ? | Shortcuts overlay |

## Tech Stack

**Frontend:** React 18, TypeScript, Vite 6, Konva (canvas), KaTeX (math), Tailwind CSS 4, Lucide icons

**Backend:** FastAPI, SQLAlchemy, PostgreSQL, Redis, WebSocket

**Integrations:** Deepgram (STT), OpenAI GPT-4o-mini (conspectus generation) — mock fallback when API keys not set

## Project Structure

```
src/
  app/           App, LandingPage, DashboardPage, LessonPage, ConspectusPage, StudentJoinPage
  board/         Board (Konva canvas), BoardState, LatexModal, types
  board/sync/    WebSocketClient
  shared/        Toolbar, PagePanel, ShortcutsModal, InviteLinkModal, Toast, ProcessingDialog
  services/      SttService, ConspectusService
  audio/         AudioRecorder
  api/           httpClient, authApi, lessonsApi

backend/
  app/
    auth/        JWT auth (models, router, schemas, service)
    board/       WebSocket manager + router
    lessons/     Lesson CRUD
    students/    Student CRUD
    transcript/  STT via Deepgram
    conspectus/  Conspectus via OpenAI
    infrastructure/  Database, Redis, init
```
