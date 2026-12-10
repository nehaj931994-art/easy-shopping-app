// =============================================================================
// PuneTrending — "Trending in Pune" carousel mock data
//
// STRICT DATA RULES:
//   • Jaihind Retail ONLY — the name "Jaihind Mill" MUST NOT appear
//   • Upcoming items are prioritized first in the carousel
//   • All data reflects real Pune locations & brands
// =============================================================================

export interface PuneTrendingItem {
  id: string;
  /** Visual headline on the card: "New Launch", "Trending Style", etc. */
  headline: string;
  /** Brand or store name — strictly "Jaihind Retail", never "Jaihind Mill" */
  brandName: string;
  /** Short description or offer subtext */
  subtext: string;
  /** "Upcoming" items get a glowing badge & priority placement */
  offerStatus: 'Upcoming' | 'Live';
  /** Pune-specific location info */
  location: string;
  /** Category for grouping */
  category: string;
  /** Background gradient for the placeholder image */
  gradient: string;
}

// =============================================================================
// Priority-sorted: all Upcoming items first, then Live items
// =============================================================================
export const PUNE_TRENDING: PuneTrendingItem[] = [
  // ═══════════════════════════════════════════════════════════════════
  // UPCOMING (highest priority — glowing badges, shown first)
  // ═══════════════════════════════════════════════════════════════════

  {
    id: 'pune-upcoming-01',
    headline: 'Upcoming Festive Sale',
    brandName: 'Westside',
    subtext: 'Exclusive festive collection drop with 40-60% off on ethnic wear. Starts next week!',
    offerStatus: 'Upcoming',
    location: 'Kopa Mall, Koregaon Park',
    category: 'Ethnic Wear',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    id: 'pune-upcoming-02',
    headline: 'New Collection Alert',
    brandName: 'Pallod',
    subtext: 'Premium festive ethnic wear & designer sarees arriving this weekend.',
    offerStatus: 'Upcoming',
    location: 'FC Road, Deccan',
    category: 'Ethnic Wear',
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    id: 'pune-upcoming-03',
    headline: 'Designer Graphic Tees Drop',
    brandName: 'UNIQLO',
    subtext: 'Exclusive Pune-themed graphic tees & LifeWear collection launching soon.',
    offerStatus: 'Upcoming',
    location: 'Phoenix Marketcity, Viman Nagar',
    category: 'Casuals',
    gradient: 'from-red-500 to-rose-700',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LIVE — New Store Launches (high visual interest)
  // ═══════════════════════════════════════════════════════════════════

  {
    id: 'pune-live-01',
    headline: ' New Store Launch',
    brandName: 'UNIQLO',
    subtext: 'Japan\'s iconic LifeWear brand opens at Phoenix Marketcity. Airism, UT graphic tees & more!',
    offerStatus: 'Live',
    location: 'Phoenix Marketcity, Viman Nagar',
    category: 'Everyday Wear',
    gradient: 'from-red-600 to-red-800',
  },
  {
    id: 'pune-live-02',
    headline: 'Luxury Hub Now Open',
    brandName: 'Kopa Mall',
    subtext: 'Premium brand arrivals, exclusive boutiques & curated luxury shopping experience in Koregaon Park.',
    offerStatus: 'Live',
    location: 'Koregaon Park',
    category: 'Luxury',
    gradient: 'from-purple-600 to-indigo-700',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LIVE — Trending Brands & Categories
  // ═══════════════════════════════════════════════════════════════════

  {
    id: 'pune-live-03',
    headline: 'Trending: Ethnic Wear',
    brandName: 'Jaihind Retail',
    subtext: 'Bespoke formal menswear & premium ethnic collection. Tailored kurtas, sherwanis & more.',
    offerStatus: 'Live',
    location: 'Multiple outlets across Pune',
    category: 'Ethnic Wear | Menswear',
    gradient: 'from-amber-600 to-yellow-700',
  },
  {
    id: 'pune-live-04',
    headline: 'Trending: Festive Edit',
    brandName: 'Westside',
    subtext: 'Curated festive collection with contemporary silhouettes. Up to 50% off on select lines.',
    offerStatus: 'Live',
    location: 'Multiple outlets across Pune',
    category: 'Ethnic Wear',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'pune-live-05',
    headline: 'Trending: Premium Sarees',
    brandName: 'Pallod',
    subtext: 'Designer Kanjeevarams, Banarasis & festive silk sarees. Trusted by Pune families for generations.',
    offerStatus: 'Live',
    location: 'FC Road & Kopa Mall',
    category: 'Ethnic Wear',
    gradient: 'from-fuchsia-500 to-purple-600',
  },
  {
    id: 'pune-live-06',
    headline: 'Trending: Barrel Jeans',
    brandName: 'Levi\'s',
    subtext: 'The barrel jean trend is here! Relaxed fit, wide-leg silhouettes & vintage washes.',
    offerStatus: 'Live',
    location: 'Shoppers Stop, Pune Central',
    category: 'Casuals | Denim',
    gradient: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'pune-live-07',
    headline: 'Trending: Activewear',
    brandName: 'Shoppers Stop',
    subtext: 'Multi-brand activewear destination. Nike, Puma, Adidas & more. Perfect for your fitness goals.',
    offerStatus: 'Live',
    location: 'Phoenix Marketcity & Amanora',
    category: 'Activewear',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'pune-live-08',
    headline: 'Trending: Smart Casuals',
    brandName: 'Levi\'s',
    subtext: 'Versatile smart casuals — chinos, polo tees & relaxed button-downs for the modern Punekar.',
    offerStatus: 'Live',
    location: 'Multiple outlets across Pune',
    category: 'Casuals',
    gradient: 'from-slate-600 to-gray-700',
  },
];