import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Download,
  Building2,
  Camera,
  Heart,
  Baby,
  Cake,
  Sparkles,
} from 'lucide-react';

import type { Booking } from '../types';

interface ReportsViewProps {
  bookings?: Booking[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ bookings = [] }) => {
  const totalGMV = bookings.reduce((sum, b) => sum + (b.total_amount_rupees || 0), 0);
  const assignedCount = bookings.filter(
    (b) => Boolean(b.assigned_partner_id) || b.status !== 'pending'
  ).length;
  const assignmentSuccessRate =
    bookings.length > 0 ? ((assignedCount / bookings.length) * 100).toFixed(1) : '0.0';
  const avgBookingValue = bookings.length > 0 ? Math.round(totalGMV / bookings.length) : 0;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const cancellationRate =
    bookings.length > 0 ? ((cancelledCount / bookings.length) * 100).toFixed(1) : '0.0';
  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <BarChart3 className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Reports & Platform Analytics
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Live Audit
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monthly booking volume, gross merchandise value (GMV), auto-assignment success, and city market share
            </p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2.5 bg-[#111827] dark:bg-white text-white dark:text-slate-900 rounded-2xl text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto shrink-0"
        >
          <FileText className="w-4 h-4 text-[#15803D]" />
          <span>Export Monthly PDF Report</span>
        </button>
      </div>

      {/* 2. Key Performance Indicators (Bento Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly GMV Volume', value: `₹${totalGMV.toLocaleString('en-IN')}`, change: '+20%', isUp: true, desc: 'Gross booking revenue' },
          { label: 'Assignment Success Rate', value: `${assignmentSuccessRate}%`, change: '+1.2%', isUp: true, desc: 'Accepted on 1st/2nd cascade' },
          { label: 'Average Booking Value', value: `₹${avgBookingValue.toLocaleString('en-IN')}`, change: '+8.5%', isUp: true, desc: 'Per confirmed photoshoot' },
          { label: 'Platform Cancellation Rate', value: `${cancellationRate}%`, change: '-0.4%', isUp: false, desc: 'Within 24hr free window' },
        ].map((m, i) => (
          <div
            key={i}
            className="p-5 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors space-y-1.5"
          >
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{m.label}</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{m.value}</div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{m.change} vs prior period</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">{m.desc}</p>
          </div>
        ))}
      </div>

      {/* 3. Analytics Breakdown: Categories vs Regional Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings by Event Category */}
        <div className="p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#15803D]" />
              <span>Bookings by Event Category</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">{bookings.length} Total Bookings</span>
          </div>

          <div className="space-y-4 text-xs pt-1">
            {Array.from(
              bookings.reduce((map, b) => {
                const cat = b.category_name || 'Photography';
                map.set(cat, (map.get(cat) || 0) + 1);
                return map;
              }, new Map<string, number>())
            )
              .map(([cat, count]) => ({
                cat,
                count,
                pct: bookings.length > 0 ? `${Math.round((count / bookings.length) * 100)}%` : '0%',
                icon: cat.toLowerCase().includes('wedding')
                  ? Heart
                  : cat.toLowerCase().includes('birthday')
                  ? Cake
                  : cat.toLowerCase().includes('baby')
                  ? Baby
                  : Camera,
              }))
              .map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.cat} className="space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>{c.cat}</span>
                    </span>
                    <span className="text-slate-900 dark:text-white font-black">
                      {c.count} <span className="text-slate-400 font-normal">({c.pct})</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-[#1E222D] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#15803D] to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: c.pct }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regional Booking Distribution */}
        <div className="p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#15803D]" />
              <span>Regional Booking Distribution</span>
            </h3>
            <span className="text-xs font-bold text-slate-400">Tamil Nadu Core Hubs</span>
          </div>

          <div className="space-y-3 text-xs pt-1">
            {Array.from(
              bookings.reduce((map, b) => {
                const city = b.venue_city || 'Madurai';
                map.set(city, (map.get(city) || 0) + 1);
                return map;
              }, new Map<string, number>())
            )
              .map(([city, count]) => ({
                city,
                count: bookings.length > 0 ? `${Math.round((count / bookings.length) * 100)}%` : '0%',
                bookings: String(count),
                status: 'Live Hub',
              }))
              .map((r) => (
              <div
                key={r.city}
                className="p-4 bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5 rounded-2xl flex items-center justify-between hover:border-[#15803D]/40 transition-colors"
              >
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{r.city}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {r.status}
                    </span>
                  </h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block">
                    {r.bookings} Deliveries Completed
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-[#15803D]">{r.count}</span>
                  <div className="text-[10px] text-slate-400">Market share</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
