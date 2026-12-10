import { useEffect, useMemo, useState } from 'react';
import { useAppStore, type ApiPromotion } from '../store/appStore';
import { MapPin, TrendingUp, Info } from 'lucide-react';
import SaveButton from '../components/SaveButton';
import ReminderButton from '../components/ReminderButton';
import WhatsAppShareButton from '../components/WhatsAppShareButton';
import OfferDetailsModal from '../components/OfferDetailsModal';
import type { ProductOffer } from './ResultsFeed';

import HeroBannerCarousel from '../components/HeroBannerCarousel';
import CategoryCircleRow from '../components/CategoryCircleRow';
import TrendingCarousel from '../components/TrendingCarousel';
import HomeBrandSlider from '../components/HomeBrandSlider';
import TopStoresGrid from '../components/TopStoresGrid';

import {
  HERO_BANNERS,
  CLOTHING_CATEGORIES,
  AD_BANNERS,
  PROMO_BRANDS,
} from '../data/homePageData';
import type { TopStoreEntry } from '../data/homePageData';
import { PUNE_TRENDING } from '../data/puneTrending';

// ── Deterministic gradient for DB-backed stores (keeps card styling varied) ──
const STORE_GRADIENTS = [
  'from-blue-500 to-indigo-600',
  'from-amber-500 to-orange-600',
  'from-red-400 to-rose-600',
  'from-emerald-400 to-teal-600',
  'from-fuchsia-500 to-purple-700',
  'from-cyan-500 to-blue-600',
  'from-pink-500 to-rose-600',
  'from-violet-500 to-purple-700',
  'from-slate-600 to-slate-800',
  'from-teal-500 to-emerald-600',
];

function gradientForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return STORE_GRADIENTS[hash % STORE_GRADIENTS.length];
}

// ── Map ApiPromotion to ProductOffer for OfferDetailsModal ───────────────────
function toProductOfferFromApi(
  promo: ApiPromotion,
  store: any,
  fallbackArea: string,
): ProductOffer {
  const anyPromo = promo as any;
  const discountPercent = promo.discount_percentage ?? anyPromo.discountPercent ?? undefined;
  const discountFlat = promo.discount_flat ?? anyPromo.discountFlat ?? undefined;
  const offerType: ProductOffer['offerType'] = discountPercent
    ? 'percentage'
    : discountFlat
      ? 'flat'
      : 'percentage';

  const originalPrice = anyPromo.original_price ?? anyPromo.originalPrice ?? 1999;
  const computedPrice =
    anyPromo.price ??
    (discountPercent
      ? Math.round(originalPrice * (1 - discountPercent / 100))
      : discountFlat
        ? Math.max(0, originalPrice - discountFlat)
        : originalPrice);

  return {
    id: String(promo.id),
    brandName: promo.brand_name || anyPromo.brandName || 'Brand',
    storeId: String(promo.store_id ?? anyPromo.storeId ?? ''),
    area: store?.locality || store?.mall_name || fallbackArea || 'Pune',
    category: anyPromo.category || 'All',
    clothingType: anyPromo.clothing_type || anyPromo.clothingType || 'Apparel',
    price: computedPrice,
    originalPrice,
    offerType,
    discountPercent,
    discountFlat,
    tier: promo.tier === 'upcoming' ? 'upcoming' : 'current',
    title: promo.title || 'Special Offer',
    description: promo.description || promo.title || 'Exclusive retail apparel offer in Pune.',
    startDate: promo.start_date || anyPromo.startDate || new Date().toISOString(),
    endDate: promo.end_date || anyPromo.endDate || new Date().toISOString(),
    threshold: anyPromo.threshold ?? 0,
  };
}

export default function HomePage() {
  const [selectedOffer, setSelectedOffer] = useState<ProductOffer | null>(null);

  const location = useAppStore((s) => s.location);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const promotions = useAppStore((s) => s.promotions);
  const stores = useAppStore((s) => s.stores);
  const fetchPromotions = useAppStore((s) => s.fetchPromotions);
  const fetchStores = useAppStore((s) => s.fetchStores);
  const neighborhood = location.neighborhood || 'Pune';

  // Load data from API on mount and when filters change
  useEffect(() => {
    const params: Record<string, string> = {};
    if (searchQuery) params.search = searchQuery;
    if (intentFilters.applied) {
      if (intentFilters.budget !== null) params.budget = String(intentFilters.budget);
      if (intentFilters.categories.length > 0) params.category = intentFilters.categories.join(',');
      if (intentFilters.clothingTypes.length > 0) params.clothingType = intentFilters.clothingTypes.join(',');
    }
    fetchPromotions(params);
    fetchStores(intentFilters.applied ? {} : {});
  }, [fetchPromotions, fetchStores, searchQuery, intentFilters]);

  const trendingDeals = useMemo(() => promotions, [promotions]);

  // ── DB-backed Top Stores (same dedup as PreferenceScreen's Offline Stores) ──
  const topStores = useMemo<TopStoreEntry[]>(() => {
    const offerCountByStore = new Map<string, number>();
    promotions.forEach((p) => {
      if (p.store_id != null) {
        const key = String(p.store_id);
        offerCountByStore.set(key, (offerCountByStore.get(key) || 0) + 1);
      }
    });

    const seen = new Set<string>();
    const unique = stores.filter((s) => {
      if (seen.has(s.name)) return false;
      seen.add(s.name);
      return true;
    });

    return unique
      .map((s) => ({
        id: String(s.id),
        name: s.name,
        locality: s.locality || s.mall_name || 'Pune',
        gradient: gradientForName(s.name),
        offerCount: offerCountByStore.get(String(s.id)) || 0,
        isNew: false,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [stores, promotions]);

  const getStore = (storeId: string | null): any => {
    if (!storeId) return null;
    return stores.find((s) => s.id === storeId) || null;
  };

  const query = searchQuery.toLowerCase().trim();
  const isSearching = query.length > 0;

  return (
    <div className="pb-8">
      {/* ── Auto-Hide Banners during Search ── */}
      {!isSearching && (
        <>
          <HeroBannerCarousel banners={HERO_BANNERS} />
          <CategoryCircleRow categories={CLOTHING_CATEGORIES} />
          <AdBannerCard banner={AD_BANNERS[0]} />

          <section className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-amber-400 to-rose-500" />
              <h3 className="text-sm font-bold text-gray-900">
                Trending in {neighborhood}
              </h3>
              <span className="text-[10px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                {PUNE_TRENDING.length} trends
              </span>
            </div>
            <TrendingCarousel items={PUNE_TRENDING} />
          </section>

          <HomeBrandSlider brands={PROMO_BRANDS} />
          <AdBannerCard banner={AD_BANNERS[1]} />
          <TopStoresGrid stores={topStores} />
        </>
      )}

      {/* ── Search Results Header ── */}
      <div className="flex items-center gap-3 mb-4 mt-2">
        <div className="flex-1 h-px bg-gray-200" />
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[#db2777]" />
          <span className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">
            {isSearching ? 'Search Results' : 'All Deals'}
          </span>
        </div>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <p className="text-xs text-gray-500 mb-4">
        🛡️ Showing retail apparel brands only · Industrial/manufacturing endpoints excluded
        {intentFilters.applied && (
          <span className="ml-1 text-fuchsia-600 font-medium">
            · Filters active: {[
              intentFilters.categories.length > 0 && intentFilters.categories.join(', '),
              intentFilters.clothingTypes.length > 0 && intentFilters.clothingTypes.join(', '),
              intentFilters.budget !== null && `Under ₹${intentFilters.budget}`,
            ].filter(Boolean).join(' | ')}
          </span>
        )}
        {isSearching && (
          <span className="ml-1 text-gray-600 font-medium">
            · Results for "{searchQuery}" ({trendingDeals.length})
          </span>
        )}
      </p>

      {/* Adaptive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {trendingDeals.slice(0, 12).map((promo: ApiPromotion) => {
          const store = getStore(promo.store_id);
          const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(promo.brand_name || promo.title?.slice(0, 2) || 'B')}&background=db2777&color=fff&size=120&font-size=0.4&bold=true`;

          return (
            <div key={promo.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow active:scale-[0.98]">
              <div className="relative bg-gradient-to-br from-pink-50 to-purple-50 h-32 flex items-center justify-center">
                <img src={imageUrl} alt={promo.brand_name || promo.title} className="w-20 h-20 rounded-xl object-cover shadow-sm" loading="lazy" />
                <span className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  promo.tier === 'upcoming' ? 'bg-amber-100 text-amber-700 border border-amber-300' :
                  promo.tier === 'current' ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' :
                  'bg-blue-100 text-blue-700 border border-blue-300'
                }`}>
                  {promo.tier === 'upcoming' ? '⚡ Soon' : promo.tier === 'current' ? '● Live' : '📅 Annual'}
                </span>
                <SaveButton promotion={promo as any} size="sm" className="absolute top-2 right-2" />
                <WhatsAppShareButton promotion={promo as any} size="sm" className="absolute bottom-2 left-2" />
                {promo.tier === 'upcoming' && (
                  <ReminderButton promotion={promo as any} size="sm" className="absolute bottom-2 right-2" />
                )}
              </div>

              <div className="p-3">
                <h3 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2">
                  {promo.title}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-5 h-5 rounded-full bg-pink-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-bold text-[#db2777]">
                      {(promo.brand_name || promo.title || 'B').charAt(0)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-gray-600 truncate block">{promo.brand_name || 'Brand'}</span>
                    {store && (
                      <span className="flex items-center gap-0.5 text-[10px] text-gray-400 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />{store.address}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#db2777]">
                    {promo.discount_percentage
                      ? `${promo.discount_percentage}% Off`
                      : promo.discount_flat ? `₹${promo.discount_flat} Off` : 'Offer'}
                  </span>
                  {store && (
                    <span className="flex items-center gap-0.5 text-[10px] text-gray-400">
                      <MapPin className="w-3 h-3" />{store.locality}
                    </span>
                  )}
                </div>
                <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedOffer(toProductOfferFromApi(promo, store, neighborhood))
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-2.5 py-1 rounded-full transition-colors"
                  >
                    <Info className="w-3 h-3" />
                    More Info
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {trendingDeals.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {isSearching ? `No results found for "${searchQuery}"` : `No trending deals found in ${neighborhood}`}
          </p>
          <p className="text-xs mt-1">
            {isSearching ? 'Try checking for spelling errors or clearing filters' : 'Try selecting a different area'}
          </p>
        </div>
      )}

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}

// =============================================================================
// AdBannerCard — Reusable full-width promotional banner
// =============================================================================
function AdBannerCard({ banner }: { banner: typeof AD_BANNERS[0] }) {
  return (
    <section className="mb-6">
      <div
        className={`relative bg-gradient-to-br ${banner.gradient} rounded-2xl p-5 sm:p-6 overflow-hidden`}
      >
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/2 w-32 h-32 rounded-full bg-white/5 translate-y-1/2" />

        <div className="relative z-10">
          <span className="text-[10px] font-semibold text-white/50 uppercase tracking-wider">
            Sponsored
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-white mt-1 mb-1">
            {banner.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/70 max-w-md leading-relaxed mb-3">
            {banner.subtitle}
          </p>
          <button className="inline-flex items-center gap-1.5 bg-white text-gray-900 text-xs font-bold px-4 py-1.5 rounded-full hover:bg-white/95 hover:scale-105 active:scale-95 transition-all shadow-md">
            {banner.cta}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}