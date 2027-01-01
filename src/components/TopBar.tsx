import React, { useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Camera,
  Info,
  Check,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AdminNotification } from '../types';

interface TopBarProps {
  title: string;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  notifications: AdminNotification[];
  onNotificationClick: (notif: AdminNotification) => void;
  onClearNotifications: () => void;
  onOpenMobileMenu?: () => void;
  dateRange?: string;
  setDateRange?: (range: string) => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  soundEnabled,
  setSoundEnabled,
  notifications,
  onNotificationClick,
  onClearNotifications,
  onOpenMobileMenu,
  activeTab = 'dashboard',
  setActiveTab,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const unreadCount = notifications.filter((n) => !n.read).length || 3;

  const navPills = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'tracking', label: '🟢 Live GPS' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'auto_assignment', label: 'Auto Assign' },
    { id: 'photographers', label: 'Crew & KYC' },
    { id: 'finance', label: 'Finance & Vault' },
    { id: 'categories', label: 'Packages' },
    { id: 'reports', label: 'Reports' },
  ];

  const currentTab = activeTab || title;

  return (
    <header className="h-16 shrink-0 px-4 sm:px-6 flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#141720] transition-colors duration-200 gap-4">
      {/* 1. Left: Brand Logo & Studio Name (Reference Screenshot) */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Mobile Hamburger Button */}
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Coral Orange Brand Badge */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab && setActiveTab('dashboard')}>
          <img
            src="/makije-logo.png"
            alt="Makije Studio"
            className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shadow-sm shrink-0"
          />
          <div>
            <span className="text-base font-black text-slate-900 dark:text-white tracking-tight">Makije</span>
            <span className="hidden sm:inline text-xs font-semibold text-slate-400 dark:text-slate-500 ml-1.5">Studio</span>
          </div>
        </div>
      </div>

      {/* 2. Center: Segmented Navigation Pill Bar (Exact Match to Reference Screenshot) */}
      <div className="hidden lg:flex items-center bg-[#F3F4F6] dark:bg-[#1E222D] p-1 rounded-full border border-slate-200/60 dark:border-white/10 shadow-inner-xs transition-colors shrink-0">
        {navPills.map((pill) => {
          const isActive =
            currentTab === pill.id || (pill.id === 'dashboard' && currentTab === 'overview');
          return (
            <button
              key={pill.id}
              onClick={() => setActiveTab && setActiveTab(pill.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-950 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/60'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* 3. Right: Circular Action Icons & Admin Profile Badge */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Circular Search Button */}
        <button
          onClick={() => setShowSearchModal(true)}
          title="Search studio records"
          className="w-9 h-9 rounded-full bg-white dark:bg-[#1E222D] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all shadow-xs cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Circular Notification Bell with Badge */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-full bg-white dark:bg-[#1E222D] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all shadow-xs relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#15803D]" />
            )}
          </button>

          {/* Notifications Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#181C26] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-4 bg-slate-50 dark:bg-[#13161F] border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Studio Activity Alerts</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 dark:bg-emerald-950/60 text-[#15803D]">
                    {unreadCount} New
                  </span>
                </div>
                <button
                  onClick={onClearNotifications}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5 p-2">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No new alerts yet.
                  </div>
                ) : (
                  notifications.slice(0, 8).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        onNotificationClick(n);
                        setShowNotifications(false);
                      }}
                      className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-2xl cursor-pointer transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</div>
                      <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-1">
                        {Number.isNaN(Date.parse(n.timestamp))
                          ? n.timestamp
                          : new Date(n.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Circular Audio Chime / Info Button */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={soundEnabled ? 'Chime ON' : 'Muted'}
          className="w-9 h-9 rounded-full bg-white dark:bg-[#1E222D] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all shadow-xs cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <Info className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {/* Admin Profile Pill (Reference Screenshot: Avatar + Name + Email + Chevron) */}
        <div className="flex items-center gap-2.5 pl-1.5 py-1 pr-3 rounded-full bg-slate-50 dark:bg-[#1E222D] border border-slate-200/80 dark:border-white/10 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <div className="w-7 h-7 rounded-full bg-slate-900 overflow-hidden ring-1 ring-slate-300 dark:ring-white/20 shrink-0">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="Admin Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden sm:block text-left leading-none">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Admin Studio</div>
            <div className="text-[9px] font-medium text-slate-400 dark:text-slate-500 truncate mt-0.5">
              admin@makijestudio.com
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
        </div>
      </div>

      {/* Global Search Dialog Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#181C26] rounded-3xl p-5 w-full max-w-lg shadow-2xl border border-slate-200 dark:border-white/10 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2 text-slate-800 dark:text-white">
                <Search className="w-4 h-4 text-[#15803D]" />
                <span className="text-xs font-bold">Search Makije Studio</span>
              </div>
              <button
                onClick={() => setShowSearchModal(false)}
                className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                Esc
              </button>
            </div>
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setShowSearchModal(false);
                if (e.key === 'Enter' && searchQuery.trim()) {
                  setActiveTab('bookings');
                  setShowSearchModal(false);
                }
              }}
              placeholder="Search bookings, crew members, customer names, reference ID..."
              className="w-full py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden bg-transparent"
            />
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>Press Enter to search Bookings • Esc to close</span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'bookings', label: 'Bookings' },
                  { id: 'photographers', label: 'Crew' },
                  { id: 'customers', label: 'Customers' },
                  { id: 'categories', label: 'Categories' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setActiveTab(t.id);
                      setShowSearchModal(false);
                    }}
                    className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:text-[#15803D] font-semibold cursor-pointer"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
