import React, { useState } from 'react';
import {
  Zap,
  Sliders,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Users,
  Camera,
  Star,
  MapPin,
  Save,
  Radio,
  SlidersHorizontal,
  Navigation,
} from 'lucide-react';
import type { Partner, AutoAssignmentConfig } from '../types';

interface AutoAssignmentViewProps {
  partners: Partner[];
  onManualReassign?: () => void;
}

export const AutoAssignmentView: React.FC<AutoAssignmentViewProps> = ({ partners, onManualReassign }) => {
  const [config, setConfig] = useState<AutoAssignmentConfig>({
    enabled: true,
    priority: 'balanced',
    timeout_seconds: 45,
    max_fallbacks: 3,
    auto_alert_admin: true,
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const liveEligibleCrew = partners
    .filter((p) => p.status === 'verified')
    .map((p) => ({
      id: p.id,
      name: p.full_name,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120',
      gear: p.camera_gear || 'Verified Pro Kit',
      rating: p.rating || 4.9,
      distance: p.service_area || 'Live',
      matchScore: 98,
      status: 'Ready for Dispatch',
      location: p.service_area || 'Active Hub',
      tier: p.tier || 'Studio Partner',
    }));

  const eligibleCrew = [
    {
      id: 'p-1',
      name: 'Karthik Raja',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120',
      gear: 'Sony A7 IV, 24-70mm GM II',
      rating: 4.95,
      distance: '2.4 km away',
      matchScore: 98,
      status: 'Ready for Dispatch',
      location: 'KK Nagar, Madurai',
      tier: 'Tier 1 Prime Lead',
    },
    {
      id: 'p-2',
      name: 'Dinesh Kumar',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120',
      gear: 'Canon R6 Mark II, Dual Slot',
      rating: 4.9,
      distance: '4.8 km away',
      matchScore: 94,
      status: 'Ready for Dispatch',
      location: 'Anna Nagar, Madurai',
      tier: 'Tier 2 Candid Specialist',
    },
    {
      id: 'p-3',
      name: 'Suresh Varma',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120',
      gear: 'Nikon Z6 II, 50mm f/1.8',
      rating: 4.8,
      distance: '6.1 km away',
      matchScore: 89,
      status: 'Ready for Dispatch',
      location: 'Simmakkal, Madurai',
      tier: 'Tier 3 Associate Crew',
    },
    {
      id: 'p-4',
      name: 'Aravind R',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120',
      gear: 'Sony A7R V, 85mm GM',
      rating: 4.92,
      distance: '7.5 km away',
      matchScore: 86,
      status: 'Ready for Dispatch',
      location: 'Teppakulam, Madurai',
      tier: 'Tier 1 Prime Lead',
    },
    {
      id: 'p-5',
      name: 'Manoj Krishna',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120',
      gear: 'Canon R5, DJI RS3 Pro',
      rating: 4.88,
      distance: '9.2 km away',
      matchScore: 82,
      status: 'Standby Backup',
      location: 'Villapuram, Madurai',
      tier: 'Tier 2 Candid Specialist',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <Zap className="w-6 h-6 fill-[#15803D]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Auto-Assignment Control Center
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Live & Active
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Supervise AI matching algorithm, acceptance timeouts, and fallback dispatch protocols
            </p>
          </div>
        </div>

        {/* Master Toggle */}
        <div className="flex items-center gap-3 bg-[#F3F4F6] dark:bg-[#1E222D] border border-slate-200/80 dark:border-white/10 p-1.5 rounded-2xl shrink-0">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2">Auto-Assign:</span>
          <button
            onClick={() => setConfig({ ...config, enabled: !config.enabled })}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              config.enabled
                ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'bg-rose-500 text-white shadow-xs'
            }`}
          >
            {config.enabled ? 'Enabled' : 'Disabled (Manual Only)'}
          </button>
        </div>
      </div>

      {/* 2. Control Matrix & Rules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card 1: Assignment Priority Rules */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <Sliders className="w-4 h-4 text-[#15803D]" />
            <span>Matching Priority Rules</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Define how the system selects the primary photographer for every confirmed booking.
          </p>

          <div className="space-y-2 pt-2">
            {[
              { id: 'balanced', title: 'Balanced (Nearest + Highest Rated)', desc: 'Optimizes distance & quality' },
              { id: 'nearest', title: 'Proximity First (Fastest Arrival)', desc: 'Lowest travel time & fuel' },
              { id: 'highest_rated', title: 'Rating & Experience First', desc: 'Prioritizes 4.9+ Prime Leads' },
            ].map((rule) => {
              const isSelected = config.priority === rule.id;
              return (
                <div
                  key={rule.id}
                  onClick={() => setConfig({ ...config, priority: rule.id as any })}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#15803D] bg-orange-500/5 dark:bg-[#15803D]/10 ring-1 ring-[#15803D]/30'
                      : 'border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50/50 dark:bg-[#1A1D27]/50'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'border-[#15803D] bg-[#15803D]' : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{rule.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{rule.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 2: Acceptance Timeout & Fallback Chain */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <Clock className="w-4 h-4 text-[#15803D]" />
            <span>Response Timeout & Fallback</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            If the photographer doesn't accept within the timeout, the booking automatically cascades to the next eligible crew.
          </p>

          <div className="space-y-4 pt-2 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5 space-y-2">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>Response Window:</span>
                <span className="text-[#15803D] font-black">{config.timeout_seconds} Seconds</span>
              </div>
              <input
                type="range"
                min="15"
                max="120"
                step="15"
                value={config.timeout_seconds}
                onChange={(e) => setConfig({ ...config, timeout_seconds: Number(e.target.value) })}
                className="w-full accent-[#15803D] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>15s (Aggressive)</span>
                <span>45s (Standard)</span>
                <span>120s (Relaxed)</span>
              </div>
            </div>

            <div className="pt-2">
              <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Maximum Fallbacks Before Admin Alert:
              </label>
              <select
                value={config.max_fallbacks}
                onChange={(e) => setConfig({ ...config, max_fallbacks: Number(e.target.value) })}
                className="w-full bg-slate-50 dark:bg-[#1A1D27] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#15803D]"
              >
                <option value={2}>2 Photographers (Fast escalation)</option>
                <option value={3}>3 Photographers (Recommended standard)</option>
                <option value={5}>5 Photographers (Maximum retry buffer)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Card 3: Emergency Fallback & Admin Alerts */}
        <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
              <ShieldAlert className="w-4 h-4 text-[#15803D]" />
              <span>Emergency Fallback & Alerts</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Protocols triggered when no photographer accepts or when all active crew are booked out.
            </p>

            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">
                <span className="font-bold">Zero Availability Alert:</span> When triggered, an instant loud chime + high-priority notification appears on the Admin desk for manual emergency dispatch.
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleSave}
              className="w-full py-3 rounded-2xl bg-[#111827] dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Rules Applied Platform-Wide!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-[#15803D]" />
                  <span>Apply Rules Platform-Wide</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Currently Eligible Crew Pool (Bento Grid) */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#15803D]" />
              <span>Currently Eligible Auto-Assignment Pool (Madurai Hub)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Photographers verified, active, and matching today's event categories
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
            {liveEligibleCrew.length} Active & Geolocation Locked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          {liveEligibleCrew.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/60 dark:bg-[#1A1D27] hover:border-[#15803D]/50 dark:hover:border-[#15803D]/50 transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={c.avatar}
                    alt={c.name}
                    className="w-10 h-10 rounded-2xl object-cover border border-white dark:border-[#141720] shadow-xs"
                  />
                  <div>
                    <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-[#15803D] transition-colors">
                      {c.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{c.location}</span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/20">
                  {c.matchScore}% Match
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5 truncate">
                  <Camera className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="truncate text-[11px]">{c.gear}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{c.rating}</span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400">
                    <Navigation className="w-3 h-3 text-slate-400" />
                    <span>{c.distance}</span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" /> {c.status}
                </span>

                <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                  {c.tier}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
