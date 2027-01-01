import React from 'react';
import {
  LayoutGrid,
  CalendarDays,
  Clock,
  Users,
  Camera,
  Zap,
  CreditCard,
  Bell,
  Package,
  MessageSquareQuote,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  Sun,
  Moon,
  Navigation,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  isDarkMode?: boolean;
  setIsDarkMode?: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingCount = 12,
  isOpenMobile = false,
  onCloseMobile,
  isDarkMode = false,
  setIsDarkMode,
}) => {
  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'tracking', label: 'Live Crew Tracking', icon: Navigation, badge: null },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays, badge: pendingCount > 0 ? pendingCount : null },
    { id: 'current_shoots', label: 'Current Shoots', icon: Camera, badge: null },
    { id: 'shoot_history', label: 'Shoot History', icon: Clock, badge: null },
    { id: 'auto_assignment', label: 'Auto Assignment', icon: Zap },
    { id: 'photographers', label: 'Photographers & Crew', icon: Camera },
    { id: 'finance', label: 'Studio Vault & Payouts', icon: CreditCard },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'categories', label: 'Packages & Categories', icon: Package },
    { id: 'reviews', label: 'Reviews & Disputes', icon: MessageSquareQuote },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const content = (
    <div className="w-[76px] bg-white dark:bg-[#141720] h-full flex flex-col justify-between items-center py-6 select-none border-r border-slate-200/70 dark:border-white/10 shadow-xs transition-colors duration-200">
      {/* 1. Top Section: Sun / Moon Mode Switcher (Matching Reference Screenshot Exactly) */}
      <div className="flex flex-col items-center">
        <div className="w-11 py-1.5 px-1 rounded-full bg-[#F3F4F6] dark:bg-[#1E222D] border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col items-center gap-1.5 transition-colors">
          {/* Sun Button (Light Mode) */}
          <button
            onClick={() => setIsDarkMode && setIsDarkMode(false)}
            title="Light Mode"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              !isDarkMode
                ? 'bg-white text-slate-950 border-2 border-slate-900 shadow-xs scale-105'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Sun className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* Moon Button (Dark Mode) */}
          <button
            onClick={() => setIsDarkMode && setIsDarkMode(true)}
            title="Dark Mode"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isDarkMode
                ? 'bg-[#111827] text-white border-2 border-white shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Moon className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* 2. Middle Section: Navigation Icon Targets */}
      <nav className="flex flex-col items-center gap-2.5 my-auto py-2">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id || (item.id === 'dashboard' && activeTab === 'overview');
          return (
            <div key={item.id} className="relative group">
              <button
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer relative ${
                  isActive
                    ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-900 shadow-md shadow-slate-950/20 scale-105'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
                {item.badge !== null && item.badge !== undefined && !isActive && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#15803D] text-white text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-[#141720] shadow-xs">
                    {item.badge}
                  </span>
                )}
              </button>

              {/* Tooltip on hover */}
              <div className="absolute left-14 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center z-50 pointer-events-none">
                <div className="bg-[#111827] dark:bg-white text-white dark:text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap border dark:border-slate-200">
                  {item.label}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* 3. Bottom Section: Help & Log Out */}
      <div className="flex flex-col items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/10">
        <button
          onClick={() => setActiveTab('settings')}
          title="Studio Support & Docs"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        <button
          onClick={() => alert('Admin Session Safe Lock')}
          title="Log Out"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Rail */}
      <aside className="hidden md:flex h-full shrink-0">{content}</aside>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in"
          />
          <div className="relative z-10 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
