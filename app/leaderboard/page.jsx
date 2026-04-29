'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/quiz/leaderboard').then(({ data }) => setLeaders(data.data || [])).finally(() => setLoading(false));
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 pt-28 pb-20">
        <div className="text-center mb-12">
          <div className="badge badge-yellow mx-auto mb-4">🏆 Top Performers</div>
          <h1 className="font-display text-5xl font-bold text-white mb-3">
            <span className="gradient-text-gold">Leaderboard</span>
          </h1>
          <p className="text-slate-400">Top 10 students ranked by average quiz score</p>
        </div>

        <div className="glass rounded-2xl overflow-hidden mb-8">
          {loading ? (
            <div className="p-8 space-y-4">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
          ) : leaders.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🏆</div>
              <p className="text-slate-400">No data yet. Take a quiz to appear here!</p>
            </div>
          ) : leaders.map((u, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4"
              style={{ borderBottom: i < leaders.length-1 ? '1px solid rgba(255,255,255,0.05)' : 'none', background: i === 0 ? 'rgba(245,158,11,0.06)' : 'transparent' }}>
              <div className="w-10 text-center font-display font-bold text-xl">
                {i < 3 ? medals[i] : <span className="text-slate-500 text-sm">#{i+1}</span>}
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: 'white' }}>
                {u.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-white text-sm">{u.name}</div>
                <div className="text-xs text-slate-400">{u.totalQuizzes} quizzes</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-lg"
                  style={{ color: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#d97706' : '#6366f1' }}>
                  {u.avgScore}%
                </div>
                <div className="text-xs text-slate-500">avg score</div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <p className="text-slate-400 text-sm mb-4">Want to appear on the leaderboard?</p>
          <Link href="/categories" className="btn-primary px-8 py-3 text-sm"><span>Start Practicing Now →</span></Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
