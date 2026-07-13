import { motion } from 'motion/react';
import { 
  Tv, 
  BookOpen, 
  Heart, 
  History, 
  User, 
  Search, 
  Sparkles, 
  LogOut, 
  Bell,
  Mail
} from 'lucide-react';
import { User as UserType } from '../types';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserType | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenMailbox: () => void;
  unreadEmailsCount: number;
}

export default function Navigation({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onOpenAuth,
  onOpenMailbox,
  unreadEmailsCount
}: NavigationProps) {
  
  const navItems = [
    { id: 'discover', label: 'Discover', icon: Sparkles },
    { id: 'manga', label: 'Manhwa List', icon: BookOpen },
    ...(currentUser ? [
      { id: 'favorites', label: 'Favorites', icon: Heart },
      { id: 'history', label: 'History', icon: History },
    ] : [])
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-4xl">
      <div className="glass-nav rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-2 md:gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('discover')} 
          className="flex items-center gap-1.5 cursor-pointer pl-1"
        >
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-red-600 to-red-500 shadow-lg shadow-red-600/20">
            <span className="font-display font-black text-white text-base">A</span>
            <span className="absolute -inset-0.5 rounded-lg bg-gradient-to-tr from-red-600 to-red-500 opacity-40 blur-sm"></span>
          </div>
          <span className="font-display font-extrabold text-lg tracking-tighter hidden sm:inline-block bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">
            ANIZO
          </span>
        </div>

        {/* Main Tabs */}
        <div className="flex items-center gap-1 md:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-1.5 cursor-pointer text-gray-400 hover:text-red-600"
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-bg"
                    className="absolute inset-0 rounded-xl bg-red-500/10 border border-red-500/20 shadow-inner"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-red-600' : 'text-gray-400'}`} />
                <span className={`hidden md:inline ${isActive ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 pr-1">
          {/* Sandbox Mailbox Button */}
          <button
            onClick={onOpenMailbox}
            className="relative p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-red-600 hover:bg-red-500/10 transition-all cursor-pointer"
            title="Sandbox Mailbox"
          >
            <Mail className="w-4 h-4" />
            {unreadEmailsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white shadow-md animate-pulse">
                {unreadEmailsCount}
              </span>
            )}
          </button>

          {/* User Section */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1 ${
                    activeTab === 'admin'
                      ? 'bg-red-600 text-white border-red-500/40 shadow-lg shadow-red-500/20'
                      : 'bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-ping"></span>
                  Admin
                </button>
              )}
              
              <div className="hidden sm:flex flex-col items-end pr-1 text-right">
                <span className="text-xs font-semibold text-gray-800 max-w-[100px] truncate">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-red-600 uppercase tracking-wider font-semibold">
                  {currentUser.role}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:text-white hover:bg-red-500/20 transition-all cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-white text-xs font-bold tracking-wide shadow-lg shadow-red-600/20 hover:shadow-red-600/40 transition-all duration-300 flex items-center gap-1.5 cursor-pointer hover:scale-105"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}
        </div>

      </div>
    </nav>
  );
}
