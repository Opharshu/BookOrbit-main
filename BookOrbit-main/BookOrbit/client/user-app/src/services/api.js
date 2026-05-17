import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

// Attach token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('bo_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bo_token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ========== API Service Functions ==========

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.put(`/auth/reset-password/${token}`, data),
}

export const booksAPI = {
  getAll: (params) => api.get('/books', { params }),
  getOne: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`),
  download: (id) => api.post(`/books/${id}/download`),
  read: (id) => api.post(`/books/${id}/read`),
  getMyBooks: () => api.get('/books/my-books'),
  getPublisherBooks: (id) => api.get(`/books/publisher/${id}`),
}

export const reviewsAPI = {
  getByBook: (bookId) => api.get(`/reviews/book/${bookId}`),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
}

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
}

export const searchAPI = {
  search: (params) => api.get('/search', { params }),
  suggestions: (q) => api.get('/search/suggestions', { params: { q } }),
}

export const userAPI = {
  getBookmarks: () => api.get('/users/me/bookmarks'),
  toggleBookmark: (bookId) => api.post('/users/me/bookmarks', { bookId }),
  getReadingHistory: () => api.get('/users/me/reading-history'),
  updateProgress: (data) => api.put('/users/me/reading-progress', data),
  getDownloads: () => api.get('/users/me/downloads'),
  follow: (publisherId) => api.post(`/users/follow/${publisherId}`),
  getNotifications: () => api.get('/users/me/notifications'),
  markNotificationsRead: () => api.put('/users/me/notifications/read'),
}

export const analyticsAPI = {
  getPublisher: () => api.get('/analytics/publisher'),
}

export const recommendAPI = {
  get: () => api.get('/recommendations'),
}

export const uploadAPI = {
  avatar: (formData) => api.post('/uploads/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  cover: (formData) => api.post('/uploads/cover', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  bookFile: (formData) => api.post('/uploads/book-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  getBooks: (params) => api.get('/admin/books', { params }),
  updateBookStatus: (id, data) => api.put(`/admin/books/${id}/status`, data),
  getReports: (params) => api.get('/admin/reports', { params }),
  updateReport: (id, data) => api.put(`/admin/reports/${id}`, data),
}

export const reportsAPI = {
  submit: (data) => api.post('/reports', data),
  getMy: () => api.get('/reports/my'),
}
