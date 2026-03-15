import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Spinner from '../components/Spinner'
import Button from '../components/Button'
import { fetchMyReports } from '../api/client'
import { clearPatientToken } from '../api/auth'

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
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:')) return s
  if (s.startsWith('/')) return `http://localhost:5000${s}`
  if (/^[A-Za-z0-9+/=]+$/.test(s) && s.length > 200) return `data:image/jpeg;base64,${s}`
  return s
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

export default function PatientReports() {
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState([])
  const navigate = useNavigate()

  async function load() {
    setLoading(true)
    try {
      const all = await fetchMyReports()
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

  function handleLogout() {
    clearPatientToken()
    navigate('/patient/login', { replace: true })
  }

  return (
    <div className="min-h-full bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              Your X-ray reports
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              These results were shared with your doctor. For medical decisions, always
              consult your doctor.
            </p>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {loading ? (
          <div className="surface flex items-center justify-center gap-3 p-10 text-sm font-semibold text-slate-600">
            <Spinner className="h-5 w-5 text-emerald-600" />
            Loading your reports…
          </div>
        ) : cards.length === 0 ? (
          <div className="surface p-10 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zm2 4h6v2H9V7zm0 4h6v2H9v-2z"
                />
              </svg>
            </div>
            <div className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
              No reports found
            </div>
            <div className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              We could not find any reports associated with your details. If you believe
              this is a mistake, please check the email/phone you used or contact your
              doctor.
            </div>
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button variant="secondary" onClick={load}>
                Refresh
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((r, idx) => {
              const prediction =
                r?.prediction ||
                r?.result ||
                r?.aiPrediction ||
                r?.label ||
                'Prediction not available'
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
                        alt="Your X-ray"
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
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        AI prediction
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
      </main>
    </div>
  )
}

