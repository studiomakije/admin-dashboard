import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';
import type { 
  Booking, 
  BookingStatus, 
  Partner, 
  PartnerApplication, 
  AdminNotification, 
  GeneratedCredentials 
} from './types';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileNav } from './components/MobileNav';
import { OverviewView } from './components/OverviewView';
import { BookingsView } from './components/BookingsView';
import { ShootsView } from './components/ShootsView';
import { CustomersView } from './components/CustomersView';
import { CrewView } from './components/CrewView';
import { AutoAssignmentView } from './components/AutoAssignmentView';
import { FinanceView } from './components/FinanceView';
import { NotificationsView } from './components/NotificationsView';
import { CategoriesView } from './components/CategoriesView';
import { ReviewsView } from './components/ReviewsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { VaultView } from './components/VaultView';
import { EventDayTrackingView } from './components/EventDayTrackingView';
import { AssignCrewModal } from './components/AssignCrewModal';
import { PartnerKycModal } from './components/PartnerKycModal';
import { CheckCircle2, Sparkles, X } from 'lucide-react';

const EMPTY_PARTNERS: Partner[] = [];
const EMPTY_APPLICATIONS: PartnerApplication[] = [];

export function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState<string>('Last 30 Days');

  // Dark / Light Theme Mode State (Matching Sun/Moon Toggle in Reference Screenshot)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('makije_theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('makije_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('makije_theme', 'light');
    }
  }, [isDarkMode]);

  const [session, setSession] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [partners, setPartners] = useState<Partner[]>(EMPTY_PARTNERS);
  const [applications, setApplications] = useState<PartnerApplication[]>(EMPTY_APPLICATIONS);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [activeToast, setActiveToast] = useState<AdminNotification | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedBookingForCrew, setSelectedBookingForCrew] = useState<Booking | null>(null);
  const [selectedBookingForTracking, setSelectedBookingForTracking] = useState<string | null>(null);
  const [selectedAppForKyc, setSelectedAppForKyc] = useState<PartnerApplication | null>(null);

  // Studio notification chime audio
  const playAlertSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.12); // G5
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Audio autoplay policy fallback
    }
  }, [soundEnabled]);

  // Automatic Crew Assignment Engine
  const autoAssignBooking = useCallback(
    async (rawBooking: Booking) => {
      if (rawBooking.assigned_partner_id && rawBooking.status !== 'pending') {
        return rawBooking;
      }

      const eligiblePartner = partners.find((p) => p.status === 'verified');
      if (!eligiblePartner) {
        return rawBooking;
      }

      const assignedBooking: Booking = {
        ...rawBooking,
        status: 'assigned',
        assigned_partner_id: eligiblePartner.id,
        assigned_partner_name: eligiblePartner.full_name,
      };

      const newNotif: AdminNotification = {
        id: `notif-${Date.now()}`,
        title: 'Crew Auto-Assigned',
        message: `${eligiblePartner.full_name} auto-assigned for ${
          rawBooking.category_name || 'Photography'
        } at ${rawBooking.venue_name || 'Venue'} (${
          rawBooking.reference || rawBooking.id.slice(0, 6).toUpperCase()
        })`,
        timestamp: 'Just now',
        read: false,
        booking_id: rawBooking.id,
        type: 'auto_assigned',
      };

      setNotifications((prev) => [newNotif, ...prev]);
      setActiveToast(newNotif);
      playAlertSound();

      setTimeout(() => {
        setActiveToast(null);
      }, 6000);

      try {
        await supabase
          .from('bookings')
          .update({
            status: 'assigned',
            assigned_partner_id: eligiblePartner.id,
            assigned_partner_name: eligiblePartner.full_name,
          })
          .eq('id', rawBooking.id);
      } catch (err) {
        console.warn('[Admin Web] Auto-assign sync note:', err);
      }

      return assignedBooking;
    },
    [partners, playAlertSound]
  );

  // Robust Booking normalizer supporting both Flutter Mobile and Admin schemas
  const normalizeBooking = useCallback((raw: any): Booking => {
    const venueName = typeof raw.venue === 'object' && raw.venue?.name
      ? raw.venue.name
      : (raw.venue_name || 'Mayor Ramanathan Chettiar Hall');
    const venueCity = typeof raw.venue === 'object' && raw.venue?.city
      ? raw.venue.city
      : (raw.venue_city || 'Madurai');

    return {
      id: raw.id,
      reference: raw.reference || raw.booking_number || `BK${raw.id.slice(0, 4).toUpperCase()}`,
      created_at: raw.created_at || new Date().toISOString(),
      status: raw.status || 'pending',
      category_name: raw.category_name || raw.package_category || raw.event_type || 'Wedding Photography',
      service_name: raw.service_name || raw.package_name || 'Traditional & Candid Full Day Coverage',
      venue_name: venueName,
      venue_city: venueCity,
      start_time: raw.start_time || raw.event_start_at || raw.event_date || new Date().toISOString(),
      end_time: raw.end_time || raw.event_end_at,
      duration_minutes: raw.duration_minutes || (raw.duration_hours ? raw.duration_hours * 60 : 480),
      total_amount_rupees: Number(
        raw.total_amount_rupees ?? raw.total_amount ?? raw.total_price ?? raw.final_amount ?? 0
      ),
      advance_paid_rupees: Number(
        raw.advance_paid_rupees ?? raw.advance_amount ?? raw.paid_amount ?? 0
      ),
      customer_name:
        raw.customer_profiles?.full_name ||
        raw.customer_name ||
        raw.client_name ||
        'Customer',
      customer_phone:
        raw.customer_profiles?.phone ||
        raw.customer_phone ||
        raw.client_phone ||
        '',
      financials: Array.isArray(raw.booking_financials)
        ? raw.booking_financials[0]
        : raw.booking_financials || undefined,
      customer_avatar: raw.customer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      customer_rating: raw.customer_rating || 4.8,
      assigned_partner_id: raw.assigned_partner_id || raw.photographer_id,
      assigned_partner_name: raw.assigned_partner_name || raw.photographer_name,
      image_url: raw.image_url || 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400',
      deliverables_status: raw.deliverables_status || 'pending',
      partner_paid_at: raw.partner_paid_at || null,
      partner_paid_by: raw.partner_paid_by || null,
      refunded_at: raw.refunded_at || null,
      refunded_by: raw.refunded_by || null,
      completed_at: raw.completed_at || null,
      completed_by: raw.completed_by || null,
    };
  }, []);

  // Fetch bookings from Supabase
  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, customer_profiles(full_name, phone, email), booking_financials(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Admin Web] partner_applications fetch error:', error);
      }
      if (!error && data) {
        const processedBookings = await Promise.all(
          data.map(async (raw) => {
            const b = normalizeBooking(raw);
            if (b.status === 'pending' && !b.assigned_partner_name) {
              return await autoAssignBooking(b);
            }
            return b;
          })
        );
        setBookings(processedBookings);
      }
    } catch (e) {
      console.warn('[Admin Web] Supabase fetch fallback to active local data:', e);
    } finally {
      setIsLoading(false);
    }
  }, [autoAssignBooking, normalizeBooking]);

  // Fetch partners from Supabase
  const fetchPartners = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('partner_profiles')
        .select('*');

      if (error) {
        console.error('[Admin Web] partner_applications fetch error:', error);
      }
      if (!error && data) {
        const formatted: Partner[] = data
          .filter(
            (p) =>
              p.employee_id !== 'PH-001' &&
              p.employee_id !== 'MKJ-PARTNER-1042'
          )
          .map((p) => ({
          id: p.id,
          employee_id: p.employee_id,
          full_name: p.full_name,
          phone: p.phone,
          email: p.email,
          status: p.approval_status === 'approved' ? 'verified' : 'pending_kyc',
          tier: p.specialization || 'Studio Creative Partner',
          camera_gear: p.bio || 'Verified Pro Kit',
          rating: 4.9,
          completed_shoots: 15,
          service_area: p.service_area,
          specialization: p.specialization,
          experience_years: p.experience_years,
          bank_account_name: p.bank_account_name || p.account_holder_name,
          bank_account_number: p.bank_account_number || p.account_number,
          ifsc_code: p.ifsc_code,
          upi_id: p.upi_id,
        }));
        setPartners(formatted);
      }
    } catch (e) {
      console.warn('[Admin Web] Supabase partners fetch note:', e);
    }
  }, []);

  // Fetch partner applications from Supabase
  const fetchApplications = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('partner_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Admin Web] partner_applications fetch error:', error);
      }
      if (!error && data) {
        setApplications(
          (data as PartnerApplication[]).filter(
            (a) =>
              a.full_name !== 'Arun Prakash' &&
              a.email !== 'arun.lens@makijestudio.com'
          )
        );
        return;
      }

      const { data: rpcData, error: rpcErr } = await supabase.rpc('admin_get_partner_applications');
      if (!rpcErr && rpcData && Array.isArray(rpcData)) {
        setApplications(
          (rpcData as PartnerApplication[]).filter(
            (a) =>
              a.full_name !== 'Arun Prakash' &&
              a.email !== 'arun.lens@makijestudio.com'
          )
        );
      }
    } catch (e) {
      console.warn('[Admin Web] Partner applications fetch note:', e);
    }
  }, []);

  // Realtime Supabase Subscription
  useEffect(() => {
    if (!session) return;
    fetchPartners().then(() => {
      fetchBookings();
    });
    fetchApplications();

    const bookingChannel = supabase
      .channel('admin-bookings-stream')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newBooking = normalizeBooking(payload.new);
            autoAssignBooking(newBooking).then((assigned) => {
              setBookings((prev) => [assigned, ...prev]);
            });
          } else {
            const updated = normalizeBooking(payload.new);
            setNotifications((prev) => [
              {
                id: `notif-upd-${Date.now()}`,
                title: 'Booking Updated',
                message: `${updated.reference || updated.id.slice(0, 6).toUpperCase()} status is now ${updated.status}`,
                timestamp: 'Just now',
                read: false,
                booking_id: updated.id,
                type: 'booking_created',
              },
              ...prev,
            ]);
            playAlertSound();
            fetchBookings();
          }
        }
      )
      .subscribe();

    const partnerAppChannel = supabase
      .channel('admin-partner-applications-stream')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'partner_applications' },
        (payload) => {
      if (payload.eventType === 'INSERT') {
        const app = payload.new as PartnerApplication;
        setNotifications((prev) => [
          {
            id: `notif-app-${Date.now()}`,
            title: 'New Partner KYC Application',
            message: `${app.full_name || 'Partner'} submitted KYC for verification`,
            timestamp: 'Just now',
            read: false,
            type: 'partner_kyc_approved',
          },
          ...prev,
        ]);
        playAlertSound();
      }
      fetchApplications();
        }
      )
      .subscribe();

    const partnerProfileChannel = supabase
      .channel('admin-partner-profiles-stream')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'partner_profiles' },
        () => {
          fetchPartners();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(bookingChannel);
      supabase.removeChannel(partnerAppChannel);
      supabase.removeChannel(partnerProfileChannel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  // Handle Partner KYC Approval & Credential Dispatch
  const handleApprovePartnerApplication = async (
    applicationId: string,
    _employeeId: string,
    _tempPassword: string
  ): Promise<GeneratedCredentials | null> => {
    const targetApp = applications.find((a) => a.id === applicationId);
    const fullName = targetApp?.full_name || 'Creative Partner';
    const email = targetApp?.email || 'partner@makijestudio.com';
    const phone = targetApp?.phone || '+91 98401 23456';
    const area = (targetApp?.service_area || targetApp?.base_address || 'Madurai').toLowerCase();
    const cityCode = area.includes('trichy')
      ? 'TRY'
      : area.includes('chennai')
      ? 'CHE'
      : area.includes('coimbatore') || area.includes('kovai')
      ? 'CBE'
      : area.includes('sivakasi')
      ? 'SVK'
      : area.includes('dindigul')
      ? 'DGL'
      : 'MDU';
    const series = 1000 + partners.length + 1;
    const employeeId = `MKJ-${cityCode}-${series}`;
    const cleanName = fullName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'partner';
    const tempPassword = `${cleanName}${series}`;

    const credentials: GeneratedCredentials = {
      application_id: applicationId,
      full_name: fullName,
      email: email,
      phone: phone,
      employee_id: employeeId,
      temp_password: tempPassword,
    };

    try {
      const { error } = await supabase.rpc('admin_approve_partner_application', {
        p_application_id: applicationId,
        p_employee_id: employeeId,
        p_temp_password: tempPassword,
      });

      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      fetchPartners();
      setNotifications((prev) => [
        {
          id: `notif-kyc-${Date.now()}`,
          title: 'Partner Approved',
          message: `${fullName} (${employeeId}) approved and added to Active Crew`,
          timestamp: 'Just now',
          read: false,
          type: 'partner_kyc_approved',
        },
        ...prev,
      ]);
      playAlertSound();

      if (error) {
        console.error('[Admin Web] admin_approve_partner_application error:', error);
      }

      // Ensure partner_applications is marked approved and partner_profiles row exists
      await supabase
        .from('partner_applications')
        .update({ status: 'approved' })
        .eq('id', applicationId);

      const { error: upsertErr } = await supabase.from('partner_profiles').upsert(
        {
          employee_id: employeeId,
          full_name: fullName,
          email: email,
          phone: phone,
          approval_status: 'approved',
          active: true,
          first_login_completed: false,
          password_hash: tempPassword,
          specialization: targetApp?.specialization || 'Wedding & Candid',
          experience_years: targetApp?.experience_years || 3,
          service_area: targetApp?.service_area || 'Madurai',
          bio: targetApp?.equipment_details || 'Verified Pro Kit',
        },
        { onConflict: 'employee_id' }
      );
      if (upsertErr) {
        console.error('[Admin Web] partner_profiles upsert error:', upsertErr);
        setActiveToast({
          id: `toast-err-${Date.now()}`,
          title: 'Partner Profile Error',
          message: upsertErr.message,
          timestamp: 'Just now',
          read: false,
          type: 'partner_kyc_approved',
        });
      }

      // Send welcome email only after partner account is created in Supabase
      supabase.functions
        .invoke('hello-world', {
          body: {
            email,
            full_name: fullName,
            employee_id: employeeId,
            temp_password: tempPassword,
          },
        })
        .then(({ error: fnErr }) => {
          if (fnErr) {
            const subject = encodeURIComponent('Welcome to Makije Studio — Your Partner Login Credentials');
            const body = encodeURIComponent(
              `Hello ${fullName},\n\nWelcome to Makije Studio! Your KYC has been approved.\n\nPartner ID: ${employeeId}\nTemporary Password: ${tempPassword}\n\nPlease log in to the Makije Partner App and start accepting shoots.\n\nBest regards,\nMakije Studio Admin`
            );
            window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
          }
        });
    } catch (e) {
      console.warn('[Admin Web] Direct partner approval note:', e);
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, status: 'approved' } : a))
    );

    const newPartner: Partner = {
      id: `partner-${Date.now()}`,
      employee_id: employeeId,
      full_name: fullName,
      email: email,
      phone: phone,
      status: 'verified',
      tier: targetApp?.specialization || 'Studio Creative Partner',
      camera_gear: targetApp?.equipment_details || 'Verified Pro Kit',
      service_area: targetApp?.service_area || targetApp?.base_address || 'Madurai',
      rating: 5.0,
      completed_shoots: 0,
    };

    setPartners((prev) => [newPartner, ...prev]);

    playAlertSound();
    const newNotif: AdminNotification = {
      id: `notif-${Date.now()}`,
      title: 'Partner KYC Approved',
      message: `${fullName} verified! Login ID: ${employeeId} issued to ${email}`,
      timestamp: 'Just now',
      read: false,
      type: 'partner_kyc_approved',
    };
    setNotifications((prev) => [newNotif, ...prev]);
    setActiveToast(newNotif);

    setTimeout(() => {
      setActiveToast(null);
    }, 6000);

    return credentials;
  };

  // Manual Override Assign Partner action
  const handleAssignPartner = async (
    bookingId: string,
    partnerId: string,
    partnerName: string
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'assigned',
              assigned_partner_id: partnerId,
              assigned_partner_name: partnerName,
            }
          : b
      )
    );
    setSelectedBookingForCrew(null);

    try {
      await supabase
        .from('bookings')
        .update({
          assigned_partner_id: partnerId,
          assigned_partner_name: partnerName,
          status: 'assigned',
        })
        .eq('id', bookingId);
    } catch (err) {
      console.warn('[Admin Web] Supabase update assignment note:', err);
    }
  };

  // Update Booking Status action
  const handleUpdateStatus = async (
    bookingId: string,
    newStatus: BookingStatus
  ) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
    );

    try {
      await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);
    } catch (err) {
      console.warn('[Admin Web] Supabase update status note:', err);
    }
  };

  // Deliverables Approve action
  const handleApproveDeliverables = async (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, deliverables_status: 'approved' } : b
      )
    );

    try {
      await supabase
        .from('bookings')
        .update({ deliverables_status: 'approved' })
        .eq('id', bookingId);
    } catch (err) {
      console.warn('[Admin Web] Supabase approve deliverables note:', err);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  if (!session) {
    if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] dark:bg-[#0A0B0E] p-4">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setAuthError(null);
            setAuthLoading(true);
            const { error } = await supabase.auth.signInWithPassword({
              email: authEmail.trim(),
              password: authPassword,
            });
            setAuthLoading(false);
            if (error) setAuthError(error.message);
          }}
          className="w-full max-w-sm bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <img src="/makije-logo.png" alt="Makije Studio" className="w-10 h-10 rounded-xl object-contain bg-white p-0.5" />
            <div>
              <h1 className="text-base font-black text-slate-900 dark:text-white">Makije Admin</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sign in with your admin account</p>
            </div>
          </div>

          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
              {authError}
            </div>
          )}

          <div className="space-y-2">
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] dark:bg-[#0A0B0E] p-4">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setAuthError(null);
            setAuthLoading(true);
            const { error } = await supabase.auth.signInWithPassword({
              email: authEmail.trim(),
              password: authPassword,
            });
            setAuthLoading(false);
            if (error) setAuthError(error.message);
          }}
          className="w-full max-w-sm bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <img src="/makije-logo.png" alt="Makije Studio" className="w-10 h-10 rounded-xl object-contain bg-white p-0.5" />
            <div>
              <h1 className="text-base font-black text-slate-900 dark:text-white">Makije Admin</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sign in with your admin account</p>
            </div>
          </div>

          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
              {authError}
            </div>
          )}

          <div className="space-y-2">
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] dark:bg-[#0A0B0E] p-4">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setAuthError(null);
            setAuthLoading(true);
            const { error } = await supabase.auth.signInWithPassword({
              email: authEmail.trim(),
              password: authPassword,
            });
            setAuthLoading(false);
            if (error) setAuthError(error.message);
          }}
          className="w-full max-w-sm bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center gap-3">
            <img src="/makije-logo.png" alt="Makije Studio" className="w-10 h-10 rounded-xl object-contain bg-white p-0.5" />
            <div>
              <h1 className="text-base font-black text-slate-900 dark:text-white">Makije Admin</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sign in with your admin account</p>
            </div>
          </div>

          {authError && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
              {authError}
            </div>
          )}

          <div className="space-y-2">
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#1A1D27] text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex font-sans antialiased transition-colors duration-200 ${
        isDarkMode ? 'dark bg-[#0A0B0E] text-slate-100' : 'bg-[#F8F9FA] text-slate-800'
      }`}
    >
      {/* 1. Left Slim Icon Navigation Dock (Edge-to-Edge) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingCount={pendingCount}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#F8F9FA] dark:bg-[#0A0B0E] transition-colors duration-200">
        {/* Top App Bar matching Reference Screenshot */}
        <TopBar
          title={activeTab}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
            notifications={notifications}
            unreadCount={notifications.filter((n) => !n.read).length}
            onNotificationClick={(notif) => {
              const matched = bookings.find((b) => b.id === notif.booking_id);
              if (matched) {
                setActiveTab('bookings');
              } else if (notif.type === 'partner_kyc_approved') {
                setActiveTab('photographers');
              }
            }}
            onClearNotifications={() => setNotifications([])}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />

          {/* Dynamic Views Container */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 md:pb-8 bg-[#FAFAFA]/60 dark:bg-[#0E1017] transition-colors duration-200">
            <div className="max-w-[1500px] mx-auto">
              {/* Tab 1: Dashboard */}
              {(activeTab === 'dashboard' || activeTab === 'overview') && (
                <OverviewView partners={partners}
                  bookings={bookings}
                  onOpenBooking={(b) => setSelectedBookingForCrew(b)}
                  onNavigateToTab={(t) => setActiveTab(t)}
                />
              )}

            {/* Live Event-Day Crew Location Tracking View */}
            {(activeTab === 'tracking' || activeTab === 'crew_location') && (
              <EventDayTrackingView
                bookings={bookings}
                initialBookingId={selectedBookingForTracking}
                onNavigateToBooking={(id) => {
                  const b = bookings.find((bk) => bk.id === id);
                  if (b) setSelectedBookingForCrew(b);
                }}
                onEmergencyReassign={(journey) => {
                  const b = bookings.find((bk) => bk.id === journey.booking_id);
                  if (b) {
                    setSelectedBookingForCrew(b);
                  } else {
                    setActiveTab('auto_assignment');
                  }
                }}
              />
            )}

            {/* Tab 2: Bookings */}
            {(activeTab === 'current_shoots' || activeTab === 'shoot_history') && (
              <ShootsView
                mode={activeTab === 'current_shoots' ? 'current' : 'history'}
                bookings={bookings}
                partners={partners}
                onRecordAction={async (bookingId, action) => {
                  const target = bookings.find((b) => b.id === bookingId);
                  if (
                    (action === 'partner_paid' && target?.partner_paid_at) ||
                    (action === 'refunded' && target?.refunded_at) ||
                    (action === 'completed' && target?.completed_at)
                  ) {
                    return;
                  }
                  const now = new Date().toISOString();
                  const adminId = session?.user?.email || session?.user?.id || null;
                  const patch: Record<string, any> =
                    action === 'partner_paid'
                      ? { partner_paid_at: now, partner_paid_by: adminId }
                      : action === 'refunded'
                      ? { status: 'refunded', refunded_at: now, refunded_by: adminId }
                      : { status: 'completed', completed_at: now, completed_by: adminId };

                  setBookings((prev) =>
                    prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
                  );
                  await supabase.from('bookings').update(patch).eq('id', bookingId);
                  setNotifications((prev) => [
                    {
                      id: `notif-shoot-${Date.now()}`,
                      title: `Shoot ${action.replace('_', ' ')}`,
                      message: `Booking ${bookingId.slice(0, 6).toUpperCase()} marked as ${action.replace('_', ' ')}`,
                      timestamp: 'Just now',
                      read: false,
                      booking_id: bookingId,
                      type: 'booking_created',
                    },
                    ...prev,
                  ]);
                }}
              />
            )}

            {activeTab === 'bookings' && (
              <BookingsView
                bookings={bookings}
                onOpenBooking={(b) => setSelectedBookingForCrew(b)}
                onUpdateStatus={handleUpdateStatus}
                onSelectBookingForCrew={(b) => setSelectedBookingForCrew(b)}
                onTrackCrew={(b) => {
                  setSelectedBookingForTracking(b.id);
                  setActiveTab('tracking');
                }}
              />
            )}

            {/* Tab 3: Customers */}
            {activeTab === 'customers' && <CustomersView bookings={bookings} />}

            {/* Tab 4: Photographers / Crew */}
            {(activeTab === 'photographers' || activeTab === 'crew') && (
              <CrewView
                partners={partners}
                applications={applications}
                onOpenKycModal={(app) => setSelectedAppForKyc(app)}
                onDeletePartner={async (partnerId) => {
                  const target = partners.find((p) => p.id === partnerId);
                  if (!partnerId.startsWith('partner-')) {
                    const { error } = await supabase
                      .from('partner_profiles')
                      .delete()
                      .eq('id', partnerId);
                    if (error) {
                      setActiveToast({
                        id: `toast-del-err-${Date.now()}`,
                        title: 'Delete Failed',
                        message: error.message,
                        timestamp: 'Just now',
                        read: false,
                        type: 'partner_kyc_approved',
                      });
                      return;
                    }
                  } else if (target?.employee_id) {
                    await supabase
                      .from('partner_profiles')
                      .delete()
                      .eq('employee_id', target.employee_id);
                  }
                  if (target?.email) {
                    await supabase
                      .from('partner_applications')
                      .delete()
                      .eq('email', target.email);
                    setApplications((prev) =>
                      prev.filter((a) => a.email !== target.email)
                    );
                  }
                  setPartners((prev) => prev.filter((p) => p.id !== partnerId));
                  setNotifications((prev) => [
                    {
                      id: `notif-del-${Date.now()}`,
                      title: 'Partner Removed',
                      message: `Partner ${partnerId.slice(0, 8)} deleted from Active Crew`,
                      timestamp: 'Just now',
                      read: false,
                      type: 'partner_kyc_approved',
                    },
                    ...prev,
                  ]);
                }}
              />
            )}

            {/* Tab 5: Auto Assignment Control Center */}
            {activeTab === 'auto_assignment' && (
              <AutoAssignmentView
                partners={partners}
                onManualReassign={() => setActiveTab('bookings')}
              />
            )}

            {/* Tab 6: Payments & Finance */}
            {activeTab === 'finance' && <FinanceView bookings={bookings} />}

            {/* Tab 7: Notifications */}
            {activeTab === 'notifications' && <NotificationsView />}

            {/* Tab 8: Categories & Packages */}
            {(activeTab === 'categories' || activeTab === 'pricing') && <CategoriesView />}

            {/* Tab 9: Reviews & Complaints */}
            {activeTab === 'reviews' && <ReviewsView />}

            {/* Tab 10: Reports & Analytics */}
            {activeTab === 'reports' && <ReportsView bookings={bookings} />}

            {/* Tab 11: Settings & Permissions */}
            {activeTab === 'settings' && <SettingsView />}

            {/* Raw Vault Desk */}
            {activeTab === 'vault' && (
              <VaultView
                bookings={bookings}
                onApproveDeliverables={handleApproveDeliverables}
              />
            )}
          </div>
        </main>
      </div>

      {/* 3. Mobile Bottom Navigation Bar matching Screenshot 2 */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMoreMenu={() => setIsMobileMenuOpen(true)}
      />

      {/* 4. Assign Crew / Manual Override Modal */}
      <AssignCrewModal
        booking={selectedBookingForCrew}
        partners={partners}
        onClose={() => setSelectedBookingForCrew(null)}
        onAssign={handleAssignPartner}
      />

      {/* 5. Partner KYC Review & Credential Dispatch Modal */}
      {selectedAppForKyc && (
        <PartnerKycModal
          application={selectedAppForKyc}
          nextSeries={1000 + partners.length + 1}
          onClose={() => setSelectedAppForKyc(null)}
          onApprove={handleApprovePartnerApplication}
        />
      )}

      {/* 6. Realtime Floating Toast Alert */}
      {activeToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-white border border-indigo-200 rounded-2xl p-4 shadow-xl shadow-indigo-950/15 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-start justify-between gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-black text-indigo-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> {activeToast.title}
              </div>
              <p className="text-xs text-slate-800 font-semibold mt-0.5 line-clamp-2">
                {activeToast.message}
              </p>
            </div>
            <button
              onClick={() => setActiveToast(null)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
