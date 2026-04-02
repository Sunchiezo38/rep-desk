import { useState } from 'react'
import { useAuth } from './AuthContext'

export function LoginPage({ onSwitch }: { onSwitch: () => void }) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
    } catch (err) {
      setError('Invalid email or password')
    }
  }

  return (
    <div className="flex h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <form onSubmit={handleSubmit} className="w-80 rounded-lg p-6 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
        <h1 className="mb-4 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Log In</h1>
        {error && <p className="mb-3 text-sm text-red-500">{error}</p>}
        <input
          className="mb-3 w-full rounded border p-2 text-sm"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="mb-4 w-full rounded border p-2 text-sm"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button className="w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600" type="submit">
          Log In
        </button>
        <p className="mt-3 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          No account?{' '}
          <button type="button" className="text-blue-500 hover:underline" onClick={onSwitch}>
            Register
          </button>
        </p>
      </form>
    </div>
  )
}
