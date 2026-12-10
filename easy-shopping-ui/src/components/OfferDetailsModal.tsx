import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Tag,
  Calendar,
  MapPin,
  CreditCard,
  Copy,
  Check,
  Heart,
  Share2,
  ExternalLink,
  AlertCircle,
  Store as StoreIcon,
  Building2,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { mockStores } from '../data/mockData';

// =============================================================================
// Flexible Offer Shape — Supports ApiPromotion, Promotion, and ProductOffer
// =============================================================================
export interface OfferModalItem {
  id: string | number;
  title: string;
  brand_name?: string;
  brandName?: string;
  description?: string;
  tier?: string;
  offer_type?: string;
  offerType?: string;
  discount_percentage?: number | null;
  discountPercent?: number;
  discount_flat?: number | null;
  discountFlat?: number;
  price?: number;
  originalPrice?: number;
  threshold?: number;
  cap?: number;
  coupon_code?: string;
  bank_name?: string;
  card_variant?: string;
  start_date?: string;
  startDate?: string;
  end_date?: string;
  endDate?: string;
  exclusions?: string[];
  channel?: string;
  store_id?: string | null;
  storeId?: string;
  area?: string;
  category?: string;
  clothingType?: string;
  stores?: Array<{
    id?: string;
    name?: string;
    locality?: string;
    address?: string;
    mallName?: string;
    mallLocation?: string;
  }>;
}

export interface BrandLocationItem {
  area: string;
  address: string;
  mallName?: string;
  mallLocation?: string;
}

interface OfferDetailsModalProps {
  offer: OfferModalItem | null;
  store?: {
    name?: string;
    locality?: string;
    address?: string;
    mallName?: string;
  } | null;
  brandLocations?: BrandLocationItem[];
  onClose: () => void;
}

function formatDate(iso?: string): string {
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

function formatINR(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

function buildGoogleMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function OfferDetailsModal({
  offer,
  store,
  brandLocations,
  onClose,
}: OfferDetailsModalProps) {
  const [copied, setCopied] = useState(false);

  const allStores = useAppStore((s) => s.stores);
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const trackShare = useAppStore((s) => s.trackShare);
  const currentUser = useAppStore((s) => s.currentUser);

  // Close on Escape key
  useEffect(() => {
    if (!offer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [offer, onClose]);

  // Normalize unified fields across Promotion / ApiPromotion / ProductOffer
  const normalized = useMemo(() => {
    if (!offer) return null;

    const brand = offer.brand_name || offer.brandName || 'Store Offer';
    const discountPct = offer.discount_percentage ?? offer.discountPercent ?? null;
    const discountFlat = offer.discount_flat ?? offer.discountFlat ?? null;
    const startDate = offer.start_date || offer.startDate || '';
    const endDate = offer.end_date || offer.endDate || '';
    const storeId = offer.store_id || offer.storeId || null;
    const tier = offer.tier || 'current';
    const channel = offer.channel || 'offline';

    // Resolve matching Pune stores
    const resolvedLocations: Array<{
      name: string;
      locality: string;
      address: string;
      mallName?: string;
    }> = [];

    if (brandLocations && brandLocations.length > 0) {
      brandLocations.forEach((loc) => {
        resolvedLocations.push({
          name: brand,
          locality: loc.area,
          address: loc.address,
          mallName: loc.mallName,
        });
      });
    } else if (offer.stores && offer.stores.length > 0) {
      offer.stores.forEach((s) => {
        resolvedLocations.push({
          name: s.name || brand,
          locality: s.locality || 'Pune',
          address: s.address || `${s.locality || ''}, Pune`,
          mallName: s.mallName,
        });
      });
    } else if (store) {
      resolvedLocations.push({
        name: store.name || brand,
        locality: store.locality || offer.area || 'Pune',
        address: store.address || `${store.locality || offer.area || ''}, Pune`,
        mallName: store.mallName,
      });
    } else {
      const storePool = allStores.length > 0 ? allStores : mockStores;
      const matched = storeId
        ? storePool.filter((s) => s.id === storeId)
        : storePool.filter(
            (s) =>
              s.name.toLowerCase() === brand.toLowerCase() &&
              (!offer.area || s.locality.toLowerCase() === offer.area.toLowerCase()),
          );

      matched.forEach((s) => {
        resolvedLocations.push({
          name: s.name,
          locality: s.locality,
          address: s.address || `${s.locality}, Pune`,
          
          mallName:
            ('inMallDetails' in s ? s.inMallDetails?.mallName : undefined) ??
            ('mall_name' in s ? s.mall_name : undefined),
        });
      });

      if (resolvedLocations.length === 0 && offer.area) {
        resolvedLocations.push({
          name: brand,
          locality: offer.area,
          address: `${offer.area}, Pune`,
        });
      }
    }

    return {
      id: String(offer.id),
      title: offer.title,
      brand,
      description: offer.description || '',
      discountPct,
      discountFlat,
      price: offer.price,
      originalPrice: offer.originalPrice,
      threshold: offer.threshold ?? 0,
      cap: offer.cap ?? 0,
      couponCode: offer.coupon_code || '',
      bankName: offer.bank_name || '',
      cardVariant: offer.card_variant || '',
      startDate,
      endDate,
      exclusions: offer.exclusions || [],
      tier,
      channel,
      category: offer.category,
      clothingType: offer.clothingType,
      locations: resolvedLocations,
    };
  }, [offer, store, brandLocations, allStores]);

  if (!offer || !normalized) return null;

  const isSaved = wishlistedItems.some((item) => String(item.id) === normalized.id);
  const isUpcoming = normalized.tier === 'upcoming' || normalized.tier === 'annual_sale';

  const handleCopyCode = () => {
    if (!normalized.couponCode) return;
    navigator.clipboard.writeText(normalized.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSave = () => {
    if (isSaved) {
      removeFromWishlist(normalized.id);
    } else {
      addToWishlist({
        ...(offer as any),
        id: normalized.id,
        brand_name: normalized.brand,
        title: normalized.title,
        description: normalized.description,
        tier: (normalized.tier as any) || 'current',
        start_date: normalized.startDate || new Date().toISOString(),
        end_date: normalized.endDate || new Date().toISOString(),
        discount_percentage: normalized.discountPct ?? undefined,
        discount_flat: normalized.discountFlat ?? undefined,
        threshold: normalized.threshold,
        cap: normalized.cap,
        exclusions: normalized.exclusions,
        channel: (normalized.channel as any) || 'offline',
      });
    }
  };

  const handleWhatsAppShare = () => {
    const lines = [
      `🛍️ *${normalized.brand}* — ${normalized.title}`,
      normalized.discountPct
        ? `🔥 Discount: ${normalized.discountPct}% OFF`
        : normalized.discountFlat
          ? `🔥 Discount: ${formatINR(normalized.discountFlat)} OFF`
          : '',
      normalized.price ? `💰 Offer Price: ${formatINR(normalized.price)}` : '',
      normalized.threshold > 0 ? `🧾 Min Spend: ${formatINR(normalized.threshold)}` : '',
      normalized.bankName
        ? `💳 Bank Offer: ${normalized.bankName}${normalized.cardVariant ? ` (${normalized.cardVariant})` : ''}`
        : '',
      normalized.couponCode ? `🎟️ Code: ${normalized.couponCode}` : '',
      normalized.startDate && normalized.endDate
        ? `📅 Valid: ${formatDate(normalized.startDate)} → ${formatDate(normalized.endDate)}`
        : '',
      normalized.locations[0]
        ? `📍 Location: ${normalized.locations[0].locality}, Pune`
        : '',
      `🔗 Shared via Easy Shopping App`,
    ].filter(Boolean);

    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');

    if (currentUser?.id) {
      trackShare(normalized.id, 'whatsapp');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[88vh] overflow-y-auto shadow-2xl border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div
          className={`px-5 pt-5 pb-4 rounded-t-3xl relative ${
            isUpcoming
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
              : 'bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer details"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
              {normalized.tier === 'upcoming'
                ? '⚡ Upcoming Offer'
                : normalized.tier === 'annual_sale'
                  ? '📅 Annual Sale'
                  : '● Live Offer'}
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/15 capitalize">
              {normalized.channel === 'both' ? 'In-Store & Online' : normalized.channel}
            </span>
          </div>

          <p className="text-xs font-semibold text-white/85 uppercase tracking-wide">
            {normalized.brand}
          </p>
          <h2 className="text-lg font-extrabold leading-snug mt-0.5 pr-8">
            {normalized.title}
          </h2>
        </div>

        {/* ── Body ───────────────────────────────────────────────────────── */}
        <div className="p-5 space-y-4">
          {/* Discount & Pricing Highlight */}
          <div className="bg-fuchsia-50/70 border border-fuchsia-200 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              {normalized.discountPct ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-[#db2777]">
                    {normalized.discountPct}%
                  </span>
                  <span className="text-sm font-bold text-gray-700">OFF</span>
                </div>
              ) : normalized.discountFlat ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-[#db2777]">
                    {formatINR(normalized.discountFlat)}
                  </span>
                  <span className="text-sm font-bold text-gray-700">FLAT OFF</span>
                </div>
              ) : (
                <span className="text-xl font-extrabold text-[#db2777]">
                  Special Store Promotion
                </span>
              )}

              {normalized.price !== undefined && (
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-base font-bold text-gray-900">
                    {formatINR(normalized.price)}
                  </span>
                  {normalized.originalPrice && normalized.originalPrice > normalized.price && (
                    <span className="text-xs text-gray-400 line-through">
                      {formatINR(normalized.originalPrice)}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="text-right space-y-1">
              {normalized.threshold > 0 && (
                <p className="text-xs font-semibold text-gray-700">
                  Min Spend: <span className="text-[#db2777]">{formatINR(normalized.threshold)}</span>
                </p>
              )}
              {normalized.cap > 0 && (
                <p className="text-[11px] text-gray-500">
                  Max Cap: {formatINR(normalized.cap)}
                </p>
              )}
              {(normalized.category || normalized.clothingType) && (
                <p className="text-[11px] font-medium text-gray-600">
                  {[normalized.category, normalized.clothingType].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          {normalized.description && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                Offer Details
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {normalized.description}
              </p>
            </div>
          )}

          {/* Coupon Code */}
          {normalized.couponCode && (
            <div className="flex items-center justify-between bg-amber-50 border border-dashed border-amber-300 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-amber-600" />
                <div>
                  <p className="text-[10px] font-semibold text-amber-700 uppercase">
                    Promo Code
                  </p>
                  <code className="text-sm font-mono font-extrabold text-gray-900 tracking-wider">
                    {normalized.couponCode}
                  </code>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {/* Bank / Card Offer */}
          {normalized.bankName && (
            <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-200 rounded-xl p-3.5">
              <CreditCard className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-indigo-900">
                  {normalized.bankName} Card Benefit
                </p>
                <p className="text-xs text-indigo-700 mt-0.5">
                  {normalized.cardVariant
                    ? `Applicable on ${normalized.cardVariant}`
                    : `Applicable on eligible ${normalized.bankName} Credit/Debit cards`}
                </p>
              </div>
            </div>
          )}

          {/* Validity Period */}
          {(normalized.startDate || normalized.endDate) && (
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3.5">
              <Calendar className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <div>
                <p className="text-[11px] font-semibold text-gray-500">Validity Period</p>
                <p className="text-xs font-bold text-gray-800">
                  {formatDate(normalized.startDate)} → {formatDate(normalized.endDate)}
                </p>
              </div>
            </div>
          )}

          {/* Store Locations in Pune (External Google Maps Links Only) */}
          {normalized.locations.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                <StoreIcon className="w-3.5 h-3.5" />
                Pune Store Location{normalized.locations.length > 1 ? 's' : ''}
              </h3>
              <div className="space-y-2">
                {normalized.locations.map((loc, idx) => {
                  const mapsUrl = buildGoogleMapsUrl(
                    `${loc.name} ${loc.mallName || ''} ${loc.address} Pune`,
                  );
                  return (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl border border-gray-200 bg-white"
                    >
                      <div className="min-w-0">
                        {loc.mallName && (
                          <p className="text-xs font-bold text-amber-700 flex items-center gap-1 mb-0.5">
                            <Building2 className="w-3.5 h-3.5" />
                            {loc.mallName}
                          </p>
                        )}
                        <p className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#db2777] flex-shrink-0" />
                          {loc.locality}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5 pl-4">
                          {loc.address}
                        </p>
                      </div>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold flex-shrink-0 transition-colors"
                      >
                        Google Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Exclusions */}
          {normalized.exclusions.length > 0 && (
            <div className="flex items-start gap-2 bg-rose-50/70 border border-rose-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold text-rose-800">Exclusions & Terms</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  {normalized.exclusions.join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer Actions ─────────────────────────────────────────────── */}
        <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex items-center gap-3 rounded-b-3xl">
          <button
            type="button"
            onClick={handleToggleSave}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              isSaved
                ? 'bg-pink-50 text-[#db2777] border-[#db2777]'
                : 'bg-white text-gray-700 border-gray-300 hover:border-[#db2777] hover:text-[#db2777]'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isSaved ? '#db2777' : 'none'}
            />
            {isSaved ? 'Saved in Wishlist' : 'Save Offer'}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Share on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}