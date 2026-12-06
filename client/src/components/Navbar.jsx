import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Settings2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { DoodleAvatar } from './DoodleAvatar';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isDashboard = location.pathname === '/dashboard';
  const isProfile = location.pathname === '/profile';

  return (
    <header className="sticky top-0 z-30 pt-3 px-4 sm:px-6 lg:px-8 animate-panel-in">
      <div className="max-w-6xl mx-auto nothing-panel-strong rounded-2xl px-4 sm:px-5 h-15 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 sm:gap-5">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-xl border border-[#DBE0EB]/25 bg-[#08090D] grid grid-cols-3 gap-[3px] p-1.5 group-hover:border-[#DBE0EB]/60 group-hover:scale-105 transition-all duration-200">
              <span className="rounded-full bg-[#DBE0EB]" />
              <span className="rounded-full bg-[#DBE0EB]/35" />
              <span className="rounded-full bg-[#DBE0EB]" />
              <span className="rounded-full bg-[#DBE0EB]/35" />
              <span className="rounded-full bg-[#D71921] animate-pulse-red" />
              <span className="rounded-full bg-[#DBE0EB]/35" />
              <span className="rounded-full bg-[#DBE0EB]" />
              <span className="rounded-full bg-[#DBE0EB]/35" />
              <span className="rounded-full bg-[#DBE0EB]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-dot text-lg sm:text-xl font-bold tracking-[0.12em] uppercase text-[#DBE0EB]">
                LINKOPS
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline-flex items-end gap-[2px] h-3 px-1.5"
                title="Telemetry Active"
              >
                <span className="w-[2px] h-full bg-[#DBE0EB]/70 rounded-full origin-bottom animate-eq-1" />
                <span className="w-[2px] h-full bg-[#D71921] rounded-full origin-bottom animate-eq-2" />
                <span className="w-[2px] h-full bg-[#DBE0EB]/70 rounded-full origin-bottom animate-eq-3" />
              </span>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-2">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-[0.12em] font-bold border transition-all ${
                isDashboard
                  ? 'bg-[#DBE0EB]/12 text-[#DBE0EB] border-[#DBE0EB]/28'
                  : 'bg-transparent text-[#DBE0EB]/60 border-transparent hover:text-[#DBE0EB] hover:border-[#DBE0EB]/18'
              }`}
            >
              {isDashboard && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
              )}
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>

            <Link
              to="/profile"
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs uppercase tracking-[0.12em] font-bold border transition-all ${
                isProfile
                  ? 'bg-[#DBE0EB]/12 text-[#DBE0EB] border-[#DBE0EB]/28'
                  : 'bg-transparent text-[#DBE0EB]/60 border-transparent hover:text-[#DBE0EB] hover:border-[#DBE0EB]/18'
              }`}
            >
              {isProfile && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
              )}
              <Settings2 className="w-3.5 h-3.5" />
              Profile
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/profile"
            title="Edit profile & doodle avatar"
            className="liquid-glass-subtle flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:border-white/35 transition-all"
          >
            <DoodleAvatar
              style={user?.avatarStyle}
              seed={user?.avatarSeed || user?.name}
              alt={user?.name || 'User avatar'}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-xs font-bold tracking-wide text-[#DBE0EB] max-w-[110px] sm:max-w-[160px] truncate">
              {user?.name}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="liquid-glass-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.1em] active:scale-95 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
