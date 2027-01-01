import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowDownLeft,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  CreditCard,
  Camera,
  Building2,
  Plane,
  ShoppingBag,
  Laptop,
  IndianRupee,
  Sparkles,
  Navigation,
} from 'lucide-react';
import type { Booking, Partner } from '../types';

interface OverviewViewProps {
  bookings: Booking[];
  partners?: Partner[];
  onOpenBooking?: (booking: Booking) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  bookings,
  partners = [],
  onOpenBooking,
  onNavigateToTab,
}) => {
  const [selectedCurrency, setSelectedCurrency] = useState<'INR' | 'USD'>('INR');
  const [tableSearch, setTableSearch] = useState('');
  const [selectedRows, setSelectedRows] = useState<string[]>(['INV_000073']);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Live metrics computed from Supabase bookings
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.total_amount_rupees || 0), 0);
  const advanceCollected = bookings.reduce((sum, b) => sum + (b.advance_paid_rupees || 0), 0);
  const completedRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + (b.total_amount_rupees || 0), 0);
  const pendingBalance = Math.max(0, totalRevenue - advanceCollected);
  const activeCrewsCount = bookings.filter((b) =>
    ['assigned', 'confirmed', 'en_route', 'in_progress'].includes(b.status)
  ).length;
  const availablePartnersCount = partners.filter((p) => p.status === 'verified').length;
  const availableClientsCount = new Set(
    bookings.map((b) => b.customer_phone || b.customer_name || b.id)
  ).size;

  const formatINR = (amount: number) =>
    `₹${amount.toLocaleString('en-IN')}`;

  // Recent activities from live Supabase bookings
  const activities = bookings
    .filter((b) => {
      if (!tableSearch.trim()) return true;
      const q = tableSearch.toLowerCase();
      return (
        (b.reference || b.id).toLowerCase().includes(q) ||
        (b.service_name || '').toLowerCase().includes(q) ||
        (b.category_name || '').toLowerCase().includes(q) ||
        (b.customer_name || '').toLowerCase().includes(q)
      );
    })
    .slice(0, 8)
    .map((b) => ({
      id: b.reference || b.id.slice(0, 8).toUpperCase(),
      activity: b.service_name || b.category_name || 'Photography Shoot',
      category: b.category_name || 'Shoot',
      icon: Camera,
      iconBg: 'bg-orange-100 dark:bg-orange-950/60 text-[#15803D]',
      price: formatINR(b.total_amount_rupees || 0),
      status: b.status,
      date: new Date(b.created_at).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      raw: b,
    }));

  const toggleSelectRow = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  // Stacked bar chart data computed from live Supabase bookings (last 8 months)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonthIdx = new Date().getMonth();
  const barData = Array.from({ length: 8 }, (_, idx) => {
    const mIdx = (currentMonthIdx - 7 + idx + 12) % 12;
    const monthBookings = bookings.filter(
      (b) => new Date(b.created_at).getMonth() === mIdx
    );
    const monthTotal = monthBookings.reduce((s, b) => s + (b.total_amount_rupees || 0), 0);
    const monthAdvance = monthBookings.reduce((s, b) => s + (b.advance_paid_rupees || 0), 0);
    const scale = 1000;
    return {
      month: monthNames[mIdx],
      total: Math.round(monthTotal / scale),
      profit: Math.round(monthAdvance / scale),
      loss: Math.round(Math.max(0, monthTotal - monthAdvance) / scale),
    };
  });

  return (
    <div className="space-y-6">
      {/* 1. Welcome Greeting Header & Live Crew GPS Quick Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {getGreeting()}, Admin
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Stay on top of your tasks, monitor progress, and track status.
          </p>
        </div>

        {/* Live Event-Day Dispatch Quick Pill */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 shadow-xs flex items-center gap-4 text-xs">
            <div>
              <span className="text-slate-400">Partners: </span>
              <span className="font-black text-slate-900 dark:text-white">{availablePartnersCount}</span>
            </div>
            <div className="w-px h-3.5 bg-slate-200 dark:bg-white/10" />
            <div>
              <span className="text-slate-400">Clients: </span>
              <span className="font-black text-slate-900 dark:text-white">{availableClientsCount}</span>
            </div>
          </div>
          <button
          onClick={() => onNavigateToTab?.('tracking')}
          className="px-4 py-2 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-[#1E222D] dark:to-[#161822] text-white border border-slate-700 dark:border-white/10 hover:border-[#15803D] transition-all flex items-center gap-2.5 shadow-md cursor-pointer group shrink-0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="text-xs font-bold">{activeCrewsCount} Crews Active</span>
          <span className="text-[11px] font-bold text-[#15803D] group-hover:translate-x-0.5 transition-transform">
            View Live Radar →
          </span>
        </button>
        </div>
      </div>

      {/* 2. Main 3-Column Bento Grid (Exact Structure of Reference Screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ======================================================== */}
        {/* COLUMN 1: LEFT SIDEBAR (~33% width / 4 cols)             */}
        {/* ======================================================== */}
        <div className="lg:col-span-4 space-y-5">
          {/* Card 1A: Total Balance / Studio Escrow Vault */}
          <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Balance</span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-[#1B1E28] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>{selectedCurrency === 'INR' ? '🇮🇳 INR' : '🇺🇸 USD'}</span>
                <span className="text-slate-400 text-[10px]">▼</span>
              </div>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {selectedCurrency === 'INR' ? formatINR(totalRevenue) : `$${Math.round(totalRevenue / 84).toLocaleString('en-US')}`}
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                <span>Live</span>
                <span className="text-slate-400 dark:text-slate-500 font-normal">from Supabase</span>
              </div>
            </div>

            {/* Action Buttons: Dark Payout Button + Light Request Button */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => onNavigateToTab && onNavigateToTab('finance')}
                className="py-3 px-4 rounded-2xl bg-[#111827] dark:bg-white text-white dark:text-slate-950 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Transfer</span>
              </button>

              <button
                onClick={() => onNavigateToTab && onNavigateToTab('bookings')}
                className="py-3 px-4 rounded-2xl bg-[#F3F4F6] dark:bg-[#1E222D] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Request</span>
              </button>
            </div>

            {/* Escrow Wallets by City */}
            <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-2.5">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Wallets <span className="text-slate-400 dark:text-slate-500 font-normal">| Total {new Set(bookings.map((b) => b.venue_city || 'Madurai')).size} cities</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {Array.from(
                  bookings.reduce((map, b) => {
                    const city = b.venue_city || 'Madurai';
                    map.set(city, (map.get(city) || 0) + (b.total_amount_rupees || 0));
                    return map;
                  }, new Map<string, number>())
                )
                  .slice(0, 3)
                  .map(([city, amount]) => (
                    <div key={city} className="p-2.5 rounded-2xl bg-slate-50 dark:bg-[#1B1E28] border border-slate-200/70 dark:border-white/10">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        <span className="flex items-center gap-1 truncate">📍 {city}</span>
                        <span className="text-slate-400">:</span>
                      </div>
                      <div className="text-xs font-black text-slate-900 dark:text-white mt-1">{formatINR(amount)}</div>
                      <div className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">Active</div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Card 1B: Monthly Target / Spending Limit */}
          <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3.5 transition-colors">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">Monthly Spending Limit</h3>

            {/* Hatched + Solid Progress Bar */}
            <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <div className="w-[32%] h-full bg-[#15803D] rounded-full" />
              <div
                className="flex-1 h-full opacity-40"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, #CBD5E1, #CBD5E1 3px, transparent 3px, transparent 6px)',
                }}
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <span className="font-bold text-slate-900 dark:text-white">
                {formatINR(advanceCollected)} <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500">collected out of</span>
              </span>
              <span className="font-bold text-slate-900 dark:text-white text-right">{formatINR(totalRevenue)}</span>
            </div>
          </div>

          {/* Card 1C: My Cards / Studio Escrow Master Cards */}
          <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3.5 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-800 dark:text-slate-200" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">My Cards</h3>
              </div>
              <button
                onClick={() => onNavigateToTab && onNavigateToTab('finance')}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <span>+ Add new</span>
              </button>
            </div>

            {/* Dual Master Cards Side by Side */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Card 1: Black Card */}
              <div className="p-4 rounded-2xl bg-[#111827] dark:bg-[#0B0D12] border dark:border-white/15 text-white space-y-4 shadow-md relative overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="w-4 h-4 rounded-full border border-white/40 flex items-center justify-center">
                    <span className="text-[9px]">)</span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-xs">
                    Active
                  </span>
                </div>

                <div className="pt-2">
                  <div className="text-[11px] font-mono tracking-widest text-slate-300">
                    •••• •••• 6782
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-slate-400 mt-2 font-mono">
                    <div>EXP 09/29</div>
                    <div>CVV 611</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Coral Card */}
              <div className="p-4 rounded-2xl bg-[#15803D] text-white space-y-4 shadow-md relative overflow-hidden flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="w-4 h-4 rounded-full border border-white/40 flex items-center justify-center">
                    <span className="text-[9px]">)</span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-xs">
                    Active
                  </span>
                </div>

                <div className="pt-2">
                  <div className="text-[11px] font-mono tracking-widest text-orange-100">
                    •••• •••• 4356
                  </div>
                  <div className="text-[9px] text-orange-200 mt-2 font-mono">
                    Makije Studio
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* COLUMN 2: CENTER SECTION (~42% width / 5 cols)           */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 space-y-5">
          {/* 2A. 2x2 Bento Metric Cards Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* 1. Hero Coral Card (Top Left) */}
            <div className="p-5 rounded-3xl bg-[#15803D] text-white shadow-sm flex flex-col justify-between min-h-[140px]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/90">Total Earnings</span>
                <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
              </div>

              <div>
                <div className="text-3xl font-black text-white tracking-tight">{formatINR(advanceCollected)}</div>
                <div className="text-[11px] font-bold text-white/90 flex items-center gap-1 mt-1">
                  <span>Live</span>
                  <span className="font-normal text-white/80">This month</span>
                </div>
              </div>
            </div>

            {/* 2. White Card (Top Right): Total Spending */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col justify-between min-h-[140px] transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Spending</span>
                <div className="w-6 h-6 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400">
                  <span className="text-[10px] font-serif">i</span>
                </div>
              </div>

              <div>
                <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{formatINR(pendingBalance)}</div>
                <div className="text-[11px] font-bold text-rose-500 flex items-center gap-1 mt-1">
                  <span>Live</span>
                  <span className="font-normal text-slate-400 dark:text-slate-500">This month</span>
                </div>
              </div>
            </div>

            {/* 3. White Card (Bottom Left): Total Income */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col justify-between min-h-[140px] transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Income</span>
                <div className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-[#1B1E28] flex items-center justify-center text-slate-600 dark:text-slate-300">
                  <IndianRupee className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{formatINR(completedRevenue)}</div>
                <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                  <span>Live</span>
                  <span className="font-normal text-slate-400 dark:text-slate-500">This month</span>
                </div>
              </div>
            </div>

            {/* 4. White Card (Bottom Right): Total Revenue */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col justify-between min-h-[140px] transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Revenue</span>
                <div className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-[#1B1E28] flex items-center justify-center text-slate-600 dark:text-slate-300">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{formatINR(totalRevenue)}</div>
                <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                  <span>Live</span>
                  <span className="font-normal text-slate-400 dark:text-slate-500">This month</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2B. Recent Activities Table (Large Clean Table Card) */}
          <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Recent Activities</h3>

              <div className="flex items-center gap-2">
                {/* Search Pill */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search"
                    className="pl-8 pr-3 py-1.5 rounded-full bg-slate-50 dark:bg-[#1B1E28] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden w-28 sm:w-36"
                  />
                </div>

                {/* Filter Button */}
                <button
                  onClick={() => onNavigateToTab && onNavigateToTab('bookings')}
                  className="px-3 py-1.5 rounded-full bg-slate-50 dark:bg-[#1B1E28] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Filter</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-white/10 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    <th className="pb-3 w-8">
                      <input type="checkbox" className="rounded-sm accent-slate-900 dark:accent-white" />
                    </th>
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Activity</th>
                    <th className="pb-3 font-semibold">Price</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {activities.map((row) => {
                    const isSelected = selectedRows.includes(row.id);
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors group">
                        <td className="py-3.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRow(row.id)}
                            className="rounded-sm accent-slate-900 dark:accent-white cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 font-semibold text-slate-800 dark:text-slate-300 text-[11px]">
                          {row.id}
                        </td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-2.5 min-w-[160px]">
                            <div className={`w-7 h-7 rounded-xl ${row.iconBg} flex items-center justify-center shrink-0`}>
                              <row.icon className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {row.activity}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 font-bold text-slate-900 dark:text-white">{row.price}</td>
                        <td className="py-3.5">
                          {row.status === 'completed' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span>Completed</span>
                            </span>
                          )}
                          {row.status === 'pending' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                              <span>Pending</span>
                            </span>
                          )}
                          {row.status === 'in_progress' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              <span>In Progress</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => onNavigateToTab && onNavigateToTab('bookings')}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* COLUMN 3: RIGHT SECTION (~25% width / 3 cols)            */}
        {/* ======================================================== */}
        <div className="lg:col-span-3 space-y-5">
          {/* Card 3: Total Income Profit & Loss Bi-Color Stacked Bar Chart */}
          <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between min-h-[480px] transition-colors">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 dark:text-white">Total Income</h3>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                View your income in a certain period of time
              </p>

              {/* Legend: Profit (Coral) & Loss (Black/Slate) */}
              <div className="flex items-center justify-end gap-3 text-[11px] font-bold mt-4">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                  <span>Profit</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#111827] dark:bg-slate-400" />
                  <span>Loss</span>
                </div>
              </div>
            </div>

            {/* Stacked Bars Graphic */}
            <div className="my-6">
              <div className="flex items-end justify-between h-64 px-1 gap-2">
                {barData.map((b) => (
                  <div key={b.month} className="flex-1 flex flex-col items-center h-full justify-end group">
                    {/* Stacked bar container with rounded top */}
                    <div className="w-full max-w-[28px] flex flex-col justify-end rounded-t-xl overflow-hidden transition-all duration-300 group-hover:scale-105">
                      {/* Top part: Coral Profit */}
                      <div
                        className="w-full bg-[#15803D]"
                        style={{ height: `${b.profit * 3.5}px` }}
                      />
                      {/* Divider hairline */}
                      <div className="w-full h-[2px] bg-white/40 dark:bg-black/40" />
                      {/* Bottom part: Midnight Black Loss / Payout */}
                      <div
                        className="w-full bg-[#111827] dark:bg-slate-600"
                        style={{ height: `${b.loss * 3.5}px` }}
                      />
                    </div>

                    {/* Month Label */}
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-2">
                      {b.month}
                    </span>
                  </div>
                ))}
              </div>

              {/* Y-Axis Guideline Numbers */}
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-white/10 px-1">
                <span>00</span>
                <span>10k</span>
                <span>20k</span>
                <span>30k</span>
                <span>40k</span>
                <span>50k</span>
              </div>
            </div>

            {/* Bottom Target Payout Note */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1B1E28] border border-slate-200/80 dark:border-white/10 flex items-center justify-between transition-colors">
              <div>
                <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Total Net Retained</div>
                <div className="text-xs font-black text-slate-900 dark:text-white mt-0.5">{formatINR(totalRevenue)}</div>
              </div>
              <button
                onClick={() => onNavigateToTab && onNavigateToTab('reports')}
                className="text-xs font-bold text-[#15803D] hover:underline cursor-pointer"
              >
                View Full P&L →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
