# ⚡ QuizMaster — Next.js Frontend

> Professional AI Quiz Platform Frontend — 8 Pages + Admin Panel

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Setup env
cp .env.local .env.local
# Edit NEXT_PUBLIC_API_URL if your backend runs on different port

# 3. Run dev server
npm run dev
```

Open: **http://localhost:3000**

---

## 📄 Pages (8)

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page with hero, features, categories, leaderboard, CTA |
| `/login` | Login | JWT login with demo credentials |
| `/register` | Register | Free signup with password strength meter |
| `/categories` | Categories | Browse 9 categories with search |
| `/quiz-setup` | Quiz Setup | Enter custom prompt for quiz |
| `/attempt` | Quiz Attempt | 20 MCQ questions with timer + navigator |
| `/results` | Results | Score, grade, answer review (filter correct/wrong) |
| `/history` | History | Paginated quiz history with stats |
| `/leaderboard` | Leaderboard | Top 10 students |
| `/admin` | Admin Panel | Full admin dashboard (admin only) |

---

## 🔌 API Integration

All APIs from backend are integrated:

- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET  /api/auth/me` — Profile
- `GET  /api/quiz/categories` — Categories
- `POST /api/quiz/generate` — Generate quiz
- `POST /api/quiz/submit` — Submit answers
- `GET  /api/quiz/history` — Quiz history
- `GET  /api/quiz/leaderboard` — Leaderboard
- `GET  /api/admin/dashboard` — Admin dashboard
- `GET  /api/admin/users` — Users CRUD
- `GET  /api/admin/categories` — Category CRUD
- `GET  /api/admin/results` — All results
- `GET  /api/admin/stats/category` — Category stats

---

## 🎨 Design

- **Dark theme** — Deep navy/black with indigo accents
- **Font** — Syne (display) + DM Sans (body)
- **Glassmorphism** cards with blur effects
- **Gradient text** and glow effects
- **Smooth animations** — fadeUp, scaleIn, float
- **Fully responsive** — Mobile + Desktop

---

## 🔧 Env Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
