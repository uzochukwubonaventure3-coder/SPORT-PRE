import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
})

// ── Matches ───────────────────────────────────────────────────────────────────

export const getMatches = (params = {}) =>
  api.get('/matches/', { params }).then(r => r.data)

export const getMatch = (id) =>
  api.get(`/matches/${id}`).then(r => r.data)

// ── Predictions ───────────────────────────────────────────────────────────────

export const predictMatch = (matchId) =>
  api.post(`/predict/${matchId}`).then(r => r.data)

export const predictBatch = (body = {}) =>
  api.post('/predict/batch/all', body).then(r => r.data)

export const getPredictionHistory = (params = {}) =>
  api.get('/predict/history', { params }).then(r => r.data)

// ── Filters ───────────────────────────────────────────────────────────────────

export const filterPicks = (filters, sport = null, league = null) =>
  api.post('/filter-picks/', { filters, sport, league }).then(r => r.data)

// ── Training ──────────────────────────────────────────────────────────────────

export const trainModel = (sport = 'football') =>
  api.post('/train/', { sport }).then(r => r.data)

// ── Analytics ─────────────────────────────────────────────────────────────────

export const getAnalytics = () =>
  api.get('/analytics/accuracy').then(r => r.data)

export default api
