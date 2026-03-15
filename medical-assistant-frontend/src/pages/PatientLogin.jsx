import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import { isPatientLoggedIn, setPatientToken } from '../api/auth'
import { loginPatient } from '../api/client'
import { useToast } from '../components/Toast'

function normalizeError(err) {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    'Login failed. Please try again.'
  return String(msg)
}

export default function PatientLogin() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { push } = useToast()

  const from = useMemo(
    () => location.state?.from || '/patient/reports',
    [location.state],
  )

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        email: email || undefined,
        phone: phone || undefined,
        name: name || undefined,
      }
      const { token } = await loginPatient(payload)
      if (!token) {
        throw new Error('Token missing from server response.')
      }
      setPatientToken(token)
      push('You are now logged in as a patient.', { type: 'success' })
      navigate(from, { replace: true })
    } catch (err) {
      const msg = normalizeError(err)
      setError(msg)
      push(msg, { type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (isPatientLoggedIn()) return <Navigate to="/patient/reports" replace />

  return (
    <div className="min-h-full">
      <div className="mx-auto grid min-h-full max-w-4xl grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center">
        <section className="surface relative overflow-hidden p-7 lg:p-10">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-100 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-teal-100 blur-3xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              Secure Patient Access
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              View your medical
              <span className="text-emerald-600"> reports</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              Enter the same email or phone number your doctor used when uploading
              your X-ray reports to securely access your results.
            </p>
          </div>
        </section>

        <section className="surface p-7 lg:p-10">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Patient sign in
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Use the contact details shared with your doctor. You only need your
              email or phone.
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
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Phone (optional)
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Name (optional)
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                {error}
              </div>
            ) : null}

            <Button loading={loading} type="submit" className="w-full py-3">
              {loading ? 'Signing in…' : 'View my reports'}
            </Button>

            <div className="text-center text-xs font-medium text-slate-500">
              For any issues, please contact your doctor or clinic directly.
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

