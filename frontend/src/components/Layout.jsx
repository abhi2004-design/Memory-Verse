import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Camera, Clock, Upload, LogOut, Smile,
  BookOpen, CalendarHeart, Search, Lock,
  BarChart2, Menu, X, Sparkles, Settings,
  ChevronRight
} from 'lucide-react';

const navLinks = [
  { to: '/',            label: 'Timeline',      icon: Clock,         emoji: '⏱️', color: '#4facfe' },
  { to: '/upload',      label: 'Add Memory',    icon: Upload,        emoji: '✨', color: '#43e97b' },
  { to: '/mood',        label: 'Mood Tracker',  icon: Smile,         emoji: '😊', color: '#fa709a' },
  { to: '/journal',     label: 'Journal',       icon: BookOpen,      emoji: '📓', color: '#a78bfa' },
  { to: '/on-this-day', label: 'On This Day',   icon: CalendarHeart, emoji: '🕐', color: '#f093fb' },
  { to: '/search',      label: 'Smart Search',  icon: Search,        emoji: '🔍', color: '#4facfe' },
  { to: '/capsule',     label: 'Capsule',       icon: Lock,          emoji: '🔒', color: '#fee140' },
  { to: '/analytics',   label: 'Analytics',     icon: BarChart2,     emoji: '📊', color: '#43e97b' },
  { to: '/ai-story',    label: 'AI Story',      icon: Sparkles,      emoji: '🤖', color: '#f5576c' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-6">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setSidebarOpen(false)}>
          <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-base leading-tight tracking-tight">MemoryVerse</p>
            <p className="text-violet-300 text-xs">Your life, captured</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navLinks.map(({ to, label, icon: Icon, emoji, color }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                active
                  ? 'bg-white/15 text-white'
                  : 'text-violet-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="text-base w-5 text-center">{emoji}</span>
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-white/60" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 space-y-1 border-t border-white/10">
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
            location.pathname === '/profile' ? 'bg-white/15 text-white' : 'text-violet-200 hover:bg-white/10 hover:text-white'
          }`}
        >
          <span className="text-base">⚙️</span>
          <span>Settings</span>
        </Link>

        {/* User card */}
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/10 mt-1">
          <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border-2 border-white/20">
            {user?.avatar
              ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full gradient-primary flex items-center justify-center text-white font-bold text-sm">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
            <p className="text-xs text-violet-300 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-violet-300 hover:text-red-300 transition-colors p-1.5 rounded-lg hover:bg-red-500/10"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#f8f7ff' }}>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 shrink-0"
        style={{ background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div
            className="relative flex flex-col w-72 shadow-2xl animate-slide-in"
            style={{ background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)' }}
          >
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-xl z-10 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header
          className="lg:hidden px-4 py-3 flex items-center gap-3 shadow-sm"
          style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)' }}
        >
          <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-xl text-white transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-primary rounded-xl flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">MemoryVerse</span>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto scrollbar-thin p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
