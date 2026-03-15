const fs = require('node:fs')
const path = require('node:path')

const dataDir = path.join(__dirname, '..', 'data')
const dbPath = path.join(dataDir, 'db.json')

function ensureDbFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
  if (!fs.existsSync(dbPath)) {
    const initial = { doctors: [], reports: [] }
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf8')
  }
}

function loadDb() {
  ensureDbFile()
  const raw = fs.readFileSync(dbPath, 'utf8')
  try {
    const parsed = JSON.parse(raw)
    if (!parsed.doctors) parsed.doctors = []
    if (!parsed.reports) parsed.reports = []
    return parsed
  } catch {
    const fallback = { doctors: [], reports: [] }
    fs.writeFileSync(dbPath, JSON.stringify(fallback, null, 2), 'utf8')
    return fallback
  }
}

function saveDb(db) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8')
}

function getDoctors() {
  return loadDb().doctors
}

function findDoctorByEmail(email) {
  const db = loadDb()
  const lower = email.toLowerCase()
  return db.doctors.find((d) => d.email.toLowerCase() === lower) || null
}

function addDoctor(doctor) {
  const db = loadDb()
  db.doctors.push(doctor)
  saveDb(db)
}

function getReports() {
  return loadDb().reports
}

function addReport(report) {
  const db = loadDb()
  db.reports.push(report)
  saveDb(db)
}

module.exports = {
  getDoctors,
  findDoctorByEmail,
  addDoctor,
  getReports,
  addReport,
}

