import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Users,
  Search,
  Phone,
  Mail,
  Calendar,
  IndianRupee,
  ShieldBan,
  ShieldCheck,
  MoreHorizontal,
  MessageSquare,
  AlertCircle,
  ExternalLink,
  UserCheck,
} from 'lucide-react';
import type { Booking, Customer } from '../types';

interface CustomersViewProps {
  bookings?: Booking[];
}

export const CustomersView: React.FC<CustomersViewProps> = ({ bookings = [] }) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'blocked'>('all');
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [dbCustomers, setDbCustomers] = useState<any[]>([]);

  useEffect(() => {
    const fetchCustomers = async () => {
      const { data } = await supabase
        .from('customer_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setDbCustomers(data);
    };
    fetchCustomers();

    const ch = supabase
      .channel('admin-customers-stream')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'customer_profiles' },
        () => fetchCustomers()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const [, setMockCustomers] = useState<Customer[]>([
    {
      id: 'c-001',
      full_name: 'Arjun Kumar',
      email: 'arjun.k@gmail.com',
      phone: '+91 98401 23456',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      total_bookings: 4,
      total_spend_rupees: 42500,
      status: 'active',
      created_at: '2026-03-12',
      last_booking_date: 'Nov 02, 2026',
    },
    {
      id: 'c-002',
      full_name: 'Priya Nair',
      email: 'priya.nair@yahoo.com',
      phone: '+91 97890 12345',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
      total_bookings: 2,
      total_spend_rupees: 9500,
      status: 'active',
      created_at: '2026-05-18',
      last_booking_date: 'Nov 01, 2026',
    },
    {
      id: 'c-003',
      full_name: 'Sneha R',
      email: 'sneha.designs@gmail.com',
      phone: '+91 94433 88990',
      avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100',
      total_bookings: 3,
      total_spend_rupees: 18200,
      status: 'active',
      created_at: '2026-01-20',
      last_booking_date: 'Oct 31, 2026',
    },
    {
      id: 'c-004',
      full_name: 'Vijay S',
      email: 'vijay.enterprises@gmail.com',
      phone: '+91 98402 11223',
      avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100',
      total_bookings: 5,
      total_spend_rupees: 64000,
      status: 'active',
      created_at: '2025-11-10',
      last_booking_date: 'Oct 30, 2026',
    },
    {
      id: 'c-005',
      full_name: 'Karthik Raja',
      email: 'karthik.sp@gmail.com',
      phone: '+91 91234 56789',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100',
      total_bookings: 1,
      total_spend_rupees: 2400,
      status: 'blocked',
      created_at: '2026-08-04',
      last_booking_date: 'Sep 12, 2026',
    },
  ]);

  const customersMap = new Map<string, Customer>();
  dbCustomers.forEach((c) => {
    const key = c.phone || c.email || c.full_name || c.id;
    customersMap.set(key, {
      id: c.id,
      full_name: c.full_name || 'Customer',
      email: c.email || '',
      phone: c.phone || '',
      avatar_url: c.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      total_bookings: 0,
      total_spend_rupees: 0,
      status: blockedIds.includes(key) ? 'blocked' : 'active',
      created_at: c.created_at || new Date().toISOString(),
      last_booking_date: '—',
    });
  });

  bookings.forEach((b) => {
    const key = b.customer_phone || b.customer_name || b.id;
    const existing = customersMap.get(key);
    const bookingDate = new Date(b.created_at).toLocaleDateString('en-IN', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    if (existing) {
      existing.total_bookings += 1;
      existing.total_spend_rupees += b.total_amount_rupees || 0;
    } else {
      customersMap.set(key, {
        id: `c-${customersMap.size + 1}`,
        full_name: b.customer_name || 'Customer',
        email: '',
        phone: b.customer_phone || '',
        avatar_url: b.customer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
        total_bookings: 1,
        total_spend_rupees: b.total_amount_rupees || 0,
        status: blockedIds.includes(key) ? 'blocked' : 'active',
        created_at: b.created_at,
        last_booking_date: bookingDate,
      });
    }
  });

  const customers: Customer[] = Array.from(customersMap.values());

  const toggleBlock = (id: string) => {
    const target = customers.find((c) => c.id === id);
    if (!target) return;
    const key = target.phone || target.full_name;
    setBlockedIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <Users className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Customer Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Active Client CRM
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Client directories, lifetime photoshoot expenditures, and account moderation
            </p>
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email..."
              className="w-full bg-[#F8F9FA] dark:bg-[#1E222D] border border-slate-200 dark:border-white/10 rounded-2xl pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-[#15803D]"
            />
          </div>

          <div className="bg-[#F3F4F6] dark:bg-[#1E222D] p-1 rounded-full border border-slate-200/60 dark:border-white/10 flex items-center shrink-0">
            {(['all', 'active', 'blocked'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all cursor-pointer ${
                  filterStatus === s
                    ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-950 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Customer Table */}
      <div className="bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-[#1A1D27] border-b border-slate-100 dark:border-white/5 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5 font-bold">Customer</th>
                <th className="py-3.5 px-4 font-bold">Contact Info</th>
                <th className="py-3.5 px-4 font-bold">Shoots</th>
                <th className="py-3.5 px-4 font-bold">Total Spent</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold">Last Shoot</th>
                <th className="py-3.5 px-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.avatar_url}
                        alt={c.full_name}
                        className="w-10 h-10 rounded-2xl object-cover shrink-0 border border-white dark:border-[#141720] shadow-xs"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{c.full_name}</div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                          ID: {c.id.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">{c.phone}</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">{c.email}</div>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-black text-slate-900 dark:text-white">
                    {c.total_bookings}
                  </td>

                  <td className="py-4 px-4 font-black text-slate-900 dark:text-white">
                    ₹{c.total_spend_rupees.toLocaleString('en-IN')}
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        c.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-xs">
                    {c.last_booking_date || 'N/A'}
                  </td>

                  <td className="py-4 px-5 text-right">
                    <button
                      onClick={() => toggleBlock(c.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                        c.status === 'active'
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-100'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {c.status === 'active' ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
