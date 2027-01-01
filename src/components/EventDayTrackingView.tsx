import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Clock,
  Phone,
  MessageCircle,
  AlertTriangle,
  CheckCircle2,
  Car,
  Compass,
  Battery,
  ShieldAlert,
  Play,
  Pause,
  Camera,
  Radio,
} from 'lucide-react';
import { OpenLayersMapView } from './OpenLayersMapView';
import type { Booking, CrewJourney } from '../types';

interface EventDayTrackingViewProps {
  bookings?: Booking[];
  initialBookingId?: string | null;
  onNavigateToBooking?: (bookingId: string) => void;
  onEmergencyReassign?: (journey: CrewJourney) => void;
}

const INITIAL_JOURNEYS: CrewJourney[] = [
  {
    id: 'j-001',
    booking_id: 'b0000001-1111-1111-1111-111111111111',
    booking_reference: 'BK1024',
    customer_name: 'Arjun Kumar',
    customer_phone: '+91 98401 23456',
    category_name: 'Wedding Photography',
    venue_name: 'Mayor Ramanathan Chettiar Hall, MRC Nagar',
    venue_city: 'Chennai',
    venue_latitude: 13.0185,
    venue_longitude: 80.2764,
    photographer_id: 'p-001',
    photographer_name: 'Rohit Sharma',
    photographer_phone: '+91 98401 99887',
    photographer_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120',
    photographer_gear: 'Sony A7 IV • 24-70mm f/2.8 GM II • Godox V1 Pro',
    status: 'active',
    started_at: '09:15 AM',
    battery_level: 86,
    location: {
      journey_id: 'j-001',
      latitude: 13.032,
      longitude: 80.258,
      accuracy: 4.2,
      heading: 135,
      speed: 38,
      eta_minutes: 12,
      distance_km: 3.4,
      is_nearby: false,
      captured_at: new Date().toISOString(),
    },
    incidents: [],
  },
  {
    id: 'j-002',
    booking_id: 'b0000002-2222-2222-2222-222222222222',
    booking_reference: 'BK1023',
    customer_name: 'Priya Nair',
    customer_phone: '+91 97890 12345',
    category_name: 'Birthday Photography',
    venue_name: 'The Crown Banquet, Alwarpet',
    venue_city: 'Chennai',
    venue_latitude: 13.0368,
    venue_longitude: 80.2528,
    photographer_id: 'p-002',
    photographer_name: 'Dinesh Kumar',
    photographer_phone: '+91 84386 34334',
    photographer_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120',
    photographer_gear: 'Canon R6 Mark II • RF 85mm f/1.4 • Dual Slots',
    status: 'nearby',
    started_at: '06:05 PM',
    battery_level: 94,
    location: {
      journey_id: 'j-002',
      latitude: 13.038,
      longitude: 80.254,
      accuracy: 3.5,
      heading: 210,
      speed: 18,
      eta_minutes: 3,
      distance_km: 0.4,
      is_nearby: true,
      captured_at: new Date().toISOString(),
    },
    incidents: [],
  },
  {
    id: 'j-003',
    booking_id: 'b0000003-3333-3333-3333-333333333333',
    booking_reference: 'BK1022',
    customer_name: 'Sneha R',
    customer_phone: '+91 94441 55667',
    category_name: 'Baby Shower Shoot',
    venue_name: 'Heritage Residency, KK Nagar',
    venue_city: 'Madurai',
    venue_latitude: 9.9252,
    venue_longitude: 78.1198,
    photographer_id: 'p-003',
    photographer_name: 'Suresh Varma',
    photographer_phone: '+91 97890 87654',
    photographer_avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120',
    photographer_gear: 'Nikon Z6 II • 50mm f/1.8 S • Godox TT685',
    status: 'arrived',
    started_at: '08:30 AM',
    arrived_at: '09:22 AM',
    battery_level: 91,
    location: {
      journey_id: 'j-003',
      latitude: 9.9252,
      longitude: 78.1198,
      accuracy: 2.1,
      heading: 0,
      speed: 0,
      eta_minutes: 0,
      distance_km: 0.0,
      is_nearby: true,
      captured_at: new Date().toISOString(),
    },
    incidents: [],
  },
  {
    id: 'j-004',
    booking_id: 'b0000004-4444-4444-4444-444444444444',
    booking_reference: 'BK1021',
    customer_name: 'Vijay S',
    customer_phone: '+91 99944 33221',
    category_name: 'Couple Photoshoot',
    venue_name: 'Race Course Promenade, Gopalapuram',
    venue_city: 'Coimbatore',
    venue_latitude: 11.0084,
    venue_longitude: 76.9736,
    photographer_id: 'p-004',
    photographer_name: 'Manoj Krishna',
    photographer_phone: '+91 94421 98765',
    photographer_avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120',
    photographer_gear: 'Canon R5 • RF 50mm f/1.2 • DJI RS3 Pro',
    status: 'active',
    started_at: '10:00 AM',
    battery_level: 68,
    location: {
      journey_id: 'j-004',
      latitude: 11.025,
      longitude: 76.955,
      accuracy: 6.0,
      heading: 160,
      speed: 42,
      eta_minutes: 21,
      distance_km: 6.8,
      is_nearby: false,
      captured_at: new Date().toISOString(),
    },
    incidents: [
      {
        id: 'inc-1',
        journey_id: 'j-004',
        type: 'route_deviation',
        safe_message: 'Photographer took bypass road due to morning city marathon traffic.',
        occurred_at: '10:14 AM',
      },
    ],
  },
];

export const EventDayTrackingView: React.FC<EventDayTrackingViewProps> = ({
  bookings = [],
  initialBookingId,
  onNavigateToBooking,
  onEmergencyReassign,
}) => {
  const liveJourneys: CrewJourney[] = bookings
    .filter((b) => ['assigned', 'confirmed', 'en_route', 'in_progress'].includes(b.status))
    .map((b) => ({
      id: b.id,
      booking_id: b.id,
      booking_reference: b.reference || b.id.slice(0, 6).toUpperCase(),
      customer_name: b.customer_name || 'Customer',
      customer_phone: b.customer_phone || '',
      category_name: b.category_name || 'Photography Shoot',
      venue_name: b.venue_name || 'Event Venue',
      venue_city: b.venue_city || 'Madurai',
      venue_latitude: 9.9252,
      venue_longitude: 78.1198,
      photographer_id: b.assigned_partner_id || '',
      photographer_name: b.assigned_partner_name || 'Assigned Crew',
      photographer_phone: '',
      photographer_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120',
      photographer_gear: 'Verified Pro Kit',
      status: b.status === 'in_progress' ? 'arrived' : 'active',
      started_at: new Date(b.start_time || b.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      battery_level: 90,
      location: {
        journey_id: b.id,
        latitude: 9.9312,
        longitude: 78.1258,
        accuracy: 5,
        heading: 120,
        speed: 30,
        eta_minutes: 10,
        distance_km: 2.5,
        is_nearby: b.status === 'in_progress',
        captured_at: new Date().toISOString(),
      },
      incidents: [],
    }));

  const [journeys, setJourneys] = useState<CrewJourney[]>(liveJourneys);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(
    initialBookingId || liveJourneys[0]?.id || ''
  );

  useEffect(() => {
    setJourneys(liveJourneys);
    if (!selectedJourneyId && liveJourneys.length > 0) {
      setSelectedJourneyId(initialBookingId || liveJourneys[0].id);
    }
  }, [bookings]);

  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Selected journey object
  const currentJourney =
    journeys.find((j) => j.id === selectedJourneyId) || journeys[0];

  // Simulation timer: Advances active photographer towards venue
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setJourneys((prev) =>
        prev.map((j) => {
          if (j.status === 'arrived' || j.status === 'completed') return j;

          // Progress remaining distance and eta
          const nextDist = Math.max(0, Number((j.location.distance_km - 0.15).toFixed(2)));
          const nextEta = Math.max(0, Math.ceil(nextDist * 3));
          const isNearby = nextDist <= 0.5;
          const isArrived = nextDist <= 0.05;

          const updatedStatus = isArrived ? 'arrived' : isNearby ? 'nearby' : 'active';

          return {
            ...j,
            status: updatedStatus,
            arrived_at: isArrived && !j.arrived_at ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : j.arrived_at,
            location: {
              ...j.location,
              distance_km: nextDist,
              eta_minutes: nextEta,
              is_nearby: isNearby,
              speed: isArrived ? 0 : Math.floor(25 + Math.random() * 15),
              captured_at: new Date().toISOString(),
            },
          };
        })
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [isSimulating]);

  if (!currentJourney) {
    return (
      <div className="p-10 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl text-center space-y-2">
        <Radio className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="text-base font-black text-slate-900 dark:text-white">
          No Active Crew Dispatches
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Live GPS tracking will appear here as soon as a booking is assigned or en route.
        </p>
      </div>
    );
  }

  // Handle Mark Arrived override
  const handleMarkArrived = (journeyId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setJourneys((prev) =>
      prev.map((j) =>
        j.id === journeyId
          ? {
              ...j,
              status: 'arrived',
              arrived_at: timeNow,
              location: {
                ...j.location,
                distance_km: 0,
                eta_minutes: 0,
                speed: 0,
                is_nearby: true,
              },
            }
          : j
      )
    );
    setActionNotice(`Crew marked as ARRIVED at ${timeNow}`);
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Filter journeys by city
  const filteredJourneys = journeys.filter((j) => {
    if (selectedCity === 'All') return true;
    return j.venue_city.toLowerCase() === selectedCity.toLowerCase();
  });

  // Calculate progress percent from initial 6km to 0km
  const getProgressPercent = (distKm: number) => {
    const raw = ((6.0 - Math.min(6.0, distKm)) / 6.0) * 100;
    return Math.min(100, Math.max(5, Math.round(raw)));
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header Banner with Live Stats & Controls */}
      <div className="p-5 sm:p-6 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#15803D] text-white flex items-center justify-center shadow-md shadow-orange-500/20 font-black shrink-0">
                <Navigation className="w-5 h-5 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    Event-Day Crew Location Radar
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    LIVE GPS DISPATCH
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Real-time satellite GPS tracking of studio photographers en route to event venues today
                </p>
              </div>
            </div>
          </div>

          {/* Quick Filter & Simulation Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* City Selector Pills */}
            <div className="bg-[#F3F4F6] dark:bg-[#1E222D] p-1 rounded-full border border-slate-200/60 dark:border-white/10 flex items-center text-xs font-bold">
              {['All', 'Chennai', 'Madurai', 'Coimbatore'].map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    selectedCity === city
                      ? 'bg-[#111827] text-white dark:bg-white dark:text-slate-900 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>

            {/* Simulation Motion Toggle */}
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                isSimulating
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
              }`}
              title="Toggle live telemetry simulation for testing"
            >
              {isSimulating ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Simulation Active
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Resume Motion
                </>
              )}
            </button>
          </div>
        </div>

        {/* Action confirmation alert if any */}
        {actionNotice && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}
      </div>

      {/* 2. Main Flight Deck: Map Canvas (Left 7 cols) & Live Telemetry (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Radar Map Visualizer (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="relative h-[480px] sm:h-[540px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-slate-950 shadow-md">
            {/* Real Interactive OpenLayers (OpenStreetMap) Canvas */}
            <OpenLayersMapView
              venueLat={currentJourney.venue_latitude}
              venueLon={currentJourney.venue_longitude}
              venueName={currentJourney.venue_name}
              venueCity={currentJourney.venue_city}
              crewLat={currentJourney.location.latitude}
              crewLon={currentJourney.location.longitude}
              crewName={currentJourney.photographer_name}
              crewHeading={currentJourney.location.heading}
              crewSpeed={currentJourney.location.speed}
              status={currentJourney.status}
              isNearby={currentJourney.location.is_nearby}
            />

            {/* Map Bottom Floating Status Bar */}
            <div className="absolute bottom-4 left-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#15803D]/20 border border-[#15803D]/30 flex items-center justify-center text-[#15803D]">
                  <Car className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{currentJourney.photographer_name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {currentJourney.booking_reference}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {currentJourney.status === 'arrived'
                      ? `Arrived at Venue (${currentJourney.arrived_at || 'Checked In'})`
                      : currentJourney.location.is_nearby
                      ? 'Approaching Venue Entrance (< 500m)'
                      : `En Route via Main Arterial Road`}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full sm:w-48 bg-slate-800 rounded-full h-2.5 overflow-hidden border border-white/10">
                <div
                  className="bg-gradient-to-r from-[#15803D] to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${getProgressPercent(currentJourney.location.distance_km)}%`,
                  }}
                />
              </div>

              <div className="text-right">
                <div className="text-xs font-black text-emerald-400">
                  {currentJourney.status === 'arrived' ? 'ON SITE' : `${currentJourney.location.eta_minutes} MINS ETA`}
                </div>
                <div className="text-[10px] text-slate-400">
                  {currentJourney.location.distance_km} km remaining
                </div>
              </div>
            </div>
          </div>

          {/* Incidents Warning Alert if Present */}
          {currentJourney.incidents && currentJourney.incidents.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <div className="font-bold flex items-center gap-2">
                  <span>Active En-Route Incident Flag</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/20 font-mono">
                    {currentJourney.incidents[0].type.toUpperCase().replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-1 font-medium">{currentJourney.incidents[0].safe_message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Telemetry Flight Deck & Action Controls (5 Columns) */}
        <div className="lg:col-span-5 space-y-4">
          {/* 1. Telemetry HUD Bento Grid */}
          <div className="p-5 bg-white dark:bg-[#141720] border border-slate-200/80 dark:border-white/10 rounded-3xl shadow-xs transition-colors space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
              <span className="text-xs font-black tracking-wider uppercase text-slate-400 dark:text-slate-500">
                Live Telemetry Deck
              </span>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> 5G GPS Lock
              </span>
            </div>

            {/* 4 Metrics Matrix */}
            <div className="grid grid-cols-2 gap-3">
              {/* ETA */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Estimated Arrival</span>
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {currentJourney.status === 'arrived' ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Arrived</span>
                  ) : (
                    `${currentJourney.location.eta_minutes} mins`
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {currentJourney.status === 'arrived'
                    ? `Checked-in at venue`
                    : `Est. ${new Date(Date.now() + currentJourney.location.eta_minutes * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                </div>
              </div>

              {/* Distance */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Compass className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Remaining Distance</span>
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {currentJourney.location.distance_km} km
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  To venue entrance
                </div>
              </div>

              {/* Speed */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Car className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Transit Speed</span>
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {currentJourney.location.speed} km/h
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Heading {currentJourney.location.heading}° SE
                </div>
              </div>

              {/* Device Battery & Accuracy */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] dark:bg-[#1A1D27] border border-slate-200/60 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Battery className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Device Battery</span>
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  {currentJourney.battery_level}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  GPS ±{currentJourney.location.accuracy}m
                </div>
              </div>
            </div>

            {/* Photographer Dossier Card */}
            <div className="p-4 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/70 dark:bg-[#1E222D]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={currentJourney.photographer_avatar}
                    alt={currentJourney.photographer_name}
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-white dark:border-[#141720] shadow-xs"
                  />
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      {currentJourney.photographer_name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {currentJourney.photographer_phone}
                    </p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  currentJourney.status === 'arrived'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : currentJourney.status === 'nearby'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                }`}>
                  {currentJourney.status === 'arrived'
                    ? '✓ At Venue'
                    : currentJourney.status === 'nearby'
                    ? '⚡ Approaching'
                    : '🚗 On The Way'}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Camera className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span className="truncate">{currentJourney.photographer_gear}</span>
              </div>
            </div>

            {/* Client & Booking Detail */}
            <div className="p-4 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-[#1E222D]/60 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Customer:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {currentJourney.customer_name} ({currentJourney.customer_phone})
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Ceremony:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {currentJourney.category_name}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Venue:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[220px]">
                  {currentJourney.venue_name}
                </span>
              </div>
              {onNavigateToBooking && (
                <div className="pt-1 text-right">
                  <button
                    onClick={() => onNavigateToBooking(currentJourney.booking_id)}
                    className="text-[11px] font-bold text-[#15803D] hover:underline cursor-pointer"
                  >
                    View Booking #{currentJourney.booking_reference} →
                  </button>
                </div>
              )}
            </div>

            {/* Direct Admin Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <a
                href={`tel:${currentJourney.photographer_phone}`}
                className="py-2.5 px-3 rounded-2xl font-bold text-xs bg-[#111827] text-white dark:bg-white dark:text-slate-900 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-[#15803D]" /> Call Photographer
              </a>

              <a
                href={`https://wa.me/${currentJourney.photographer_phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-2xl font-bold text-xs bg-emerald-600 text-white flex items-center justify-center gap-2 hover:bg-emerald-500 transition-colors shadow-xs cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Dispatch
              </a>

              {currentJourney.status !== 'arrived' && (
                <button
                  onClick={() => handleMarkArrived(currentJourney.id)}
                  className="col-span-2 py-2.5 px-3 rounded-2xl font-bold text-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-2 hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Admin Override: Confirm Arrival at Venue
                </button>
              )}

              {onEmergencyReassign && (
                <button
                  onClick={() => onEmergencyReassign(currentJourney)}
                  className="col-span-2 py-2 px-3 rounded-2xl font-bold text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center gap-2 hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Emergency SOS: Trigger Backup Crew Reassignment
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Event-Day Journeys List (Selectable Cards for today's shoots) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            Today's Scheduled Shoots & En-Route Crews ({filteredJourneys.length})
          </h2>
          <span className="text-xs text-slate-500">
            Click any shoot to focus telemetry & route
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredJourneys.map((j) => {
            const isSelected = j.id === currentJourney.id;
            return (
              <div
                key={j.id}
                onClick={() => setSelectedJourneyId(j.id)}
                className={`p-4 rounded-3xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-[#1E222D] border-[#15803D] shadow-md shadow-orange-500/10 ring-2 ring-[#15803D]/20'
                    : 'bg-white dark:bg-[#141720] border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400">
                    #{j.booking_reference}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      j.status === 'arrived'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : j.status === 'nearby'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {j.status === 'arrived' ? 'Arrived' : j.status === 'nearby' ? '< 500m' : 'En Route'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5 truncate">
                  {j.category_name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {j.venue_name}
                </p>

                {/* Photographer Mini Pill */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={j.photographer_avatar}
                      alt={j.photographer_name}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {j.photographer_name}
                    </span>
                  </div>

                  <span className="text-xs font-black text-[#15803D] shrink-0">
                    {j.status === 'arrived' ? '✓' : `${j.location.eta_minutes}m`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

