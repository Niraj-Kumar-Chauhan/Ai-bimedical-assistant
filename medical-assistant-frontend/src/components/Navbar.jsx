import { NavLink, useNavigate } from 'react-router-dom'
import { clearToken } from '../api/auth'

function linkClass({ isActive }) {
  return [
    'rounded-xl px-3 py-2 text-sm font-semibold transition',
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100',
  ].join(' ')
}

export default function Navbar() {
  const navigate = useNavigate()

  function onLogout() {
    clearToken()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-600 text-white shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M10 20v-6H4v-4h6V4h4v6h6v4h-6v6h-4z"
              />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-tight text-slate-900">
              MediAssist AI
            </div>
            <div className="text-xs font-medium text-slate-500">
              X-ray Reports • Doctor Console
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/upload" className={linkClass}>
            Upload
          </NavLink>
          <NavLink to="/reports" className={linkClass}>
            Reports
          </NavLink>
          <NavLink to="/patients" className={linkClass}>
            Patients
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/upload')}
            className="hidden rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:inline-flex"
          >
            New Upload
          </button>
          <button
            onClick={onLogout}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </div>

      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 border-t border-slate-200/70 px-2 py-2 md:hidden">
        <NavLink to="/dashboard" className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/upload" className={linkClass}>
          Upload
        </NavLink>
        <NavLink to="/reports" className={linkClass}>
          Reports
        </NavLink>
        <NavLink to="/patients" className={linkClass}>
          Patients
        </NavLink>
      </nav>
    </header>
  )
}

