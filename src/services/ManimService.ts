const BACKEND_URL = 'http://localhost:8000'

export interface ManimScene {
  id: string
  title: string
  description: string
  icon: string
}

export interface ManimResult {
  status?: string
  url?: string
  format?: string
  error?: string
  file_size_kb?: number
  scene_id?: string
}

export const manimService = {
  async listScenes(): Promise<ManimScene[]> {
    try {
      const res = await fetch(`${BACKEND_URL}/api/manim/scenes`)
      const data = await res.json()
      return data.scenes ?? []
    } catch {
      return [
        { id: 'quadratic_formula', title: 'Квадратное уравнение', description: 'Формула дискриминанта и корней', icon: '📐' },
        { id: 'pythagorean', title: 'Теорема Пифагора', description: 'a² + b² = c²', icon: '📏' },
        { id: 'derivative_tangent', title: 'Производная', description: 'Касательная по параболе', icon: '📈' },
        { id: 'unit_circle_trig', title: 'Единичная окружность', description: 'sin и cos', icon: '🔵' },
        { id: 'solve_linear_system', title: 'Система уравнений', description: 'Пошаговое решение', icon: '🔢' },
        { id: 'integral_area', title: 'Интеграл', description: 'Площадь под кривой', icon: '📊' },
        { id: 'matrix_transformation', title: 'Матрица', description: 'Преобразование плоскости', icon: '🔲' },
        { id: 'limit_sinx_x', title: 'Предел', description: 'lim sin(x)/x', icon: '∞' },
      ]
    }
  },

  async renderScene(sceneId: string, format = 'gif', quality = 'low'): Promise<ManimResult> {
    try {
      const res = await fetch(`${BACKEND_URL}/api/manim/render/${sceneId}?format=${format}&quality=${quality}`, { method: 'POST' })
      return await res.json()
    } catch {
      return { error: 'Backend недоступен. Запустите backend: uvicorn app.main:app' }
    }
  },

  async renderCustom(expressions: string[], animationType = 'write'): Promise<ManimResult> {
    try {
      const res = await fetch(`${BACKEND_URL}/api/manim/render-custom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expressions, animation_type: animationType }),
      })
      return await res.json()
    } catch {
      return { error: 'Backend недоступен' }
    }
  },

  getFullUrl(path: string): string {
    return `${BACKEND_URL}${path}`
  },
}
