import { useState } from 'react'
import { useAuth } from './AuthContext'

export function RegisterPage({ onSwitch }: { onSwitch: () => void }) {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await register(email, password, name)
    } catch (err) {
      setError('Registration failed')
    }
  }

  return (
    <div className="flex h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <form onSubmit={handleSubmit} className="w-80 rounded-lg p-6 shadow-lg" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
        <h1 className="mb-4 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Register</h1>
        {error && <p className="mb-3 text-sm text-red-500">{error}</p>}
        <input
          className="mb-3 w-full rounded border p-2 text-sm"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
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
          Register
        </button>
        <p className="mt-3 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          Have an account?{' '}
          <button type="button" className="text-blue-500 hover:underline" onClick={onSwitch}>
            Log In
          </button>
        </p>
      </form>
    </div>
  )
}
