import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('bo_admin_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})
api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) { localStorage.removeItem('bo_admin_token'); window.location.href = '/login' }
  return Promise.reject(err)
})
export default api

export const adminAPI = {
  login: (d) => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (p) => api.get('/admin/users', { params: p }),
  updateUser: (id, d) => api.put(`/admin/users/${id}`, d),
  getBooks: (p) => api.get('/admin/books', { params: p }),
  updateBookStatus: (id, d) => api.put(`/admin/books/${id}/status`, d),
  deleteBook: (id) => api.delete(`/books/${id}`),
  getReports: (p) => api.get('/admin/reports', { params: p }),
  updateReport: (id, d) => api.put(`/admin/reports/${id}`, d),
  getCategories: () => api.get('/categories'),
  createCategory: (d) => api.post('/categories', d),
  updateCategory: (id, d) => api.put(`/categories/${id}`, d),
  getAnalytics: () => api.get('/admin/analytics'),
}
