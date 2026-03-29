import { useState, useRef, useCallback } from 'react'

export interface AppNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  message: string
  timestamp: Date
  read: boolean
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const idRef = useRef(0)

  const addNotification = useCallback((message: string, type: AppNotification['type'] = 'info') => {
    setNotifications(prev => {
      const next = [
        { id: String(++idRef.current), type, message, timestamp: new Date(), read: false },
        ...prev,
      ]
      return next.slice(0, 50)
    })
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  const clearAll = useCallback(() => setNotifications([]), [])

  const unreadCount = notifications.filter(n => !n.read).length

  return { notifications, unreadCount, addNotification, markAllRead, clearAll }
}

export function NotificationPanel({
  notifications,
  onMarkRead,
  onClear,
  onClose,
}: {
  notifications: AppNotification[]
  onMarkRead: () => void
  onClear: () => void
  onClose: () => void
}) {
  return (
    <div className="fixed top-10 right-4 z-[100] w-[300px] rounded-lg border border-gray-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2">
        <span className="text-sm font-medium text-gray-700">Уведомления</span>
        <div className="flex gap-2">
          <button className="text-xs text-blue-500 hover:underline" onClick={onMarkRead}>Прочитать</button>
          <button className="text-xs text-gray-400 hover:text-gray-600" onClick={onClear}>Очистить</button>
          <button className="text-xs text-gray-400 hover:text-gray-600" onClick={onClose}>&times;</button>
        </div>
      </div>
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-4 text-center text-xs text-gray-400">Нет уведомлений</p>
        ) : (
          notifications.map(n => (
            <div key={n.id} className={`border-b border-gray-50 px-4 py-2 ${n.read ? '' : 'bg-blue-50/50'}`}>
              <p className="text-xs text-gray-700">{n.message}</p>
              <p className="text-[10px] text-gray-400">
                {n.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
