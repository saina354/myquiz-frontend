import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ background: '#07070d', borderTop: '1px solid rgba(99,102,241,0.1)' }} className="py-12 mt-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-display font-bold text-xl mb-3">
              <span>⚡</span>
              <span className="gradient-text">QuizMaster</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              AI-powered quiz platform for students preparing for NEET, UPSC, Railway, Programming exams and more.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Platform</h4>
            <div className="flex flex-col gap-2">
              {[['/', 'Home'], ['/categories', 'Categories'], ['/leaderboard', 'Leaderboard'], ['/register', 'Free Signup']].map(([href, label]) => (
                <Link key={href} href={href} className="text-slate-400 text-sm hover:text-indigo-400 transition-colors">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Exams</h4>
            <div className="flex flex-col gap-2">
              {['NEET', 'UPSC / Railway', 'BPSC / JPSC', 'Programming', 'Engineering'].map((e) => (
                <span key={e} className="text-slate-400 text-sm">{e}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-slate-500 text-xs">© 2024 QuizMaster. All rights reserved.</p>
          <p className="text-slate-500 text-xs">Built with ❤️ for Indian students</p>
        </div>
      </div>
    </footer>
  );
}
