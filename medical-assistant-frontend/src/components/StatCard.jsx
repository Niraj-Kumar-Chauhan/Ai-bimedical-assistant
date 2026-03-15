export default function StatCard({ label, value, icon, hint, onClick }) {
  const clickable = Boolean(onClick)

  return (
    <button
      type="button"
      onClick={onClick}
      className={`surface w-full p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:ring-offset-2 ${
        clickable ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            {value}
          </div>
          {hint ? (
            <div className="mt-1 text-sm text-slate-600">{hint}</div>
          ) : null}
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-blue-700">
          {icon}
        </div>
      </div>
    </button>
  )
}

