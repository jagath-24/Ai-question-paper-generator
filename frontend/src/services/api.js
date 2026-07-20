import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Response interceptor — auto-logout on 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('qpgen_user')
      localStorage.removeItem('qpgen_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// Papers
export const papersAPI = {
  generate: (data) => api.post('/papers/generate', data),
  getHistory: () => api.get('/papers/history'),
  getById: (id) => api.get(`/papers/${id}`),
  delete: (id) => api.delete(`/papers/${id}`),
}
