// store/index.js — Global state with Zustand
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── AUTH STORE ─────────────────────────────────────────────
export const useAuthStore = create((set) => ({
  user: null,
  loading: true,
  setUser:    (user)    => set({ user, loading: false }),
  clearUser:  ()        => set({ user: null, loading: false }),
  setLoading: (loading) => set({ loading }),
}));

// ── BOOKS STORE ────────────────────────────────────────────
export const useBooksStore = create((set, get) => ({
  books:     [],
  total:     0,
  page:      1,
  hasMore:   true,
  loading:   false,
  filters:   { subject: '', class: '', search: '', sort: 'newest' },

  setBooks:   (books)              => set({ books }),
  appendBooks: (newBooks)          => set({ books: [...get().books, ...newBooks] }),
  setTotal:   (total)              => set({ total }),
  setPage:    (page)               => set({ page }),
  setHasMore: (hasMore)            => set({ hasMore }),
  setLoading: (loading)            => set({ loading }),
  setFilter:  (key, value)         => set({ filters: { ...get().filters, [key]: value }, page: 1 }),
  resetFilters: ()                 => set({ filters: { subject: '', class: '', search: '', sort: 'newest' }, page: 1 }),

  // Update a single book in the list (e.g. after view increment)
  updateBook: (id, patch) => set({
    books: get().books.map(b => b.id === id ? { ...b, ...patch } : b),
  }),
}));

// ── UI STORE (persisted to localStorage) ──────────────────
export const useUIStore = create(
  persist(
    (set) => ({
      darkMode:  false,
      language:  'en',
      toggleDark:    ()      => set(s => ({ darkMode: !s.darkMode })),
      setLanguage:   (lang)  => set({ language: lang }),
    }),
    { name: 'vidyashelf-ui' }
  )
);

// ── VIEWER STORE ───────────────────────────────────────────
export const useViewerStore = create((set) => ({
  book:        null,
  activeTab:   'pdf',   // 'pdf' | 'summary' | 'comments' | 'progress' | 'quiz'
  isOpen:      false,
  openBook:    (book)  => set({ book, isOpen: true, activeTab: 'pdf' }),
  closeBook:   ()      => set({ book: null, isOpen: false }),
  setTab:      (tab)   => set({ activeTab: tab }),
}));

// ── PROGRESS STORE (persisted) ─────────────────────────────
export const useProgressStore = create(
  persist(
    (set, get) => ({
      progress: {}, // { bookId: percent }
      setProgress: (bookId, percent) =>
        set({ progress: { ...get().progress, [bookId]: Math.min(100, Math.max(0, percent)) } }),
      getProgress: (bookId) => get().progress[bookId] || 0,
    }),
    { name: 'vidyashelf-progress' }
  )
);

// ── BOOKMARKS STORE (persisted, synced to backend) ─────────
export const useBookmarksStore = create(
  persist(
    (set, get) => ({
      bookmarks: [], // array of bookIds
      isBookmarked: (id)  => get().bookmarks.includes(id),
      addBookmark:  (id)  => set({ bookmarks: [...new Set([...get().bookmarks, id])] }),
      removeBookmark:(id) => set({ bookmarks: get().bookmarks.filter(b => b !== id) }),
      setBookmarks:  (ids) => set({ bookmarks: ids }),
    }),
    { name: 'vidyashelf-bookmarks' }
  )
);
