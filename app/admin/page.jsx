'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const TABS = ['Dashboard', 'Users', 'Categories', 'Results', 'Stats'];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab]             = useState('Dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [results, setResults]     = useState([]);
  const [stats, setStats]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [resultsPage, setResultsPage] = useState(1);
  const [resultsTotalPages, setResultsTotalPages] = useState(1);
  const [usersTotal, setUsersTotal] = useState(0);
  const [userSearch, setUserSearch] = useState('');
  const [catModal, setCatModal]   = useState(false);
  const [editCat, setEditCat]     = useState(null);
  const [catForm, setCatForm]     = useState({ name: '', description: '', icon: '📚', color: '#6366f1', topics: '', order: 0 });

  useEffect(() => {
    if (!authLoading) {
      if (!user) router.push('/login');
      else if (user.role !== 'admin') router.push('/categories');
    }
  }, [user, authLoading]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/dashboard');
      setDashboard(data.data);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/users?page=${usersPage}&limit=15&search=${userSearch}`);
      setUsers(data.data || []);
      setUsersTotalPages(data.pages || 1);
      setUsersTotal(data.total || 0);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [usersPage, userSearch]);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.data || []);
    } catch { toast.error('Failed to load categories'); }
    finally { setLoading(false); }
  }, []);

  const loadResults = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/results?page=${resultsPage}&limit=15`);
      setResults(data.data || []);
      setResultsTotalPages(data.pages || 1);
    } catch { toast.error('Failed to load results'); }
    finally { setLoading(false); }
  }, [resultsPage]);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stats/category');
      setStats(data.data || []);
    } catch { toast.error('Failed to load stats'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    if (tab === 'Dashboard')  loadDashboard();
    if (tab === 'Users')      loadUsers();
    if (tab === 'Categories') loadCategories();
    if (tab === 'Results')    loadResults();
    if (tab === 'Stats')      loadStats();
  }, [tab, usersPage, userSearch, resultsPage, user]);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      toast.success(data.message);
      loadUsers();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      loadUsers();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
  };

  const openCatModal = (cat = null) => {
    setEditCat(cat);
    setCatForm(cat ? { name: cat.name, description: cat.description, icon: cat.icon, color: cat.color, topics: cat.topics?.join(', ') || '', order: cat.order }
                   : { name: '', description: '', icon: '📚', color: '#6366f1', topics: '', order: 0 });
    setCatModal(true);
  };

  const saveCat = async () => {
    if (!catForm.name || !catForm.description) return toast.error('Name and description required');
    const body = { ...catForm, topics: catForm.topics.split(',').map(t => t.trim()).filter(Boolean) };
    try {
      if (editCat) {
        await api.put(`/admin/categories/${editCat._id}`, body);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', body);
        toast.success('Category created');
      }
      setCatModal(false);
      loadCategories();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
  };

  const deleteCat = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category deleted');
      loadCategories();
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed'); }
  };

  if (authLoading || !user) return null;

  const GRADE_COLOR = { 'A+': '#f59e0b', A: '#10b981', B: '#6366f1', C: '#06b6d4', D: '#f97316', F: '#ef4444' };

  return (
    <div className="min-h-screen" style={{ background: '#07070d' }}>
      {/* Top bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between px-6 h-14 border-b" style={{ background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)', borderColor: 'rgba(99,102,241,0.15)' }}>
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-lg gradient-text">⚡ QuizMaster</span>
          <span className="badge badge-yellow">Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">{user.name}</span>
          <button onClick={() => router.push('/categories')} className="btn-ghost text-xs px-3 py-1.5">← Back to Site</button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-52 min-h-screen flex-shrink-0 pt-4 border-r" style={{ background: '#0a0a0f', borderColor: 'rgba(99,102,241,0.1)' }}>
          {[
            { name: 'Dashboard',  icon: '📊' },
            { name: 'Users',      icon: '👥' },
            { name: 'Categories', icon: '📂' },
            { name: 'Results',    icon: '📈' },
            { name: 'Stats',      icon: '🏆' },
          ].map((t) => (
            <button key={t.name} onClick={() => setTab(t.name)}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium transition-all"
              style={{
                color: tab === t.name ? '#a5b4fc' : '#64748b',
                background: tab === t.name ? 'rgba(99,102,241,0.1)' : 'transparent',
                borderLeft: tab === t.name ? '2px solid #6366f1' : '2px solid transparent',
              }}>
              <span>{t.icon}</span> {t.name}
            </button>
          ))}
        </nav>

        {/* Main */}
        <main className="flex-1 p-6 max-h-screen overflow-y-auto">

          {/* ── DASHBOARD ── */}
          {tab === 'Dashboard' && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">Dashboard</h2>
              {loading ? <div className="skeleton h-32 rounded-2xl mb-4" /> : dashboard && (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {[
                      { label: 'Total Users',      value: dashboard.stats.totalUsers,     icon: '👥', color: '#6366f1' },
                      { label: 'Quizzes Generated', value: dashboard.stats.totalQuizzes,  icon: '⚡', color: '#10b981' },
                      { label: 'Quizzes Submitted', value: dashboard.stats.totalResults,  icon: '📝', color: '#a855f7' },
                      { label: 'Categories',        value: dashboard.stats.totalCategories,icon: '📂', color: '#f59e0b' },
                      { label: 'New Users (7d)',    value: dashboard.stats.newUsers,       icon: '🆕', color: '#06b6d4' },
                      { label: 'Avg Score',         value: `${dashboard.stats.avgScore}%`, icon: '📈', color: '#f97316' },
                    ].map((s, i) => (
                      <div key={i} className="glass p-5 rounded-2xl flex items-center gap-4">
                        <div className="text-2xl">{s.icon}</div>
                        <div>
                          <div className="font-display font-bold text-xl" style={{ color: s.color }}>{s.value}</div>
                          <div className="text-xs text-slate-400">{s.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="glass p-5 rounded-2xl">
                      <h3 className="text-sm font-semibold text-slate-400 mb-4">Quizzes by Category</h3>
                      {dashboard.quizPerCategory.map((c, i) => {
                        const max = Math.max(...dashboard.quizPerCategory.map(x => x.count), 1);
                        return (
                          <div key={i} className="flex items-center gap-3 mb-2.5">
                            <div className="text-xs text-slate-400 w-28 truncate">{c._id}</div>
                            <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                              <div className="h-2 rounded-full" style={{ width: `${(c.count/max)*100}%`, background: 'linear-gradient(90deg,#6366f1,#a855f7)' }} />
                            </div>
                            <div className="text-xs font-mono text-slate-400 w-6">{c.count}</div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="glass p-5 rounded-2xl">
                      <h3 className="text-sm font-semibold text-slate-400 mb-4">Recent Activity</h3>
                      {dashboard.recentActivity.map((a, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                          <div>
                            <div className="text-sm text-white">{a.userId?.name || '—'}</div>
                            <div className="text-xs text-slate-400">{a.categoryName}</div>
                          </div>
                          <div className="font-mono text-sm font-bold" style={{ color: GRADE_COLOR[a.grade] || '#94a3b8' }}>
                            {a.percentage}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── USERS ── */}
          {tab === 'Users' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold text-white">Users ({usersTotal})</h2>
                <input className="input-field w-64 text-sm" placeholder="Search by name or email..."
                  value={userSearch} onChange={(e) => { setUserSearch(e.target.value); setUsersPage(1); }} />
              </div>
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                      {['Name', 'Email', 'Quizzes', 'Avg Score', 'Status', 'Joined', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="7" className="text-center py-12 text-slate-400">Loading...</td></tr>
                    ) : users.map((u) => (
                      <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="px-4 py-3 font-semibold text-white">{u.name}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs">{u.email}</td>
                        <td className="px-4 py-3 font-mono text-indigo-400">{u.totalQuizzes}</td>
                        <td className="px-4 py-3 font-mono text-green-400">
                          {u.totalQuizzes > 0 ? `${Math.round(u.totalScore / u.totalQuizzes)}%` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {new Date(u.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => toggleUser(u._id)}
                              className="px-2 py-1 rounded-lg text-xs font-medium transition-all"
                              style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button onClick={() => deleteUser(u._id)}
                              className="px-2 py-1 rounded-lg text-xs font-medium transition-all"
                              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {usersTotalPages > 1 && (
                <div className="flex gap-2 mt-4">
                  {Array.from({ length: usersTotalPages }, (_, i) => i+1).map(p => (
                    <button key={p} onClick={() => setUsersPage(p)}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold"
                      style={{ background: p===usersPage ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'rgba(255,255,255,0.05)', color: p===usersPage ? 'white' : '#64748b' }}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── CATEGORIES ── */}
          {tab === 'Categories' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold text-white">Categories</h2>
                <button onClick={() => openCatModal()} className="btn-primary text-sm px-5 py-2"><span>+ Add Category</span></button>
              </div>
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                      {['Icon', 'Name', 'Description', 'Topics', 'Quizzes', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="7" className="text-center py-12 text-slate-400">Loading...</td></tr>
                    ) : categories.map((c) => (
                      <tr key={c._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="px-4 py-3 text-2xl">{c.icon}</td>
                        <td className="px-4 py-3 font-semibold text-white">{c.name}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs max-w-xs truncate">{c.description}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{c.topics?.slice(0,2).join(', ')}{c.topics?.length > 2 ? '...' : ''}</td>
                        <td className="px-4 py-3 font-mono text-indigo-400">{c.totalQuizzes}</td>
                        <td className="px-4 py-3">
                          <span className={`badge ${c.isActive ? 'badge-green' : 'badge-red'}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openCatModal(c)} className="px-2 py-1 rounded-lg text-xs font-medium"
                              style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>Edit</button>
                            <button onClick={() => deleteCat(c._id)} className="px-2 py-1 rounded-lg text-xs font-medium"
                              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── RESULTS ── */}
          {tab === 'Results' && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">All Quiz Results</h2>
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                      {['User', 'Category', 'Score', 'Grade', 'Time', 'Date'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="6" className="text-center py-12 text-slate-400">Loading...</td></tr>
                    ) : results.map((r) => (
                      <tr key={r._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{r.userId?.name || '—'}</div>
                          <div className="text-xs text-slate-500">{r.userId?.email}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-300">{r.categoryName}</td>
                        <td className="px-4 py-3 font-mono font-bold text-indigo-400">{r.score}/{r.total} ({r.percentage}%)</td>
                        <td className="px-4 py-3">
                          <span className="font-display font-bold text-sm" style={{ color: GRADE_COLOR[r.grade] || '#94a3b8' }}>{r.grade}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">
                          {r.timeTaken ? `${Math.floor(r.timeTaken/60)}m ${r.timeTaken%60}s` : '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {resultsTotalPages > 1 && (
                <div className="flex gap-2 mt-4">
                  {Array.from({ length: resultsTotalPages }, (_, i) => i+1).map(p => (
                    <button key={p} onClick={() => setResultsPage(p)}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono"
                      style={{ background: p===resultsPage ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'rgba(255,255,255,0.05)', color: p===resultsPage ? 'white' : '#64748b' }}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── STATS ── */}
          {tab === 'Stats' && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">Category Statistics</h2>
              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                      {['Category', 'Total Attempts', 'Avg Score', 'Highest', 'Lowest'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="5" className="text-center py-12 text-slate-400">Loading...</td></tr>
                    ) : stats.map((s) => (
                      <tr key={s._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td className="px-4 py-3 font-semibold text-white">{s._id}</td>
                        <td className="px-4 py-3 font-mono text-indigo-400">{s.totalAttempts}</td>
                        <td className="px-4 py-3 font-mono font-bold text-blue-400">{Math.round(s.avgScore)}%</td>
                        <td className="px-4 py-3 font-mono font-bold text-green-400">{s.maxScore}%</td>
                        <td className="px-4 py-3 font-mono font-bold text-red-400">{s.minScore}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Category Modal */}
      {catModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="glass p-8 rounded-2xl max-w-lg w-full animate-scale-in" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-white text-lg">{editCat ? 'Edit Category' : 'Add Category'}</h3>
              <button onClick={() => setCatModal(false)} className="text-slate-400 hover:text-white text-2xl">×</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Name *</label>
                <input className="input-field text-sm" placeholder="e.g. SSC" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Icon (emoji)</label>
                <input className="input-field text-sm" placeholder="📚" value={catForm.icon} onChange={e => setCatForm({...catForm, icon: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Color</label>
                <input type="color" className="input-field h-11 p-1 cursor-pointer" value={catForm.color} onChange={e => setCatForm({...catForm, color: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Description *</label>
                <textarea className="input-field text-sm" rows={2} placeholder="Brief description..."
                  value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Topics (comma separated)</label>
                <input className="input-field text-sm" placeholder="React, Python, JavaScript"
                  value={catForm.topics} onChange={e => setCatForm({...catForm, topics: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Display Order</label>
                <input type="number" className="input-field text-sm" value={catForm.order} onChange={e => setCatForm({...catForm, order: parseInt(e.target.value)||0})} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setCatModal(false)} className="btn-ghost flex-1 py-3 text-sm">Cancel</button>
              <button onClick={saveCat} className="btn-primary flex-1 py-3 text-sm"><span>{editCat ? 'Update' : 'Create'}</span></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
