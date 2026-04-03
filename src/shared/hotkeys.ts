import type { Tool } from '../board/types'

export interface HotkeyEventLike {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  shiftKey?: boolean
  preventDefault?: () => void
  stopPropagation?: () => void
  target?: EventTarget | null
}

export interface TeacherHotkeyHandlers {
  hasSelection?: boolean
  hasClipboard?: boolean
  undo?: () => void
  redo?: () => void
  copy?: () => void
  paste?: () => void
  removeSelected?: () => void
  escape?: () => void
  closeModal?: () => void
  setTool?: (tool: Tool) => void
}

function isEditableTarget(target: EventTarget | null | undefined) {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
}

export function handleTeacherHotkey(event: HotkeyEventLike, handlers: TeacherHotkeyHandlers): boolean {
  if (isEditableTarget(event.target)) return false

  const ctrlOrMeta = !!event.ctrlKey || !!event.metaKey
  const key = event.key.toLowerCase()

  if (ctrlOrMeta && key === 'z' && handlers.undo) {
    event.preventDefault?.()
    handlers.undo()
    return true
  }

  if (ctrlOrMeta && (key === 'y' || (event.shiftKey && event.key === 'Z')) && handlers.redo) {
    event.preventDefault?.()
    handlers.redo()
    return true
  }

  if (ctrlOrMeta && key === 'c' && handlers.hasSelection && handlers.copy) {
    event.preventDefault?.()
    event.stopPropagation?.()
    handlers.copy()
    return true
  }

  if (ctrlOrMeta && key === 'v' && handlers.hasClipboard && handlers.paste) {
    event.preventDefault?.()
    event.stopPropagation?.()
    handlers.paste()
    return true
  }

  if ((key === 'delete' || key === 'backspace') && handlers.hasSelection && handlers.removeSelected) {
    event.preventDefault?.()
    event.stopPropagation?.()
    handlers.removeSelected()
    return true
  }

  if (key === 'escape') {
    handlers.escape?.()
    handlers.closeModal?.()
    return true
  }

  if (!ctrlOrMeta && handlers.setTool) {
    if (key === 'v') {
      handlers.setTool('select')
      return true
    }
    if (key === 'b') {
      handlers.setTool('pen')
      return true
    }
  }

  return false
}
