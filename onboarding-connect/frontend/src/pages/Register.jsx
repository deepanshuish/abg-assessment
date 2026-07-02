import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = [
  'Finance', 'Operations', 'HR & Admin', 'Safety & Environment',
  'IT', 'Marketing', 'Legal', 'Supply Chain', 'R&D', 'Corporate Affairs',
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', confirm_password: '',
    employee_id: '', department: '', batch: 'Batch-June-2025',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) {
      return setError('Passwords do not match.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    setLoading(true);
    try {
      const { confirm_password, ...payload } = form;
      await register(payload);
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputCls = 'w-full px-4 py-3 border border-[#E5E5E5] rounded-lg text-[#1A1A1A] text-base placeholder:text-[#A0A0A0] focus:outline-none focus:border-[#003087] focus:ring-2 focus:ring-[#003087]/10 transition bg-white';
  const labelCls = 'block text-sm font-medium text-[#2D2D2D] mb-1.5';

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F4B400] mb-4">
            <span className="text-lg font-black text-[#003087]">H</span>
          </div>
          <h1 className="text-xl font-semibold text-[#1A1A1A] tracking-tight">Onboarding Connect</h1>
          <p className="text-[#6B6B6B] text-sm mt-1">Create your new hire account</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E5E5E5] rounded-xl p-8">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-6">Join the programme</h2>

          {error && (
            <div className="mb-5 px-4 py-3 bg-[#FFF5F5] border border-[#FECACA] rounded-lg text-[#DC2626] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelCls}>Full name</label>
              <input
                required value={form.full_name} onChange={set('full_name')}
                className={inputCls} placeholder="Riya Sharma"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Employee ID</label>
                <input
                  required value={form.employee_id} onChange={set('employee_id')}
                  className={inputCls} placeholder="EMP001"
                />
              </div>
              <div>
                <label className={labelCls}>Department</label>
                <select
                  value={form.department} onChange={set('department')}
                  className={inputCls}
                >
                  <option value="">Select…</option>
                  {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Email address</label>
              <input
                type="email" required value={form.email} onChange={set('email')}
                className={inputCls} placeholder="riya@hindalco.com"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Password</label>
                <input
                  type="password" required value={form.password} onChange={set('password')}
                  className={inputCls} placeholder="Min. 6 characters"
                />
              </div>
              <div>
                <label className={labelCls}>Confirm password</label>
                <input
                  type="password" required value={form.confirm_password} onChange={set('confirm_password')}
                  className={inputCls} placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Batch</label>
              <input
                value={form.batch} onChange={set('batch')}
                className={inputCls}
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3 bg-[#003087] hover:bg-[#002070] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg text-base transition"
              style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B6B6B]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#003087] font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
