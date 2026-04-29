'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const SUGGESTIONS = {
  Programming:   ['React hooks and useState', 'JavaScript ES6 features', 'Python basics', 'DSA arrays and strings', 'Node.js REST API'],
  NEET:          ['Cell biology and mitosis', 'Human digestive system', 'Organic chemistry reactions', 'Newton laws of motion'],
  'Class 1 to 10': ['Fractions and decimals', 'Solar system planets', 'Parts of speech in English', 'Indian history Mughal era'],
  'Inter (11-12)': ['Electrostatics and Coulomb law', 'Thermodynamics first law', 'Integration calculus', 'Cell division meiosis'],
  BPSC:          ['Bihar history and culture', 'Indian constitution articles', 'Economy and budget basics', 'Current affairs 2024'],
  JPSC:          ['Jharkhand state GK', 'Jharkhand tribes and culture', 'Indian polity and governance'],
  'Railway / UPSC': ['Railway history and facts', 'Indian geography rivers', 'General science physics', 'Current affairs GK'],
  Electrician:   ['Ohm law and circuits', 'AC DC motors types', 'Electrical safety rules', 'Transformer working'],
  Engineering:   ['GATE mechanical thermodynamics', 'Civil engineering soil mechanics', 'Digital circuits logic gates', 'GATE CS algorithms'],
};

function QuizSetupContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  const categoryId   = params.get('categoryId');
  const categoryName = params.get('categoryName') || 'Category';
  const icon         = params.get('icon') || '📚';

  const [prompt, setPrompt]   = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    if (!categoryId) router.push('/categories');
  }, [user, authLoading, categoryId]);

  const suggestions = SUGGESTIONS[categoryName] || [];

  const handleGenerate = async () => {
    if (!prompt.trim()) return toast.error('Please enter a topic prompt');
    if (prompt.trim().length < 5) return toast.error('Prompt is too short');
    setLoading(true);
    try {
      const { data } = await api.post('/quiz/generate', { categoryId, prompt: prompt.trim() });
      sessionStorage.setItem('quizData', JSON.stringify(data.data));
      toast.success('20 questions generated!');
      router.push('/attempt');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate questions. Check LLM API.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 pt-28 pb-20">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <button onClick={() => router.push('/categories')} className="hover:text-slate-300 transition-colors">Categories</button>
          <span>→</span>
          <span className="text-slate-300">{categoryName}</span>
          <span>→</span>
          <span className="text-indigo-400">Quiz Setup</span>
        </div>

        {/* Header */}
        <div className="flex items-center gap-4 mb-10 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
            style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}>
            {icon}
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">{categoryName}</h1>
            <p className="text-slate-400 text-sm">Enter your topic to generate 20 AI-powered questions</p>
          </div>
        </div>

        {/* Prompt Card */}
        <div className="glass p-8 rounded-2xl mb-6 animate-fade-up delay-100" style={{ opacity: 0 }}>
          <label className="block text-sm font-semibold text-slate-300 mb-3">
            📝 Your Quiz Topic
          </label>
          <textarea
            className="input-field"
            style={{ minHeight: '120px', resize: 'none' }}
            placeholder={`e.g. "Give me 20 questions on ${suggestions[0] || 'your topic here'}"`}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-slate-500">Be specific for better questions</span>
            <span className="text-xs font-mono text-slate-500">{prompt.length}/500</span>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="btn-primary w-full py-4 text-base mt-6"
            style={{ opacity: loading || !prompt.trim() ? 0.6 : 1 }}>
            <span>
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  AI is generating 20 questions...
                </span>
              ) : '⚡ Generate 20 Questions →'}
            </span>
          </button>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="animate-fade-up delay-200" style={{ opacity: 0 }}>
            <p className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">
              💡 Try these topics
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(`Give me 20 questions on ${s}`)}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                  style={{
                    background: 'rgba(99,102,241,0.1)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    color: '#a5b4fc',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(99,102,241,0.2)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(99,102,241,0.1)'; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Info */}
        <div className="mt-8 grid grid-cols-3 gap-4 animate-fade-up delay-300" style={{ opacity: 0 }}>
          {[
            { icon: '🎯', label: '20 Questions' },
            { icon: '🔢', label: '4 Options Each' },
            { icon: '⚡', label: 'Instant Results' },
          ].map((item, i) => (
            <div key={i} className="glass p-4 rounded-xl text-center">
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-xs text-slate-400">{item.label}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function QuizSetupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid-bg flex items-center justify-center"><div className="text-slate-400">Loading...</div></div>}>
      <QuizSetupContent />
    </Suspense>
  );
}
