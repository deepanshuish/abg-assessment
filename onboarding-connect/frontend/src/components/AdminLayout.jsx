import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/admin/sessions',    label: 'Sessions' },
  { to: '/admin/leaderboard', label: 'Leaderboard' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex w-56 flex-col bg-white border-r border-[#E5E5E5] fixed inset-y-0 left-0 z-30">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F4B400] flex items-center justify-center shrink-0">
              <span className="font-black text-[#003087] text-xs">H</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A] leading-none">Onboarding Connect</p>
              <p className="text-[#A0A0A0] text-xs mt-0.5">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#EEF2FF] text-[#003087]'
                    : 'text-[#6B6B6B] hover:bg-[#F5F5F5] hover:text-[#1A1A1A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-4 py-4 border-t border-[#E5E5E5]">
          <p className="text-xs text-[#A0A0A0] truncate">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="mt-2 text-xs text-[#6B6B6B] hover:text-[#1A1A1A] transition"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 md:ml-56 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="md:hidden bg-white border-b border-[#E5E5E5] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#F4B400] flex items-center justify-center">
              <span className="font-black text-[#003087] text-xs">H</span>
            </div>
            <span className="text-sm font-semibold text-[#1A1A1A]">Onboarding Connect</span>
          </div>
          <button onClick={handleLogout} className="text-sm text-[#6B6B6B]">Sign out</button>
        </header>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E5E5E5] flex z-30">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-3 text-xs font-medium transition ${
                  isActive ? 'text-[#003087]' : 'text-[#A0A0A0]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
