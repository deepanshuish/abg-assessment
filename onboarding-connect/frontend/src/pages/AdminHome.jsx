import { useAuth } from '../context/AuthContext';

// Full admin dashboard is built in Step 9.
// This is a placeholder that confirms admin routing works.
export default function AdminHome() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center">
            <span className="font-black text-blue-950 text-sm">H</span>
          </div>
          <span className="font-bold">Onboarding Connect · Admin</span>
        </div>
        <button onClick={logout} className="text-blue-300 hover:text-white text-sm">Sign out</button>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-12 text-center">
        <p className="text-4xl mb-4">🏗️</p>
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-slate-500 mt-2">Full dashboard coming in Step 9.</p>
        <p className="text-slate-400 text-sm mt-1">Logged in as: {user?.email}</p>
      </main>
    </div>
  );
}
