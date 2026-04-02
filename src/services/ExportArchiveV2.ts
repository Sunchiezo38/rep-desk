import type { BoardState } from '../board/BoardState'
import { safeParse } from '../shared/safeParse'

export interface ArchiveManifest {
  lessonId: string
  date: string
  title: string
  pageCount: number
  objects: { strokes: number; texts: number; formulas: number; shapes: number }
  duration?: number
}

export async function exportLessonArchive(
  lessonId: string,
  boardState: BoardState,
  title: string,
  _stageRef?: { toDataURL: (opts?: { pixelRatio?: number }) => string } | null
): Promise<void> {
  const manifest: ArchiveManifest = {
    lessonId,
    date: new Date().toISOString(),
    title,
    pageCount: boardState.getPages().length,
    objects: {
      strokes: boardState.getPages().reduce((s, p) => s + p.strokes.length, 0),
      texts: boardState.getPages().reduce((s, p) => s + p.texts.length, 0),
      formulas: boardState.getPages().reduce((s, p) => s + p.latexObjects.length, 0),
      shapes: boardState.getPages().reduce((s, p) => s + p.shapes.length, 0),
    },
  }

  // Collect data
  const boardData = JSON.stringify(boardState.serialize(), null, 2)
  const replay = localStorage.getItem(`replay_${lessonId}`) || '[]'
  const notes = localStorage.getItem(`notes_${lessonId}`) || ''
  const conspectus = localStorage.getItem(`conspectus_${lessonId}`) || ''

  // Build a single JSON archive (since we can't use JSZip without installing it)
  const archive = {
    manifest,
    board: safeParse(boardData, {}),
    replay: safeParse(replay, []),
    notes,
    conspectus,
  }

  const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lesson_${lessonId.slice(0, 8)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importLessonArchive(file: File): Promise<{ manifest: ArchiveManifest; board: unknown; replay: unknown; notes: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const data = safeParse(reader.result as string, null)
      if (data === null) { reject(new Error('Invalid archive file')); return }
      resolve(data as { manifest: ArchiveManifest; board: unknown; replay: unknown; notes: string })
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}
