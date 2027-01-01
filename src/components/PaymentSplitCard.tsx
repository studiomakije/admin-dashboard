import React from 'react';
import type { Booking } from '../types';

interface PaymentSplitCardProps {
  booking: Booking;
}

const formatINR = (val?: number | null) => {
  if (val === undefined || val === null || Number.isNaN(val)) return 'Not available';
  return `INR ${val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const PaymentSplitCard: React.FC<PaymentSplitCardProps> = ({ booking }) => {
  const fin = booking.financials;
  const total = booking.total_amount_rupees;
  const advance = booking.advance_paid_rupees;
  const balance =
    total !== undefined && advance !== undefined ? Math.max(0, total - advance) : undefined;

  const pctOfTotal = (val?: number | null) => {
    if (val === undefined || val === null || !total || total <= 0) return '—';
    return `${((val / total) * 100).toFixed(2)}%`;
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Client Bill & Split Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-50 dark:bg-[#1A1D27]">
        <div className="px-4 py-2.5 bg-slate-100 dark:bg-[#1E222D] font-bold text-slate-800 dark:text-white flex items-center justify-between">
          <span>Payment Split (Read-Only Stored Amounts)</span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {fin ? 'booking_financials' : 'Legacy Booking'}
          </span>
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-white/5">
          {[
            { label: 'Subtotal', value: fin?.subtotal_amount, pct: fin?.subtotal_amount ? '100%' : '—' },
            { label: 'GST (18%)', value: fin?.gst_amount, pct: pctOfTotal(fin?.gst_amount) },
            {
              label: 'Transaction fee (2%)',
              value: fin?.transaction_fee_amount,
              pct: pctOfTotal(fin?.transaction_fee_amount),
            },
            { label: 'Partner share (82%)', value: fin?.partner_share_amount, pct: pctOfTotal(fin?.partner_share_amount) },
            { label: 'Company commission (18%)', value: fin?.commission_amount, pct: pctOfTotal(fin?.commission_amount) },
            { label: 'Client total', value: total, pct: total ? '100%' : '—', bold: true },
          ].map((row) => (
            <div
              key={row.label}
              className={`px-4 py-2 flex items-center justify-between ${
                row.bold ? 'font-black text-slate-900 dark:text-white bg-white dark:bg-[#141720]' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <span>{row.label}</span>
              <div className="flex items-center gap-4">
                <span className="text-slate-400 w-14 text-right">{row.pct}</span>
                <span className="w-28 text-right font-semibold">{formatINR(row.value)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Item-wise Table (if stored) */}
      {fin?.items && fin.items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden bg-white dark:bg-[#141720]">
          <div className="px-4 py-2 bg-slate-100 dark:bg-[#1E222D] font-bold text-slate-800 dark:text-white grid grid-cols-4 gap-2">
            <span>Item</span>
            <span className="text-right">Price</span>
            <span className="text-right">Company 18%</span>
            <span className="text-right">Partner 82%</span>
          </div>
          <div className="divide-y divide-slate-200/70 dark:divide-white/5">
            {fin.items.map((item, idx) => {
              const isLast = idx === fin.items!.length - 1;
              let comp = item.company_share;
              let part = item.partner_share;
              if (isLast && fin.commission_amount !== undefined && fin.partner_share_amount !== undefined) {
                const sumComp = fin.items!.reduce((s, it) => s + it.company_share, 0);
                const sumPart = fin.items!.reduce((s, it) => s + it.partner_share, 0);
                if (Math.abs(fin.commission_amount - sumComp) <= 0.02) {
                  comp = Number((comp + (fin.commission_amount - sumComp)).toFixed(2));
                }
                if (Math.abs(fin.partner_share_amount - sumPart) <= 0.02) {
                  part = Number((part + (fin.partner_share_amount - sumPart)).toFixed(2));
                }
              }
              return (
                <div key={idx} className="px-4 py-2 grid grid-cols-4 gap-2 text-slate-700 dark:text-slate-300">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className="text-right">{formatINR(item.price)}</span>
                  <span className="text-right">{formatINR(comp)}</span>
                  <span className="text-right">{formatINR(part)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Advance & Balance */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase">
            Advance Paid
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
            {formatINR(advance)}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <div className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase">
            Balance {balance === 0 ? '• Paid' : '• Pending'}
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
            {formatINR(balance)}
          </div>
        </div>
      </div>
    </div>
  );
};
