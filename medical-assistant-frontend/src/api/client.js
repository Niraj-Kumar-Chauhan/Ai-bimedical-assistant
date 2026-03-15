import axios from 'axios'
import { getPatientToken, getToken } from './auth'

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const patientApi = axios.create({
  baseURL: 'http://localhost:5000/api',
})

patientApi.interceptors.request.use((config) => {
  const token = getPatientToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function pickToken(data) {
  if (!data) return null
  return (
    data.token ||
    data.jwt ||
    data.accessToken ||
    data?.data?.token ||
    data?.data?.jwt ||
    null
  )
}

export async function loginDoctor({ email, password }) {
  const res = await api.post('/doctor/login', { email, password })
  return { data: res.data, token: pickToken(res.data) }
}

export async function signupDoctor({ name, email, password }) {
  const res = await api.post('/doctor/signup', { name, email, password })
  return { data: res.data, token: pickToken(res.data) }
}

export async function loginPatient({ email, phone, name }) {
  const res = await patientApi.post('/patient/login', { email, phone, name })
  return { data: res.data, token: pickToken(res.data) }
}

export async function uploadReport({ patientName, patientEmail, patientPhone, file }) {
  const form = new FormData()
  form.append('patientName', patientName)
  if (patientEmail) form.append('patientEmail', patientEmail)
  if (patientPhone) form.append('patientPhone', patientPhone)
  form.append('file', file)

  const res = await api.post('/report/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function fetchAllReports() {
  const res = await api.get('/report/all')
  const payload = res.data
  const reports = payload?.reports || payload?.data || payload || []
  return Array.isArray(reports) ? reports : []
}

export async function searchPatients(query) {
  const res = await api.get('/patient/search', { params: { q: query } })
  const payload = res.data
  const patients = payload?.patients || payload?.data || payload || []
  return Array.isArray(patients) ? patients : []
}

export async function fetchAllPatients() {
  const res = await api.get('/patient/all')
  const payload = res.data
  const patients = payload?.patients || payload?.data || payload || []
  return Array.isArray(patients) ? patients : []
}

export async function fetchMyReports() {
  const res = await patientApi.get('/patient/me/reports')
  const payload = res.data
  const reports = payload?.reports || payload?.data || payload || []
  return Array.isArray(reports) ? reports : []
}


