import { useState, useRef, useCallback, useEffect } from 'react'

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
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div className="fixed top-10 right-4 z-[100] w-[300px] rounded-lg border shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
      <div className="flex items-center justify-between border-b px-4 py-2" style={{ borderColor: 'var(--border)' }}>
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Уведомления</span>
        <div className="flex gap-2">
          <button className="text-xs text-blue-500 hover:underline" onClick={onMarkRead}>Прочитать</button>
          <button className="text-xs" style={{ color: 'var(--text-muted)' }} onClick={onClear}>Очистить</button>
          <button className="text-xs" style={{ color: 'var(--text-muted)' }} onClick={onClose}>&times;</button>
        </div>
      </div>
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8">
            <div className="text-3xl opacity-40">🔔</div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Нет уведомлений</p>
            <p className="text-[10px] text-center" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>Здесь появятся уведомления о подключениях учеников и событиях урока</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className={`border-b px-4 py-2 ${n.read ? '' : 'bg-blue-50/50'}`} style={{ borderColor: 'var(--border-light)' }}>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{n.message}</p>
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {n.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
