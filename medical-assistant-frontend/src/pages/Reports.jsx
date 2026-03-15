import { useEffect, useMemo, useState } from 'react'
import Spinner from '../components/Spinner'
import Button from '../components/Button'
import { fetchAllReports } from '../api/client'

function toImageSrc(report) {
  const raw =
    report?.imageUrl ||
    report?.xrayImageUrl ||
    report?.xrayUrl ||
    report?.image ||
    report?.xrayImage ||
    report?.fileUrl ||
    ''

  if (!raw) return ''
  const s = String(raw)
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:'))
    return s
  if (s.startsWith('/')) return `http://localhost:5000${s}`
  if (/^[A-Za-z0-9+/=]+$/.test(s) && s.length > 200) return `data:image/jpeg;base64,${s}`
  return s
}

function pickText(report, keys, fallback = '—') {
  for (const k of keys) {
    const v = report?.[k]
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v)
  }
  return fallback
}

function formatDate(value) {
  const d = value ? new Date(value) : null
  if (!d || Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function EmptyState({ onRefresh }) {
  return (
    <div className="surface p-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm2 4h6v2H9V7zm0 4h6v2H9v-2z"
          />
        </svg>
      </div>
      <div className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
        No reports yet
      </div>
      <div className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        Upload the first patient X-ray to generate an AI prediction and start building
        your report history.
      </div>
      <div className="mt-6 flex items-center justify-center gap-2">
        <Button variant="secondary" onClick={onRefresh}>
          Refresh
        </Button>
        <Button onClick={() => (window.location.href = '/upload')}>Upload X-ray</Button>
      </div>
    </div>
  )
}

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState([])

  async function load() {
    setLoading(true)
    try {
      const all = await fetchAllReports()
      setReports(all)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cards = useMemo(() => reports || [], [reports])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Reports
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Review AI predictions and patient X-ray previews in a clean, searchable layout.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={load} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="surface flex items-center justify-center gap-3 p-10 text-sm font-semibold text-slate-600">
          <Spinner className="h-5 w-5 text-blue-600" />
          Loading reports…
        </div>
      ) : cards.length === 0 ? (
        <EmptyState onRefresh={load} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((r, idx) => {
            const patientName = pickText(r, ['patientName', 'patient', 'name'])
            const prediction = pickText(r, ['prediction', 'result', 'aiPrediction', 'label'])
            const date = formatDate(
              r?.createdAt || r?.date || r?.timestamp || r?.uploadedAt,
            )
            const img = toImageSrc(r)

            return (
              <article
                key={r?._id || r?.id || idx}
                className="surface group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-44 bg-slate-50">
                  {img ? (
                    <img
                      src={img}
                      alt={`X-ray for ${patientName}`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-xs font-semibold text-slate-500">
                      No preview
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition group-hover:opacity-100" />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Patient
                      </div>
                      <div className="mt-1 text-base font-extrabold tracking-tight text-slate-900">
                        {patientName}
                      </div>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      AI
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Prediction
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-800">
                      {prediction}
                    </div>
                  </div>

                  <div className="mt-4 text-xs font-semibold text-slate-500">
                    {date}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

