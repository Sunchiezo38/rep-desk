import { useState } from 'react'
import type Konva from 'konva'
import { useRef } from 'react'
import { Board } from '../board/Board'
import { BoardState } from '../board/BoardState'

export function EmbedPage({ lessonId }: { lessonId: string }) {
  const [boardState] = useState(() => {
    const bs = new BoardState()
    try {
      const saved = localStorage.getItem(`board_${lessonId}`)
      if (saved) bs.deserialize(JSON.parse(saved))
    } catch { /* ignore */ }
    return bs
  })
  const stageRef = useRef<Konva.Stage | null>(null)

  return (
    <div className="h-screen w-screen overflow-auto" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
      <div className="flex justify-center py-4">
        <Board
          width={800}
          height={3000}
          activeTool="select"
          activeColor="#000"
          activeWidth={2}
          activeFontSize={20}
          activeFontFamily="sans-serif"
          boardState={boardState}
          currentPageId={boardState.getPages()[0].id}
          isSpaceHeld={false}
          zoomLevel={100}
          onToolChange={() => {}}
          stageRef={stageRef}
        />
      </div>
    </div>
  )
}
