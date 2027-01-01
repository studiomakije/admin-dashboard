import React, { useState } from 'react';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Clock,
  Star,
  ChevronRight,
  UserCheck,
  CheckCircle2,
  XCircle,
  Camera,
  IndianRupee,
  Navigation,
} from 'lucide-react';
import type { Booking, BookingStatus } from '../types';

interface BookingsViewProps {
  bookings: Booking[];
  onOpenBooking?: (booking: Booking) => void;
  onUpdateStatus?: (bookingId: string, status: BookingStatus) => void;
  onSelectBookingForCrew?: (booking: Booking) => void;
  onTrackCrew?: (booking: Booking) => void;
}

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  onOpenBooking,
  onUpdateStatus,
  onSelectBookingForCrew,
  onTrackCrew,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'assigned'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  // Rich sample bookings matching Screenshot 2
  const displayBookings: Booking[] = [
    {
      id: 'bk-1024',
      reference: 'BK1024',
      created_at: new Date().toISOString(),
      status: 'confirmed',
      category_name: 'Wedding Photography',
      service_name: 'Traditional & Candid Full Day Coverage',
      venue_name: 'Mayor Ramanathan Chettiar Hall',
      venue_city: 'Chennai',
      start_time: '2026-11-02T10:00:00Z',
      duration_minutes: 480,
      total_amount_rupees: 18500,
      advance_paid_rupees: 5550,
      customer_name: 'Arjun Kumar',
      customer_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
      customer_rating: 4.8,
      assigned_partner_id: 'p-001',
      assigned_partner_name: 'Rohit Sharma',
      image_url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'bk-1023',
      reference: 'BK1023',
      created_at: new Date(Date.now() - 3600000).toISOString(),
      status: 'pending',
      category_name: 'Birthday Photography',
      service_name: 'Kids 1st Birthday & Cake Smash',
      venue_name: 'The Crown Banquet',
      venue_city: 'Chennai',
      start_time: '2026-11-01T19:00:00Z',
      duration_minutes: 180,
      total_amount_rupees: 4500,
      advance_paid_rupees: 1500,
      customer_name: 'Priya Nair',
      customer_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
      customer_rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'bk-1022',
      reference: 'BK1022',
      created_at: new Date(Date.now() - 7200000).toISOString(),
      status: 'assigned',
      category_name: 'Baby Shower Shoot',
      service_name: 'Traditional Valaikaappu & Portraits',
      venue_name: 'Heritage Residency',
      venue_city: 'Madurai',
      start_time: '2026-10-31T17:00:00Z',
      duration_minutes: 240,
      total_amount_rupees: 6200,
      advance_paid_rupees: 2000,
      customer_name: 'Sneha R',
      customer_avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80',
      customer_rating: 4.9,
      assigned_partner_id: 'p-002',
      assigned_partner_name: 'Karthik V',
      image_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'bk-1021',
      reference: 'BK1021',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      status: 'in_progress',
      category_name: 'Couple Photoshoot',
      service_name: 'Outdoor Sunset Candid Pre-Wedding',
      venue_name: 'Siruvani Foothills',
      venue_city: 'Coimbatore',
      start_time: '2026-10-30T11:00:00Z',
      duration_minutes: 180,
      total_amount_rupees: 5800,
      advance_paid_rupees: 1800,
      customer_name: 'Vijay S',
      customer_avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80',
      customer_rating: 4.85,
      assigned_partner_id: 'p-003',
      assigned_partner_name: 'Dinesh Kumar',
      image_url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=400&auto=format&fit=crop&q=80',
    },
    ...(bookings.length > 0 ? bookings : []),
  ];

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'pending' && b.status === 'pending') ||
      (activeFilter === 'confirmed' && b.status === 'confirmed') ||
      (activeFilter === 'completed' && b.status === 'completed') ||
      (activeFilter === 'assigned' && b.status === 'assigned');

    const matchesSearch =
      (b.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      (b.category_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      (b.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    const matchesCity =
      selectedCity === 'All' || b.venue_city?.toLowerCase() === selectedCity.toLowerCase();

    return matchesFilter && matchesSearch && matchesCity;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
            Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200">
            Pending
          </span>
        );
      case 'assigned':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
            Assigned
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-600 border border-purple-200">
            In Progress
          </span>
        );
      case 'completed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Completed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 1. Header with Filters matching Screenshot 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Bookings</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitor, assign crew, and manage client photography sessions
          </p>
        </div>

        {/* Filter Search Input */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference, customer..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 shadow-xs"
            />
          </div>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden shadow-xs cursor-pointer"
          >
            <option value="All">All Cities</option>
            <option value="Chennai">Chennai</option>
            <option value="Madurai">Madurai</option>
            <option value="Coimbatore">Coimbatore</option>
          </select>
        </div>
      </div>

      {/* 2. Filter Pills Row matching Screenshot 2: All (248), Pending (42), Confirmed (98), Completed (76) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          All ({bookings.length})
        </button>
        <button
          onClick={() => setActiveFilter('pending')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFilter === 'pending'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Pending ({bookings.filter((b) => b.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveFilter('confirmed')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFilter === 'confirmed'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Confirmed ({bookings.filter((b) => b.status === 'confirmed').length})
        </button>
        <button
          onClick={() => setActiveFilter('assigned')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFilter === 'assigned'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Assigned ({bookings.filter((b) => b.status === 'assigned').length})
        </button>
        <button
          onClick={() => setActiveFilter('completed')}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeFilter === 'completed'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Completed ({bookings.filter((b) => b.status === 'completed').length})
        </button>
      </div>

      {/* 3. Bookings Cards Grid matching Screenshot 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBookings.map((b) => (
          <div
            key={b.id}
            className="p-4 sm:p-5 bg-white border border-slate-200/80 rounded-3xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-3.5"
          >
            {/* Top Row: Thumbnail + Details */}
            <div className="flex items-start gap-3.5">
              {/* Event Image Thumbnail */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100 shadow-xs">
                <img
                  src={
                    b.image_url ||
                    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&auto=format&fit=crop&q=80'
                  }
                  alt={b.category_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Event Metadata */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      #{b.reference || b.id.slice(0, 6).toUpperCase()}
                    </span>
                    {getStatusBadge(b.status)}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 truncate mt-0.5">
                  {b.category_name}
                </h3>

                <div className="mt-1 space-y-1 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {b.start_time
                        ? new Date(b.start_time).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }) +
                          ' • ' +
                          new Date(b.start_time).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Scheduled Date'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{b.venue_city || 'Madurai'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Customer Info + Action Button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={
                    b.customer_avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                  }
                  alt={b.customer_name}
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-bold text-slate-800 truncate">
                    {b.customer_name}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-500 font-bold text-[11px] shrink-0">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{b.customer_rating || 4.8}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Live Crew Location Tracking button for active / assigned events */}
                {b.assigned_partner_id && onTrackCrew && (
                  <button
                    onClick={() => onTrackCrew(b)}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/30 hover:bg-[#15803D] hover:text-white transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                    title="Track Photographer Live Location on Event Day"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Track Crew</span>
                  </button>
                )}

                {b.status === 'pending' && onSelectBookingForCrew && (
                  <button
                    onClick={() => onSelectBookingForCrew(b)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Assign Crew</span>
                  </button>
                )}

                <button
                  onClick={() => onOpenBooking && onOpenBooking(b)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-indigo-200 text-indigo-600 hover:bg-indigo-50 transition-colors shadow-xs cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
