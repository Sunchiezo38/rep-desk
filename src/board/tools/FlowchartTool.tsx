import { Rect, Shape, Text as KonvaText, Group } from 'react-konva'
import type { FlowchartBlock, FlowchartBlockType } from '../types'

// ── Render a single flowchart block ──
export function FlowchartBlockNode({
  block,
  draggable,
  selected,
  onDragEnd,
  onClick,
}: {
  block: FlowchartBlock
  draggable: boolean
  selected: boolean
  onDragEnd: (x: number, y: number) => void
  onClick: () => void
}) {
  const { blockType, text, x, y, width, height, color } = block
  const strokeColor = selected ? '#3b82f6' : color
  const strokeWidth = selected ? 2.5 : 1.5

  return (
    <Group
      x={x} y={y}
      draggable={draggable}
      onDragEnd={e => onDragEnd(e.target.x(), e.target.y())}
      onClick={onClick}
    >
      {blockType === 'process' && (
        <Rect width={width} height={height} stroke={strokeColor} strokeWidth={strokeWidth} cornerRadius={4} fill="rgba(255,255,255,0.9)" />
      )}
      {blockType === 'terminal' && (
        <Rect width={width} height={height} stroke={strokeColor} strokeWidth={strokeWidth} cornerRadius={height / 2} fill="rgba(255,255,255,0.9)" />
      )}
      {blockType === 'condition' && (
        <Shape
          sceneFunc={(ctx) => {
            ctx.beginPath()
            ctx.moveTo(width / 2, 0)
            ctx.lineTo(width, height / 2)
            ctx.lineTo(width / 2, height)
            ctx.lineTo(0, height / 2)
            ctx.closePath()
            ctx.fillStyle = 'rgba(255,255,255,0.9)'
            ctx.fill()
            ctx.strokeStyle = strokeColor
            ctx.lineWidth = strokeWidth
            ctx.stroke()
          }}
        />
      )}
      {blockType === 'io' && (
        <Shape
          sceneFunc={(ctx) => {
            const offset = 15
            ctx.beginPath()
            ctx.moveTo(offset, 0)
            ctx.lineTo(width, 0)
            ctx.lineTo(width - offset, height)
            ctx.lineTo(0, height)
            ctx.closePath()
            ctx.fillStyle = 'rgba(255,255,255,0.9)'
            ctx.fill()
            ctx.strokeStyle = strokeColor
            ctx.lineWidth = strokeWidth
            ctx.stroke()
          }}
        />
      )}
      {blockType === 'comment' && (
        <>
          <Rect width={width} height={height} stroke={strokeColor} strokeWidth={strokeWidth} fill="rgba(255,255,200,0.9)" dash={[4, 2]} />
          <Shape
            sceneFunc={(ctx) => {
              // Folded corner
              const fold = 12
              ctx.beginPath()
              ctx.moveTo(width - fold, 0)
              ctx.lineTo(width - fold, fold)
              ctx.lineTo(width, fold)
              ctx.strokeStyle = strokeColor
              ctx.lineWidth = 1
              ctx.stroke()
            }}
          />
        </>
      )}
      <KonvaText
        text={text}
        x={blockType === 'io' ? 15 : 8}
        y={8}
        width={width - (blockType === 'io' ? 30 : 16)}
        height={height - 16}
        fontSize={13}
        fontFamily="sans-serif"
        fill="#333"
        align="center"
        verticalAlign="middle"
        wrap="word"
        listening={false}
      />
    </Group>
  )
}

// ── Block type metadata ──
export const FLOWCHART_BLOCK_TYPES: { type: FlowchartBlockType; name: string; icon: string; defaultSize: { w: number; h: number } }[] = [
  { type: 'terminal', name: '\u041d\u0430\u0447\u0430\u043b\u043e/\u041a\u043e\u043d\u0435\u0446', icon: '\u2b2d', defaultSize: { w: 120, h: 40 } },
  { type: 'process', name: '\u041f\u0440\u043e\u0446\u0435\u0441\u0441', icon: '\u25ad', defaultSize: { w: 140, h: 60 } },
  { type: 'condition', name: '\u0423\u0441\u043b\u043e\u0432\u0438\u0435', icon: '\u25c7', defaultSize: { w: 140, h: 80 } },
  { type: 'io', name: '\u0412\u0432\u043e\u0434/\u0412\u044b\u0432\u043e\u0434', icon: '\u25b1', defaultSize: { w: 140, h: 50 } },
  { type: 'comment', name: '\u041a\u043e\u043c\u043c\u0435\u043d\u0442\u0430\u0440\u0438\u0439', icon: '\ud83d\udcdd', defaultSize: { w: 150, h: 60 } },
]

// ── Builder modal ──
import { useState } from 'react'

export function FlowchartBlockModal({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (blockType: FlowchartBlockType, text: string) => void
}) {
  const [selectedType, setSelectedType] = useState<FlowchartBlockType>('process')
  const [text, setText] = useState('')

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-[380px] rounded-lg p-5 shadow-xl max-h-[80vh] overflow-y-auto" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-sm font-semibold">{'\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u0431\u043b\u043e\u043a'}</h3>
        <div className="mb-3 flex flex-wrap gap-2">
          {FLOWCHART_BLOCK_TYPES.map(bt => (
            <button
              key={bt.type}
              className={`rounded border px-3 py-1.5 text-xs transition-colors ${selectedType === bt.type ? 'border-blue-500 bg-blue-50 text-blue-700' : ''}`}
              style={selectedType !== bt.type ? { borderColor: 'var(--border)', color: 'var(--text-secondary)' } : undefined}
              onClick={() => setSelectedType(bt.type)}
            >
              {bt.icon} {bt.name}
            </button>
          ))}
        </div>
        <input
          className="mb-3 w-full rounded border px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={'\u0422\u0435\u043a\u0441\u0442 \u0431\u043b\u043e\u043a\u0430...'}
          autoFocus
          onKeyDown={e => {
            e.stopPropagation()
            if (e.key === 'Enter' && text.trim()) { onCreate(selectedType, text.trim()); onClose() }
            if (e.key === 'Escape') onClose()
          }}
        />
        <div className="flex justify-end gap-2">
          <button className="rounded px-3 py-1.5 text-xs" style={{ color: 'var(--text-secondary)' }} onClick={onClose}>{'\u041e\u0442\u043c\u0435\u043d\u0430'}</button>
          <button
            className="rounded bg-blue-500 px-3 py-1.5 text-xs text-white disabled:opacity-40"
            disabled={!text.trim()}
            onClick={() => { if (text.trim()) { onCreate(selectedType, text.trim()); onClose() } }}
          >
            {'\u0421\u043e\u0437\u0434\u0430\u0442\u044c'}
          </button>
        </div>
      </div>
    </div>
  )
}
