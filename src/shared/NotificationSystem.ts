export type NotificationType =
  | 'lesson_start' | 'lesson_end'
  | 'student_joined' | 'student_left'
  | 'quiz_answered' | 'homework_submitted'
  | 'achievement_unlocked' | 'auto_save'
  | 'connection_lost' | 'connection_restored'

export interface AppNotification {
  id: string
  type: NotificationType
  message: string
  timestamp: number
  read: boolean
}

const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  lesson_start: '🟢',
  lesson_end: '🔴',
  student_joined: '👋',
  student_left: '👤',
  quiz_answered: '✅',
  homework_submitted: '📝',
  achievement_unlocked: '🏆',
  auto_save: '💾',
  connection_lost: '⚠️',
  connection_restored: '🟢',
}

const SOUND_TYPES: NotificationType[] = ['student_joined', 'quiz_answered', 'homework_submitted', 'achievement_unlocked']

let notifications: AppNotification[] = []
let listeners: (() => void)[] = []

function notify() { listeners.forEach(l => l()) }

export function subscribe(listener: () => void): () => void {
  listeners.push(listener)
  return () => { listeners = listeners.filter(l => l !== listener) }
}

export function addNotification(type: NotificationType, message: string): AppNotification {
  const n: AppNotification = {
    id: crypto.randomUUID(),
    type,
    message,
    timestamp: Date.now(),
    read: false,
  }
  notifications = [n, ...notifications].slice(0, 50)
  notify()

  if (SOUND_TYPES.includes(type)) {
    playBeep()
  }

  return n
}

export function getNotifications(): AppNotification[] {
  return notifications
}

export function getUnreadCount(): number {
  return notifications.filter(n => !n.read).length
}

export function markAsRead(id: string): void {
  const n = notifications.find(n => n.id === id)
  if (n) { n.read = true; notify() }
}

export function markAllRead(): void {
  notifications.forEach(n => { n.read = true })
  notify()
}

export function clearAll(): void {
  notifications = []
  notify()
}

export function getIcon(type: NotificationType): string {
  return NOTIFICATION_ICONS[type] || '📌'
}

function playBeep(): void {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 800
    gain.gain.value = 0.1
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    setTimeout(() => { osc.stop(); ctx.close() }, 100)
  } catch { /* audio not available */ }
}

export function formatTime(timestamp: number): string {
  const d = new Date(timestamp)
  return d.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
}
