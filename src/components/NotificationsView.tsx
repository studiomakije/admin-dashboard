import React, { useState } from 'react';
import {
  Bell,
  Send,
  Users,
  Camera,
  MessageSquare,
  CheckCircle2,
  Sparkles,
  Radio,
  Clock,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';

export const NotificationsView: React.FC = () => {
  const [recipient, setRecipient] = useState<'all' | 'customers' | 'photographers'>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const [broadcastHistory, setBroadcastHistory] = useState([
    {
      id: 'bc-1',
      title: 'Crew Auto-Assignment Confirmation',
      target: 'Photographers',
      deliveryRate: '99.4%',
      timestamp: '10 mins ago',
      readCount: 42,
    },
    {
      id: 'bc-2',
      title: 'Booking Advance Receipt Generated',
      target: 'Customers',
      deliveryRate: '100%',
      timestamp: '1 hour ago',
      readCount: 18,
    },
    {
      id: 'bc-3',
      title: 'Diwali Festive Photo Pack Live',
      target: 'Everyone',
      deliveryRate: '98.8%',
      timestamp: 'Yesterday',
      readCount: 1420,
    },
    {
      id: 'bc-4',
      title: 'Heavy Rain Alert - Outdoor Shoot Advisory',
      target: 'Photographers',
      deliveryRate: '100%',
      timestamp: '2 days ago',
      readCount: 64,
    },
  ]);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const newBroadcast = {
      id: `bc-${Date.now()}`,
      title: title.trim(),
      target: recipient === 'all' ? 'Everyone' : recipient === 'customers' ? 'Customers' : 'Photographers',
      deliveryRate: '100%',
      timestamp: 'Just now',
      readCount: 1,
    };

    setBroadcastHistory([newBroadcast, ...broadcastHistory]);
    setSentSuccess(true);
    setTitle('');
    setMessage('');
    setTimeout(() => setSentSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <Bell className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Notifications & Broadcast Center
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                FCM Realtime
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Send instant push notifications, event reminders, and announcements to customers and photographers
            </p>
          </div>
        </div>
      </div>

      {/* 2. Composer & Recent Broadcasts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Composer Card (7 cols) */}
        <div className="lg:col-span-7 p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-5 transition-colors">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <Send className="w-4 h-4 text-[#15803D]" />
            <span>Compose Broadcast Alert</span>
          </div>

          <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
            {/* Recipient Audience */}
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">Audience Target:</label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'all', label: 'Everyone', icon: Sparkles },
                  { id: 'customers', label: 'Customers', icon: Users },
                  { id: 'photographers', label: 'Photographers', icon: Camera },
                ].map((aud) => {
                  const Icon = aud.icon;
                  const isSelected = recipient === aud.id;
                  return (
                    <button
                      type="button"
                      key={aud.id}
                      onClick={() => setRecipient(aud.id as any)}
                      className={`p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#15803D] bg-orange-500/5 dark:bg-[#15803D]/10 text-slate-900 dark:text-white font-bold ring-1 ring-[#15803D]/30'
                          : 'border-slate-200/70 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50/50 dark:bg-[#1A1D27] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-[#15803D]' : 'text-slate-400'}`} />
                      <span>{aud.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notification Title */}
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Notification Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Wedding Season Booking Offer / Weather Update"
                className="w-full bg-slate-50 dark:bg-[#1A1D27] border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-[#15803D]"
              />
            </div>

            {/* Message Body */}
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">Notification Body</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here to be delivered via FCM Push notification and in-app sound chime..."
                className="w-full bg-slate-50 dark:bg-[#1A1D27] border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-[#15803D]"
              />
            </div>

            {sentSuccess && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Broadcast message dispatched to {recipient} successfully!</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#15803D] hover:bg-[#E04B28] text-white rounded-2xl font-bold text-xs shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Send className="w-4 h-4" />
              <span>Send Broadcast Push Notification</span>
            </button>
          </form>
        </div>

        {/* Right: Recent Broadcasts (5 cols) */}
        <div className="lg:col-span-5 p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#15803D]" />
              <span>Recent System Broadcasts</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-bold">Live History</span>
          </div>

          <div className="space-y-3 pt-1">
            {broadcastHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50/70 dark:bg-[#1A1D27] border border-slate-200/70 dark:border-white/5 space-y-2 hover:border-[#15803D]/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                    {item.deliveryRate}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">To: {item.target}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
