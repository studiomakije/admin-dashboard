import React from 'react';
import { LayoutDashboard, CalendarDays, Navigation, MoreHorizontal } from 'lucide-react';

interface MobileNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMoreMenu: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenMoreMenu,
}) => {
  const isMoreActive = ![
    'dashboard',
    'overview',
    'tracking',
    'bookings',
  ].includes(activeTab);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#141720]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-white/10 px-4 py-2 md:hidden shadow-lg transition-colors">
      <div className="flex items-center justify-around">
        {/* 1. Home / Dashboard */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 relative cursor-pointer ${
            activeTab === 'dashboard' || activeTab === 'overview'
              ? 'text-[#15803D] font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
          {(activeTab === 'dashboard' || activeTab === 'overview') && (
            <span className="absolute bottom-0 w-8 h-1 rounded-full bg-[#15803D]" />
          )}
        </button>

        {/* 2. Live GPS Radar */}
        <button
          onClick={() => setActiveTab('tracking')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 relative cursor-pointer ${
            activeTab === 'tracking'
              ? 'text-[#15803D] font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <div className="relative">
            <Navigation className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <span className="text-[10px]">Live GPS</span>
          {activeTab === 'tracking' && (
            <span className="absolute bottom-0 w-8 h-1 rounded-full bg-[#15803D]" />
          )}
        </button>

        {/* 3. Bookings */}
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 relative cursor-pointer ${
            activeTab === 'bookings'
              ? 'text-[#15803D] font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span className="text-[10px]">Bookings</span>
          {activeTab === 'bookings' && (
            <span className="absolute bottom-0 w-8 h-1 rounded-full bg-[#15803D]" />
          )}
        </button>

        {/* 4. More Options Drawer trigger */}
        <button
          onClick={onOpenMoreMenu}
          className={`flex flex-col items-center justify-center gap-1 py-1 px-3 relative cursor-pointer ${
            isMoreActive ? 'text-[#15803D] font-bold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px]">More</span>
          {isMoreActive && (
            <span className="absolute bottom-0 w-8 h-1 rounded-full bg-[#15803D]" />
          )}
        </button>
      </div>
    </nav>
  );
};

