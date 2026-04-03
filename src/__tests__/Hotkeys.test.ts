import { describe, expect, it, vi } from 'vitest'
import { handleTeacherHotkey } from '../shared/hotkeys'

function createEvent(key: string, extra: Partial<KeyboardEvent> = {}) {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    target: null,
    ...extra,
  }
}

describe('teacher hotkeys', () => {
  it('Ctrl+Z calls undo', () => {
    const undo = vi.fn()
    const event = createEvent('z', { ctrlKey: true })
    handleTeacherHotkey(event, { undo })
    expect(undo).toHaveBeenCalledTimes(1)
  })

  it('Ctrl+Y calls redo', () => {
    const redo = vi.fn()
    const event = createEvent('y', { ctrlKey: true })
    handleTeacherHotkey(event, { redo })
    expect(redo).toHaveBeenCalledTimes(1)
  })

  it('Ctrl+C calls copy when selection exists', () => {
    const copy = vi.fn()
    const event = createEvent('c', { ctrlKey: true })
    handleTeacherHotkey(event, { hasSelection: true, copy })
    expect(copy).toHaveBeenCalledTimes(1)
  })

  it('Ctrl+V calls paste when clipboard exists', () => {
    const paste = vi.fn()
    const event = createEvent('v', { ctrlKey: true })
    handleTeacherHotkey(event, { hasClipboard: true, paste })
    expect(paste).toHaveBeenCalledTimes(1)
  })

  it('Delete calls removeSelected when selection exists', () => {
    const removeSelected = vi.fn()
    const event = createEvent('Delete')
    handleTeacherHotkey(event, { hasSelection: true, removeSelected })
    expect(removeSelected).toHaveBeenCalledTimes(1)
  })

  it('Escape triggers deselect and close modal handlers', () => {
    const escape = vi.fn()
    const closeModal = vi.fn()
    const event = createEvent('Escape')
    handleTeacherHotkey(event, { escape, closeModal })
    expect(escape).toHaveBeenCalledTimes(1)
    expect(closeModal).toHaveBeenCalledTimes(1)
  })

  it('V sets select tool', () => {
    const setTool = vi.fn()
    const event = createEvent('v')
    handleTeacherHotkey(event, { setTool })
    expect(setTool).toHaveBeenCalledWith('select')
  })

  it('B sets pen tool', () => {
    const setTool = vi.fn()
    const event = createEvent('b')
    handleTeacherHotkey(event, { setTool })
    expect(setTool).toHaveBeenCalledWith('pen')
  })
})
