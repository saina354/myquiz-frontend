'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

const GRADE_CONFIG = {
  'A+': { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', label: 'Outstanding! 🏆' },
  'A':  { color: '#10b981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.4)', label: 'Excellent! 🎉' },
  'B':  { color: '#6366f1', bg: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.4)', label: 'Great Job! 👍' },
  'C':  { color: '#06b6d4', bg: 'rgba(6,182,212,0.15)', border: 'rgba(6,182,212,0.4)',   label: 'Good Effort! 💪' },
  'D':  { color: '#f97316', bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.4)', label: 'Keep Practicing! 📚' },
  'F':  { color: '#ef4444', bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  label: 'Try Again! 🔄' },
};

export default function ResultsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [result, setResult]         = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [filter, setFilter]         = useState('all');

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    const raw = sessionStorage.getItem('resultData');
    if (!raw) { router.push('/categories'); return; }
    setResult(JSON.parse(raw));
  }, [authLoading, user]);

  if (!result) {
    return (
      <div className="min-h-screen grid-bg flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const { score, total, percentage, grade, timeTaken, review } = result;
  const gc = GRADE_CONFIG[grade] || GRADE_CONFIG['F'];

  const filteredReview = filter === 'all' ? review
    : filter === 'correct'   ? review.filter((r) => r.isCorrect)
    : review.filter((r) => !r.isCorrect);

  const correctCount   = review.filter((r) => r.isCorrect).length;
  const incorrectCount = review.filter((r) => !r.isCorrect).length;

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-20">

        {/* Score Card */}
        <div className="glass p-10 rounded-3xl text-center mb-8 animate-scale-in relative overflow-hidden"
          style={{ border: `1px solid ${gc.border}`, boxShadow: `0 0 40px ${gc.bg}` }}>
          <div className="absolute inset-0 opacity-10"
            style={{ background: `radial-gradient(circle at 50% 30%, ${gc.color}, transparent 60%)` }} />
          <div className="relative z-10">
            <div className="text-5xl mb-4">{gc.label.slice(-2)}</div>
            <div className="font-display text-8xl font-bold mb-2" style={{ color: gc.color }}>
              {grade}
            </div>
            <p className="text-slate-300 text-xl mb-1 font-semibold">{gc.label.slice(0, -3)}</p>
            <p className="text-slate-400 text-sm mb-8">
              You scored <span className="text-white font-bold">{score}/{total}</span> — {percentage}%
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Correct',   value: correctCount,   color: '#10b981', icon: '✅' },
                { label: 'Wrong',     value: incorrectCount, color: '#ef4444', icon: '❌' },
                { label: 'Time',      value: `${Math.floor(timeTaken/60)}m ${timeTaken%60}s`, color: '#6366f1', icon: '⏱' },
              ].map((s, i) => (
                <div key={i} className="glass p-4 rounded-xl">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="font-display font-bold text-xl" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-xs text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Score bar */}
            <div className="mb-8">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>0%</span><span>{percentage}%</span><span>100%</span>
              </div>
              <div className="progress-bar" style={{ height: '10px' }}>
                <div className="progress-fill" style={{ width: `${percentage}%`, background: `linear-gradient(90deg, ${gc.color}, ${gc.color}88)` }} />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => setShowReview(!showReview)}
                className="btn-primary px-8 py-3 text-sm">
                <span>{showReview ? '🙈 Hide Review' : '📋 Show Answer Review'}</span>
              </button>
              <Link href="/categories" className="btn-ghost px-8 py-3 text-sm text-center">
                🔄 New Quiz
              </Link>
              <Link href="/history" className="btn-ghost px-8 py-3 text-sm text-center">
                📊 My History
              </Link>
            </div>
          </div>
        </div>

        {/* Answer Review */}
        {showReview && (
          <div className="animate-fade-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-2xl font-bold text-white">Answer Review</h2>
              <div className="flex gap-2">
                {[
                  { key: 'all',       label: `All (${total})` },
                  { key: 'correct',   label: `✅ ${correctCount}` },
                  { key: 'incorrect', label: `❌ ${incorrectCount}` },
                ].map((f) => (
                  <button key={f.key} onClick={() => setFilter(f.key)}
                    className="px-4 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: filter === f.key ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${filter === f.key ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
                      color: filter === f.key ? '#a5b4fc' : '#94a3b8',
                    }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredReview.map((item, i) => (
                <div key={i} className="glass p-6 rounded-2xl"
                  style={{ borderLeft: `4px solid ${item.isCorrect ? '#10b981' : '#ef4444'}` }}>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <p className="text-white font-medium leading-relaxed">
                      <span className="font-mono text-slate-500 mr-2">Q{item.questionId}.</span>
                      {item.question}
                    </p>
                    <span className={`badge flex-shrink-0 ${item.isCorrect ? 'badge-green' : 'badge-red'}`}>
                      {item.isCorrect ? '✅ Correct' : '❌ Wrong'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {item.options?.map((opt, j) => {
                      const isCorrect  = opt === item.correctAnswer;
                      const isSelected = opt === item.selectedOption;
                      const isWrong    = isSelected && !item.isCorrect;
                      return (
                        <div key={j}
                          className="flex items-center gap-3 p-3 rounded-xl text-sm"
                          style={{
                            background: isCorrect ? 'rgba(16,185,129,0.12)' : isWrong ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                            border: isCorrect ? '1px solid rgba(16,185,129,0.3)' : isWrong ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent',
                          }}>
                          <span style={{ color: isCorrect ? '#34d399' : isWrong ? '#f87171' : '#475569', fontSize: '1rem' }}>
                            {isCorrect ? '✓' : isWrong ? '✗' : '○'}
                          </span>
                          <span style={{ color: isCorrect ? '#d1fae5' : isWrong ? '#fecaca' : '#94a3b8' }}>
                            {opt}
                          </span>
                          {isCorrect && <span className="ml-auto text-xs text-green-400 font-medium">Correct Answer</span>}
                          {isWrong   && <span className="ml-auto text-xs text-red-400 font-medium">Your Answer</span>}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="p-3 rounded-xl text-xs leading-relaxed"
                      style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', color: '#a5b4fc' }}>
                      💡 <strong>Explanation:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
