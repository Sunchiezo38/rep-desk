export interface BoardAnimation {
  id: string
  targetObjectId: string
  type: 'reveal' | 'move' | 'highlight'
  order: number
  params: {
    endX?: number
    endY?: number
    duration?: number
  }
}

export function createRevealAnimation(targetId: string, order: number): BoardAnimation {
  return {
    id: crypto.randomUUID(),
    targetObjectId: targetId,
    type: 'reveal',
    order,
    params: { duration: 500 },
  }
}

export function createMoveAnimation(targetId: string, order: number, endX: number, endY: number): BoardAnimation {
  return {
    id: crypto.randomUUID(),
    targetObjectId: targetId,
    type: 'move',
    order,
    params: { endX, endY, duration: 800 },
  }
}

export function createHighlightAnimation(targetId: string, order: number): BoardAnimation {
  return {
    id: crypto.randomUUID(),
    targetObjectId: targetId,
    type: 'highlight',
    order,
    params: { duration: 1500 },
  }
}

export function sortAnimations(animations: BoardAnimation[]): BoardAnimation[] {
  return [...animations].sort((a, b) => a.order - b.order)
}
