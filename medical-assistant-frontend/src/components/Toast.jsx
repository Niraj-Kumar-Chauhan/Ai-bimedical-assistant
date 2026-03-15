import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastCtx = createContext(null)

function toastStyles(type) {
  if (type === 'success') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-900'
  }
  if (type === 'error') {
    return 'border-rose-200 bg-rose-50 text-rose-900'
  }
  return 'border-slate-200 bg-white text-slate-900'
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, { type = 'info', durationMs = 2800 } = {}) => {
    const id = crypto?.randomUUID?.() ?? String(Date.now() + Math.random())
    const toast = { id, type, message }
    setToasts((t) => [...t, toast])
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, durationMs)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto surface flex items-start gap-3 border px-4 py-3 shadow-md transition ${toastStyles(
              t.type,
            )}`}
            role="status"
            aria-live="polite"
          >
            <div className="mt-0.5 h-2 w-2 flex-none rounded-full bg-current opacity-60" />
            <div className="text-sm font-medium leading-5">{t.message}</div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

