import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  Image as ImageIcon, 
  Settings, 
  LogOut,
  User,
  Plus,
  Search as SearchIcon,
  ClipboardList,
  MapPin,
  CalendarDays
} from 'lucide-react';
import { NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { auth, logout, signInWithGoogle } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `
      flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-300
      ${isActive 
        ? 'text-gold-500 scale-110' 
        : 'text-gray-500 hover:text-white'}
    `}
  >
    <Icon size={18} />
    <span className="text-[8px] font-display font-bold tracking-tight uppercase whitespace-nowrap">{label}</span>
  </NavLink>
);

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isAdmin = user?.email === 'salahkabbihlah@gmail.com';

  return (
    <div className="flex flex-col min-h-screen bg-premium-black text-white font-sans overflow-x-hidden">
      {/* Header Statis */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-premium-black/80 backdrop-blur-2xl border-b border-white/5 z-40 flex items-center justify-between px-8">
        <div className="flex flex-col">
          <h1 className="text-2xl font-display font-black tracking-tighter gold-text leading-none">MAHAWIRA</h1>
          <span className="text-[8px] font-mono tracking-[0.4em] text-gray-500 uppercase mt-1">Heritage Command Center</span>
        </div>
        
        <div className="flex items-center gap-4">
          <Link 
            to="/search" 
            className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-gold-500/50 transition-colors bg-white/5 text-gray-400 hover:text-gold-500"
            title="Pencarian Global"
          >
            <SearchIcon size={18} />
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest leading-none">Status: Perwira</p>
                <p className="text-xs font-bold font-display">{user.displayName ? user.displayName.split(' ')[0] : 'Perwira'}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-red-500/50 transition-colors bg-white/5 overflow-hidden"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" />
                ) : (
                  <LogOut size={16} className="text-gray-400" />
                )}
              </button>
            </div>
          ) : (
            <button 
              onClick={signInWithGoogle}
              className="px-6 py-2 bg-gold-600 hover:bg-gold-500 text-black text-xs font-display font-bold rounded-lg transition-all"
            >
              LOGIN
            </button>
          )}
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 pt-24 pb-32 px-6 sm:px-12 relative overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
        
        {/* Aksen Latar Belakang */}
        <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="fixed bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-gold-600/5 blur-[100px] rounded-full pointer-events-none" />
      </main>

      {/* Navigasi Bawah Modern */}
      <div className="fixed bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black to-transparent pointer-events-none z-50">
        <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[95%] max-w-4xl h-20 bg-premium-card/95 backdrop-blur-3xl border border-white/10 rounded-[32px] pointer-events-auto flex items-center px-4 shadow-2xl shadow-black overflow-x-auto no-scrollbar">
          <NavItem to="/" icon={LayoutDashboard} label="Beranda" />
          <NavItem to="/members" icon={Users} label="Anggota" />
          <NavItem to="/agenda" icon={CalendarDays} label="Agenda" />
          <div className="relative -top-8 px-2 shrink-0">
             <NavLink 
              to="/finances" 
              className={({ isActive }) => `
                w-16 h-16 rounded-[24px] flex items-center justify-center shadow-2xl transition-all duration-500
                ${isActive ? 'bg-white text-black scale-110 shadow-white/10' : 'bg-gold-600 text-black hover:bg-gold-500 shadow-gold-600/30'}
              `}
             >
              <Wallet size={24} />
             </NavLink>
          </div>
          <NavItem to="/tasks" icon={ClipboardList} label="Tugas" />
          <NavItem to="/gallery" icon={ImageIcon} label="Galeri" />
          <NavItem to="/seating" icon={MapPin} label="Kursi" />
          {isAdmin && <NavItem to="/admin" icon={Settings} label="Admin" />}
        </nav>
      </div>
    </div>
  );
};

