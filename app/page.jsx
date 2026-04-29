'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';

const CATEGORIES = [
  { icon: '💻', name: 'Programming',    desc: 'React, Python, JS, DSA',         color: '#6366f1' },
  { icon: '🧬', name: 'NEET',           desc: 'Biology, Chemistry, Physics',     color: '#10b981' },
  { icon: '📚', name: 'Class 1–10',     desc: 'Maths, Science, English',         color: '#f59e0b' },
  { icon: '🎓', name: 'Inter (11–12)',  desc: 'PCM, PCB, Commerce',             color: '#8b5cf6' },
  { icon: '🏛️', name: 'BPSC',          desc: 'Bihar PSC Preparation',           color: '#ef4444' },
  { icon: '🏔️', name: 'JPSC',          desc: 'Jharkhand PSC Preparation',       color: '#06b6d4' },
  { icon: '🚂', name: 'Railway/UPSC',  desc: 'RRB, NTPC, IAS, IPS',            color: '#f97316' },
  { icon: '⚡', name: 'Electrician',   desc: 'ITI, Wiring, Circuits',           color: '#eab308' },
  { icon: '⚙️', name: 'Engineering',   desc: 'GATE, Mech, Civil, CS',          color: '#a855f7' },
];

const FEATURES = [
  { icon: '🤖', title: 'AI Question Generation', desc: 'Advanced LLM generates 20 unique questions tailored exactly to your topic and level.' },
  { icon: '⚡', title: 'Instant Results',         desc: 'Get your score, grade, and detailed review immediately after quiz submission.' },
  { icon: '📊', title: 'Track Progress',           desc: 'View your complete quiz history, scores, and improvement over time.' },
  { icon: '🏆', title: 'Leaderboard',             desc: 'Compete with other students and see where you rank on the platform.' },
  { icon: '🎯', title: 'Custom Prompts',           desc: 'Write your own topic — "React hooks", "Photosynthesis", "Railway GK" — anything!' },
  { icon: '🔓', title: '100% Free',               desc: 'No subscription, no hidden fees. Sign up and start practicing immediately.' },
];

const STEPS = [
  { num: '01', title: 'Create Account',    desc: 'Sign up for free in 30 seconds. No credit card needed.' },
  { num: '02', title: 'Choose Category',   desc: 'Select from 9+ exam categories tailored for Indian students.' },
  { num: '03', title: 'Enter Your Topic',  desc: 'Type a custom prompt like "React hooks" or "NEET Biology".' },
  { num: '04', title: 'Attempt Quiz',      desc: 'AI generates 20 MCQ questions with 4 options each in seconds.' },
  { num: '05', title: 'Get Results',       desc: 'See your score, grade, and which answers you got wrong — instantly.' },
];

function StatCounter({ end, label, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = end / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 25);
    return () => clearInterval(timer);
  }, [end]);
  return (
    <div className="text-center">
      <div className="font-display text-4xl font-bold gradient-text">{count.toLocaleString()}{suffix}</div>
      <div className="text-slate-400 text-sm mt-1">{label}</div>
    </div>
  );
}

export default function HomePage() {
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    api.get('/quiz/leaderboard').then(({ data }) => setLeaderboard(data.data || [])).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen noise grid-bg">
      <Navbar />

      {/* ── HERO ── */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-16">
        {/* Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse-slow"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-15 animate-pulse-slow"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent)', animationDelay: '1s' }} />

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 animate-fade-up"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)' }}>
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-indigo-300 text-sm font-medium">AI-Powered Quiz Platform for India</span>
          </div>

          <h1 className="font-display text-6xl md:text-8xl font-bold leading-tight mb-6 animate-fade-up delay-100"
            style={{ opacity: 0 }}>
            Crack Any Exam<br />
            <span className="gradient-text text-glow">With AI Quizzes</span>
          </h1>

          <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up delay-200"
            style={{ opacity: 0 }}>
            Generate 20 custom MCQ questions on any topic — NEET, UPSC, Railway, Programming — in seconds.
            Free forever.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up delay-300" style={{ opacity: 0 }}>
            <Link href="/register" className="btn-primary text-base px-8 py-4 glow-primary">
              <span>Start Free — No Card Needed →</span>
            </Link>
            <Link href="/#how-it-works" className="btn-ghost text-base px-8 py-4">
              See How It Works
            </Link>
          </div>

          {/* Floating cards */}
          <div className="hidden md:flex justify-center gap-6 mt-16 animate-fade-up delay-400" style={{ opacity: 0 }}>
            {[
              { label: 'React Hooks', cat: 'Programming', score: '18/20' },
              { label: 'NEET Biology', cat: 'NEET', score: '16/20' },
              { label: 'Railway GK', cat: 'Railway', score: '17/20' },
            ].map((c, i) => (
              <div key={i} className="glass px-5 py-4 rounded-2xl text-left"
                style={{ animationDelay: `${i * 0.5}s` }}>
                <div className="text-xs text-slate-400 mb-1">{c.cat}</div>
                <div className="text-sm font-semibold text-white">{c.label}</div>
                <div className="text-indigo-400 text-xs mt-1 font-mono">Score: {c.score} ✅</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-16 border-y" style={{ borderColor: 'rgba(99,102,241,0.1)', background: 'rgba(99,102,241,0.03)' }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCounter end={5000}  label="Students Enrolled" suffix="+" />
            <StatCounter end={50000} label="Quizzes Taken"      suffix="+" />
            <StatCounter end={9}     label="Exam Categories"    />
            <StatCounter end={100}   label="Free Forever"       suffix="%" />
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-blue mx-auto mb-4">✨ Platform Features</div>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Everything You Need to <span className="gradient-text">Succeed</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">Built specifically for Indian competitive exam aspirants</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <div key={i} className="glass glass-hover p-7" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-display font-semibold text-white text-lg mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section id="categories" className="py-24" style={{ background: 'rgba(99,102,241,0.03)', borderTop: '1px solid rgba(99,102,241,0.08)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="badge badge-purple mx-auto mb-4">📚 9 Categories</div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Find Your <span className="gradient-text">Exam</span>
            </h2>
            <p className="text-slate-400">Choose a category and start practicing today</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORIES.map((cat, i) => (
              <Link key={i} href="/categories"
                className="glass glass-hover p-6 flex items-start gap-4 group cursor-pointer">
                <div className="text-4xl flex-shrink-0 mt-1">{cat.icon}</div>
                <div>
                  <h3 className="font-display font-semibold text-white text-lg mb-1 group-hover:text-indigo-300 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-slate-400 text-sm">{cat.desc}</p>
                  <div className="mt-3 text-xs font-medium" style={{ color: cat.color }}>
                    Start Quiz →
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/register" className="btn-primary px-8 py-3 text-sm">
              <span>Enroll Free & Start Practicing →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-yellow mx-auto mb-4">🚀 Simple Process</div>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute top-8 left-16 right-16 h-0.5"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)' }} />
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {STEPS.map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 font-mono font-bold text-lg"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
                  {s.num}
                </div>
                <h4 className="font-display font-semibold text-white mb-2 text-sm">{s.title}</h4>
                <p className="text-slate-400 text-xs leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LEADERBOARD PREVIEW ── */}
      {leaderboard.length > 0 && (
        <section className="py-24" style={{ background: 'rgba(99,102,241,0.03)', borderTop: '1px solid rgba(99,102,241,0.08)' }}>
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-12">
              <div className="badge badge-yellow mx-auto mb-4">🏆 Top Performers</div>
              <h2 className="font-display text-4xl font-bold text-white">Leaderboard</h2>
            </div>
            <div className="glass p-6 rounded-2xl">
              {leaderboard.slice(0, 5).map((u, i) => (
                <div key={i} className="flex items-center gap-4 py-3 border-b last:border-0"
                  style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-mono"
                    style={{
                      background: i === 0 ? 'linear-gradient(135deg,#f59e0b,#fbbf24)'
                        : i === 1 ? 'linear-gradient(135deg,#94a3b8,#cbd5e1)'
                        : i === 2 ? 'linear-gradient(135deg,#b45309,#d97706)'
                        : 'rgba(99,102,241,0.2)',
                      color: i < 3 ? '#000' : '#94a3b8',
                    }}>
                    {i < 3 ? ['🥇','🥈','🥉'][i] : i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{u.name}</div>
                    <div className="text-xs text-slate-400">{u.totalQuizzes} quizzes</div>
                  </div>
                  <div className="font-mono font-bold text-indigo-400">{u.avgScore}%</div>
                </div>
              ))}
              <div className="text-center mt-4">
                <Link href="/leaderboard" className="text-indigo-400 text-sm hover:text-indigo-300 transition-colors">
                  View Full Leaderboard →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="py-24 max-w-4xl mx-auto px-6 text-center">
        <div className="glass p-12 rounded-3xl relative overflow-hidden"
          style={{ border: '1px solid rgba(99,102,241,0.3)', boxShadow: '0 0 60px rgba(99,102,241,0.15)' }}>
          <div className="absolute inset-0 opacity-10"
            style={{ background: 'radial-gradient(circle at 50% 50%, #6366f1, transparent 70%)' }} />
          <div className="relative z-10">
            <div className="text-5xl mb-6">🚀</div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Ready to Start Practicing?
            </h2>
            <p className="text-slate-400 text-lg mb-8">
              Join thousands of students already using QuizMaster. It's completely free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="btn-primary px-10 py-4 text-base glow-primary">
                <span>Create Free Account →</span>
              </Link>
              <Link href="/login" className="btn-ghost px-10 py-4 text-base">
                Already have account? Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
