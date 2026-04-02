import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { api } from '../api/httpClient'
import { authApi } from '../api/authApi'
import { safeParse } from '../shared/safeParse'

interface User {
  id: string
  email: string
  name: string
  role: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const saved = localStorage.getItem('user')
    const user = safeParse(saved, null)
    if (token && user !== null) {
      api.setToken(token)
      setUser(user as User)
    }
  }, [])

  const handleAuth = useCallback((data: { access_token: string; refresh_token: string; user: User }) => {
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    api.setToken(data.access_token)
    setUser(data.user)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const data = await authApi.login({ email, password })
    handleAuth(data)
  }, [handleAuth])

  const register = useCallback(async (email: string, password: string, name: string) => {
    const data = await authApi.register({ email, password, name })
    handleAuth(data)
  }, [handleAuth])

  const logout = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    api.clearToken()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
