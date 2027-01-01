export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'refunded'
  | 'cancelled';

export interface BookingLineItem {
  name: string;
  price: number;
  company_share: number;
  partner_share: number;
}

export interface BookingFinancials {
  booking_id: string;
  subtotal_amount?: number;
  gst_amount?: number;
  transaction_fee_amount?: number;
  commission_amount?: number;
  partner_share_amount?: number;
  items?: BookingLineItem[];
  partner_paid_at?: string | null;
  partner_paid_by?: string | null;
  refunded_at?: string | null;
  refunded_by?: string | null;
  completed_at?: string | null;
  completed_by?: string | null;
}

export interface Booking {
  id: string;
  reference?: string;
  created_at: string;
  status: BookingStatus;
  category_name?: string;
  service_name?: string;
  venue_name?: string;
  venue_city?: string;
  start_time?: string;
  end_time?: string;
  duration_minutes?: number;
  total_amount_rupees?: number;
  advance_paid_rupees?: number;
  customer_name?: string;
  customer_phone?: string;
  customer_avatar?: string;
  customer_rating?: number;
  assigned_partner_id?: string;
  assigned_partner_name?: string;
  assigned_partner_avatar?: string;
  image_url?: string;
  drive_link?: string;
  deliverables_status?: 'pending' | 'uploaded' | 'approved';
  partner_paid_at?: string | null;
  partner_paid_by?: string | null;
  refunded_at?: string | null;
  refunded_by?: string | null;
  completed_at?: string | null;
  completed_by?: string | null;
  financials?: BookingFinancials;
}

export interface Partner {
  id: string;
  employee_id?: string;
  full_name: string;
  phone: string;
  email?: string;
  status: 'verified' | 'pending_kyc' | 'suspended';
  tier: string;
  camera_gear?: string;
  rating?: number;
  completed_shoots?: number;
  service_area?: string;
  specialization?: string;
  experience_years?: number;
  avatar_url?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  ifsc_code?: string;
  upi_id?: string;
}

export interface Customer {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url?: string;
  total_bookings: number;
  total_spend_rupees: number;
  status: 'active' | 'blocked';
  created_at: string;
  last_booking_date?: string;
}

export interface PartnerApplication {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  address?: string;
  base_address?: string;
  status: 'pending' | 'approved' | 'rejected';
  specialization?: string;
  experience_years?: number;
  equipment_details?: string;
  service_area?: string;
  work_url?: string;
  created_at: string;
}

export interface GeneratedCredentials {
  application_id: string;
  full_name: string;
  email: string;
  phone: string;
  employee_id: string;
  temp_password: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  booking_id?: string;
  type: 'auto_assigned' | 'booking_created' | 'deliverable_uploaded' | 'partner_kyc_approved';
}

export interface AutoAssignmentConfig {
  enabled: boolean;
  priority: 'nearest' | 'highest_rated' | 'balanced';
  timeout_seconds: number;
  max_fallbacks: number;
  auto_alert_admin: boolean;
}

export interface FinancialTransaction {
  id: string;
  reference: string;
  customer_name: string;
  service_name: string;
  total_amount: number;
  advance_amount: number;
  remaining_amount: number;
  platform_commission: number;
  photographer_payout: number;
  status: 'advance_received' | 'fully_paid' | 'payout_approved' | 'refunded';
  date: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug?: string;
  description: string;
  tagline?: string;
  base_price_rupees: number;
  duration_hours: number;
  min_advance_percent?: number;
  extra_hourly_rate_rupees?: number;
  is_active: boolean;
  image_url: string;
  // Crew Requirements
  required_tier?: 'Tier 1 Prime Lead' | 'Tier 2 Candid Specialist' | 'Tier 3 Associate Crew';
  crew_count?: number;
  drone_included?: boolean;
  required_gear?: string;
  // Deliverables & SLA Requirements
  raw_delivery_hours?: number;
  edited_photos_count?: number;
  album_included?: boolean;
  teaser_video_included?: boolean;
  deliverables_tags?: string[];
  cities?: string[];
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  customer_avatar?: string;
  photographer_name: string;
  event_name: string;
  rating: number;
  comment: string;
  date: string;
  is_hidden: boolean;
}

export interface JourneyLocation {
  journey_id: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  heading: number;
  speed: number;
  eta_minutes: number;
  distance_km: number;
  is_nearby: boolean;
  captured_at: string;
}

export interface LocationIncident {
  id: string;
  journey_id: string;
  type: 'gps_signal_lost' | 'severe_delay' | 'route_deviation' | 'battery_warning';
  safe_message: string;
  occurred_at: string;
  resolved_at?: string;
}

export interface CrewJourney {
  id: string;
  booking_id: string;
  booking_reference: string;
  customer_name: string;
  customer_phone: string;
  category_name: string;
  venue_name: string;
  venue_city: string;
  venue_latitude: number;
  venue_longitude: number;
  photographer_id: string;
  photographer_name: string;
  photographer_phone: string;
  photographer_avatar?: string;
  photographer_gear?: string;
  status: 'active' | 'paused' | 'nearby' | 'arrived' | 'completed' | 'cancelled';
  started_at: string;
  nearby_at?: string;
  arrived_at?: string;
  location: JourneyLocation;
  battery_level?: number;
  incidents: LocationIncident[];
}

