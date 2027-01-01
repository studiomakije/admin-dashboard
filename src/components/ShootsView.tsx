import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, RotateCcw, User, X } from 'lucide-react';
import type { Booking, Partner } from '../types';
import { PaymentSplitCard } from './PaymentSplitCard';

interface ShootsViewProps {
  mode: 'current' | 'history';
  bookings: Booking[];
  partners?: Partner[];
  onRecordAction: (
    bookingId: string,
    action: 'partner_paid' | 'refunded' | 'completed'
  ) => Promise<void>;
}

const formatINR = (val?: number | null) => {
  if (val === undefined || val === null || Number.isNaN(val)) return 'Not available';
  return `INR ${val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const ShootsView: React.FC<ShootsViewProps> = ({
  mode,
  bookings,
  partners = [],
  onRecordAction,
}) => {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const filtered = bookings
    .filter((b) =>
      mode === 'current'
        ? b.status !== 'completed' && b.status !== 'refunded' && b.status !== 'cancelled'
        : b.status === 'completed' || b.status === 'refunded'
    )
    .sort((a, b) =>
      mode === 'history'
        ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        : 0
    );

  const handleAction = async (
    booking: Booking,
    action: 'partner_paid' | 'refunded' | 'completed'
  ) => {
    const total = booking.total_amount_rupees || 0;
    const advance = booking.advance_paid_rupees || 0;
    const balance = Math.max(0, total - advance);

    const label =
      action === 'partner_paid'
        ? `Confirm marking partner share (${formatINR(booking.financials?.partner_share_amount)}) as PAID?`
        : action === 'refunded'
        ? `Refund Details:\nAdvance Paid: ${formatINR(advance)}\nBalance Pending: ${formatINR(balance)}\nRefundable Amount (paid): ${formatINR(advance)}\n\nConfirm marking as REFUNDED?`
        : balance > 0
        ? `WARNING: Client balance of ${formatINR(balance)} is still PENDING.\n\nAre you sure you want to mark this shoot as COMPLETED?`
        : 'Confirm marking this shoot as COMPLETED and moving it to Shoot History?';

    if (!window.confirm(label)) return;
    setBusyAction(action);
    try {
      await onRecordAction(booking.id, action);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {mode === 'current' ? 'Current Shoots' : 'Shoot History'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {mode === 'current'
              ? 'Active shoots not yet completed or refunded. Tap a card to view payment split & record actions.'
              : 'Past completed and refunded shoots, newest first.'}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#15803D]/10 text-[#15803D]">
          {filtered.length} {mode === 'current' ? 'Active' : 'Archived'}
        </span>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl text-center text-xs text-slate-500 dark:text-slate-400">
          No {mode === 'current' ? 'current' : 'past'} shoots found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBooking(b)}
              className="text-left p-5 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs hover:border-[#15803D]/50 transition-all space-y-3 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                  {b.category_name || 'Shoot'} | {b.reference || b.id.slice(0, 6).toUpperCase()}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                  {b.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Client
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {b.customer_name || 'Customer'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Partner</span>
                  <span className="font-semibold">
                    {b.assigned_partner_name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Date
                  </span>
                  <span>
                    {new Date(b.start_time || b.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100 dark:border-white/5">
                  <span className="text-slate-400">Total fee</span>
                  <span className="font-black text-slate-900 dark:text-white">
                    {formatINR(b.total_amount_rupees)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Shoot Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {selectedBooking.service_name || selectedBooking.category_name} |{' '}
                  {selectedBooking.reference || selectedBooking.id.slice(0, 6).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Client: {selectedBooking.customer_name} • Partner:{' '}
                  {selectedBooking.assigned_partner_name || 'Unassigned'}
                </p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3-Point On-Day Crew Flow */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] space-y-2.5">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                On-Day Crew Progress (3-Point Flow)
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                {[
                  {
                    label: '1. Crew Assigned',
                    done: Boolean(selectedBooking.assigned_partner_id || selectedBooking.assigned_partner_name),
                  },
                  {
                    label: '2. Crew Arrived',
                    done: ['in_progress', 'completed'].includes(selectedBooking.status),
                  },
                  {
                    label: '3. Work Completed',
                    done: selectedBooking.status === 'completed' || Boolean(selectedBooking.completed_at),
                  },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={`p-2 rounded-xl border ${
                      step.done
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                        : 'bg-white dark:bg-[#141720] border-slate-200 dark:border-white/10 text-slate-400'
                    }`}
                  >
                    {step.done ? '✓ ' : '○ '}
                    {step.label}
                  </div>
                ))}
              </div>
            </div>

            <PaymentSplitCard booking={selectedBooking} />

            {/* Partner Payout & Bank Details */}
            {(() => {
              const partner = partners.find(
                (p) => p.id === selectedBooking.assigned_partner_id
              );
              const total = selectedBooking.total_amount_rupees || 0;
              const advance = selectedBooking.advance_paid_rupees || 0;
              const isFullyPaid = total > 0 && advance >= total;
              return (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Partner Payout & Bank Account
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isFullyPaid
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isFullyPaid
                        ? 'Client Full Payment Received'
                        : 'Client Balance Pending'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Account Holder</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {partner?.bank_account_name || partner?.full_name || 'Not available'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Bank Account No.</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {partner?.bank_account_number || 'Not available'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">IFSC Code</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {partner?.ifsc_code || 'Not available'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">UPI ID</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {partner?.upi_id || 'Not available'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Action Status Checkmarks */}
            <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] space-y-1.5 text-xs">
              {[
                { label: 'Paid for partner', at: selectedBooking.partner_paid_at, by: selectedBooking.partner_paid_by },
                { label: 'Refund client', at: selectedBooking.refunded_at, by: selectedBooking.refunded_by },
                { label: 'Shoot completed', at: selectedBooking.completed_at, by: selectedBooking.completed_by },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {row.at ? '[X] ' : '[ ] '}
                    {row.label}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-right">
                    {row.at
                      ? `${new Date(row.at).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}${row.by ? ` • by ${row.by}` : ''}`
                      : '—'}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <button
                disabled={Boolean(selectedBooking.partner_paid_at) || selectedBooking.status === 'refunded' || busyAction !== null}
                onClick={() => handleAction(selectedBooking, 'partner_paid')}
                className="py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 bg-[#15803D] text-white disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {selectedBooking.partner_paid_at ? 'Partner Paid' : 'Paid for partner'}
                </span>
              </button>

              <button
                disabled={
                  Boolean(selectedBooking.refunded_at) ||
                  selectedBooking.status === 'completed' ||
                  busyAction !== null
                }
                onClick={() => handleAction(selectedBooking, 'refunded')}
                className="py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 bg-rose-600 text-white disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{selectedBooking.refunded_at ? 'Refunded' : 'Refund client'}</span>
              </button>

              <button
                disabled={
                  Boolean(selectedBooking.completed_at) ||
                  selectedBooking.status === 'refunded' ||
                  busyAction !== null
                }
                onClick={() => handleAction(selectedBooking, 'completed')}
                className="py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-50 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{selectedBooking.completed_at ? 'Completed' : 'Shoot completed'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
