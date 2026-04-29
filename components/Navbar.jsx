'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = user
    ? [
        { href: '/categories',  label: 'Categories' },
        { href: '/history',     label: 'My Quizzes' },
        { href: '/leaderboard', label: 'Leaderboard' },
      ]
    : [
        { href: '/#features',    label: 'Features' },
        { href: '/#categories',  label: 'Categories' },
        { href: '/leaderboard',  label: 'Leaderboard' },
      ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(10,10,15,0.9)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(99,102,241,0.15)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl">
          <span style={{ fontSize: '1.4rem' }}>⚡</span>
          <span className="gradient-text">QuizMaster</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium transition-colors duration-200"
              style={{ color: pathname === l.href ? '#a5b4fc' : '#94a3b8' }}
              onMouseEnter={(e) => (e.target.style.color = '#e2e8f0')}
              onMouseLeave={(e) => (e.target.style.color = pathname === l.href ? '#a5b4fc' : '#94a3b8')}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link href="/admin" className="badge badge-yellow">Admin Panel</Link>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-slate-300">{user.name?.split(' ')[0]}</span>
              </div>
              <button onClick={logout} className="btn-ghost text-sm px-4 py-2">Logout</button>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost text-sm px-5 py-2">Login</Link>
              <Link href="/register" className="btn-primary text-sm px-5 py-2"><span>Get Started</span></Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)} style={{ color: '#94a3b8' }}>
          <div className="w-5 h-0.5 bg-current mb-1 transition-all" style={{ transform: menuOpen ? 'rotate(45deg) translate(3px,3px)' : '' }}/>
          <div className="w-5 h-0.5 bg-current mb-1 transition-all" style={{ opacity: menuOpen ? 0 : 1 }}/>
          <div className="w-5 h-0.5 bg-current transition-all" style={{ transform: menuOpen ? 'rotate(-45deg) translate(3px,-3px)' : '' }}/>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden glass mx-4 mb-4 p-4 rounded-2xl" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
              className="block py-3 px-2 text-sm text-slate-300 border-b border-white/5 last:border-0">
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 mt-3">
            {user ? (
              <button onClick={logout} className="btn-ghost text-sm w-full py-2">Logout</button>
            ) : (
              <>
                <Link href="/login" className="btn-ghost text-sm flex-1 text-center py-2">Login</Link>
                <Link href="/register" className="btn-primary text-sm flex-1 text-center py-2"><span>Register</span></Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
