import React, { useState } from 'react';
import {
  Camera,
  Star,
  ShieldCheck,
  Phone,
  Mail,
  UserPlus,
  Clock,
  ExternalLink,
  MapPin,
  Calendar,
  CheckCircle2,
  FileText,
  Sliders,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import type { Partner, PartnerApplication } from '../types';

interface CrewViewProps {
  partners: Partner[];
  applications: PartnerApplication[];
  onOpenKycModal: (application: PartnerApplication) => void;
  onDeletePartner?: (partnerId: string) => Promise<void>;
}

export const CrewView: React.FC<CrewViewProps> = ({
  partners,
  applications,
  onOpenKycModal,
  onDeletePartner,
}) => {
  const [subTab, setSubTab] = useState<'verified' | 'applications'>('verified');
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);

  const pendingApps = applications.filter(
    (a) => a.status !== 'approved' && a.status !== 'rejected'
  );

  return (
    <div className="space-y-6">
      {/* 1. Top Header Banner & Segmented View Switcher */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <Camera className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Creative Partner & Crew Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/20">
                Studio Roster
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verified gear check, Aadhaar KYC verification, service locations, and onboarding credentials
            </p>
          </div>
        </div>

        {/* Sub-tab Navigation Switcher */}
        <div className="bg-[#F3F4F6] dark:bg-[#1E222D] p-1 rounded-full border border-slate-200/60 dark:border-white/10 flex items-center shrink-0">
          <button
            onClick={() => setSubTab('verified')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              subTab === 'verified'
                ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-950 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Active Crew ({partners.length})</span>
          </button>

          <button
            onClick={() => setSubTab('applications')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer relative ${
              subTab === 'applications'
                ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-950 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4 text-[#15803D]" />
            <span>KYC Queue ({pendingApps.length})</span>
            {pendingApps.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#15803D] animate-ping" />
            )}
          </button>
        </div>
      </div>

      {/* 2. SubTab 1: Verified Active Crew Roster */}
      {subTab === 'verified' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {partners.map((p) => (
            <div
              key={p.id}
              className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs hover:border-[#15803D]/40 dark:hover:border-[#15803D]/40 transition-all group flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#111827] dark:bg-[#1E222D] text-white font-black text-sm flex items-center justify-center border border-slate-200 dark:border-white/10 shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                      {p.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-[#15803D] transition-colors">
                        {p.full_name}
                      </h4>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                        {p.employee_id || 'MKJ-CREW'}
                      </p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Verified
                  </span>
                </div>

                {/* Tier and Specialization */}
                <div className="mt-3.5 inline-block px-3 py-1 rounded-xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  {p.tier}
                </div>

                {/* Equipment & Details */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Camera className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span className="truncate">{p.camera_gear || 'Full-frame Mirrorless Verified'}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{p.service_area || 'Madurai & Surrounding Districts'}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{p.phone}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{p.email || 'crew@makijestudio.com'}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Actions & Performance */}
              <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{p.rating || 4.9}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {p.completed_shoots || 18} shoots done
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Dispatch
                  </span>
                  {onDeletePartner && (
                    <button
                      onClick={() => setPartnerToDelete(p)}
                      title="Delete Partner"
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. SubTab 2: KYC Applications Waiting for Approval */}
      {subTab === 'applications' && (
        <div className="space-y-4">
          {pendingApps.length === 0 ? (
            <div className="p-12 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">All KYC Applications Processed</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">There are no pending partner registrations at this moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {pendingApps.map((app) => (
                <div
                  key={app.id}
                  className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 flex flex-col justify-between hover:border-[#15803D]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          {app.full_name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{app.specialization}</p>
                      </div>

                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Pending KYC Verification
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {app.equipment_details && (
                        <div className="flex items-center gap-2">
                          <Camera className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                          <span className="font-semibold">{app.equipment_details}</span>
                        </div>
                      )}
                      {(app.service_area || app.base_address) && (
                        <div className="flex items-center gap-2 text-slate-500">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{app.service_area || app.base_address}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-500">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{app.phone}</span>
                      </div>
                    </div>

                    {app.work_url && (
                      <a
                        href={app.work_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View Portfolio / Drive Sample Work
                      </a>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Submitted {new Date(app.created_at).toLocaleDateString()}
                    </span>

                    <button
                      onClick={() => onOpenKycModal(app)}
                      className="px-4 py-2 rounded-xl bg-[#111827] dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:opacity-90 transition-all shadow-xs cursor-pointer"
                    >
                      Verify Documents & Dispatch Password
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {partnerToDelete && onDeletePartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  Delete Partner
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Remove {partnerToDelete.full_name} ({partnerToDelete.employee_id || partnerToDelete.id}) from Active Crew & database?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPartnerToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const id = partnerToDelete.id;
                  setPartnerToDelete(null);
                  await onDeletePartner(id);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete Partner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
