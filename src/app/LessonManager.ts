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
  inviteToken: string
  createdAt: Date
  startedAt?: Date
  endedAt?: Date
  audioBlob?: Blob
  transcript?: TranscriptResult
  conspectus?: Conspectus
  pageSnapshots?: string[]
}

export class LessonManager {
  private lessons: Lesson[] = []
  private students: Student[] = []

  createLesson(title: string, studentId?: string): Lesson {
    const lesson: Lesson = {
      id: crypto.randomUUID(),
      title: title || 'Без названия',
      status: 'draft',
      studentId,
      inviteToken: crypto.randomUUID().slice(0, 8),
      createdAt: new Date(),
    }
    this.lessons.push(lesson)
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
    return lesson
  }

  startLesson(id: string): Lesson | null {
    const l = this.lessons.find(l => l.id === id)
    if (!l) return null
    l.status = 'active'
    l.startedAt = new Date()
    return l
  }

  endLesson(id: string): Lesson | null {
    const l = this.lessons.find(l => l.id === id)
    if (!l) return null
    l.status = 'completed'
    l.endedAt = new Date()
    return l
  }

  deleteLesson(id: string): void {
    this.lessons = this.lessons.filter(l => l.id !== id)
  }

  getLessons(): Lesson[] {
    return [...this.lessons].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  getLesson(id: string): Lesson | undefined {
    return this.lessons.find(l => l.id === id)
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
    return this.students.find(s => s.id === id)?.name
  }
}
