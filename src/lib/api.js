// lib/api.js — All API calls to your Express backend
import axios from 'axios';
import { getToken } from './firebase';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ── AXIOS INSTANCE ────────────────────────────────────────
const api = axios.create({ baseURL: BASE });

// Attach Firebase token to every request automatically
api.interceptors.request.use(async (config) => {
  try {
    const token = await getToken();
    config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // Not logged in — public request
  }
  return config;
});

// ── BOOKS ─────────────────────────────────────────────────
export const Books = {
  getAll: (params = {}) => api.get('/books', { params }).then(r => r.data),
  getOne: (id) => api.get(`/books/${id}`).then(r => r.data),
  getMine: () => api.get('/books/user/mine').then(r => r.data),
  update: (id, data) => api.put(`/books/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/books/${id}`).then(r => r.data),
};

// ── UPLOAD ────────────────────────────────────────────────
export const Upload = {
  uploadBook: (formData, onProgress) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  }).then(r => r.data),
};

// ── SEARCH ────────────────────────────────────────────────
export const Search = {
  search: (q, filters = {}) => api.get('/search', { params: { q, ...filters } }).then(r => r.data),
  suggestions: (q) => api.get('/search/suggestions', { params: { q } }).then(r => r.data),
};

// ── COMMENTS ─────────────────────────────────────────────
export const Comments = {
  getAll: (bookId) => api.get(`/comments/${bookId}`).then(r => r.data),
  post: (bookId, text, rating) => api.post(`/comments/${bookId}`, { text, rating }).then(r => r.data),
  delete: (bookId, commentId) => api.delete(`/comments/${bookId}/${commentId}`).then(r => r.data),
};

// ── AI ────────────────────────────────────────────────────
export const AI = {
  getSummary: (bookId, chapterIndex, chapterTitle) =>
    api.post('/ai/summary', { bookId, chapterIndex, chapterTitle }).then(r => r.data),
  getQuiz: (bookId, chapterTitle, difficulty) =>
    api.post('/ai/quiz', { bookId, chapterTitle, difficulty }).then(r => r.data),
};

// ── USER ─────────────────────────────────────────────────
export const User = {
  getMe: () => api.get('/users/me').then(r => r.data),
  update: (data) => api.put('/users/me', data).then(r => r.data),
  getProgress: () => api.get('/users/progress').then(r => r.data),
  saveProgress: (bookId, percent) => api.post('/users/progress', { bookId, percent }).then(r => r.data),
  getBookmarks: () => api.get('/users/bookmarks').then(r => r.data),
  addBookmark: (bookId) => api.post(`/users/bookmarks/${bookId}`).then(r => r.data),
  removeBookmark: (bookId) => api.delete(`/users/bookmarks/${bookId}`).then(r => r.data),
};

// ── ADMIN ─────────────────────────────────────────────────
export const Admin = {
  getStats: () => api.get('/admin/stats').then(r => r.data),
  getBooks: (params) => api.get('/admin/books', { params }).then(r => r.data),
  approveBook: (id) => api.post(`/admin/books/${id}/approve`).then(r => r.data),
  rejectBook: (id, reason) => api.post(`/admin/books/${id}/reject`, { reason }).then(r => r.data),
  deleteBook: (id) => api.delete(`/admin/books/${id}`).then(r => r.data),
  getUsers: () => api.get('/admin/users').then(r => r.data),
  banUser: (id) => api.post(`/admin/users/${id}/ban`).then(r => r.data),
};

export default api;
