import { api } from './httpClient'

export const lessonsApi = {
  create: (data: { title?: string; student_id?: string }) =>
    api.post('/api/lessons', data),
  list: () => api.get('/api/lessons'),
  get: (id: string) => api.get(`/api/lessons/${id}`),
  start: (id: string) => api.post(`/api/lessons/${id}/start`, {}),
  end: (id: string) => api.post(`/api/lessons/${id}/end`, {}),
  delete: (id: string) => api.delete(`/api/lessons/${id}`),
}
