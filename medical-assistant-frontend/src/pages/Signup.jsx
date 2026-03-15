import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import { isLoggedIn, setToken } from '../api/auth'
import { signupDoctor } from '../api/client'
import { useToast } from '../components/Toast'

function normalizeError(err) {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    'Signup failed. Please try again.'
  return String(msg)
}

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { push } = useToast()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token } = await signupDoctor({ name, email, password })
      if (!token) {
        throw new Error('Token missing from server response.')
      }
      setToken(token)
      push('Account created. Welcome, Doctor.', { type: 'success' })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = normalizeError(err)
      setError(msg)
      push(msg, { type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (isLoggedIn()) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-full">
      <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Create doctor account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Set up access to MediAssist AI for your practice.
          </p>
        </div>

        <form onSubmit={onSubmit} className="surface space-y-4 p-7">
          <div>
            <label className="text-sm font-semibold text-slate-700">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Dr. Rahul Mehta"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              required
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              placeholder="doctor@hospital.com"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              required
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              required
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </div>
          ) : null}

          <Button loading={loading} type="submit" className="w-full py-3">
            {loading ? 'Creating account…' : 'Sign up'}
          </Button>

          <div className="pt-2 text-center text-xs font-medium text-slate-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Log in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

