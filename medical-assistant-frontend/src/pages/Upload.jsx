import { useEffect, useMemo, useState } from 'react'
import Button from '../components/Button'
import { uploadReport } from '../api/client'
import { useToast } from '../components/Toast'

const MAX_MB = 10

function formatBytes(n) {
  if (!Number.isFinite(n)) return ''
  const mb = n / (1024 * 1024)
  return `${mb.toFixed(mb >= 10 ? 0 : 1)} MB`
}

export default function Upload() {
  const [patientName, setPatientName] = useState('')
  const [patientEmail, setPatientEmail] = useState('')
  const [patientPhone, setPatientPhone] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const { push } = useToast()

  const previewUrl = useMemo(() => {
    if (!file) return ''
    return URL.createObjectURL(file)
  }, [file])

  useEffect(() => {
    if (!previewUrl) return
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function validate(nextFile) {
    if (!nextFile) return 'Please choose an X-ray image file.'
    if (!nextFile.type?.startsWith('image/')) {
      return 'Only image files are allowed.'
    }
    if (nextFile.size > MAX_MB * 1024 * 1024) {
      return `File too large. Max allowed is ${MAX_MB} MB.`
    }
    return ''
  }

  async function onSubmit(e) {
    e.preventDefault()
    const trimmed = patientName.trim()
    if (!trimmed) {
      push('Patient name is required.', { type: 'error' })
      return
    }
    const fileErr = validate(file)
    if (fileErr) {
      push(fileErr, { type: 'error' })
      return
    }

    setLoading(true)
    try {
      await uploadReport({
        patientName: trimmed,
        patientEmail: patientEmail.trim() || undefined,
        patientPhone: patientPhone.trim() || undefined,
        file,
      })
      push('Upload successful. Report created.', { type: 'success' })
      setPatientName('')
      setPatientEmail('')
      setPatientPhone('')
      setFile(null)
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Upload failed. Please try again.'
      push(String(msg), { type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="surface p-7">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Upload X-ray
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Attach the patient X-ray image to generate an AI prediction report.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">Patient Name</label>
            <input
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g., Priya Sharma"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Patient Mobile (optional)
              </label>
              <input
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Patient Email (optional)
              </label>
              <input
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                type="email"
                placeholder="patient@example.com"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">X-ray Image</label>
            <div className="mt-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700"
              />
              <div className="mt-2 text-xs font-medium text-slate-500">
                Allowed: image files up to {MAX_MB} MB.
              </div>
            </div>
          </div>

          <Button loading={loading} type="submit" className="w-full py-3">
            {loading ? 'Uploading…' : 'Upload & Generate Report'}
          </Button>
        </form>
      </section>

      <section className="surface overflow-hidden p-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-extrabold tracking-tight text-slate-900">
              Preview
            </div>
            <div className="mt-1 text-xs font-medium text-slate-500">
              Confirm the correct X-ray before uploading.
            </div>
          </div>
          {file ? (
            <div className="text-xs font-semibold text-slate-600">
              {file.name} • {formatBytes(file.size)}
            </div>
          ) : null}
        </div>

        {file ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={previewUrl}
              alt="Selected X-ray preview"
              className="h-[420px] w-full object-contain bg-slate-50"
            />
          </div>
        ) : (
          <div className="grid h-[420px] place-items-center rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-8 text-center">
            <div>
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2zm-7-3l3-4h-2V9h-2v4H9l3 4z"
                  />
                </svg>
              </div>
              <div className="mt-3 text-sm font-semibold text-slate-700">
                No file selected
              </div>
              <div className="mt-1 text-xs font-medium text-slate-500">
                Choose an image to preview it here.
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

