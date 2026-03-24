// pages/books/[id].jsx
// This page is server-side rendered so Google can index every book
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import SEO, { BookSEO } from '../../components/SEO';
import { Books, Comments, AI, User } from '../../lib/api';
import { useAuthStore, useProgressStore, useBookmarksStore } from '../../store';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

export default function BookPage({ book: initialBook, comments: initialComments }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getProgress, setProgress } = useProgressStore();
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarksStore();

  const [book]         = useState(initialBook);
  const [comments, setComments] = useState(initialComments || []);
  const [activeTab, setActiveTab]   = useState('read');
  const [summary, setSummary]       = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [quiz, setQuiz]             = useState(null);
  const [commentText, setCommentText] = useState('');
  const [rating, setRating]         = useState(0);
  const [progress, setLocalProgress] = useState(0);

  useEffect(() => {
    if (book) setLocalProgress(getProgress(book.id));
  }, [book]);

  if (!book) return <div style={{ padding: 40, textAlign: 'center' }}>Book not found.</div>;

  const chapters = Array.isArray(book.chapters) ? book.chapters : [];
  const bookmarked = isBookmarked(book.id);

  async function handleSummary() {
    if (!selectedChapter) { toast.error('Select a chapter first'); return; }
    setSummaryLoading(true);
    setSummary('');
    try {
      const idx = chapters.indexOf(selectedChapter);
      const data = await AI.getSummary(book.id, idx, selectedChapter);
      setSummary(data.summary);
    } catch { toast.error('Failed to generate summary'); }
    setSummaryLoading(false);
  }

  async function handleQuiz() {
    if (!selectedChapter) { toast.error('Select a chapter first'); return; }
    try {
      const data = await AI.getQuiz(book.id, selectedChapter, 'medium');
      setQuiz(data.questions);
      setActiveTab('quiz');
    } catch { toast.error('Failed to generate quiz'); }
  }

  async function handleComment() {
    if (!user) { toast.error('Please login to comment'); return; }
    if (!commentText.trim()) { toast.error('Write something first'); return; }
    try {
      await Comments.post(book.id, commentText, rating || undefined);
      setCommentText('');
      setRating(0);
      const data = await Comments.getAll(book.id);
      setComments(data.comments);
      toast.success('Review posted!');
    } catch { toast.error('Failed to post'); }
  }

  async function handleBookmark() {
    if (!user) { toast.error('Please login'); return; }
    if (bookmarked) {
      removeBookmark(book.id);
      await User.removeBookmark(book.id).catch(() => {});
      toast('Bookmark removed');
    } else {
      addBookmark(book.id);
      await User.addBookmark(book.id).catch(() => {});
      toast.success('Bookmarked!');
    }
  }

  async function handleProgressSave(val) {
    const pct = Math.min(100, Math.max(0, parseInt(val) || 0));
    setLocalProgress(pct);
    setProgress(book.id, pct);
    await User.saveProgress(book.id, pct).catch(() => {});
    toast.success(`Progress: ${pct}%`);
  }

  const TABS = ['read', 'summary', 'quiz', 'comments', 'progress'];

  return (
    <>
      <BookSEO book={book} />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

        {/* ── BOOK HEADER ── */}
        <div style={{ display: 'flex', gap: 24, marginBottom: 32, flexWrap: 'wrap' }}>
          <div style={{ width: 120, height: 160, borderRadius: 12, background: 'linear-gradient(135deg,#1a1a6e,#3333cc)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 36 }}>📐</span>
            <span style={{ color: 'rgba(255,255,255,.7)', fontSize: 12, marginTop: 4 }}>Class {book.class}</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#FF6B1A', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{book.subject}</div>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{book.title}</h1>
            {book.part && <div style={{ color: '#666', fontSize: 14, marginBottom: 4 }}>{book.part}</div>}
            <div style={{ color: '#888', fontSize: 13, marginBottom: 16 }}>
              Class {book.class} · {book.language} · Uploaded by {book.uploaderName}
            </div>
            {book.description && <p style={{ fontSize: 14, color: '#555', lineHeight: 1.6, marginBottom: 16 }}>{book.description}</p>}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href={book.downloadURL} target="_blank" rel="noopener noreferrer" style={{ padding: '9px 20px', background: '#2D7D4E', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>⬇️ Download PDF</a>
              <button onClick={handleBookmark} style={{ padding: '9px 20px', background: bookmarked ? '#FF6B1A' : '#f5f5f5', color: bookmarked ? '#fff' : '#333', borderRadius: 10, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}>
                {bookmarked ? '🔖 Saved' : '🔖 Save'}
              </button>
              <button onClick={() => router.back()} style={{ padding: '9px 20px', background: '#f5f5f5', color: '#333', borderRadius: 10, fontSize: 14, border: 'none', cursor: 'pointer' }}>← Back</button>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{ display: 'flex', borderBottom: '2px solid #eee', marginBottom: 28, overflowX: 'auto' }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === tab ? '2px solid #FF6B1A' : '2px solid transparent', color: activeTab === tab ? '#FF6B1A' : '#666', fontWeight: 600, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
              {tab === 'read' ? '📖 Read' : tab === 'summary' ? '🤖 AI Summary' : tab === 'quiz' ? '📝 Quiz' : tab === 'comments' ? `💬 Reviews (${comments.length})` : '📊 Progress'}
            </button>
          ))}
        </div>

        {/* ── READ TAB ── */}
        {activeTab === 'read' && (
          <div>
            {book.downloadURL
              ? <iframe src={book.downloadURL} style={{ width: '100%', height: '75vh', border: 'none', borderRadius: 12 }} title={book.title} />
              : <div style={{ textAlign: 'center', padding: 60, color: '#aaa' }}>PDF viewer not available for this book.</div>
            }
          </div>
        )}

        {/* ── AI SUMMARY TAB ── */}
        {activeTab === 'summary' && (
          <div>
            <div style={{ marginBottom: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <select value={selectedChapter} onChange={e => setSelectedChapter(e.target.value)} style={{ flex: 1, minWidth: 200, padding: '10px 14px', borderRadius: 10, border: '2px solid #eee', fontSize: 14 }}>
                <option value="">Select a chapter...</option>
                {chapters.map((ch, i) => <option key={i} value={ch}>{ch}</option>)}
              </select>
              <button onClick={handleSummary} disabled={summaryLoading} style={{ padding: '10px 20px', background: '#805AD5', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}>
                {summaryLoading ? '⏳ Generating...' : '✨ Summarise FREE'}
              </button>
              <button onClick={handleQuiz} style={{ padding: '10px 20px', background: '#FF6B1A', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}>📝 Generate Quiz</button>
            </div>
            {summary && (
              <div style={{ background: '#f9f9f9', borderRadius: 12, padding: 24, lineHeight: 1.8, fontSize: 14, whiteSpace: 'pre-wrap' }}>{summary}</div>
            )}
            {!summary && !summaryLoading && (
              <div style={{ textAlign: 'center', padding: 48, color: '#aaa' }}>Select a chapter above to generate a free AI summary powered by Claude.</div>
            )}
          </div>
        )}

        {/* ── QUIZ TAB ── */}
        {activeTab === 'quiz' && quiz && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {quiz.map((q, i) => (
              <QuizQuestion key={i} question={q} index={i} />
            ))}
          </div>
        )}
        {activeTab === 'quiz' && !quiz && (
          <div style={{ textAlign: 'center', padding: 48, color: '#aaa' }}>Go to AI Summary tab, select a chapter and click "Generate Quiz".</div>
        )}

        {/* ── COMMENTS TAB ── */}
        {activeTab === 'comments' && (
          <div>
            {user && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                  {[1,2,3,4,5].map(n => (
                    <span key={n} onClick={() => setRating(n)} style={{ fontSize: 24, cursor: 'pointer', color: n <= rating ? '#F6AD55' : '#ddd' }}>★</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <textarea value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a review..." style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: '2px solid #eee', fontSize: 14, resize: 'none', height: 72 }} />
                  <button onClick={handleComment} style={{ padding: '0 20px', background: '#FF6B1A', color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}>Post</button>
                </div>
              </div>
            )}
            {comments.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>No reviews yet. Be the first!</div>}
            {comments.map(c => <CommentCard key={c.id} comment={c} />)}
          </div>
        )}

        {/* ── PROGRESS TAB ── */}
        {activeTab === 'progress' && (
          <div>
            <div style={{ background: '#f9f9f9', borderRadius: 12, padding: 24, marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Reading Progress</h3>
              <div style={{ height: 10, background: '#eee', borderRadius: 5, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${progress}%`, background: '#2D7D4E', borderRadius: 5, transition: 'width .5s' }} />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#2D7D4E', marginBottom: 16 }}>{progress}% complete</div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="number" min="0" max="100" defaultValue={progress} id="prog-input" style={{ width: 80, padding: '8px 12px', borderRadius: 8, border: '2px solid #eee', fontSize: 14 }} />
                <button onClick={() => handleProgressSave(document.getElementById('prog-input').value)} style={{ padding: '8px 18px', background: '#FF6B1A', color: '#fff', borderRadius: 8, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}>Save</button>
              </div>
            </div>
            {chapters.length > 0 && (
              <div>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Chapters in this book</h4>
                {chapters.map((ch, i) => (
                  <div key={i} style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #eee', marginBottom: 6, fontSize: 13 }}>{ch}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function QuizQuestion({ question, index }) {
  const [selected, setSelected] = useState(null);
  return (
    <div style={{ background: '#f9f9f9', borderRadius: 12, padding: 20 }}>
      <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>Q{index + 1}. {question.q}</div>
      {question.options.map((opt, i) => {
        const letter = opt[0];
        const isCorrect = letter === question.answer;
        const isSelected = selected === letter;
        let bg = '#fff';
        if (selected) bg = isCorrect ? '#dcfce7' : (isSelected ? '#fee2e2' : '#fff');
        return (
          <div key={i} onClick={() => !selected && setSelected(letter)}
            style={{ padding: '9px 14px', borderRadius: 8, marginBottom: 6, cursor: selected ? 'default' : 'pointer', background: bg, border: `1px solid ${isSelected || (selected && isCorrect) ? '#aaa' : '#eee'}`, fontSize: 14 }}>
            {opt}
          </div>
        );
      })}
      {selected && <div style={{ marginTop: 10, fontSize: 13, color: '#555', background: '#fffbe6', padding: '8px 12px', borderRadius: 8 }}>💡 {question.explanation}</div>}
    </div>
  );
}

function CommentCard({ comment }) {
  const initials = (comment.authorName || 'U').charAt(0).toUpperCase();
  const stars = '★'.repeat(comment.rating || 0) + '☆'.repeat(5 - (comment.rating || 0));
  return (
    <div style={{ background: '#f9f9f9', borderRadius: 12, padding: 16, marginBottom: 10 }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FF6B1A', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{initials}</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{comment.authorName || 'Anonymous'}</div>
          <div style={{ fontSize: 12, color: '#aaa' }}>
            {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString('en-IN') : ''}
            {comment.rating ? <span style={{ color: '#F6AD55', marginLeft: 8 }}>{stars}</span> : ''}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 14, color: '#444', lineHeight: 1.6 }}>{comment.text}</div>
    </div>
  );
}

// ── SERVER SIDE RENDERING ─────────────────────────────────
// This makes the page SEO-friendly — Google can read it
export async function getServerSideProps({ params }) {
  try {
    const { initAdminIfNeeded } = await import('../../lib/firebaseAdmin');
    initAdminIfNeeded();
    const { getFirestore } = await import('firebase-admin/firestore');
    const db = getFirestore();

    const [bookDoc, commentsSnap] = await Promise.all([
      db.collection('books').doc(params.id).get(),
      db.collection('books').doc(params.id).collection('comments')
        .orderBy('createdAt', 'desc').limit(20).get(),
    ]);

    if (!bookDoc.exists || bookDoc.data().status !== 'active') {
      return { notFound: true };
    }

    const book = {
      id: bookDoc.id,
      ...bookDoc.data(),
      createdAt: bookDoc.data().createdAt?.toDate?.()?.toISOString() || null,
      updatedAt: bookDoc.data().updatedAt?.toDate?.()?.toISOString() || null,
    };

    const comments = commentsSnap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
    }));

    return { props: { book, comments } };
  } catch (err) {
    return { notFound: true };
  }
}
