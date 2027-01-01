import React from 'react';
import { BadgeDollarSign, Clock, Layers, Sparkles } from 'lucide-react';

export const PricingView: React.FC = () => {
  const addons = [
    { name: 'Videography Coverage', price: '₹6,000', icon: '🎥' },
    { name: 'Photography + Premium Album', price: '₹4,500', icon: '📖' },
    { name: 'Photography + Videography Combo', price: '₹9,500', icon: '🎬' },
    { name: 'Photo + Album + Video Luxury Trio', price: '₹13,500', icon: '👑' },
    { name: '4K Drone Aerial Coverage', price: '₹5,000', icon: '🚁' },
  ];

  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#0D1B2A] border border-slate-800 rounded-2xl flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BadgeDollarSign className="w-4 h-4 text-emerald-400" />
            Makije Studio Master Pricing Engine
          </h3>
          <p className="text-xs text-slate-400">
            Linear scheduled rate formulas and synchronized add-on catalog
          </p>
        </div>
      </div>

      {/* Hourly Formula Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-[#0D1B2A] border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            2-Hour Minimum Base
          </div>
          <p className="text-2xl font-black text-white">₹2,400</p>
          <p className="text-xs text-slate-400 mt-1">
            Mandatory base coverage for crew allocation & equipment deployment.
          </p>
        </div>

        <div className="p-5 bg-[#0D1B2A] border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Linear Minute Rate
          </div>
          <p className="text-2xl font-black text-emerald-400">₹21 <span className="text-xs font-normal text-slate-400">/ minute</span></p>
          <p className="text-xs text-slate-400 mt-1">
            Extra scheduled minutes billed accurately with zero hidden surge fees.
          </p>
        </div>

        <div className="p-5 bg-[#0D1B2A] border border-slate-800 rounded-2xl">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Overtime Protocol
          </div>
          <p className="text-2xl font-black text-white">₹21 <span className="text-xs font-normal text-slate-400">/ minute</span></p>
          <p className="text-xs text-slate-400 mt-1">
            Seamless event-day extension settled smoothly before RAW album release.
          </p>
        </div>
      </div>

      {/* Add-ons Catalog */}
      <div className="bg-[#0D1B2A] border border-slate-800 rounded-2xl p-5">
        <h4 className="text-sm font-bold text-white mb-4">Live Add-ons Catalog</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {addons.map((a, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{a.icon}</span>
                <span className="text-xs font-bold text-slate-200">{a.name}</span>
              </div>
              <span className="text-xs font-black text-emerald-400">{a.price}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

