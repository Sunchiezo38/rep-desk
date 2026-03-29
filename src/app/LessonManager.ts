import type { TranscriptResult } from '../services/SttService'
import type { Conspectus } from '../services/ConspectusService'

export interface Student {
  id: string
  name: string
  contact?: string
}

export interface Lesson {
  id: string
  title: string
  status: 'draft' | 'active' | 'completed'
  studentId?: string
  studentName?: string
  inviteToken: string
  createdAt: Date
  startedAt?: Date
  endedAt?: Date
  audioBlob?: Blob
  transcript?: TranscriptResult
  conspectus?: Conspectus
  pageSnapshots?: string[]
}

interface StoredLesson {
  id: string
  title: string
  status: 'draft' | 'active' | 'completed'
  studentId?: string
  studentName?: string
  inviteToken: string
  createdAt: string
  startedAt?: string
  endedAt?: string
}

const STORAGE_KEY = 'repdesk_lessons'

export class LessonManager {
  private lessons: Lesson[] = []
  private students: Student[] = []

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const stored: StoredLesson[] = JSON.parse(raw)
      this.lessons = stored.map(s => ({
        ...s,
        createdAt: new Date(s.createdAt),
        startedAt: s.startedAt ? new Date(s.startedAt) : undefined,
        endedAt: s.endedAt ? new Date(s.endedAt) : undefined,
      }))
    } catch { /* ignore corrupt data */ }
  }

  private saveToStorage(): void {
    try {
      const stored: StoredLesson[] = this.lessons.map(l => ({
        id: l.id,
        title: l.title,
        status: l.status,
        studentId: l.studentId,
        studentName: l.studentName,
        inviteToken: l.inviteToken,
        createdAt: l.createdAt.toISOString(),
        startedAt: l.startedAt?.toISOString(),
        endedAt: l.endedAt?.toISOString(),
      }))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    } catch { /* quota exceeded */ }
  }

  createLesson(title: string, studentName?: string): Lesson {
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      title: title || 'Без названия',
      status: 'draft',
      studentName,
      inviteToken: crypto.randomUUID().slice(0, 8),
      createdAt: new Date(),
    }
    this.lessons.push(lesson)
    this.saveToStorage()
    return lesson
  }

  createLessonWithId(id: string, title: string): Lesson {
    const existing = this.getLesson(id)
    if (existing) return existing
    const lesson: Lesson = {
      id,
      title: title || 'Без названия',
      status: 'draft',
      inviteToken: id.slice(0, 8),
      createdAt: new Date(),
    }
    this.lessons.push(lesson)
    this.saveToStorage()
    return lesson
  }

  startLesson(id: string): Lesson | null {
    const l = this.lessons.find(l => l.id === id)
    if (!l) return null
    l.status = 'active'
    l.startedAt = new Date()
    this.saveToStorage()
    return l
  }

  endLesson(id: string): Lesson | null {
    const l = this.lessons.find(l => l.id === id)
    if (!l) return null
    l.status = 'completed'
    l.endedAt = new Date()
    this.saveToStorage()
    return l
  }

  deleteLesson(id: string): void {
    this.lessons = this.lessons.filter(l => l.id !== id)
    this.saveToStorage()
    // Also clean up board data
    try { localStorage.removeItem(`board_${id}`) } catch { /* ok */ }
  }

  getLessons(): Lesson[] {
    return [...this.lessons].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  getLesson(id: string): Lesson | undefined {
    return this.lessons.find(l => l.id === id)
  }

  updateLesson(id: string, data: Partial<Pick<Lesson, 'title' | 'status' | 'studentName'>>): void {
    const l = this.lessons.find(l => l.id === id)
    if (!l) return
    Object.assign(l, data)
    this.saveToStorage()
  }

  addStudent(name: string, contact?: string): Student {
    const s: Student = { id: crypto.randomUUID(), name, contact }
    this.students.push(s)
    return s
  }

  getStudents(): Student[] {
    return this.students
  }

  removeStudent(id: string): void {
    this.students = this.students.filter(s => s.id !== id)
  }

  getStudentName(id?: string): string | undefined {
    if (!id) return undefined
    return this.students.find(s => s.id === id)?.name
  }
}
