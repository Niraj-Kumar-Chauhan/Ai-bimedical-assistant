const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const dotenv = require('dotenv')
const multer = require('multer')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const path = require('node:path')
const fs = require('node:fs')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

const { getDoctors, findDoctorByEmail, addDoctor, getReports, addReport } = require('./db')

const uploadsDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

app.use(
  cors({
    origin: ['http://localhost:5173'],
    credentials: false,
  }),
)
app.use(express.json())
app.use(morgan('dev'))
app.use('/uploads', express.static(uploadsDir))

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')
    const ts = Date.now()
    cb(null, `${ts}_${safeName}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'))
    }
    cb(null, true)
  },
})

function generateToken(doctor) {
  return jwt.sign(
    {
      id: doctor.id,
      email: doctor.email,
      name: doctor.name,
      role: 'doctor',
    },
    JWT_SECRET,
    { expiresIn: '12h' },
  )
}

function generatePatientToken(patient) {
  return jwt.sign(
    {
      id: patient.id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      patientKey: patient.patientKey,
      role: 'patient',
    },
    JWT_SECRET,
    { expiresIn: '12h' },
  )
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || ''
  const [type, token] = header.split(' ')
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' })
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (decoded.role && decoded.role !== 'doctor') {
      return res.status(403).json({ message: 'Doctor access only.' })
    }
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function patientAuthMiddleware(req, res, next) {
  const header = req.headers.authorization || ''
  const [type, token] = header.split(' ')
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' })
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (decoded.role !== 'patient' || !decoded.patientKey) {
      return res.status(403).json({ message: 'Patient access only.' })
    }
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Medical Assistant API running' })
})

// List all doctors (basic directory, no passwords)
app.get('/api/doctor/all', authMiddleware, (_req, res) => {
  const doctors = getDoctors().map((d) => ({
    id: d.id,
    name: d.name,
    email: d.email,
    createdAt: d.createdAt,
  }))
  res.json({ doctors })
})

app.post('/api/doctor/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body || {}
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' })
    }
    const existing = findDoctorByEmail(email)
    if (existing) {
      return res.status(409).json({ message: 'Doctor with this email already exists.' })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const nextId = String(getDoctors().length + 1)
    const doctor = {
      id: nextId,
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    }
    addDoctor(doctor)
    const token = generateToken(doctor)
    res.status(201).json({
      message: 'Doctor account created.',
      token,
      doctor: { id: doctor.id, name: doctor.name, email: doctor.email },
    })
  } catch (err) {
    console.error('Signup error', err)
    res.status(500).json({ message: 'Internal server error.' })
  }
})

app.post('/api/doctor/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }
    const doctor = findDoctorByEmail(email)
    if (!doctor) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }
    const ok = await bcrypt.compare(password, doctor.passwordHash)
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }
    const token = generateToken(doctor)
    res.json({
      message: 'Login successful.',
      token,
      doctor: { id: doctor.id, name: doctor.name, email: doctor.email },
    })
  } catch (err) {
    console.error('Login error', err)
    res.status(500).json({ message: 'Internal server error.' })
  }
})

app.post('/api/patient/login', (req, res) => {
  try {
    const { email, phone, name } = req.body || {}
    const normalizedEmail = email ? String(email).trim().toLowerCase() : ''
    const normalizedPhone = phone ? String(phone).trim().toLowerCase() : ''
    const normalizedName = name ? String(name).trim() : ''

    if (!normalizedEmail && !normalizedPhone) {
      return res
        .status(400)
        .json({ message: 'Please provide email or phone used during report upload.' })
    }

    const reports = getReports()
    const match = reports.find((r) => {
      const rEmail = (r.patientEmail || '').trim().toLowerCase()
      const rPhone = (r.patientPhone || '').trim().toLowerCase()
      const rName = (r.patientName || r.patient || '').trim().toLowerCase()

      const emailMatches = normalizedEmail && rEmail && rEmail === normalizedEmail
      const phoneMatches = normalizedPhone && rPhone && rPhone === normalizedPhone
      const nameMatches =
        !normalizedEmail && !normalizedPhone && normalizedName && rName === normalizedName.toLowerCase()

      return emailMatches || phoneMatches || nameMatches
    })

    if (!match) {
      return res.status(404).json({
        message:
          'No reports found for the provided details. Please check your email/phone or contact your doctor.',
      })
    }

    const finalName = normalizedName || (match.patientName || match.patient || '').trim()
    const finalEmail = normalizedEmail || (match.patientEmail || '').trim()
    const finalPhone = normalizedPhone || (match.patientPhone || '').trim()

    const keySource = (finalEmail || finalPhone || finalName).toLowerCase()
    const patient = {
      id: keySource,
      name: finalName,
      email: finalEmail,
      phone: finalPhone,
      patientKey: keySource,
    }

    const token = generatePatientToken(patient)

    return res.json({
      message: 'Patient authentication successful.',
      token,
      patient: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
      },
    })
  } catch (err) {
    console.error('Patient login error', err)
    return res.status(500).json({ message: 'Internal server error.' })
  }
})

app.post(
  '/api/report/upload',
  authMiddleware,
  upload.single('file'),
  (req, res) => {
    try {
      const { patientName, patientEmail, patientPhone } = req.body || {}
      if (!patientName) {
        return res.status(400).json({ message: 'Patient name is required.' })
      }
      if (!req.file) {
        return res.status(400).json({ message: 'X-ray image file is required.' })
      }

      const aiResult = 'No acute findings. (Demo prediction)'

      const report = {
        id: String(getReports().length + 1),
        patientName,
        patientEmail: patientEmail || '',
        patientPhone: patientPhone || '',
        imageUrl: `/uploads/${req.file.filename}`,
        prediction: aiResult,
        uploadedBy: req.user?.name || 'Doctor',
        createdAt: new Date().toISOString(),
      }
      addReport(report)
      res.status(201).json({
        message: 'Report created.',
        report,
      })
    } catch (err) {
      console.error('Upload error', err)
      res.status(500).json({ message: 'Internal server error.' })
    }
  },
)

app.get('/api/report/all', authMiddleware, (_req, res) => {
  res.json({ reports: getReports() })
})

app.get('/api/patient/me/reports', patientAuthMiddleware, (req, res) => {
  const { patientKey } = req.user || {}
  if (!patientKey) {
    return res.status(403).json({ message: 'Patient identity missing from token.' })
  }

  const reports = getReports()
  const filtered = reports.filter((r) => {
    const name = (r.patientName || r.patient || '').trim().toLowerCase()
    const email = (r.patientEmail || '').trim().toLowerCase()
    const phone = (r.patientPhone || '').trim().toLowerCase()
    const key = (email || phone || name).toLowerCase()
    return key && key === patientKey
  })

  return res.json({ reports: filtered })
})

// Helper to build patient aggregates from reports
function buildPatientsFromReports(reports) {
  const byKey = new Map()
  for (const r of reports) {
    const name = (r.patientName || r.patient || '').trim()
    const email = (r.patientEmail || '').trim()
    const phone = (r.patientPhone || '').trim()
    if (!name && !email && !phone) continue
    const key = (email || phone || name).toLowerCase()
    if (!byKey.has(key)) {
      byKey.set(key, {
        name,
        email,
        phone,
        firstReportAt: r.createdAt,
        lastReportAt: r.createdAt,
        reportsCount: 1,
      })
    } else {
      const p = byKey.get(key)
      if (!p.name && name) p.name = name
      if (!p.email && email) p.email = email
      if (!p.phone && phone) p.phone = phone
      p.reportsCount += 1
      if (r.createdAt < p.firstReportAt) p.firstReportAt = r.createdAt
      if (r.createdAt > p.lastReportAt) p.lastReportAt = r.createdAt
    }
  }
  return Array.from(byKey.values())
}

// List unique patients derived from reports
app.get('/api/patient/all', authMiddleware, (_req, res) => {
  const reports = getReports()
  const patients = buildPatientsFromReports(reports)
  res.json({ patients })
})

// Search patients by name, email or phone and include their reports
app.get('/api/patient/search', authMiddleware, (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase()
  if (!q) {
    return res.status(400).json({ message: 'Query parameter q is required.' })
  }
  const reports = getReports()
  const patients = buildPatientsFromReports(reports)
  const matchedPatients = patients.filter((p) => {
    return (
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.email && p.email.toLowerCase().includes(q)) ||
      (p.phone && p.phone.toLowerCase().includes(q))
    )
  })
  const results = matchedPatients.map((p) => {
    const patientReports = reports.filter((r) => {
      const name = (r.patientName || r.patient || '').trim().toLowerCase()
      const email = (r.patientEmail || '').trim().toLowerCase()
      const phone = (r.patientPhone || '').trim().toLowerCase()
      return (
        (p.name && name === p.name.toLowerCase()) ||
        (p.email && email === p.email.toLowerCase()) ||
        (p.phone && phone === p.phone.toLowerCase())
      )
    })
    return { ...p, reports: patientReports }
  })
  res.json({ patients: results })
})

app.use((err, _req, res, _next) => {
  console.error('Unhandled error', err)
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message })
  }
  res.status(500).json({ message: 'Unexpected server error.' })
})

app.listen(PORT, () => {
  console.log(`Medical Assistant API listening on http://localhost:${PORT}`)
})

