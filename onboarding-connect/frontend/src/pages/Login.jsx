import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/home');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F4B400] mb-4">
            <span className="text-lg font-black text-[#003087]">H</span>
          </div>
          <h1 className="text-xl font-semibold text-[#1A1A1A] tracking-tight">Onboarding Connect</h1>
          <p className="text-[#6B6B6B] text-sm mt-1">Hindalco Industries · Aditya Birla Group</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E5E5E5] rounded-xl p-8">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-6">Welcome back</h2>

          {error && (
            <div className="mb-5 px-4 py-3 bg-[#FFF5F5] border border-[#FECACA] rounded-lg text-[#DC2626] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#2D2D2D] mb-1.5">Email address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg text-[#1A1A1A] text-base placeholder:text-[#A0A0A0] focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition"
                placeholder="you@hindalco.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D2D2D] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full px-4 py-3 border border-[#E5E5E5] rounded-lg text-[#1A1A1A] text-base placeholder:text-[#A0A0A0] focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#003087] hover:bg-[#002070] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg text-base transition"
              style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B6B6B]">
            New hire?{' '}
            <Link to="/register" className="text-[#003087] font-medium hover:underline">
              Create your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
