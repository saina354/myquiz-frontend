'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const GRADE_COLOR = {
  'A+': '#f59e0b', A: '#10b981', B: '#6366f1', C: '#06b6d4', D: '#f97316', F: '#ef4444',
};

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [results, setResults]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api.get(`/quiz/history?page=${page}&limit=10`)
      .then(({ data }) => {
        setResults(data.data || []);
        setTotalPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, [user, page]);

  if (authLoading) return null;

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-28 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <div className="badge badge-blue mb-3">📊 Your Progress</div>
            <h1 className="font-display text-4xl font-bold text-white">Quiz History</h1>
            <p className="text-slate-400 text-sm mt-1">{total} quizzes completed</p>
          </div>
          <Link href="/categories" className="btn-primary px-6 py-3 text-sm self-start">
            <span>+ Start New Quiz</span>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Quizzes', value: total, icon: '📝', color: '#6366f1' },
            { label: 'Avg Score', value: user?.totalQuizzes > 0 ? `${Math.round((user?.totalScore || 0) / user?.totalQuizzes)}%` : '—', icon: '📈', color: '#10b981' },
            { label: 'Best Grade', value: results.find(r => r.grade === 'A+') ? 'A+' : results[0]?.grade || '—', icon: '🏆', color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="glass p-5 rounded-2xl text-center">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-slate-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
        ) : results.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="font-display text-xl font-bold text-white mb-2">No quizzes yet</h3>
            <p className="text-slate-400 text-sm mb-6">Take your first quiz to see results here</p>
            <Link href="/categories" className="btn-primary px-8 py-3 text-sm"><span>Start First Quiz →</span></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r, i) => {
              const gc = GRADE_COLOR[r.grade] || '#94a3b8';
              return (
                <div key={r._id} className="glass glass-hover p-5 rounded-2xl flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-xl flex-shrink-0"
                    style={{ background: `${gc}20`, border: `1px solid ${gc}40`, color: gc }}>
                    {r.grade}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white text-sm truncate">{r.categoryName}</span>
                      <span className="badge badge-blue text-xs flex-shrink-0">{r.score}/{r.total}</span>
                    </div>
                    <p className="text-slate-400 text-xs truncate mb-2">{r.prompt}</p>
                    <div className="flex items-center gap-3">
                      <div className="progress-bar flex-1" style={{ height: '4px' }}>
                        <div className="progress-fill" style={{ width: `${r.percentage}%`, background: `linear-gradient(90deg, ${gc}, ${gc}88)` }} />
                      </div>
                      <span className="text-xs font-mono font-bold" style={{ color: gc }}>{r.percentage}%</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                    {r.timeTaken > 0 && <div className="text-xs text-slate-600 mt-1">⏱ {Math.floor(r.timeTaken/60)}m {r.timeTaken%60}s</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
              className="btn-ghost px-4 py-2 text-sm" style={{ opacity: page===1 ? 0.4 : 1 }}>← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i+1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className="px-4 py-2 rounded-xl text-sm font-mono font-bold transition-all"
                style={{ background: p===page ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'rgba(255,255,255,0.05)', color: p===page ? 'white' : '#64748b' }}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}
              className="btn-ghost px-4 py-2 text-sm" style={{ opacity: page===totalPages ? 0.4 : 1 }}>Next →</button>
          </div>
        )}
      </main>
    </div>
  );
}
