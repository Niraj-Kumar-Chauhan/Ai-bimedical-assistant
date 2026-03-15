import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import { isLoggedIn, setToken } from '../api/auth'
import { loginDoctor } from '../api/client'
import { useToast } from '../components/Toast'

function normalizeError(err) {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    'Login failed. Please try again.'
  return String(msg)
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { push } = useToast()

  const from = useMemo(() => location.state?.from || '/dashboard', [location.state])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token } = await loginDoctor({ email, password })
      if (!token) {
        throw new Error('Token missing from server response.')
      }
      setToken(token)
      push('Welcome back, Doctor.', { type: 'success' })
      navigate(from, { replace: true })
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
      <div className="mx-auto grid min-h-full max-w-6xl grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center">
        <section className="surface relative overflow-hidden p-7 lg:p-10">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-100 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-sky-100 blur-3xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Secure Doctor Login
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              Medical Assistant
              <span className="text-blue-600"> AI</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              Upload patient X-rays and receive AI-based disease predictions in seconds.
              Designed for clean workflows and fast decision support.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { k: 'Fast', v: 'Upload → Results' },
                { k: 'Secure', v: 'JWT protected' },
                { k: 'Organized', v: 'Reports history' },
              ].map((x) => (
                <div key={x.k} className="rounded-2xl border border-slate-200 bg-white/70 p-4">
                  <div className="text-sm font-bold text-slate-900">{x.k}</div>
                  <div className="mt-1 text-xs font-medium text-slate-600">{x.v}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="surface p-7 lg:p-10">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Sign in to your account
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Use your doctor credentials to access the dashboard.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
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
                autoComplete="current-password"
                placeholder="••••••••"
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
              {loading ? 'Signing in…' : 'Login'}
            </Button>

            <div className="text-center text-xs font-medium text-slate-500">
              By continuing, you agree to your hospital’s data handling policies.
            </div>

            <div className="pt-1 text-center text-xs font-medium text-slate-500">
              New doctor?{' '}
              <Link
                to="/signup"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create an account
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

