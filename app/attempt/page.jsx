'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AttemptPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [quizData, setQuizData]   = useState(null);
  const [answers, setAnswers]     = useState({});
  const [currentQ, setCurrentQ]   = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [elapsed, setElapsed]     = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    const raw = sessionStorage.getItem('quizData');
    if (!raw) { router.push('/categories'); return; }
    setQuizData(JSON.parse(raw));
  }, [authLoading, user]);

  // Timer
  useEffect(() => {
    if (!quizData) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [quizData]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleSelect = useCallback((questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formatted = quizData.questions.map((q) => ({
        questionId:     q.id,
        selectedOption: answers[q.id] || '',
      }));
      const { data } = await api.post('/quiz/submit', {
        quizId:    quizData.quizId,
        answers:   formatted,
        timeTaken: elapsed,
      });
      sessionStorage.setItem('resultData', JSON.stringify(data.data));
      toast.success('Quiz submitted!');
      router.push('/results');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
    setConfirmSubmit(false);
  };

  if (authLoading || !quizData) {
    return (
      <div className="min-h-screen grid-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  const question   = quizData.questions[currentQ];
  const total      = quizData.questions.length;
  const answered   = Object.keys(answers).length;
  const progress   = ((currentQ + 1) / total) * 100;
  const unanswered = total - answered;

  return (
    <div className="min-h-screen grid-bg">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 py-3 px-4"
        style={{ background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <span className="text-lg">{quizData.categoryIcon}</span>
              <div>
                <div className="text-xs text-slate-400">{quizData.categoryName}</div>
                <div className="text-sm text-white font-medium">Q {currentQ + 1} / {total}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="font-mono text-indigo-400 text-sm"
                style={{ background: 'rgba(99,102,241,0.1)', padding: '4px 12px', borderRadius: '8px' }}>
                ⏱ {formatTime(elapsed)}
              </div>
              <div className="text-xs text-slate-400">
                <span className="text-green-400 font-semibold">{answered}</span>/{total} answered
              </div>
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 flex gap-6">

        {/* Main Question */}
        <div className="flex-1">
          {/* Question Card */}
          <div className="glass p-8 rounded-2xl mb-5 animate-scale-in">
            <div className="flex items-center gap-3 mb-5">
              <span className="px-3 py-1 rounded-lg font-mono text-sm font-bold"
                style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: 'white' }}>
                Q{currentQ + 1}
              </span>
              <span className="text-xs text-slate-500">of {total}</span>
            </div>
            <h2 className="text-lg font-semibold text-white leading-relaxed mb-6">
              {question.question}
            </h2>

            {/* Options */}
            <div className="space-y-3">
              {question.options.map((opt, i) => {
                const label    = ['A', 'B', 'C', 'D'][i];
                const selected = answers[question.id] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelect(question.id, opt)}
                    className="w-full text-left flex items-center gap-4 p-4 rounded-xl transition-all duration-200"
                    style={{
                      background: selected ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                      border: selected ? '1.5px solid rgba(99,102,241,0.7)' : '1.5px solid rgba(255,255,255,0.07)',
                      transform: selected ? 'scale(1.01)' : 'scale(1)',
                      boxShadow: selected ? '0 0 20px rgba(99,102,241,0.2)' : 'none',
                    }}
                  >
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold font-mono flex-shrink-0"
                      style={{
                        background: selected ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'rgba(255,255,255,0.06)',
                        color: selected ? 'white' : '#94a3b8',
                      }}>
                      {label}
                    </div>
                    <span className={`text-sm leading-relaxed ${selected ? 'text-white font-medium' : 'text-slate-300'}`}>
                      {opt}
                    </span>
                    {selected && <span className="ml-auto text-indigo-400 text-lg">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
              disabled={currentQ === 0}
              className="btn-ghost px-6 py-3 text-sm"
              style={{ opacity: currentQ === 0 ? 0.4 : 1 }}>
              ← Previous
            </button>

            <div className="flex gap-2">
              {currentQ < total - 1 ? (
                <button onClick={() => setCurrentQ((q) => q + 1)}
                  className="btn-primary px-6 py-3 text-sm">
                  <span>Next →</span>
                </button>
              ) : (
                <button onClick={() => setConfirmSubmit(true)}
                  className="btn-primary px-8 py-3 text-sm"
                  style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
                  <span>✅ Submit Quiz</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar — Question Grid */}
        <div className="hidden lg:block w-48">
          <div className="glass p-4 rounded-2xl sticky top-24">
            <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Questions</h3>
            <div className="grid grid-cols-4 gap-1.5 mb-4">
              {quizData.questions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentQ(i)}
                  className="w-9 h-9 rounded-lg text-xs font-mono font-bold transition-all duration-200"
                  style={{
                    background: currentQ === i
                      ? 'linear-gradient(135deg,#6366f1,#a855f7)'
                      : answers[q.id]
                      ? 'rgba(16,185,129,0.2)'
                      : 'rgba(255,255,255,0.05)',
                    color: currentQ === i ? 'white'
                      : answers[q.id] ? '#34d399'
                      : '#64748b',
                    border: answers[q.id] && currentQ !== i ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent',
                  }}>
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-3 h-3 rounded" style={{ background: 'rgba(16,185,129,0.3)' }} />
                Answered ({answered})
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-3 h-3 rounded" style={{ background: 'rgba(255,255,255,0.05)' }} />
                Pending ({unanswered})
              </div>
            </div>

            {answered > 0 && (
              <button onClick={() => setConfirmSubmit(true)}
                className="w-full mt-4 py-2 rounded-xl text-xs font-semibold text-white"
                style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="glass p-8 rounded-2xl max-w-md w-full animate-scale-in"
            style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
            <div className="text-4xl text-center mb-4">📋</div>
            <h3 className="font-display text-xl font-bold text-white text-center mb-2">Submit Quiz?</h3>
            <p className="text-slate-400 text-sm text-center mb-2">
              You answered <span className="text-white font-semibold">{answered}/{total}</span> questions.
            </p>
            {unanswered > 0 && (
              <p className="text-yellow-400 text-xs text-center mb-6">
                ⚠️ {unanswered} question{unanswered > 1 ? 's' : ''} unanswered — will be marked wrong.
              </p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setConfirmSubmit(false)} className="btn-ghost flex-1 py-3 text-sm">
                Review First
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                style={{ background: submitting ? '#4b5563' : 'linear-gradient(135deg,#059669,#047857)' }}>
                {submitting ? 'Submitting...' : 'Yes, Submit!'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
