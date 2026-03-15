import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StatCard from '../components/StatCard'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import { fetchAllReports } from '../api/client'

function uniqPatients(reports) {
  const set = new Set()
  for (const r of reports) {
    const name = r?.patientName || r?.patient || r?.name
    if (name) set.add(String(name).trim())
  }
  return set.size
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState([])

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const all = await fetchAllReports()
        if (alive) setReports(all)
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => {
      alive = false
    }
  }, [])

  const totals = useMemo(() => {
    return {
      totalReports: reports.length,
      totalPatients: uniqPatients(reports),
    }
  }, [reports])

  return (
    <div className="space-y-6">
      <div className="surface overflow-hidden">
        <div className="relative p-7 sm:p-10">
          <div className="absolute -right-24 -top-20 h-64 w-64 rounded-full bg-blue-100 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-sky-100 blur-3xl" />
          <div className="relative">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-500">
                  Welcome, Doctor
                </div>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Diagnostic Dashboard
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Upload new X-rays, review AI predictions, and keep reports organized for
                  quick clinical follow-ups.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => navigate('/reports')}>
                  View Reports
                </Button>
                <Button onClick={() => navigate('/upload')}>Upload X-ray</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="surface flex items-center justify-center gap-3 p-8 text-sm font-semibold text-slate-600">
          <Spinner className="h-5 w-5 text-blue-600" />
          Loading dashboard…
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            label="Total Reports"
            value={totals.totalReports}
            hint="AI prediction history"
            onClick={() => navigate('/reports')}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm2 4h6v2H9V7zm0 4h6v2H9v-2z"
                />
              </svg>
            }
          />
          <StatCard
            label="Total Patients"
            value={totals.totalPatients}
            hint="Unique patient names"
            onClick={() => navigate('/patients')}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 12a4 4 0 10-4-4a4 4 0 004 4zm0 2c-4.42 0-8 2-8 4.5V21h16v-2.5c0-2.5-3.58-4.5-8-4.5z"
                />
              </svg>
            }
          />
          <StatCard
            label="Upload"
            value="New X-ray"
            hint="Create a report quickly"
            onClick={() => navigate('/upload')}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M19 15v4H5v-4H3v6h18v-6h-2zM11 5h2v8h3l-4 4l-4-4h3V5z"
                />
              </svg>
            }
          />
        </div>
      )}
    </div>
  )
}

