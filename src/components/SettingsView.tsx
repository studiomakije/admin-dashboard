import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Save,
  CheckCircle2,
  Crown,
  CalendarDays,
  Camera,
  CreditCard,
  Headphones,
  Sliders,
  Percent,
  Clock,
  RotateCcw,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [commissionPct, setCommissionPct] = useState(30);
  const [cancellationCutoffHours, setCancellationCutoffHours] = useState(24);
  const [refundPct, setRefundPct] = useState(80);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const adminRoles = [
    {
      role: 'Super Admin',
      icon: Crown,
      access: 'Full control across all 11 modules, financial vault, and audit logs',
      activeUsers: 2,
      badgeColor: 'bg-orange-500/10 text-[#15803D] border-[#15803D]/30',
    },
    {
      role: 'Booking Manager',
      icon: CalendarDays,
      access: 'Bookings desk, calendar dispatch, and manual crew override',
      activeUsers: 3,
      badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
    },
    {
      role: 'Photographer Manager',
      icon: Camera,
      access: 'KYC document verification, gear approvals & availability dates',
      activeUsers: 2,
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    },
    {
      role: 'Finance Manager',
      icon: CreditCard,
      access: 'Advance ledger, remaining dues, payout releases & GST returns',
      activeUsers: 1,
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    },
    {
      role: 'Support Manager',
      icon: Headphones,
      access: 'Customer profiles, support tickets, dispute reviews & FCM alerts',
      activeUsers: 4,
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <Settings className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Settings & Role-Based Permissions
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/20">
                Security & Policies
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Configure studio commission cuts, cancellation cutoffs, and staff role access matrix
            </p>
          </div>
        </div>
      </div>

      {/* 2. Role-Based Access Control (RBAC) Bento Grid */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>Staff Role Permissions Matrix</span>
          </div>
          <span className="text-xs text-slate-400">5 Security Groups</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Role-Based Access Control ensures employees only access features required for their operational scope.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          {adminRoles.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.role}
                className="p-4 bg-slate-50/70 dark:bg-[#1A1D27] border border-slate-200/70 dark:border-white/5 rounded-2xl space-y-2 hover:border-[#15803D]/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 flex items-center justify-center text-[#15803D] shadow-xs">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white">{r.role}</h4>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${r.badgeColor}`}>
                    {r.activeUsers} Active
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                  {r.access}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Operational Policies Form */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-5 transition-colors">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
          <Sliders className="w-4 h-4 text-[#15803D]" />
          <span>Studio Platform & Cancellation Policies</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
          {/* Commission Cut */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/70 dark:border-white/5 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-[#15803D]" /> Commission Cut:
              </span>
              <span className="text-base font-black text-[#15803D]">{commissionPct}%</span>
            </div>
            <input
              type="range"
              min="15"
              max="45"
              step="5"
              value={commissionPct}
              onChange={(e) => setCommissionPct(Number(e.target.value))}
              className="w-full accent-[#15803D] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>15%</span>
              <span>Default: 30% Studio / 70% Partner</span>
              <span>45%</span>
            </div>
          </div>

          {/* Cancellation Cutoff */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/70 dark:border-white/5 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-500" /> Free Cancellation Cutoff:
              </span>
              <span className="text-base font-black text-slate-900 dark:text-white">{cancellationCutoffHours} Hours</span>
            </div>
            <input
              type="range"
              min="12"
              max="72"
              step="12"
              value={cancellationCutoffHours}
              onChange={(e) => setCancellationCutoffHours(Number(e.target.value))}
              className="w-full accent-[#15803D] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>12h</span>
              <span>Prior to event start time</span>
              <span>72h</span>
            </div>
          </div>

          {/* Refund Ratio */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/70 dark:border-white/5 space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-emerald-500" /> Refund Ratio:
              </span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400">{refundPct}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="5"
              value={refundPct}
              onChange={(e) => setRefundPct(Number(e.target.value))}
              className="w-full accent-[#15803D] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>50%</span>
              <span>Refunded to client wallet / UPI</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-2xl bg-[#111827] dark:bg-white text-white dark:text-slate-900 hover:opacity-90 font-bold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Policies Saved Successfully!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-[#15803D]" />
                <span>Save Platform Configurations</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
