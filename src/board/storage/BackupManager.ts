import type { Page } from '../types'

interface Backup {
  id: string
  lessonId: string
  timestamp: number
  version: number
  data: { pages: Page[] }
}

const DB_NAME = 'repdesk_backups'
const STORE_NAME = 'backups'
const MAX_BACKUPS = 20

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function saveBackup(lessonId: string, data: { pages: Page[] }): Promise<void> {
  try {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    // Count existing backups for this lesson
    const all = await new Promise<Backup[]>((resolve) => {
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result as Backup[])
    })

    const forLesson = all.filter(b => b.lessonId === lessonId).sort((a, b) => a.timestamp - b.timestamp)

    // Delete old backups if over limit
    if (forLesson.length >= MAX_BACKUPS) {
      const toDelete = forLesson.slice(0, forLesson.length - MAX_BACKUPS + 1)
      for (const b of toDelete) {
        store.delete(b.id)
      }
    }

    const backup: Backup = {
      id: crypto.randomUUID(),
      lessonId,
      timestamp: Date.now(),
      version: forLesson.length + 1,
      data,
    }
    store.put(backup)
    db.close()
  } catch { /* IndexedDB not available */ }
}

export async function getBackups(lessonId: string): Promise<Backup[]> {
  try {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const all = await new Promise<Backup[]>((resolve) => {
      const req = store.getAll()
      req.onsuccess = () => resolve(req.result as Backup[])
    })
    db.close()
    return all.filter(b => b.lessonId === lessonId).sort((a, b) => b.timestamp - a.timestamp)
  } catch {
    return []
  }
}

export async function getLatestBackup(lessonId: string): Promise<Backup | null> {
  const backups = await getBackups(lessonId)
  return backups[0] ?? null
}
