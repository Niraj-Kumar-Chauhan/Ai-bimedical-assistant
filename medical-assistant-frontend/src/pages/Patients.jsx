import { useEffect, useMemo, useState } from 'react'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import { fetchAllPatients } from '../api/client'

function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Patients() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [allPatients, setAllPatients] = useState([])
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const [expandedIndex, setExpandedIndex] = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const patients = await fetchAllPatients()
        setAllPatients(patients)
        setResults(patients)
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to load patients.'
        setError(String(msg))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return results
    return results.filter((p) => {
      return (
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.email && p.email.toLowerCase().includes(q)) ||
        (p.phone && p.phone.toLowerCase().includes(q))
      )
    })
  }, [query, results])

  async function onSearch(e) {
    e.preventDefault()
    setError('')
    // search is handled client-side via filtered memo; nothing else to do
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSearch} className="surface flex flex-col gap-3 p-5 sm:flex-row">
        <div className="flex-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Search patient
          </label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, mobile, or email"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          />
        </div>
        <div className="flex items-end">
          <Button type="submit" loading={loading} className="w-full sm:w-auto">
            {loading ? 'Searching…' : 'Search'}
          </Button>
        </div>
      </form>

      {error ? (
        <div className="surface border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      ) : null}

      {loading && (
        <div className="surface flex items-center justify-center gap-3 p-8 text-sm font-semibold text-slate-600">
          <Spinner className="h-5 w-5 text-blue-600" />
          Searching patients…
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="surface p-8 text-center text-sm text-slate-600">
          No patients found
          {query.trim() && (
            <>
              {' '}
              for <span className="font-semibold">“{query.trim()}”</span>.
            </>
          )}
          {!query.trim() && '.'}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((p, idx) => (
            <article
              key={p.email || p.phone || p.name || idx}
              onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
              className="surface group cursor-pointer overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </div>
                  <div className="mt-1 text-base font-extrabold tracking-tight text-slate-900">
                    {p.name || 'Unknown name'}
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs text-slate-600">
                    {p.phone ? <div>📞 {p.phone}</div> : null}
                    {p.email ? <div>✉️ {p.email}</div> : null}
                  </div>
                </div>
                <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  {p.reportsCount} report{p.reportsCount === 1 ? '' : 's'}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div>
                  <div className="font-semibold text-slate-500">First report</div>
                  <div className="mt-1">{formatDate(p.firstReportAt)}</div>
                </div>
                <div>
                  <div className="font-semibold text-slate-500">Last report</div>
                  <div className="mt-1">{formatDate(p.lastReportAt)}</div>
                </div>
              </div>

              {Array.isArray(p.reports) && p.reports.length > 0 && expandedIndex === idx ? (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reports
                  </div>
                  <div className="flex max-h-52 flex-col gap-2 overflow-y-auto pr-1 text-xs">
                    {p.reports.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2"
                      >
                        <div className="font-semibold text-slate-800">
                          {r.prediction || 'Prediction not available'}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {formatDate(r.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

