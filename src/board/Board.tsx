import { Stage, Layer, Rect } from 'react-konva'

interface BoardProps {
  width: number
  height: number
}

export function Board({ width, height }: BoardProps) {
  if (width === 0 || height === 0) return null

  return (
    <Stage width={width} height={height}>
      <Layer>
        <Rect x={0} y={0} width={width} height={height} fill="#ffffff" />
      </Layer>
    </Stage>
  )
}
