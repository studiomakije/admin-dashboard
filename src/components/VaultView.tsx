import React from 'react';
import { FolderLock, ExternalLink, CheckCircle, ShieldCheck } from 'lucide-react';
import type { Booking } from '../types';

interface VaultViewProps {
  bookings: Booking[];
  onApproveDeliverables: (bookingId: string) => void;
}

export const VaultView: React.FC<VaultViewProps> = ({
  bookings,
  onApproveDeliverables,
}) => {
  const deliverables = bookings.filter(
    (b) => b.drive_link || b.status === 'completed' || b.status === 'in_progress'
  );

  return (
    <div className="space-y-4">
      <div className="p-4 bg-[#0D1B2A] border border-slate-800 rounded-2xl flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FolderLock className="w-4 h-4 text-emerald-400" />
            256-Bit Studio Escrow RAW Vault
          </h3>
          <p className="text-xs text-slate-400">
            Verify uploaded master RAW footage & Google Drive links before dispatching to client
          </p>
        </div>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" /> Client Encrypted
        </span>
      </div>

      <div className="bg-[#0D1B2A] border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800/80">
        {deliverables.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <FolderLock className="w-10 h-10 mx-auto mb-3 opacity-30 text-emerald-400" />
            <p className="text-sm font-semibold text-slate-400">No deliverables pending review.</p>
            <p className="text-xs mt-1">When partners upload event shoot data within 24 hours, they appear here.</p>
          </div>
        ) : (
          deliverables.map((b) => (
            <div key={b.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    {b.reference || `MKJ-${b.id.slice(0, 8).toUpperCase()}`}
                  </span>
                  <span className="text-xs text-slate-400">• {b.venue_name || 'Royal Mahal'}</span>
                </div>
                <p className="text-xs text-slate-300 font-medium mt-1">
                  Partner: <span className="text-emerald-400 font-semibold">{b.assigned_partner_name || 'Dinesh Kumar'}</span>
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <a
                    href={b.drive_link || 'https://drive.google.com'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-400 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Studio RAW Drive
                  </a>
                  <span className="text-[11px] text-slate-500">10-Day active link validity</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {b.deliverables_status === 'approved' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle className="w-4 h-4" /> Dispatched to Client
                  </span>
                ) : (
                  <button
                    onClick={() => onApproveDeliverables(b.id)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all flex items-center gap-1.5 shadow-sm shadow-emerald-500/20"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve & Release to Customer App
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
