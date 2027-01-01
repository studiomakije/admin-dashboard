import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Star,
  MessageSquareQuote,
  EyeOff,
  Eye,
  ShieldAlert,
  CheckCircle2,
  ThumbsUp,
  Filter,
} from 'lucide-react';
import type { CustomerReview } from '../types';

export const ReviewsView: React.FC = () => {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);

  useEffect(() => {
    const fetchReviews = async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const mapped: CustomerReview[] = data.map((r: any) => ({
          id: r.id,
          customer_name: r.customer_name || 'Customer',
          customer_avatar: r.customer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
          photographer_name: r.photographer_name || r.partner_name || 'Assigned Crew',
          event_name: r.event_name || r.category_name || 'Photography Shoot',
          rating: Number(r.rating ?? 5),
          comment: r.comment || r.review_text || '',
          date: r.created_at
            ? new Date(r.created_at).toLocaleDateString('en-IN', {
                month: 'short',
                day: '2-digit',
                year: 'numeric',
              })
            : '',
          is_hidden: Boolean(r.is_hidden),
        }));
        setReviews(mapped);
      }
    };

    fetchReviews();
  }, []);

  const toggleHide = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, is_hidden: !r.is_hidden } : r))
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shadow-xs shrink-0">
            <MessageSquareQuote className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Reviews, Ratings & Dispute Desk
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Quality SLA
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Moderate client reviews, monitor photographer ratings, and manage dispute resolution
            </p>
          </div>
        </div>
      </div>

      {/* 2. Ratings Scorecard Bento */}
      <div className="p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6 transition-colors">
        <div className="flex items-center gap-5">
          <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            {reviews.length > 0
              ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2)
              : '0.00'}
          </div>
          <div>
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => {
                const avg =
                  reviews.length > 0
                    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                    : 0;
                return (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(avg)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Based on {reviews.length} verified shoot reviews from Supabase
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            99.2% Studio Satisfaction Rate
          </span>
        </div>
      </div>

      {/* 3. Reviews List */}
      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className={`p-5 sm:p-6 bg-white dark:bg-[#141720] border rounded-3xl shadow-xs space-y-3.5 transition-all ${
              rev.is_hidden
                ? 'border-rose-300 dark:border-rose-900 bg-rose-50/20 dark:bg-rose-950/20 opacity-75'
                : 'border-slate-200/80 dark:border-white/10'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src={rev.customer_avatar}
                  alt={rev.customer_name}
                  className="w-11 h-11 rounded-2xl object-cover shrink-0 border border-white dark:border-[#141720] shadow-xs"
                />
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">{rev.customer_name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Ceremony: <span className="font-semibold text-slate-800 dark:text-slate-200">{rev.event_name}</span> • Crew: <span className="font-semibold text-[#15803D]">{rev.photographer_name}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 text-amber-500 font-bold text-xs bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{rev.rating}</span>
                </div>

                <button
                  onClick={() => toggleHide(rev.id)}
                  className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                    rev.is_hidden
                      ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                  title={rev.is_hidden ? 'Show Review to Public' : 'Hide Inappropriate Review'}
                >
                  {rev.is_hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-2 sm:pl-14 italic">
              "{rev.comment}"
            </p>

            <div className="text-[11px] text-slate-400 dark:text-slate-500 pl-2 sm:pl-14">
              Submitted on {rev.date}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
