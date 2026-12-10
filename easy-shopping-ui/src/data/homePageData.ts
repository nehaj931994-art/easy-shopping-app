// =============================================================================
// HomePageData — Mock data for the redesigned Home page
//
// STRICT RULES:
//   • Jaihind Retail ONLY (never "Jaihind Mill")
//   • Upcoming items prioritized first in every array
//   • All data reflects real Pune locations & brands
// =============================================================================

// ── Hero Banner ──────────────────────────────────────────────────────────────
export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  offerStatus: 'Upcoming' | 'Live';
  gradient: string;
  accentColor: string;
}

export const HERO_BANNERS: HeroBanner[] = [
  // Upcoming banners first
  {
    id: 'hero-01',
    title: 'End of Season Sale',
    subtitle: 'Up to 70% off on top fashion brands. Starts Friday!',
    cta: 'Set Reminder',
    offerStatus: 'Upcoming',
    gradient: 'from-violet-600 via-purple-600 to-fuchsia-700',
    accentColor: '#c084fc',
  },
  {
    id: 'hero-02',
    title: 'HDFC Card Fest',
    subtitle: 'Extra 10% instant discount on premium brands. Coming next week.',
    cta: 'View Cards',
    offerStatus: 'Upcoming',
    gradient: 'from-blue-700 via-indigo-700 to-violet-800',
    accentColor: '#818cf8',
  },
  // Live banners
  {
    id: 'hero-03',
    title: 'UNIQLO Now Open',
    subtitle: 'Japan\'s iconic LifeWear is here! Phoenix Marketcity, Viman Nagar.',
    cta: 'Explore Store',
    offerStatus: 'Live',
    gradient: 'from-red-500 via-rose-600 to-pink-700',
    accentColor: '#fda4af',
  },
  {
    id: 'hero-04',
    title: 'Flat 50% Off',
    subtitle: 'Westside festive edit — shop the latest ethnic & fusion wear.',
    cta: 'Shop Now',
    offerStatus: 'Live',
    gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    accentColor: '#6ee7b7',
  },
  {
    id: 'hero-05',
    title: 'Kopa Mall Luxury Hub',
    subtitle: 'Premium boutique launches & exclusive arrivals. Koregaon Park.',
    cta: 'Discover',
    offerStatus: 'Live',
    gradient: 'from-amber-500 via-orange-600 to-red-700',
    accentColor: '#fcd34d',
  },
];

// ── Clothing Type Category ───────────────────────────────────────────────────
export interface ClothingCategory {
  id: string;
  label: string;
  icon: string;
  gradient: string;
}

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  { id: 'cat-01', label: 'Ethnic Wear', icon: '🪡', gradient: 'from-amber-400 to-orange-500' },
  { id: 'cat-02', label: 'Casuals', icon: '👕', gradient: 'from-blue-400 to-cyan-500' },
  { id: 'cat-03', label: 'Denim', icon: '👖', gradient: 'from-indigo-400 to-blue-600' },
  { id: 'cat-04', label: 'Activewear', icon: '🏃', gradient: 'from-emerald-400 to-teal-500' },
  { id: 'cat-05', label: 'Formals', icon: '👔', gradient: 'from-slate-500 to-gray-700' },
  { id: 'cat-06', label: 'Footwear', icon: '👟', gradient: 'from-rose-400 to-pink-500' },
  { id: 'cat-07', label: 'Accessories', icon: '⌚', gradient: 'from-purple-400 to-violet-600' },
  { id: 'cat-08', label: 'Kids Wear', icon: '🧸', gradient: 'from-yellow-400 to-amber-500' },
  { id: 'cat-09', label: 'Luxury', icon: '💎', gradient: 'from-fuchsia-500 to-purple-700' },
  { id: 'cat-10', label: 'Sustainable', icon: '🌿', gradient: 'from-green-400 to-emerald-600' },
];

// ── Advertisement Banner ─────────────────────────────────────────────────────
export interface AdBanner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  gradient: string;
}

export const AD_BANNERS: AdBanner[] = [
  {
    id: 'ad-01',
    title: 'HDFC Bank Offer',
    subtitle: 'Get 10% instant discount on premium brands with your HDFC Credit Card. Min order ₹2,999.',
    cta: 'Activate Offer',
    gradient: 'from-blue-800 via-blue-900 to-indigo-950',
  },
  {
    id: 'ad-02',
    title: 'Free Shipping Weekend',
    subtitle: 'Order from any store in Pune & get free doorstep delivery. This Saturday & Sunday only!',
    cta: 'Learn More',
    gradient: 'from-rose-700 via-red-700 to-orange-800',
  },
];

// ── Promo Brand (for Top Brands slider) ──────────────────────────────────────
export interface PromoBrand {
  id: string;
  name: string;
  gradient: string;
  offerStatus: 'Upcoming' | 'Live' | 'New';
  offerCount: number;
}

export const PROMO_BRANDS: PromoBrand[] = [
  // Upcoming first (offer priority rule)
  {
    id: 'pb-01',
    name: "Levi's",
    gradient: 'from-red-500 to-rose-700',
    offerStatus: 'Upcoming',
    offerCount: 8,
  },
  {
    id: 'pb-02',
    name: 'Calvin Klein',
    gradient: 'from-gray-800 to-black',
    offerStatus: 'Upcoming',
    offerCount: 5,
  },
  {
    id: 'pb-03',
    name: 'Tommy Hilfiger',
    gradient: 'from-blue-700 to-blue-900',
    offerStatus: 'Upcoming',
    offerCount: 6,
  },
  // New / Live
  {
    id: 'pb-04',
    name: 'UNIQLO',
    gradient: 'from-red-400 to-rose-600',
    offerStatus: 'New',
    offerCount: 12,
  },
  {
    id: 'pb-05',
    name: 'Westside',
    gradient: 'from-emerald-400 to-teal-600',
    offerStatus: 'Live',
    offerCount: 15,
  },
  {
    id: 'pb-06',
    name: 'Jaihind Retail',
    gradient: 'from-amber-500 to-orange-600',
    offerStatus: 'Live',
    offerCount: 10,
  },
  {
    id: 'pb-07',
    name: 'Zara',
    gradient: 'from-slate-700 to-slate-900',
    offerStatus: 'Live',
    offerCount: 7,
  },
  {
    id: 'pb-08',
    name: 'Nike',
    gradient: 'from-orange-500 to-red-600',
    offerStatus: 'Live',
    offerCount: 9,
  },
  {
    id: 'pb-09',
    name: 'Pallod',
    gradient: 'from-purple-500 to-violet-700',
    offerStatus: 'New',
    offerCount: 4,
  },
  {
    id: 'pb-10',
    name: 'Shoppers Stop',
    gradient: 'from-blue-500 to-indigo-700',
    offerStatus: 'Live',
    offerCount: 14,
  },
];

// ── Top Store ────────────────────────────────────────────────────────────────
export interface TopStoreEntry {
  id: string;
  name: string;
  locality: string;
  gradient: string;
  offerCount: number;
  isNew: boolean;
}

export const TOP_STORES: TopStoreEntry[] = [
  {
    id: 'ts-01',
    name: 'Shoppers Stop',
    locality: 'Viman Nagar',
    gradient: 'from-blue-500 to-indigo-600',
    offerCount: 14,
    isNew: false,
  },
  {
    id: 'ts-02',
    name: 'Jaihind Retail',
    locality: 'Camp',
    gradient: 'from-amber-500 to-orange-600',
    offerCount: 10,
    isNew: false,
  },
  {
    id: 'ts-03',
    name: 'UNIQLO',
    locality: 'Viman Nagar',
    gradient: 'from-red-400 to-rose-600',
    offerCount: 12,
    isNew: true,
  },
  {
    id: 'ts-04',
    name: 'Westside',
    locality: 'Kharadi',
    gradient: 'from-emerald-400 to-teal-600',
    offerCount: 15,
    isNew: false,
  },
  {
    id: 'ts-05',
    name: 'Kopa Mall',
    locality: 'Koregaon Park',
    gradient: 'from-fuchsia-500 to-purple-700',
    offerCount: 20,
    isNew: true,
  },
  {
    id: 'ts-06',
    name: 'Lifestyle',
    locality: 'Viman Nagar',
    gradient: 'from-cyan-500 to-blue-600',
    offerCount: 11,
    isNew: false,
  },
];