import React, { useState } from 'react';
import { X, UserCheck, MapPin, Calendar, Clock, Camera } from 'lucide-react';
import type { Booking, Partner } from '../types';

interface AssignCrewModalProps {
  booking: Booking | null;
  partners: Partner[];
  onClose: () => void;
  onAssign: (bookingId: string, partnerId: string, partnerName: string) => void;
}

export const AssignCrewModal: React.FC<AssignCrewModalProps> = ({
  booking,
  partners,
  onClose,
  onAssign,
}) => {
  if (!booking) return null;

  const [selectedPartnerId, setSelectedPartnerId] = useState(
    booking.assigned_partner_id || ''
  );

  const availablePartners: Partner[] =
    partners.length > 0
      ? partners
      : [
          {
            id: 'p-001',
            full_name: 'Karthik Raja',
            phone: '+91 98401 23456',
            status: 'verified',
            tier: 'Tier 1 Prime Lead (Sony A7 IV)',
          },
          {
            id: 'p-002',
            full_name: 'Dinesh Kumar',
            phone: '+91 84386 34334',
            status: 'verified',
            tier: 'Tier 2 Candid Specialist (Canon R6 II)',
          },
          {
            id: 'p-003',
            full_name: 'Suresh Varma',
            phone: '+91 97890 87654',
            status: 'verified',
            tier: 'Tier 3 Associate Crew (Nikon Z6 II)',
          },
        ];

  const handleConfirm = () => {
    const matched = availablePartners.find((p) => p.id === selectedPartnerId);
    if (matched) {
      onAssign(booking.id, matched.id, matched.full_name);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 transition-colors">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D]">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">Assign Studio Crew</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Match verified lead photographer to ceremony venue
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Booking Summary Box */}
        <div className="p-4 bg-slate-50 dark:bg-[#1A1D27] m-5 rounded-2xl border border-slate-200/70 dark:border-white/5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
              #{booking.reference || `MKJ-${booking.id.slice(0, 8).toUpperCase()}`}
            </span>
            <span className="text-xs font-black text-[#15803D]">
              ₹{booking.total_amount_rupees?.toLocaleString('en-IN') || '4,500'}
            </span>
          </div>
          <p className="text-xs text-slate-900 dark:text-white font-bold">
            {booking.category_name || 'Outdoor Candid Photography'}
          </p>
          <div className="pt-2 border-t border-slate-200/60 dark:border-white/5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#15803D]" />
              {booking.venue_name || 'Mayor Ramanathan Hall'}, {booking.venue_city || 'Chennai'}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {booking.start_time
                ? new Date(booking.start_time).toLocaleDateString()
                : 'Today'}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {booking.duration_minutes ? `${booking.duration_minutes / 60} hrs` : 'Full day coverage'}
            </span>
          </div>
        </div>

        {/* Partner Selection */}
        <div className="px-5 pb-5 space-y-3">
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
            Select Photographer:
          </label>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {availablePartners.map((partner) => {
              const isSelected = selectedPartnerId === partner.id;
              return (
                <div
                  key={partner.id}
                  onClick={() => setSelectedPartnerId(partner.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-[#15803D] bg-orange-500/5 dark:bg-[#15803D]/10 ring-1 ring-[#15803D]/30'
                      : 'border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-white dark:bg-[#1A1D27]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#111827] dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-xs">
                      {partner.full_name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{partner.full_name}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">{partner.tier}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-slate-400">{partner.phone}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-[#15803D] bg-[#15803D]' : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-end gap-2.5 bg-slate-50/70 dark:bg-[#1A1D27]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedPartnerId}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#111827] dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50 transition-all shadow-md cursor-pointer"
          >
            Confirm Assignment & Notify Partner
          </button>
        </div>
      </div>
    </div>
  );
};
