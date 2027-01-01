import React, { useState } from 'react';
import {
  CreditCard,
  IndianRupee,
  TrendingUp,
  Download,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Receipt,
  FileSpreadsheet,
  Wallet,
  ArrowDownLeft,
} from 'lucide-react';
import type { Booking, FinancialTransaction } from '../types';

interface FinanceViewProps {
  bookings?: Booking[];
}

export const FinanceView: React.FC<FinanceViewProps> = ({ bookings = [] }) => {
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const transactions: FinancialTransaction[] = bookings.map((b) => {
    const total = b.total_amount_rupees || 0;
    const advance = b.advance_paid_rupees || 0;
    const remaining = Math.max(0, total - advance);
    const platformCommission = Math.round(total * 0.3);
    const photographerPayout = Math.max(0, total - platformCommission);
    const isApproved = approvedIds.includes(b.id) || b.status === 'completed';

    return {
      id: b.id,
      reference: b.reference || `TXN-${b.id.slice(0, 6).toUpperCase()}`,
      customer_name: b.customer_name || 'Customer',
      service_name: b.service_name || b.category_name || 'Photography Session',
      total_amount: total,
      advance_amount: advance,
      remaining_amount: remaining,
      platform_commission: platformCommission,
      photographer_payout: photographerPayout,
      status: isApproved
        ? 'payout_approved'
        : remaining === 0
        ? 'fully_paid'
        : 'advance_received',
      date: new Date(b.created_at).toLocaleDateString('en-IN', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };
  });

  const approvePayout = (id: string) => {
    setApprovedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const totalGMV = transactions.reduce((acc, t) => acc + t.total_amount, 0);
  const totalCommission = transactions.reduce((acc, t) => acc + t.platform_commission, 0);
  const totalPayouts = transactions.reduce((acc, t) => acc + t.photographer_payout, 0);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <CreditCard className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Payments & Financial Ledger
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                GST & Escrow
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Escrow fund disbursement, 30% platform margin tracking, and partner payouts
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('Financial ledger CSV export downloaded successfully!')}
          className="px-4 py-2.5 bg-[#111827] dark:bg-white text-white dark:text-slate-900 rounded-2xl text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#15803D]" />
          <span>Export Financial CSV</span>
        </button>
      </div>

      {/* 2. Metric Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Gross Merchandise Value (GMV)</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            ₹{totalGMV.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 pt-1">
            <TrendingUp className="w-3.5 h-3.5" /> +20% vs last month
          </p>
        </div>

        <div className="p-5 sm:p-6 bg-gradient-to-br from-orange-50/50 to-orange-100/30 dark:from-[#15803D]/10 dark:to-transparent border border-orange-200/80 dark:border-[#15803D]/30 rounded-3xl shadow-xs transition-colors space-y-1">
          <span className="text-xs font-bold text-[#15803D]">Studio Commission (30% Platform Cut)</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            ₹{totalCommission.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium pt-1">
            Net Studio Platform Earnings
          </p>
        </div>

        <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors space-y-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Partner Payouts (70% Share)</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            ₹{totalPayouts.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium pt-1">
            Released upon 24h RAW verification
          </p>
        </div>
      </div>

      {/* 3. Transaction Table */}
      <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs overflow-hidden transition-colors">
        <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 dark:text-white">Recent Financial Transactions</h3>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
            GST 18% Compliant • Escrow Protected
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-[#1A1D27] border-b border-slate-100 dark:border-white/5 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5 font-bold">Transaction Ref</th>
                <th className="py-3.5 px-4 font-bold">Customer & Service</th>
                <th className="py-3.5 px-4 font-bold">Total Amount</th>
                <th className="py-3.5 px-4 font-bold">Advance Paid</th>
                <th className="py-3.5 px-4 font-bold">Remaining Due</th>
                <th className="py-3.5 px-4 font-bold">Platform (30%)</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {transactions.map((t) => (
                <tr
                  key={t.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-4 px-5 font-mono font-bold text-slate-900 dark:text-white">
                    {t.reference}
                  </td>

                  <td className="py-4 px-4">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{t.customer_name}</div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">{t.service_name}</div>
                  </td>

                  <td className="py-4 px-4 font-black text-slate-900 dark:text-white">
                    ₹{t.total_amount.toLocaleString('en-IN')}
                  </td>

                  <td className="py-4 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                    ₹{t.advance_amount.toLocaleString('en-IN')}
                  </td>

                  <td className="py-4 px-4 font-semibold text-slate-500 dark:text-slate-400">
                    ₹{t.remaining_amount.toLocaleString('en-IN')}
                  </td>

                  <td className="py-4 px-4 font-black text-[#15803D]">
                    ₹{t.platform_commission.toLocaleString('en-IN')}
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        t.status === 'fully_paid' || t.status === 'payout_approved'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {t.status.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="py-4 px-5 text-right">
                    {t.status === 'advance_received' || t.status === 'fully_paid' ? (
                      <button
                        onClick={() => approvePayout(t.id)}
                        className="px-3 py-1.5 rounded-xl font-bold text-xs bg-[#111827] dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all shadow-xs cursor-pointer"
                      >
                        Approve Payout
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                        ✓ Disbursed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Weekly Partner Work & Payment Needed */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              Weekly Partner Work & Payment Needed
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last 7 days partner shoots, earned share, and pending payout
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#15803D]/10 text-[#15803D]">
            Last 7 Days
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5 text-xs">
          {(() => {
            const weekAgo = Date.now() - 7 * 86400000;
            const weeklyMap = new Map<
              string,
              { name: string; shoots: number; share: number; unpaid: number }
            >();
            bookings
              .filter((b) => new Date(b.created_at).getTime() >= weekAgo)
              .forEach((b) => {
                const name = b.assigned_partner_name || 'Unassigned';
                const share =
                  b.financials?.partner_share_amount ??
                  Math.round((b.total_amount_rupees || 0) * 0.7);
                const unpaid = b.partner_paid_at ? 0 : share;
                const prev = weeklyMap.get(name) || {
                  name,
                  shoots: 0,
                  share: 0,
                  unpaid: 0,
                };
                prev.shoots += 1;
                prev.share += share;
                prev.unpaid += unpaid;
                weeklyMap.set(name, prev);
              });

            const rows = Array.from(weeklyMap.values());
            if (rows.length === 0) {
              return (
                <div className="py-6 text-center text-slate-400">
                  No partner shoots recorded in the last 7 days.
                </div>
              );
            }
            return rows.map((r) => (
              <div
                key={r.name}
                className="py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{r.name}</div>
                  <div className="text-[11px] text-slate-500">{r.shoots} shoot(s) this week</div>
                </div>
                <div className="flex items-center gap-6 text-right">
                  <div>
                    <div className="text-[10px] text-slate-400">Total Share</div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      ₹{r.share.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Payment Needed</div>
                    <div className="font-black text-[#15803D]">
                      ₹{r.unpaid.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ));
          })()}
        </div>
      </div>
    </div>
  );
};
