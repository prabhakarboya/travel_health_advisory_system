import axios from 'axios'

const BASE = '/api'

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

// ── Auth ─────────────────────────────────────────────────────
export const registerUser  = (data) => api.post('/users/register', data)
export const loginUser     = (data) => api.post('/users/login', data)
export const getUserProfile = (id)  => api.get(`/users/profile/${id}`)

// ── Prediction ───────────────────────────────────────────────
export const predictRisk     = (data) => api.post('/prediction/predict-risk', data)
export const getUserTrips    = (uid)  => api.get(`/prediction/trips/${uid}`)
export const getAllTrips      = ()     => api.get('/prediction/trips')

// ── Advisory ─────────────────────────────────────────────────
export const getAdvisory       = (data) => api.post('/advisory/get-advisory', data)
export const getDiseaseList    = ()      => api.get('/advisory/diseases')
export const generateTips      = (params)=> api.post('/advisory/generate-tips', null, { params })

// ── Data (City lookup from CSV) ──────────────────────────────
export const getCities         = ()       => api.get('/data/cities')
export const getCityData       = (city)   => api.get(`/data/city/${city}`)
export const getCityWeather    = (city)   => api.get(`/data/city/${city}/weather`)
export const getCityPollution  = (city)   => api.get(`/data/city/${city}/pollution`)
export const getDiseaseAdvisory = (disease, risk) =>
  api.get('/data/disease-advisory', { params: { disease_name: disease, risk_level: risk } })

export default api
