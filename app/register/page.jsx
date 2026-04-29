'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [show, setShow]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Fill in all fields');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const strength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 10 ? 2 : 3;

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center px-4 py-10">
      <div className="fixed top-1/3 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-display font-bold text-2xl mb-6">
            <span>⚡</span><span className="gradient-text">QuizMaster</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-slate-400 text-sm">Join free and start practicing today</p>
        </div>

        <div className="glass p-8 rounded-2xl" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
              <input type="text" className="input-field" placeholder="Rahul Kumar"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} className="input-field pr-12"
                  placeholder="Min. 6 characters"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
              {form.password && (
                <div className="flex gap-1.5 mt-2">
                  {[1, 2, 3].map((l) => (
                    <div key={l} className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ background: l <= strength ? (strength === 1 ? '#ef4444' : strength === 2 ? '#f59e0b' : '#10b981') : 'rgba(255,255,255,0.1)' }} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
              <input type="password" className="input-field" placeholder="Re-enter password"
                value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base mt-2"
              style={{ opacity: loading ? 0.7 : 1 }}>
              <span>{loading ? '⏳ Creating account...' : 'Create Free Account →'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 p-3 rounded-xl"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <span className="text-green-400 text-sm mt-0.5">✓</span>
            <p className="text-xs text-slate-400">Free forever. No credit card. No hidden fees. Start quizzing in 30 seconds.</p>
          </div>

          <div className="mt-5 text-center">
            <p className="text-slate-400 text-sm">
              Already have account?{' '}
              <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
