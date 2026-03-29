import { useState, useRef, useCallback } from 'react'

export interface LogEntry {
  id: number
  timestamp: string
  icon: string
  message: string
}

export function useCollaborationLog() {
  const [entries, setEntries] = useState<LogEntry[]>([])
  const idRef = useRef(0)

  const addEntry = useCallback((icon: string, message: string) => {
    setEntries(prev => {
      const next = [...prev, {
        id: ++idRef.current,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        icon, message,
      }]
      return next.slice(-200)
    })
  }, [])

  return { entries, addEntry }
}

export function CollaborationLogPanel({ entries, onClose }: { entries: LogEntry[]; onClose: () => void }) {
  return (
    <div className="flex h-full w-[280px] flex-col border-l border-gray-300 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2">
        <span className="text-sm font-medium text-gray-700">Лог событий</span>
        <button className="text-xs text-gray-400 hover:text-gray-600" onClick={onClose}>&times;</button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {entries.length === 0 ? (
          <p className="text-xs text-gray-400">Нет событий</p>
        ) : (
          entries.map(e => (
            <div key={e.id} className="mb-1 text-xs">
              <span className="text-gray-400">{e.timestamp}</span>{' '}
              <span>{e.icon}</span>{' '}
              <span className="text-gray-700">{e.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
