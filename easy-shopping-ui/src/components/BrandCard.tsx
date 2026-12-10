import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Building2,
  MapPin,
  Store,
  ChevronLeft,
  Share2,
  Calendar,
  Banknote,
  Tag,
  Clock,
  Navigation,
  Sparkles,
  Shield,
  Info,
} from 'lucide-react';
import { useAppStore, type ApiPromotion } from '../store/appStore';
import type { BrandEntry } from '../data/brands';
import { getInitials } from '../data/brands';
import OfferDetailsModal from './OfferDetailsModal';

// =============================================================================
// Offer helpers
// =============================================================================
export function getBrandOffers(brand: BrandEntry, allPromotions: ApiPromotion[]): ApiPromotion[] {
  return allPromotions.filter((p) => {
    const matchBrand = p.brand_name?.toLowerCase() === brand.name.toLowerCase();
    const matchStore = p.store_id ? brand.storeIds.includes(p.store_id) : false;
    const matchStoresArray = p.stores?.some((s) => brand.storeIds.includes(s.id)) || false;
    return matchBrand || matchStore || matchStoresArray;
  });
}

function getOfferCount(brand: BrandEntry, allPromotions: ApiPromotion[]): number {
  return getBrandOffers(brand, allPromotions).length;
}

function getOfferIcon(tier: string) {
  if (tier === 'upcoming' || tier === 'annual_sale') return Calendar;
  if (tier === 'current' || tier === 'ongoing') return Tag;
  return Tag;
}

function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function isUpcoming(promo: ApiPromotion): boolean {
  return ['upcoming', 'annual_sale'].includes(promo.tier);
}

// =============================================================================
// BrandCard — Simplified Grid Card (reusable across pages)
// =============================================================================
export function BrandCard({
  brand,
  onClick,
}: {
  brand: BrandEntry;
  onClick: () => void;
}) {
  const promotions = useAppStore((s) => s.promotions);
  const offerCount = getOfferCount(brand, promotions);

  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'relative flex flex-col items-center gap-3 w-full max-w-[160px] mx-auto ' +
        'p-4 rounded-2xl border-2 transition-all duration-300 ' +
        'border-gray-200 bg-white hover:border-gray-300 shadow-sm hover:shadow-md hover:-translate-y-0.5'
      }
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold text-white shadow-md"
        style={{ backgroundColor: brand.color }}
      >
        {getInitials(brand.name)}
      </div>

      <span className="text-sm font-semibold text-center leading-tight text-gray-900">
        {brand.name}
      </span>

      <span className="inline-flex items-center gap-1 text-xs font-semibold text-fuchsia-600 bg-fuchsia-50 px-2.5 py-0.5 rounded-full">
        <Store className="w-3 h-3" />
        {offerCount} Offer{offerCount !== 1 ? 's' : ''}
      </span>

      <div className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
        <ChevronRight className="w-3 h-3 text-gray-400" />
      </div>
    </button>
  );
}

// =============================================================================
// BrandDetailsView — Inline detail (reusable across pages)
// =============================================================================
export function BrandDetailsView({
  brand,
  onBack,
}: {
  brand: BrandEntry;
  onBack: () => void;
}) {
  const [selectedOffer, setSelectedOffer] = useState<ApiPromotion | null>(null);

  const wishlistedBrands = useAppStore((s) => s.wishlistedBrands);
  const addToWishlistedBrands = useAppStore((s) => s.addToWishlistedBrands);
  const removeFromWishlistedBrands = useAppStore((s) => s.removeFromWishlistedBrands);
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const triggerRegistration = useAppStore((s) => s.triggerRegistration);
  const promotions = useAppStore((s) => s.promotions);

  const trackShare = useAppStore((s) => s.trackShare);
  const currentUser = useAppStore((s) => s.currentUser);

  const offers = useMemo(() => getBrandOffers(brand, promotions), [brand, promotions]);

  const isWishlisted =
    wishlistedBrands.includes(brand.name) ||
    (offers.length > 0 &&
      offers.some((offer) =>
        wishlistedItems.some((item) => String(item.id) === String(offer.id)),
      ));

  const toggleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlistedBrands(brand.name);
      const brandPromoIds = new Set(offers.map((o) => String(o.id)));
      wishlistedItems.forEach((p) => {
        if (brandPromoIds.has(String(p.id))) {
          removeFromWishlist(String(p.id));
        }
      });
    } else {
      addToWishlistedBrands(brand.name);
      offers.forEach((promo) => {
        addToWishlist(promo);
      });
    }
  };

  const sortedOffers = useMemo(() => {
    return [...offers].sort((a, b) => {
      const aUpcoming = isUpcoming(a);
      const bUpcoming = isUpcoming(b);
      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;
      return 0;
    });
  }, [offers]);

  const bankOffers = useMemo(
    () => sortedOffers.filter((p) => p.bank_name),
    [sortedOffers],
  );
  const nonBankOffers = useMemo(
    () => sortedOffers.filter((p) => !p.bank_name),
    [sortedOffers],
  );

  const handleShare = () => {
    triggerRegistration(() => {
      const locationTexts = brand.locations
        .map((loc) => {
          const base = `📍 ${loc.area}: ${loc.address}`;
          //return loc.mallName.trim()
          return (loc.mallName ?? '').trim()
            ? `${base}\n   🏬 Inside ${loc.mallName} — ${loc.mallLocation}`
            : base;
        })
        .join('\n');

      const offerTexts =
        sortedOffers.length > 0
          ? sortedOffers
              .map((p, i) => {
                let line = `${i + 1}. ${p.title}`;
                if (p.start_date && p.end_date) {
                  line += `\n   📅 ${formatDate(p.start_date)} → ${formatDate(p.end_date)}`;
                }
                if (p.bank_name) {
                  line += `\n   💳 ${p.bank_name}${p.card_variant ? ` · ${p.card_variant}` : ''}`;
                }
                if (p.threshold) line += ` (Min: ₹${p.threshold})`;
                if (p.discount_percentage) line += ` — ${p.discount_percentage}% off`;
                if (p.discount_flat) line += ` — ₹${p.discount_flat} flat`;
                return line;
              })
              .join('\n\n')
          : 'No active offers at the moment.';

      const message = [
        `🛍️ *${brand.name} — Shopping Deals*`,
        ``,
        `📍 *Store Locations:*`,
        locationTexts,
        ``,
        `🎫 *Offers (${sortedOffers.length}):*`,
        offerTexts,
        ``,
        `🔗 Via Easy Shopping App`,
      ].join('\n');

      const encoded = encodeURIComponent(message);
      window.open(`https://wa.me/?text=${encoded}`, '_blank');

      if (currentUser?.id && sortedOffers.length > 0) {
        trackShare(sortedOffers[0].id, 'whatsapp');
      }
    });
  };

  return (
    <div className="pb-8">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700 mb-4 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        All Brands
      </button>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold text-white shadow-md flex-shrink-0"
            style={{ backgroundColor: brand.color }}
          >
            {getInitials(brand.name)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{brand.name}</h2>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {brand.locations.length} location{brand.locations.length > 1 ? 's' : ''} ·{' '}
              {offers.length} offer{offers.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={toggleWishlist}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                isWishlisted ? 'text-[#db2777]' : 'text-gray-400'
              }`}
              fill={isWishlisted ? '#db2777' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="p-2 rounded-full bg-green-50 hover:bg-green-100 transition-colors"
            title="Share via WhatsApp"
          >
            <Share2 className="w-5 h-5 text-green-600" />
          </button>
        </div>
      </div>

      {/* Store Locations */}
      <section className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Navigation className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-gray-800">Store Locations</h3>
        </div>
        <div className="space-y-3">
          {brand.locations.map((loc, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-gray-200 bg-white space-y-1.5"
            >
              {loc.mallName && (
                <div className="flex items-start gap-2 pb-2 border-b border-gray-100">
                  <Building2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      🏬 {loc.mallName}
                    </p>
                    {loc.mallLocation && (
                      <p className="text-xs text-gray-500 mt-0.5">{loc.mallLocation}</p>
                    )}
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{loc.area}</p>
                  <p className="text-xs text-gray-500">{loc.address}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {sortedOffers.length === 0 && (
        <div className="flex flex-col items-center py-10 text-center">
          <Sparkles className="w-10 h-10 text-gray-300 mb-2" />
          <p className="text-sm text-gray-400 font-medium">No offers right now</p>
          <p className="text-xs text-gray-400 mt-1">
            Check back soon for new promotions at {brand.name}
          </p>
        </div>
      )}

      {/* Upcoming / Annual Sale Offers */}
      {sortedOffers.filter(isUpcoming).length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-bold text-gray-800">
              Upcoming Sale Events
            </h3>
          </div>
          <div className="space-y-2.5">
            {sortedOffers.filter(isUpcoming).map((promo) => (
              <OfferCard
                key={promo.id}
                promo={promo}
                onMoreInfo={() => setSelectedOffer(promo)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Active Offers */}
      {nonBankOffers.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-gray-800">Active Offers</h3>
          </div>
          <div className="space-y-2.5">
            {nonBankOffers.map((promo) => (
              <OfferCard
                key={promo.id}
                promo={promo}
                onMoreInfo={() => setSelectedOffer(promo)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Bank / Card Offers */}
      {bankOffers.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Banknote className="w-4 h-4 text-fuchsia-600" />
            <h3 className="text-sm font-bold text-gray-800">Bank & Card Offers</h3>
          </div>
          <div className="space-y-2.5">
            {bankOffers.map((promo) => (
              <OfferCard
                key={promo.id}
                promo={promo}
                onMoreInfo={() => setSelectedOffer(promo)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <Shield className="w-3 h-3" />
          <span>
            Verified Pune region data · Offer validity dates subject to change
          </span>
        </div>
      </div>

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        brandLocations={brand.locations}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}

// =============================================================================
// OfferCard — Individual offer display with "More Info" trigger
// =============================================================================
export function OfferCard({
  promo,
  onMoreInfo,
}: {
  promo: ApiPromotion;
  onMoreInfo?: () => void;
}) {
  const Icon = getOfferIcon(promo.tier);
  const isUpcomingPromo = isUpcoming(promo);

  return (
    <div
      className={`p-3.5 rounded-xl border transition-colors ${
        isUpcomingPromo
          ? 'border-amber-200 bg-amber-50/30'
          : 'border-emerald-200 bg-emerald-50/30'
      }`}
    >
      <div className="flex items-start gap-2">
        <Icon
          className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
            isUpcomingPromo ? 'text-amber-600' : 'text-emerald-600'
          }`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-gray-900 leading-snug">
              {promo.title}
            </p>
            {onMoreInfo && (
              <button
                type="button"
                onClick={onMoreInfo}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-700 bg-fuchsia-50 hover:bg-fuchsia-100 border border-fuchsia-200 px-2.5 py-1 rounded-full flex-shrink-0 transition-colors"
              >
                <Info className="w-3 h-3" />
                More Info
              </button>
            )}
          </div>

          {promo.description && (
            <p className="text-xs text-gray-500 mt-0.5">{promo.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
            {promo.start_date && promo.end_date && (
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                <Clock className="w-3 h-3" />
                {formatDate(promo.start_date)} → {formatDate(promo.end_date)}
              </span>
            )}

            {promo.threshold && promo.threshold > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                Min: ₹{promo.threshold}
              </span>
            )}

            {promo.discount_percentage !== null && promo.discount_percentage !== undefined && (
              <span className="text-[11px] font-bold text-fuchsia-600 bg-fuchsia-50 px-1.5 py-0.5 rounded">
                {promo.discount_percentage}% off
              </span>
            )}
            {promo.discount_flat !== null &&
              promo.discount_flat !== undefined &&
              promo.discount_flat > 0 && (
                <span className="text-[11px] font-bold text-fuchsia-600 bg-fuchsia-50 px-1.5 py-0.5 rounded">
                  ₹{promo.discount_flat} flat
                </span>
              )}
          </div>

          {promo.bank_name && (
            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-200/50">
              <Banknote className="w-3 h-3 text-indigo-500" />
              <span className="text-[11px] font-medium text-indigo-700">
                {promo.bank_name}
              </span>
              {promo.card_variant && (
                <span className="text-[10px] text-gray-400">· {promo.card_variant}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}