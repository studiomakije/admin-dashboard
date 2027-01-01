import React, { useState, useEffect } from 'react';
import {
  Plus,
  Clock,
  IndianRupee,
  Camera,
  Users,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  SlidersHorizontal,
  Search,
  ExternalLink,
  ChevronRight,
  Layers,
  Check,
  X,
  FileImage,
  Flame,
  AlertCircle,
} from 'lucide-react';
import type { ServiceCategory } from '../types';
import { supabase } from '../lib/supabase';

// Preset photography cover images for quick creation
const PHOTO_PRESETS = [
  {
    name: 'Wedding Muhurtham',
    url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&auto=format&fit=crop&q=80',
    type: 'Wedding',
  },
  {
    name: 'Birthday & Cake Smash',
    url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=800&auto=format&fit=crop&q=80',
    type: 'Birthday',
  },
  {
    name: 'Engagement Ceremony',
    url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&auto=format&fit=crop&q=80',
    type: 'Engagement',
  },
  {
    name: 'Baby Shower & Valaikaappu',
    url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&auto=format&fit=crop&q=80',
    type: 'Baby Shower',
  },
  {
    name: 'Couple Pre-Wedding',
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80',
    type: 'Couple',
  },
  {
    name: 'Corporate & Summit',
    url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
    type: 'Corporate',
  },
  {
    name: 'Maternity Glow',
    url: 'https://images.unsplash.com/photo-1544126592-807ade215a0b?w=800&auto=format&fit=crop&q=80',
    type: 'Maternity',
  },
  {
    name: 'Fashion & Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80',
    type: 'Fashion',
  },
];

const INITIAL_CATEGORIES: ServiceCategory[] = [
  {
    id: 'cat-1',
    name: 'Wedding Photography',
    slug: 'wedding-photography',
    tagline: 'Traditional ceremonies, Muhurtham & candid artistic rituals',
    description: 'Comprehensive coverage of Tamil wedding rituals, candid bride & groom portraits, and family banquet moments with dual camera setup.',
    base_price_rupees: 18500,
    duration_hours: 8,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 2000,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 1 Prime Lead',
    crew_count: 2,
    drone_included: true,
    required_gear: 'Dual Full-Frame (Sony A7 IV / Canon R6 II), 24-70mm f/2.8 GM, 85mm f/1.4, Dual SD Slots, Speedlights',
    raw_delivery_hours: 24,
    edited_photos_count: 60,
    album_included: true,
    teaser_video_included: true,
    deliverables_tags: ['All RAW in Escrow Vault', '60 Retouched Portraits', '35-Page Leather Album', '60s 4K Teaser Reel'],
    cities: ['Chennai', 'Madurai', 'Coimbatore', 'Trichy'],
  },
  {
    id: 'cat-2',
    name: 'Birthday Celebrations',
    slug: 'birthday-celebrations',
    tagline: 'Kids 1st birthday, cake smash & joy-filled guest portraits',
    description: 'Energetic photography capturing the cake cutting, themed backdrop decor, fun family games, and candid children expressions.',
    base_price_rupees: 4500,
    duration_hours: 3,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 1200,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 2 Candid Specialist',
    crew_count: 1,
    drone_included: false,
    required_gear: 'Full-Frame body, 35mm f/1.8, 50mm f/1.4, Godox V1 Speedlight with dome diffuser',
    raw_delivery_hours: 24,
    edited_photos_count: 25,
    album_included: false,
    teaser_video_included: false,
    deliverables_tags: ['All RAW in Escrow Vault', '25 Retouched Frames', 'Online Cloud Gallery'],
    cities: ['Chennai', 'Madurai', 'Coimbatore'],
  },
  {
    id: 'cat-3',
    name: 'Engagement & Ring Ceremony',
    slug: 'engagement-ceremony',
    tagline: 'Rings exchange, candid family blessings & sunset portraits',
    description: 'Documenting the sacred betrothal ritual, couple rings exchange, stage decorations, and romantic twilight portraits.',
    base_price_rupees: 7500,
    duration_hours: 4,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 1500,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 1 Prime Lead',
    crew_count: 1,
    drone_included: false,
    required_gear: 'Full-Frame body, 70-200mm f/2.8, 85mm f/1.4 Prime, Dual Cards, Off-camera flash',
    raw_delivery_hours: 24,
    edited_photos_count: 35,
    album_included: false,
    teaser_video_included: true,
    deliverables_tags: ['All RAW in Escrow Vault', '35 Retouched Frames', '60s Highlight Reel', 'Online Gallery'],
    cities: ['Chennai', 'Madurai', 'Coimbatore', 'Trichy'],
  },
  {
    id: 'cat-4',
    name: 'Baby Shower & Valaikaappu',
    slug: 'baby-shower-shoot',
    tagline: 'Traditional bangle blessings, maternity glow & rituals',
    description: 'Capturing the mother-to-be surrounded by family blessings, colorful glass bangles, traditional neem garlands, and emotional moments.',
    base_price_rupees: 6200,
    duration_hours: 4,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 1400,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 2 Candid Specialist',
    crew_count: 1,
    drone_included: false,
    required_gear: 'Full-Frame body, 50mm f/1.4, 24-70mm f/2.8, Speedlight with bounce card',
    raw_delivery_hours: 24,
    edited_photos_count: 30,
    album_included: false,
    teaser_video_included: false,
    deliverables_tags: ['All RAW in Escrow Vault', '30 Retouched Frames', 'Family Group Portraits'],
    cities: ['Madurai', 'Chennai', 'Coimbatore'],
  },
  {
    id: 'cat-5',
    name: 'Couple Pre-Wedding Photoshoot',
    slug: 'pre-wedding-shoot',
    tagline: 'Cinematic sunset portraits & creative outdoor storytelling',
    description: 'Scenic outdoor locations, golden hour lighting, cinematic couple chemistry, and editorial fashion-grade composition.',
    base_price_rupees: 8900,
    duration_hours: 4,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 1800,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 1 Prime Lead',
    crew_count: 1,
    drone_included: true,
    required_gear: 'Full-Frame body, 85mm f/1.4 Art, DJI Drone, Dual Slot, ND Filters',
    raw_delivery_hours: 24,
    edited_photos_count: 40,
    album_included: false,
    teaser_video_included: true,
    deliverables_tags: ['All RAW in Escrow Vault', '40 Retouched Frames', 'Drone Aerial Shots', 'Cinematic Teaser'],
    cities: ['Chennai', 'Madurai', 'Coimbatore'],
  },
  {
    id: 'cat-6',
    name: 'Corporate & Conference',
    slug: 'corporate-conference',
    tagline: 'Business summits, executive headshots & keynote coverage',
    description: 'Crisp, professional photography for corporate events, keynote speaker sessions, awards ceremonies, and executive LinkedIn headshots.',
    base_price_rupees: 12000,
    duration_hours: 6,
    min_advance_percent: 30,
    extra_hourly_rate_rupees: 1800,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80',
    required_tier: 'Tier 2 Candid Specialist',
    crew_count: 2,
    drone_included: false,
    required_gear: 'Dual Camera setup, 70-200mm f/2.8, 24-70mm f/2.8, Silent shutter mode, Speedlights',
    raw_delivery_hours: 12,
    edited_photos_count: 50,
    album_included: false,
    teaser_video_included: false,
    deliverables_tags: ['Same-Day Press Preview', 'All RAW in Escrow', 'Executive Headshots', 'High-Res Download'],
    cities: ['Chennai', 'Coimbatore', 'Madurai'],
  },
];

export const CategoriesView: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase
        .from('event_categories')
        .select('*')
        .order('created_at', { ascending: true });

      if (!error && data) {
        const getCategoryFallbackImage = (name: string) => {
          const n = name.toLowerCase();
          if (n.includes('creator') || n.includes('influencer') || n.includes('reel'))
            return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80';
          if (n.includes('reception') || n.includes('gala'))
            return 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80';
          if (n.includes('birthday') || n.includes('cake'))
            return 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&auto=format&fit=crop&q=80';
          if (n.includes('shop') || n.includes('showroom'))
            return 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80';
          if (n.includes('engagement') || n.includes('ring'))
            return 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800&auto=format&fit=crop&q=80';
          if (n.includes('baby') || n.includes('shower') || n.includes('naming'))
            return 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&auto=format&fit=crop&q=80';
          if (n.includes('sports'))
            return 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80';
          if (n.includes('temple') || n.includes('poovaithal') || n.includes('puberty') || n.includes('ear piercing'))
            return 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&auto=format&fit=crop&q=80';
          if (n.includes('corporate') || n.includes('government'))
            return 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
          if (n.includes('real estate') || n.includes('land'))
            return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=80';
          if (n.includes('maternity'))
            return 'https://images.unsplash.com/photo-1544126592-807ade215a0b?w=800&auto=format&fit=crop&q=80';
          if (n.includes('family'))
            return 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&auto=format&fit=crop&q=80';
          if (n.includes('couple') || n.includes('pre-wedding') || n.includes('anniversary'))
            return 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&auto=format&fit=crop&q=80';
          if (n.includes('individual') || n.includes('portrait'))
            return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80';
          if (n.includes('home') || n.includes('get-together'))
            return 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&auto=format&fit=crop&q=80';
          return 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&auto=format&fit=crop&q=80';
        };

        const isOutdoorName = (name: string) =>
          /outdoor|couples|maternity|individual portrait|family outdoor/.test(
            name.toLowerCase()
          );

        const mapped: ServiceCategory[] = data.map((row: any) => {
          const name = row.name || row.title || 'Category';
          const defaultPrice = isOutdoorName(name) ? 2000 : 1200;
          const rawPrice = Number(row.base_price_rupees ?? row.base_price ?? 0);
          return {
            id: row.id,
            name,
            slug: row.slug || row.id,
            tagline: row.tagline || '',
            description: row.description || '',
            base_price_rupees: rawPrice > 0 ? rawPrice : defaultPrice,
            duration_hours: Number(row.duration_hours ?? 1),
            advance_percentage: Number(row.advance_percentage ?? 30),
            extra_hourly_rate_rupees: Number(row.extra_hourly_rate_rupees ?? defaultPrice),
          image_url:
            !row.image_url || String(row.image_url).includes('1583939003579')
              ? getCategoryFallbackImage(row.name || row.title || '')
              : row.image_url,
          is_active: row.is_active ?? true,
          required_tier: row.required_tier || 'Tier 2 Candid Specialist',
          crew_count: Number(row.crew_count ?? 1),
          drone_included: Boolean(row.drone_included),
          required_gear: row.required_gear || '',
          raw_delivery_hours: Number(row.raw_delivery_hours ?? 24),
          edited_photos_count: Number(row.edited_photos_count ?? 35),
          album_included: Boolean(row.album_included),
          teaser_video_included: Boolean(row.teaser_video_included),
          deliverables_tags: Array.isArray(row.deliverables_tags) ? row.deliverables_tags : [],
          available_cities: Array.isArray(row.available_cities) ? row.available_cities : ['Chennai', 'Madurai', 'Coimbatore'],
          };
        });
        const CLIENT_INDOOR_DEFAULTS = [
          { name: 'Birthday', tagline: 'Fun, cake-cutting & candid birthday portraits', price: 1200 },
          { name: 'Shop Opening', tagline: 'Ribbon cutting, showroom interior & VIP coverage', price: 1200 },
          { name: 'Baby Shower', tagline: 'Seemantham blessings, bangle ritual & family moments', price: 1200 },
          { name: 'Naming Ceremony', tagline: 'Cradle decoration, ear-whisper & tender memories', price: 1200 },
          { name: 'Engagement', tagline: 'Ring exchange, stage backdrop & couple portraits', price: 1200 },
          { name: 'Sports Event', tagline: 'High-speed action, tournament trophy & team celebration', price: 1200 },
          { name: 'Wedding Anniversary', tagline: 'Milestone celebrations, garland renewal & memories', price: 1200 },
          { name: 'Temple Wedding', tagline: 'Auspicious sacred shrine wedding rites & mangalsutra', price: 1200 },
          { name: 'Registration Marriage', tagline: 'Sub-registrar office signing & intimate family group', price: 1200 },
          { name: 'Corporate Events', tagline: 'Keynotes, annual conferences & executive networking', price: 1200 },
          { name: 'Government Functions', tagline: 'Official protocols, dignitary reception & state events', price: 1200 },
          { name: 'Puberty Function', tagline: 'Traditional Manjal Neerattu Vizha & family felicitation', price: 1200 },
          { name: 'Ear Piercing Function', tagline: 'Kadhu Kuthu traditional ritual & uncle blessing', price: 1200 },
          { name: 'Temple Function', tagline: 'Kumbhabhishekam, pooja rituals & devotional gatherings', price: 1200 },
          { name: 'Real Estate Land Launch', tagline: 'Site inauguration, plot layout & architectural vistas', price: 1200 },
          { name: 'Poovaithal Function', tagline: 'Floral adornment, bridal glow & pre-wedding festivities', price: 1200 },
          { name: 'Get-Together Function', tagline: 'Alumni reunions, festive gatherings & casual laughter', price: 1200 },
          { name: 'Small Home Event', tagline: 'Intimate housewarming, homam & private family dinners', price: 1200 },
          { name: 'Couples Shoot', tagline: 'Romantic sunset portraits & cinematic outdoor love story', price: 2000 },
          { name: 'Maternity Outdoor Photoshoot', tagline: 'Graceful mother-to-be portraits amidst lush natural glow', price: 2000 },
          { name: 'Individual Portrait', tagline: 'Golden hour headshots, modeling portfolio & editorial look', price: 2000 },
          { name: 'Family Outdoor Photography', tagline: 'Candid park sessions & multi-generation golden memories', price: 2000 },
        ];

        const existingNames = new Set(mapped.map((c) => c.name.toLowerCase()));
        const missingIndoor: ServiceCategory[] = CLIENT_INDOOR_DEFAULTS.filter(
          (d) => !existingNames.has(d.name.toLowerCase())
        ).map((d, idx) => ({
          id: `indoor-${idx + 1}`,
          name: d.name,
          slug: d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          tagline: d.tagline,
          description: d.tagline,
          base_price_rupees: d.price,
          duration_hours: 1,
          advance_percentage: 30,
          extra_hourly_rate_rupees: 1200,
          image_url: getCategoryFallbackImage(d.name),
          is_active: true,
          required_tier: 'Tier 2 Candid Specialist',
          crew_count: 1,
          drone_included: false,
          required_gear: 'Full-Frame Camera, Prime Lens, Speedlight',
          raw_delivery_hours: 24,
          edited_photos_count: 35,
          album_included: false,
          teaser_video_included: false,
          deliverables_tags: ['All RAW Photos in Escrow Vault', 'High-Resolution Online Gallery'],
          available_cities: ['Chennai', 'Madurai', 'Coimbatore'],
        }));

        setCategories([...mapped, ...missingIndoor]);
      }
    };

    fetchCategories();
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBasePrice, setFormBasePrice] = useState(7500);
  const [formDurationHours, setFormDurationHours] = useState(4);
  const [formAdvancePercent, setFormAdvancePercent] = useState(30);
  const [formExtraHourlyRate, setFormExtraHourlyRate] = useState(1500);
  const [formImageUrl, setFormImageUrl] = useState(PHOTO_PRESETS[0].url);
  const [formIsActive, setFormIsActive] = useState(true);

  // Requirement Specifications State
  const [formRequiredTier, setFormRequiredTier] = useState<'Tier 1 Prime Lead' | 'Tier 2 Candid Specialist' | 'Tier 3 Associate Crew'>('Tier 2 Candid Specialist');
  const [formCrewCount, setFormCrewCount] = useState(1);
  const [formDroneIncluded, setFormDroneIncluded] = useState(false);
  const [formRequiredGear, setFormRequiredGear] = useState('Full-Frame 24MP+ Camera, Dual SD Slots, 85mm f/1.4, Speedlight');
  const [formRawDeliveryHours, setFormRawDeliveryHours] = useState(24);
  const [formEditedPhotosCount, setFormEditedPhotosCount] = useState(35);
  const [formAlbumIncluded, setFormAlbumIncluded] = useState(false);
  const [formTeaserVideoIncluded, setFormTeaserVideoIncluded] = useState(false);
  const [formDeliverableTagInput, setFormDeliverableTagInput] = useState('');
  const [formDeliverablesTags, setFormDeliverablesTags] = useState<string[]>([
    'All RAW Photos in Escrow Vault',
    'High-Resolution Online Gallery',
    '35 Color Graded Portraits',
  ]);
  const [formSelectedCities, setFormSelectedCities] = useState<string[]>(['Chennai', 'Madurai', 'Coimbatore']);

  // Modal active tab inside the Apple Sheet (Overview, Requirements, Deliverables)
  const [modalTab, setModalTab] = useState<'overview' | 'requirements' | 'deliverables'>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormName('');
    setFormSlug('');
    setFormTagline('');
    setFormDescription('');
    setFormBasePrice(8000);
    setFormDurationHours(4);
    setFormAdvancePercent(30);
    setFormExtraHourlyRate(1500);
    setFormImageUrl(PHOTO_PRESETS[0].url);
    setFormIsActive(true);
    setFormRequiredTier('Tier 2 Candid Specialist');
    setFormCrewCount(1);
    setFormDroneIncluded(false);
    setFormRequiredGear('Full-Frame 24MP+ Camera, Dual SD Slots, 85mm f/1.4, Speedlight with Diffuser');
    setFormRawDeliveryHours(24);
    setFormEditedPhotosCount(35);
    setFormAlbumIncluded(false);
    setFormTeaserVideoIncluded(false);
    setFormDeliverablesTags([
      'All RAW Photos in Escrow Vault',
      'High-Resolution Online Gallery',
      '35 Color Graded Portraits',
    ]);
    setFormSelectedCities(['Chennai', 'Madurai', 'Coimbatore']);
    setModalTab('overview');
    setIsModalOpen(true);
  };

  const openEditModal = (cat: ServiceCategory) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormSlug(cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-'));
    setFormTagline(cat.tagline || '');
    setFormDescription(cat.description);
    setFormBasePrice(cat.base_price_rupees);
    setFormDurationHours(cat.duration_hours);
    setFormAdvancePercent(cat.min_advance_percent || 30);
    setFormExtraHourlyRate(cat.extra_hourly_rate_rupees || 1500);
    setFormImageUrl(cat.image_url);
    setFormIsActive(cat.is_active);
    setFormRequiredTier(cat.required_tier || 'Tier 2 Candid Specialist');
    setFormCrewCount(cat.crew_count || 1);
    setFormDroneIncluded(cat.drone_included || false);
    setFormRequiredGear(cat.required_gear || 'Full-Frame body, Dual SD Slots, Prime Lens, Speedlight');
    setFormRawDeliveryHours(cat.raw_delivery_hours || 24);
    setFormEditedPhotosCount(cat.edited_photos_count || 30);
    setFormAlbumIncluded(cat.album_included || false);
    setFormTeaserVideoIncluded(cat.teaser_video_included || false);
    setFormDeliverablesTags(cat.deliverables_tags || ['All RAW Photos in Escrow Vault', 'Color Graded Portraits']);
    setFormSelectedCities(cat.cities || ['Chennai', 'Madurai']);
    setModalTab('overview');
    setIsModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!formName.trim()) {
      alert('Please enter a Category Name');
      return;
    }

    const calculatedSlug =
      formSlug.trim() ||
      formName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const newCategory: ServiceCategory = {
      id: editingCategory ? editingCategory.id : `cat-${Date.now()}`,
      name: formName.trim(),
      slug: calculatedSlug,
      tagline: formTagline.trim(),
      description: formDescription.trim(),
      base_price_rupees: Number(formBasePrice),
      duration_hours: Number(formDurationHours),
      min_advance_percent: Number(formAdvancePercent),
      extra_hourly_rate_rupees: Number(formExtraHourlyRate),
      is_active: formIsActive,
      image_url: formImageUrl,
      required_tier: formRequiredTier,
      crew_count: Number(formCrewCount),
      drone_included: formDroneIncluded,
      required_gear: formRequiredGear.trim(),
      raw_delivery_hours: Number(formRawDeliveryHours),
      edited_photos_count: Number(formEditedPhotosCount),
      album_included: formAlbumIncluded,
      teaser_video_included: formTeaserVideoIncluded,
      deliverables_tags: formDeliverablesTags,
      cities: formSelectedCities,
    };

    if (editingCategory) {
      setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? newCategory : c)));
      showToast(`Category "${newCategory.name}" updated successfully.`);
    } else {
      setCategories((prev) => [newCategory, ...prev]);
      showToast(`New Category "${newCategory.name}" created with complete specifications.`);
    }

    // Attempt Supabase persistence to public.event_categories
    try {
      await supabase.from('event_categories').upsert({
        name: newCategory.name,
        slug: newCategory.slug,
        description: newCategory.description,
        icon_url: newCategory.image_url,
        active: newCategory.is_active,
      });
    } catch (err) {
      console.warn('[Admin Web] Supabase category sync note:', err);
    }

    setIsModalOpen(false);
  };

  const handleDeleteCategory = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast(`Category "${name}" has been removed.`);
    }
  };

  const toggleCategoryActive = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const nextState = !c.is_active;
          showToast(`"${c.name}" is now ${nextState ? 'Active' : 'Disabled'}.`);
          return { ...c, is_active: nextState };
        }
        return c;
      })
    );
  };

  const addDeliverableTag = () => {
    if (formDeliverableTagInput.trim()) {
      setFormDeliverablesTags((prev) => [...prev, formDeliverableTagInput.trim()]);
      setFormDeliverableTagInput('');
    }
  };

  const removeDeliverableTag = (index: number) => {
    setFormDeliverablesTags((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleCity = (city: string) => {
    setFormSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  // Filtered List
  const filteredCategories = categories.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.tagline?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesTier =
      filterTier === 'All' ||
      (filterTier === 'Indoor Shoot' &&
        `${c.name} ${c.tagline} ${c.description}`
          .toLowerCase()
          .match(
            /indoor|studio|birthday|cake|shop|baby|naming|engagement|sports|anniversary|temple|registration|corporate|government|puberty|ear piercing|real estate|poovaithal|get-together|small home|reception/
          )) ||
      (filterTier === 'Outdoor Shoot' &&
        `${c.name} ${c.tagline} ${c.description}`
          .toLowerCase()
          .match(/outdoor|couples|maternity|individual portrait|family outdoor/));
    return matchesSearch && matchesTier;
  });

  const activeCount = categories.filter((c) => c.is_active).length;
  const avgPrice = Math.round(
    categories.reduce((acc, c) => acc + c.base_price_rupees, 0) / (categories.length || 1)
  );

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('birthday') || n.includes('cake')) return '🎂';
    if (n.includes('shop') || n.includes('real estate')) return '🏪';
    if (n.includes('baby') || n.includes('naming')) return '👶';
    if (n.includes('engagement') || n.includes('couple') || n.includes('anniversary')) return '💍';
    if (n.includes('sports')) return '🏆';
    if (n.includes('temple') || n.includes('poovaithal')) return '🛕';
    if (n.includes('corporate') || n.includes('government') || n.includes('registration')) return '🏛️';
    if (n.includes('maternity')) return '🤰';
    if (n.includes('family')) return '👨‍👩‍👧‍👦';
    if (n.includes('home') || n.includes('get-together')) return '🏡';
    if (n.includes('ear piercing') || n.includes('puberty')) return '✨';
    return '📸';
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Apple-Grade Page Header & Metrics Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Categories & Photography Packages
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
              {categories.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Define photography genres, gear criteria, crew tiers, client SLAs, and pricing packages
          </p>
        </div>

        {/* Primary Action Button (Apple Prominent Action) */}
        <button
          onClick={openCreateModal}
          className="apple-btn-primary px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold shadow-md shadow-indigo-950/20 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* 2. Top Summary KPI Pill Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10/80 rounded-2xl shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Live Active</div>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5 flex items-center gap-1.5">
            <span>{activeCount} Categories</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
        </div>

        <div className="p-3.5 bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10/80 rounded-2xl shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Average Base Price</div>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
            ₹{avgPrice.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-3.5 bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10/80 rounded-2xl shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Fastest RAW SLA</div>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5 flex items-center gap-1">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>12–24 Hours</span>
          </div>
        </div>

        <div className="p-3.5 bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10/80 rounded-2xl shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Escrow Protected</div>
          <div className="text-lg font-black text-indigo-600 mt-0.5 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Vault Safe</span>
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#141720] p-3 rounded-2xl border border-slate-200 dark:border-white/10/80 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by category name, tagline, or requirements..."
            className="w-full bg-slate-50 dark:bg-[#1A1D27] border-0 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="text-xs font-semibold text-slate-400 shrink-0">Filter:</span>
          {['All', 'Indoor Shoot', 'Outdoor Shoot'].map((tier) => (
            <button
              key={tier}
              onClick={() => setFilterTier(tier)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterTier === tier
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-[#1E222D] text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Category Cards Grid (Apple Content Cards with Opaque Surfaces and Diffused Depth) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCategories.map((cat) => (
          <div
            key={cat.id}
            className="apple-card overflow-hidden flex flex-col justify-between group transition-all"
          >
            <div>
              {/* Cover Image & Badges */}
              <div className="h-48 overflow-hidden relative bg-slate-900">
                <img
                  src={cat.image_url}
                  alt=<span className="inline-flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 inline-flex items-center justify-center text-sm shrink-0">{getCategoryIcon(cat.name)}</span><span>{cat.name}</span></span>
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Top status badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/60 text-white backdrop-blur-md border border-white/20">
                    {cat.required_tier?.split(' ')[0]} {cat.required_tier?.split(' ')[1] || 'Crew'}
                  </span>

                  <button
                    onClick={() => toggleCategoryActive(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md backdrop-blur-md cursor-pointer transition-all ${
                      cat.is_active
                        ? 'bg-emerald-500/90 text-white hover:bg-emerald-600'
                        : 'bg-rose-500/90 text-white hover:bg-rose-600'
                    }`}
                  >
                    {cat.is_active ? 'Active' : 'Disabled'}
                  </button>
                </div>

                {/* Bottom title overlay */}
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-lg font-black tracking-tight leading-snug drop-shadow-sm">
                    <span className="inline-flex items-center gap-2"><span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400/40 inline-flex items-center justify-center text-sm shrink-0">{getCategoryIcon(cat.name)}</span><span>{cat.name}</span></span>
                  </h3>
                  {cat.tagline && (
                    <p className="text-[11px] text-slate-200/90 line-clamp-1 mt-0.5 font-medium">
                      {cat.tagline}
                    </p>
                  )}
                </div>
              </div>

              {/* Card Body & Requirements */}
              <div className="p-4 sm:p-5 space-y-3.5">
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>

                {/* Pricing & Duration Bar */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-400">Base Package</div>
                    <div className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                      ₹{cat.base_price_rupees.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-semibold text-slate-400">Duration</div>
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1 justify-end">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{cat.duration_hours} Hours</span>
                    </div>
                  </div>
                </div>

                {/* Photographer & Equipment Requirement Specifications */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Crew & Gear Requirements</span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Photographer Tier:</span>
                      <span className="font-semibold text-slate-800">{cat.required_tier || 'Tier 2'}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Crew Size:</span>
                      <span className="font-semibold text-slate-800">
                        {cat.crew_count || 1} Photographer{cat.crew_count && cat.crew_count > 1 ? 's' : ''}
                        {cat.drone_included ? ' + Drone Pilot' : ''}
                      </span>
                    </div>

                    {cat.required_gear && (
                      <div className="p-2 rounded-xl bg-indigo-50/50 border border-indigo-100/60 text-[11px] text-indigo-900 font-medium">
                        <span className="font-bold">Required Gear:</span> {cat.required_gear}
                      </div>
                    )}
                  </div>
                </div>

                {/* Deliverables SLA & Inclusions */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Deliverables & Client SLA</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ⚡ {cat.raw_delivery_hours || 24}h RAW Vault
                    </span>
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      🎨 {cat.edited_photos_count || 30} Retouched
                    </span>
                    {cat.album_included && (
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        📖 Leather Album
                      </span>
                    )}
                    {cat.teaser_video_included && (
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                        🎬 4K Teaser Reel
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Card Action Footer */}
            <div className="p-4 bg-slate-50 dark:bg-[#1A1D27] border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 font-medium">
                {cat.cities?.join(', ') || 'Tamil Nadu'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(cat)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 font-bold text-xs transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                  title="Delete category"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ======================================================== */}
      {/* 5. APPLE-GRADE MODAL SHEET: ADD / EDIT CATEGORY WITH REQUIREMENTS */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Dimmed backdrop */}
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-in fade-in transition-opacity"
          />

          {/* Sheet Modal Container */}
          <div className="relative z-10 w-full max-w-3xl bg-white dark:bg-[#141720] sm:rounded-[28px] rounded-t-[24px] shadow-2xl border border-slate-200 dark:border-white/10/80 overflow-hidden max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-4 duration-200">
            {/* Grabber bar on mobile */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>

            {/* Apple Sheet Header Toolbar: Cancel on left, Title in center, Done/Save on right */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between apple-glass sticky top-0 z-20">
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-white px-2 py-1 rounded-lg hover:bg-slate-100 dark:bg-[#1E222D] transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <div className="text-center">
                <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">
                  {editingCategory ? 'Edit Category & Requirements' : 'Add New Category'}
                </h3>
                <p className="text-[10px] text-slate-400">Makije Studio Service Definition</p>
              </div>

              <button
                onClick={handleSaveCategory}
                className="apple-btn-primary px-4 py-1.5 text-xs font-bold shadow-xs cursor-pointer"
              >
                {editingCategory ? 'Save Changes' : 'Create Category'}
              </button>
            </div>

            {/* Segmented Tab Navigation inside Modal */}
            <div className="px-5 pt-3 pb-2 bg-slate-50 dark:bg-[#1A1D27]/80 border-b border-slate-100 flex items-center gap-1">
              <button
                onClick={() => setModalTab('overview')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  modalTab === 'overview'
                    ? 'bg-white dark:bg-[#141720] text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                1. General & Pricing
              </button>
              <button
                onClick={() => setModalTab('requirements')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  modalTab === 'requirements'
                    ? 'bg-white dark:bg-[#141720] text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                2. Crew & Gear Requirements
              </button>
              <button
                onClick={() => setModalTab('deliverables')}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  modalTab === 'deliverables'
                    ? 'bg-white dark:bg-[#141720] text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                3. Deliverables SLA & Cities
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* TAB 1: General Info & Pricing */}
              {modalTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Category Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Maternity & Newborn Shoot"
                        className="apple-input w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Custom Slug (URL Reference)
                      </label>
                      <input
                        type="text"
                        value={formSlug}
                        onChange={(e) => setFormSlug(e.target.value)}
                        placeholder="e.g. maternity-newborn"
                        className="apple-input w-full font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Catchy Tagline (Customer facing)
                    </label>
                    <input
                      type="text"
                      value={formTagline}
                      onChange={(e) => setFormTagline(e.target.value)}
                      placeholder="e.g. Capturing timeless motherly blessings and glowing moments"
                      className="apple-input w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Detailed Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Describe what is included in this category, what client can expect, and shoot style..."
                      className="apple-input w-full"
                    />
                  </div>

                  {/* Pricing & Duration Settings */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200 dark:border-white/10/80 space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Pricing & Duration Parameters</span>
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Base Package Price (₹)
                        </label>
                        <input
                          type="number"
                          value={formBasePrice}
                          onChange={(e) => setFormBasePrice(Number(e.target.value))}
                          className="apple-input w-full font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Coverage Hours
                        </label>
                        <input
                          type="number"
                          value={formDurationHours}
                          onChange={(e) => setFormDurationHours(Number(e.target.value))}
                          className="apple-input w-full font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Advance Deposit (%)
                        </label>
                        <input
                          type="number"
                          value={formAdvancePercent}
                          onChange={(e) => setFormAdvancePercent(Number(e.target.value))}
                          className="apple-input w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Extra Hour Rate (₹)
                        </label>
                        <input
                          type="number"
                          value={formExtraHourlyRate}
                          onChange={(e) => setFormExtraHourlyRate(Number(e.target.value))}
                          className="apple-input w-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cover Photo Selection with Presets */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Cover Photo (Select Preset or Enter Custom Image URL)
                    </label>

                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {PHOTO_PRESETS.map((p) => (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => setFormImageUrl(p.url)}
                          className={`h-14 rounded-xl overflow-hidden relative border-2 cursor-pointer transition-all ${
                            formImageUrl === p.url
                              ? 'border-indigo-600 ring-2 ring-indigo-500/30 scale-95'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                          {formImageUrl === p.url && (
                            <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center">
                              <Check className="w-4 h-4 text-white drop-shadow" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      placeholder="Or enter direct image URL: https://..."
                      className="apple-input w-full text-xs font-mono"
                    />
                  </div>

                  {/* Active Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#1A1D27] border border-slate-200 dark:border-white/10/80">
                    <div>
                      <div className="text-xs font-bold text-slate-800">Publish Immediately</div>
                      <div className="text-[11px] text-slate-500">
                        When enabled, customers can immediately book this category on the mobile app
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormIsActive(!formIsActive)}
                      className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                        formIsActive ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white dark:bg-[#141720] shadow-md transform transition-transform absolute top-0.5 ${
                          formIsActive ? 'translate-x-6' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: Photographer Crew & Equipment Requirements */}
              {modalTab === 'requirements' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 leading-relaxed">
                      <span className="font-bold">Studio Auto-Assignment Rules:</span> The criteria configured here enforce which crew members can be matched by the Auto-Assignment radar engine.
                    </div>
                  </div>

                  {/* Required Tier */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Minimum Photographer Qualification Tier
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          tier: 'Tier 1 Prime Lead' as const,
                          desc: 'Senior lead shooter, high-end weddings, Sony A7 IV / Canon R5',
                        },
                        {
                          tier: 'Tier 2 Candid Specialist' as const,
                          desc: 'Mid-level shoots, birthday, baby shower, prime portrait lenses',
                        },
                        {
                          tier: 'Tier 3 Associate Crew' as const,
                          desc: 'Assistants, backup shooter, traditional photo/video',
                        },
                      ].map((t) => (
                        <div
                          key={t.tier}
                          onClick={() => setFormRequiredTier(t.tier)}
                          className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                            formRequiredTier === t.tier
                              ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                              : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#141720] hover:border-slate-300'
                          }`}
                        >
                          <div className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
                            <span>{t.tier}</span>
                            {formRequiredTier === t.tier && (
                              <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 leading-snug">{t.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Crew Size & Drone Requirement */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Required Crew Headcount
                      </label>
                      <select
                        value={formCrewCount}
                        onChange={(e) => setFormCrewCount(Number(e.target.value))}
                        className="apple-input w-full"
                      >
                        <option value={1}>1 Solo Photographer</option>
                        <option value={2}>2 Photographers (Lead + Assistant/Candid)</option>
                        <option value={3}>3 Photographers (Full Crew)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Drone Aerial Coverage
                      </label>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setFormDroneIncluded(false)}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            !formDroneIncluded
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white dark:bg-[#141720] text-slate-600 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          No Drone Required
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormDroneIncluded(true)}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            formDroneIncluded
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-[#141720] text-slate-600 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          🚁 Drone Included
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mandatory Gear Specifications */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mandatory Camera Gear & Optics Specification
                    </label>
                    <textarea
                      rows={2}
                      value={formRequiredGear}
                      onChange={(e) => setFormRequiredGear(e.target.value)}
                      placeholder="e.g. Sony A7 IV or Canon R6 II, Dual SD memory slots, 85mm f/1.4 Prime, Godox V1 Speedlight with Diffuser"
                      className="apple-input w-full text-xs"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Photographers will be checked against their verified KYC equipment before being assigned to this category.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: Deliverables SLA & Cities */}
              {modalTab === 'deliverables' && (
                <div className="space-y-4">
                  {/* Delivery SLAs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        RAW Photos Escrow Vault SLA
                      </label>
                      <select
                        value={formRawDeliveryHours}
                        onChange={(e) => setFormRawDeliveryHours(Number(e.target.value))}
                        className="apple-input w-full"
                      >
                        <option value={12}>12 Hours (Same Day Rush)</option>
                        <option value={24}>24 Hours (Standard Studio SLA)</option>
                        <option value={48}>48 Hours (Multi-Day Weddings)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Retouched / Edited Photos Count
                      </label>
                      <input
                        type="number"
                        value={formEditedPhotosCount}
                        onChange={(e) => setFormEditedPhotosCount(Number(e.target.value))}
                        className="apple-input w-full font-bold"
                      />
                    </div>
                  </div>

                  {/* Physical Deliverables */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      onClick={() => setFormAlbumIncluded(!formAlbumIncluded)}
                      className={`p-3.5 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                        formAlbumIncluded
                          ? 'border-indigo-600 bg-indigo-50/40'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#141720]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800">Physical Leather Album</div>
                        <div className="text-[11px] text-slate-500">Premium 30-page photobook</div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center border ${
                          formAlbumIncluded
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {formAlbumIncluded && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>

                    <div
                      onClick={() => setFormTeaserVideoIncluded(!formTeaserVideoIncluded)}
                      className={`p-3.5 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                        formTeaserVideoIncluded
                          ? 'border-indigo-600 bg-indigo-50/40'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#141720]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800">4K Instagram Teaser Reel</div>
                        <div className="text-[11px] text-slate-500">60-second highlight reel</div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center border ${
                          formTeaserVideoIncluded
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {formTeaserVideoIncluded && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  </div>

                  {/* Deliverable Tags Builder */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Deliverables Checklist Tags
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formDeliverableTagInput}
                        onChange={(e) => setFormDeliverableTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDeliverableTag())}
                        placeholder="e.g. 50 Retouched Photos, Online Cloud Gallery..."
                        className="apple-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={addDeliverableTag}
                        className="apple-btn-secondary px-3 text-xs font-bold cursor-pointer"
                      >
                        Add Tag
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {formDeliverablesTags.map((tag, idx) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 flex items-center gap-1.5"
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => removeDeliverableTag(idx)}
                            className="hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Service Cities Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Available Service Locations
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['Chennai', 'Madurai', 'Coimbatore', 'Trichy', 'Salem'].map((city) => {
                        const isSelected = formSelectedCities.includes(city);
                        const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('birthday') || n.includes('cake')) return '🎂';
    if (n.includes('shop') || n.includes('real estate')) return '🏪';
    if (n.includes('baby') || n.includes('naming')) return '👶';
    if (n.includes('engagement') || n.includes('couple') || n.includes('anniversary')) return '💍';
    if (n.includes('sports')) return '🏆';
    if (n.includes('temple') || n.includes('poovaithal')) return '🛕';
    if (n.includes('corporate') || n.includes('government') || n.includes('registration')) return '🏛️';
    if (n.includes('maternity')) return '🤰';
    if (n.includes('family')) return '👨‍👩‍👧‍👦';
    if (n.includes('home') || n.includes('get-together')) return '🏡';
    if (n.includes('ear piercing') || n.includes('puberty')) return '✨';
    return '📸';
  };

  return (
                          <button
                            key={city}
                            type="button"
                            onClick={() => toggleCity(city)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-white dark:bg-[#141720] text-slate-600 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:bg-[#1A1D27]'
                            }`}
                          >
                            {city} {isSelected && '✓'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Modal Navigation / Action Bar */}
            <div className="p-4 bg-slate-50 dark:bg-[#1A1D27] border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {modalTab !== 'overview' && (
                  <button
                    type="button"
                    onClick={() =>
                      setModalTab(modalTab === 'deliverables' ? 'requirements' : 'overview')
                    }
                    className="apple-btn-secondary px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Back
                  </button>
                )}
                {modalTab !== 'deliverables' && (
                  <button
                    type="button"
                    onClick={() =>
                      setModalTab(modalTab === 'overview' ? 'requirements' : 'deliverables')
                    }
                    className="apple-btn-secondary px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Next: {modalTab === 'overview' ? 'Crew Requirements' : 'Deliverables'} →
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCategory}
                  className="apple-btn-primary px-4 py-1.5 text-xs font-bold shadow-md shadow-indigo-950/20 cursor-pointer"
                >
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
