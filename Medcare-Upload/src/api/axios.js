import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

// ─── Request interceptor: attach JWT ────────────────────────
api.interceptors.request.use(config => {
  const auth = localStorage.getItem('hdms_auth')
  if (auth) {
    try {
      const { token } = JSON.parse(auth)
      if (token) config.headers.Authorization = `Bearer ${token}`
    } catch { /* ignore */ }
  }
  return config
})

// ─── Response interceptor: unwrap data / handle 401 ─────────
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('hdms_auth')
      window.location.href = '/login'
    }
    return Promise.reject(
      new Error(err.response?.data?.message || err.message || 'Request failed')
    )
  }
)

export default api
