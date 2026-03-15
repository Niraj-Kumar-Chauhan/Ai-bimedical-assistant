const TOKEN_KEY = 'ma_jwt'
const PATIENT_TOKEN_KEY = 'ma_patient_jwt'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function isLoggedIn() {
  return Boolean(getToken())
}

export function getPatientToken() {
  return localStorage.getItem(PATIENT_TOKEN_KEY)
}

export function setPatientToken(token) {
  localStorage.setItem(PATIENT_TOKEN_KEY, token)
}

export function clearPatientToken() {
  localStorage.removeItem(PATIENT_TOKEN_KEY)
}

export function isPatientLoggedIn() {
  return Boolean(getPatientToken())
}

