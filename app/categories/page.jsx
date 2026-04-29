'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function CategoriesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading]);

  useEffect(() => {
    api.get('/quiz/categories')
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => toast.error('Failed to load categories'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = categories.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) ||
           c.description.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading) return null;

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-up">
          <div className="badge badge-purple mx-auto mb-4">📚 Choose Category</div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            What Are You <span className="gradient-text">Preparing For?</span>
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto">
            Select a category, enter your topic, and get 20 AI-generated questions instantly
          </p>
        </div>

        {/* Search */}
        <div className="max-w-lg mx-auto mb-10">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              className="input-field pl-11"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* User stats */}
        {user && (
          <div className="flex gap-4 justify-center mb-10 flex-wrap">
            {[
              { label: 'Quizzes Taken', value: user.totalQuizzes || 0 },
              { label: 'Avg Score', value: user.totalQuizzes > 0 ? `${Math.round(user.totalScore / user.totalQuizzes)}%` : '—' },
              { label: 'Status', value: 'Active' },
            ].map((s, i) => (
              <div key={i} className="glass px-6 py-3 rounded-xl text-center">
                <div className="font-display font-bold text-indigo-400 text-xl">{s.value}</div>
                <div className="text-slate-400 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array(9).fill(0).map((_, i) => (
              <div key={i} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-slate-400">No categories found for "{search}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((cat, i) => (
              <button
                key={cat._id}
                onClick={() => router.push(`/quiz-setup?categoryId=${cat._id}&categoryName=${encodeURIComponent(cat.name)}&icon=${encodeURIComponent(cat.icon)}`)}
                className="glass glass-hover p-6 text-left group w-full"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{cat.icon}</div>
                  <div className="badge badge-blue text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Quiz
                  </div>
                </div>
                <h3 className="font-display font-semibold text-white text-lg mb-1 group-hover:text-indigo-300 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{cat.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {cat.topics?.slice(0, 3).map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md text-xs font-medium"
                      style={{ background: 'rgba(255,255,255,0.06)', color: '#94a3b8' }}>
                      {t}
                    </span>
                  ))}
                  {cat.topics?.length > 3 && (
                    <span className="text-xs text-slate-500">+{cat.topics.length - 3} more</span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-500">{cat.totalQuizzes || 0} quizzes taken</span>
                  <span className="text-indigo-400 text-sm font-medium group-hover:translate-x-1 transition-transform inline-block">→</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
