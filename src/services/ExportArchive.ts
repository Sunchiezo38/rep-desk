import type { BoardState } from '../board/BoardState'
import { ReplayRecorder } from '../board/replay/ReplayRecorder'
import { loadMetrics } from '../board/analytics/LessonAnalytics'

export async function exportLessonArchive(
  lessonId: string,
  boardState: BoardState,
  stageRef: { toDataURL: (opts: { pixelRatio: number }) => string } | null,
): Promise<void> {
  // Build a simple multi-file download as concatenated HTML (no jszip dependency)
  const pages = boardState.getPages()
  const metrics = loadMetrics(lessonId)
  const replay = ReplayRecorder.load(lessonId)
  const snapshots = ReplayRecorder.loadSnapshots(lessonId)
  const boardData = boardState.serialize()

  const metadata = {
    lessonId,
    exportDate: new Date().toISOString(),
    pages: pages.length,
    metrics,
  }

  // Generate a combined JSON archive
  const archive = {
    metadata,
    board: boardData,
    replay: replay.length > 0 ? replay : undefined,
    snapshots: snapshots.length > 0 ? snapshots : undefined,
    pageSnapshot: stageRef?.toDataURL({ pixelRatio: 1 }),
  }

  const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `lesson_${lessonId.slice(0, 8)}_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
