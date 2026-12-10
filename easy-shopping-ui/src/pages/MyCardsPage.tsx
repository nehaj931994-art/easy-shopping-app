import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { mockStores, mockPromotions } from '../data/mockData';
import { mockOffers } from '../data/mockOffers';
import { useAppStore } from '../store/appStore';
import type { UserCard, Promotion } from '../data/mockData';
import OfferDetailsModal from '../components/OfferDetailsModal';
import type { ProductOffer } from './ResultsFeed';
import {
  CreditCard,
  BadgeCheck,
  Plus,
  X,
  Lock,
  Search,
  Store,
  Building2,
  Shirt,
  Heart,
  Share2,
  Bell,
  Calendar,
  ChevronDown,
  Info,
  ShoppingBag,
  Clock,
  Zap,
  TrendingUp,
} from 'lucide-react';

// ── Shared helpers ──────────────────────────────────────────────────────────
const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];
function isBlocked(name: string): boolean {
  return BLOCKED_KEYWORDS.some((kw) => name.toLowerCase().includes(kw));
}

const TIER_ORDER: Record<string, number> = { upcoming: 0, current: 1, annual_sale: 2 };

// ── Map Promotion to ProductOffer for OfferDetailsModal ──────────────────────
function toProductOfferFromPromotion(
  promo: Promotion,
  store?: (typeof mockStores)[number],
  clothingType?: string,
): ProductOffer {
  const discountPercent = promo.discount_percentage ?? undefined;
  const discountFlat = promo.discount_flat ?? undefined;
  const offerType: ProductOffer['offerType'] = discountPercent
    ? 'percentage'
    : discountFlat
      ? 'flat'
      : 'percentage';

  const basePrice = promo.threshold > 0 ? promo.threshold : 1999;
  const finalPrice = discountPercent
    ? Math.round(basePrice * (1 - discountPercent / 100))
    : discountFlat
      ? Math.max(0, basePrice - discountFlat)
      : basePrice;

  const isUpcoming =
    promo.tier === 'upcoming' || new Date(promo.start_date) > new Date();

  return {
    id: promo.id,
    brandName: promo.brand_name,
    storeId: promo.store_id ?? '',
    area: store?.locality || 'Pune',
    category: clothingType || 'All',
    clothingType: clothingType || 'Apparel',
    price: finalPrice,
    originalPrice: basePrice,
    offerType,
    discountPercent,
    discountFlat,
    tier: isUpcoming ? 'upcoming' : 'current',
    title: promo.title,
    description: promo.description,
    startDate: promo.start_date,
    endDate: promo.end_date,
    threshold: promo.threshold,
  };
}

// ── WhatsApp Share URL Builder ──────────────────────────────────────────────
const DEAL_BASE_URL = 'https://easyshopping.app/deals';

function buildWhatsAppUrl(
  title: string,
  discount: string,
  brandName: string,
  validTill: string,
  storeName?: string,
): string {
  const parts: string[] = [];
  parts.push(`🎯 *${title}*`);
  parts.push(`💸 ${discount}`);
  parts.push(`🏷️ ${brandName}`);
  if (storeName) parts.push(`📍 ${storeName}`);
  parts.push(`📅 Valid till: ${validTill}`);
  parts.push(`🔗 ${DEAL_BASE_URL}`);
  return `https://wa.me/?text=${encodeURIComponent(parts.join('\n'))}`;
}

// ── Clothing Type Mapping (from store tags) ─────────────────────────────────
const CLOTHING_TYPE_LABELS: Record<string, string> = {
  ethnic: 'Ethnic Wear',
  sarees: 'Ethnic Wear',
  sportswear: 'Activewear',
  athleisure: 'Activewear',
  menswear: 'Menswear',
  womenswear: 'Womenswear',
  kids: 'Kids',
  footwear: 'Footwear',
  denim: 'Denim',
  casual: 'Casual',
  formal: 'Formal',
  premium: 'Premium',
  luxury: 'Luxury',
  accessories: 'Accessories',
  home: 'Home',
  jackets: 'Outerwear',
  polo: 'Casual',
  underwear: 'Essentials',
};

function getClothingTypesFromTags(tags: string[]): string[] {
  const types = new Set<string>();
  tags.forEach((tag) => {
    const label = CLOTHING_TYPE_LABELS[tag.toLowerCase()];
    if (label) types.add(label);
  });
  return Array.from(types).sort();
}

// =============================================================================
// Autocomplete Search — cross-reference data for real-time suggestion dropdown
// =============================================================================
function buildSuggestionSet(
  query: string,
  stores: typeof mockStores,
  promotions: Promotion[],
  offers: Promotion[],
): string[] {
  if (!query) return [];
  const lower = query.toLowerCase();
  const results = new Set<string>();

  // ── Match Store names (Jaihind Retail only, no mills) ───────────────
  stores.forEach((s) => {
    if (!isBlocked(s.name) && s.name.toLowerCase().includes(lower)) {
      results.add(s.name);
    }
  });

  // ── Match Brand names ────────────────────────────────────────────────
  const allOffers = [...promotions, ...offers];
  allOffers.forEach((p) => {
    if (!isBlocked(p.brand_name) && p.brand_name.toLowerCase().includes(lower)) {
      results.add(p.brand_name);
    }
  });

  // ── Match Clothing Types ─────────────────────────────────────────────
  Object.values(CLOTHING_TYPE_LABELS).forEach((label) => {
    if (label.toLowerCase().includes(lower)) {
      results.add(label);
    }
  });

  // ── Match Banks ──────────────────────────────────────────────────────
  const BANKS_LIST = ['HDFC', 'Axis', 'SBI', 'ICICI'];
  BANKS_LIST.forEach((b) => {
    if (b.toLowerCase().includes(lower)) {
      results.add(b);
    }
  });

  // ── Match Card Variants ──────────────────────────────────────────────
  const TIER_MAP_REF: Record<string, string[]> = {
    HDFC: ['Millennia', 'Signature', 'Platinum', 'Infinia'],
    Axis: ['Select', 'Privilege', 'Magnus', 'Samurai'],
    SBI: ['Elite', 'SimplyCLICK', 'Select', 'Prime'],
    ICICI: ['Sapphire', 'Ruby', 'Platinum', 'Signature'],
  };
  BANKS_LIST.flatMap((bank) =>
    TIER_MAP_REF[bank].flatMap((tier) =>
      ['credit', 'debit'].map(
        (ct) => `${bank} ${tier} ${ct.charAt(0).toUpperCase() + ct.slice(1)}`,
      ),
    ),
  ).forEach((v) => {
    if (v.toLowerCase().includes(lower)) {
      results.add(v);
    }
  });

  return Array.from(results).sort().slice(0, 8);
}

// Card brand emojis
const CARD_BRAND_EMOJI: Record<string, string> = {
  'HDFC Millennia Credit': '💎',
  'SBI Elite Debit': '🏦',
  'Axis Flipkart Visa': '🛍️',
};

// ── Date helpers for ongoing vs upcoming classification ─────────────────────
function isOfferCurrentlyActive(offer: Promotion): boolean {
  const now = new Date();
  const start = new Date(offer.start_date);
  const end = new Date(offer.end_date);
  return start <= now && end > now;
}

function isOfferUpcoming(offer: Promotion): boolean {
  const now = new Date();
  const start = new Date(offer.start_date);
  return start > now;
}

// =============================================================================
// ADD CARD MODAL — Strict pre-defined selection data (Last 4 Digits removed)
// =============================================================================
const BANKS = ['HDFC', 'Axis', 'SBI', 'ICICI'] as const;
type Bank = (typeof BANKS)[number];
const CARD_TYPES = ['credit', 'debit'] as const;
type CardType = (typeof CARD_TYPES)[number];
const CARD_NETWORKS = ['Visa', 'Mastercard', 'Rupay', 'Amex'] as const;
type CardNetwork = (typeof CARD_NETWORKS)[number];

const TIER_MAP: Record<Bank, string[]> = {
  HDFC: ['Millennia', 'Signature', 'Platinum', 'Infinia'],
  Axis: ['Select', 'Privilege', 'Magnus', 'Samurai'],
  SBI: ['Elite', 'SimplyCLICK', 'Select', 'Prime'],
  ICICI: ['Sapphire', 'Ruby', 'Platinum', 'Signature'],
};

const BANK_COLORS: Record<Bank, { bg: string; text: string; border: string; logo: string }> = {
  HDFC: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-300', logo: '🏦' },
  Axis: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-300', logo: '🏛️' },
  SBI: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-300', logo: '🇮🇳' },
  ICICI: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-300', logo: '💳' },
};

// All known card variants for search matching (derived from TIER_MAP)
const ALL_CARD_VARIANTS: string[] = BANKS.flatMap((bank) =>
  TIER_MAP[bank].flatMap((tier) =>
    CARD_TYPES.map((ct) => `${bank} ${tier} ${ct.charAt(0).toUpperCase() + ct.slice(1)}`),
  ),
);

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (card: UserCard) => void;
  prefillBank?: string | null;
}

function AddCardModal({ isOpen, onClose, onSave, prefillBank }: AddCardModalProps) {
  const [bank, setBank] = useState<Bank | null>(
    prefillBank && BANKS.includes(prefillBank as Bank) ? (prefillBank as Bank) : null,
  );
  const [cardType, setCardType] = useState<CardType | null>(null);
  const [cardNetwork, setCardNetwork] = useState<CardNetwork | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const tiers = bank ? TIER_MAP[bank] : [];
  const canSave = bank !== null && cardType !== null && cardNetwork !== null && selectedTier !== null;

  const handleSave = useCallback(() => {
    if (!canSave) return;
    const variant = `${bank} ${selectedTier} ${cardType.charAt(0).toUpperCase() + cardType.slice(1)}`;
    const cardId = `${bank.toLowerCase()}-${selectedTier.toLowerCase()}-${cardType}`;
    onSave({
      card_id: cardId,
      bank_name: bank,
      card_variant: variant,
      card_type: cardType,
      card_network: cardNetwork,
    });
    setSaved(true);
    setTimeout(() => {
      setBank(null);
      setCardType(null);
      setCardNetwork(null);
      setSelectedTier(null);
      setSaved(false);
      onClose();
    }, 800);
  }, [bank, cardType, cardNetwork, selectedTier, canSave, onSave, onClose]);

  const resetForm = useCallback(() => {
    setBank(null);
    setCardType(null);
    setCardNetwork(null);
    setSelectedTier(null);
    setSaved(false);
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={resetForm} />
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 pb-8 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-gray-300 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-1">
          <Plus className="w-5 h-5 text-[#db2777]" />Add New Card
        </h2>
        <p className="text-xs text-gray-500 mb-5">
          Select from pre-defined bank and card options to ensure accurate offer matching.
        </p>

        {saved && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex items-center gap-2">
            <BadgeCheck className="w-4 h-4" />Card saved successfully!
          </div>
        )}

        {/* Bank */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#db2777]" />Select Bank
          </label>
          <div className="grid grid-cols-2 gap-2">
            {BANKS.map((b) => {
              const color = BANK_COLORS[b];
              const isSelected = bank === b;
              return (
                <button
                  key={b}
                  onClick={() => {
                    setBank(isSelected ? null : b);
                    setSelectedTier(null);
                  }}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-semibold transition-all active:scale-95 ${
                    isSelected
                      ? 'border-[#db2777] bg-pink-50 text-[#db2777] shadow-md shadow-pink-200/40'
                      : `${color.bg} ${color.border} ${color.text} border hover:shadow-sm`
                  }`}
                >
                  <span className="text-lg">{color.logo}</span>
                  <span>{b}</span>
                  {isSelected && <BadgeCheck className="w-4 h-4 ml-auto text-[#db2777]" />}
                </button>
              );
            })}
          </div>
        </div>

        {bank && (
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Card Type</label>
            <div className="flex gap-2">
              {CARD_TYPES.map((ct) => (
                <button
                  key={ct}
                  onClick={() => setCardType(ct)}
                  className={`flex-1 px-4 py-3 rounded-xl border-2 text-sm font-semibold capitalize transition-all active:scale-95 ${
                    cardType === ct
                      ? 'border-[#db2777] bg-pink-50 text-[#db2777] shadow-md shadow-pink-200/40'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {ct === 'credit' ? '💳 Credit Card' : '🏧 Debit Card'}
                </button>
              ))}
            </div>
          </div>
        )}
        {bank && (
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{bank} Card Tier</label>
            <div className="grid grid-cols-2 gap-2">
              {tiers.map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedTier(tier)}
                  className={`px-3 py-3 rounded-xl border-2 text-sm font-semibold transition-all active:scale-95 ${
                    selectedTier === tier
                      ? 'border-[#db2777] bg-pink-50 text-[#db2777] shadow-md shadow-pink-200/40'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        )}
        {bank && (
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Card Network</label>
            <div className="flex flex-wrap gap-2">
              {CARD_NETWORKS.map((net) => (
                <button
                  key={net}
                  onClick={() => setCardNetwork(net)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all active:scale-95 ${
                    cardNetwork === net
                      ? 'border-[#db2777] bg-pink-50 text-[#db2777] shadow-md shadow-pink-200/40'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {net}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* ── Last 4 Digits field REMOVED per requirement ── */}

        {bank && cardType && selectedTier && cardNetwork && (
          <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-[#db2777]/10 to-purple-100 border border-pink-200">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">Your Card Preview</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-lg">
                {BANK_COLORS[bank].logo}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {bank} {selectedTier} {cardType.charAt(0).toUpperCase() + cardType.slice(1)}
                </p>
                <p className="text-[10px] text-gray-500">{cardNetwork}</p>
              </div>
            </div>
          </div>
        )}
        <div className="flex gap-3">
          <button
            onClick={resetForm}
            className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave || saved}
            className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold text-white transition-all active:scale-95 ${
              canSave && !saved
                ? 'bg-gradient-to-r from-[#db2777] to-[#e11d48] shadow-lg shadow-pink-300/40 hover:shadow-xl'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {saved ? '✓ Saved!' : 'Save Card'}
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// Offer Card Component — full details in clean HTML tabular format
// =============================================================================
interface OfferCardProps {
  promo: Promotion;
  storeName?: string;
  clothingType?: string;
  onMoreInfo: () => void;
}

function OfferCard({ promo, storeName, clothingType, onMoreInfo }: OfferCardProps) {
  const { wishlistedItems, addToWishlist, removeFromWishlist } = useAppStore();
  const { activeReminders, addReminder, removeReminder } = useAppStore();
  const triggerRegistration = useAppStore((s) => s.triggerRegistration);

  const isWishlisted = wishlistedItems.some((w) => w.id === promo.id);
  const isReminded = activeReminders.some((r) => r.id === promo.id);

  const formatDate = (d: string) => {
    const date = new Date(d);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const discountLabel = promo.discount_percentage
    ? `${promo.discount_percentage}% Off`
    : promo.discount_flat
      ? `₹${promo.discount_flat} Off`
      : 'Special Offer';

  const now = new Date();
  const startDate = new Date(promo.start_date);
  const isUpcoming = promo.tier === 'upcoming' || startDate > now;

  const handleShare = useCallback(() => {
    triggerRegistration(() => {
      const store = promo.store_id ? mockStores.find((s) => s.id === promo.store_id) : undefined;
      const url = buildWhatsAppUrl(
        promo.title,
        discountLabel,
        promo.brand_name,
        formatDate(promo.end_date),
        store?.name,
      );
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }, [promo, discountLabel, triggerRegistration]);

  const handleReminderToggle = useCallback(() => {
    triggerRegistration(() => {
      if (isReminded) {
        removeReminder(promo.id);
      } else {
        addReminder(promo);
      }
    });
  }, [isReminded, promo, addReminder, removeReminder, triggerRegistration]);

  const handleWishlistToggle = useCallback(() => {
    if (isWishlisted) {
      removeFromWishlist(promo.id);
    } else {
      addToWishlist(promo);
    }
  }, [isWishlisted, promo, addToWishlist, removeFromWishlist]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex-shrink-0 w-[280px] snap-start">
      {/* Header */}
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-gray-900 leading-tight line-clamp-2">{promo.title}</h4>
            <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{promo.description}</p>
          </div>
          <span className="text-xs font-bold text-[#db2777] flex-shrink-0 whitespace-nowrap">{discountLabel}</span>
        </div>
      </div>

      {/* ── Discount Details Table (HTML tabular format) ─────────────────── */}
      <div className="px-3 py-2">
        <table className="w-full text-[10px] border-collapse">
          <tbody>
            {/* Date Range */}
            <tr className="border-b border-gray-50">
              <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                <Calendar className="w-3 h-3" />
              </td>
              <td className="py-1 text-gray-600">
                <span className="text-gray-400">Valid:</span>{' '}
                <span className="font-medium text-gray-800">
                  {formatDate(promo.start_date)} — {formatDate(promo.end_date)}
                </span>
              </td>
            </tr>

            {/* Merchant / Brand */}
            <tr className="border-b border-gray-50">
              <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                {storeName ? <Store className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
              </td>
              <td className="py-1 text-gray-600">
                <span className="text-gray-400">{storeName ? 'Store:' : 'Brand:'}</span>{' '}
                <span className="font-medium text-gray-800 truncate">
                  {storeName || promo.brand_name}
                </span>
              </td>
            </tr>

            {/* Clothing Type */}
            {clothingType && (
              <tr className="border-b border-gray-50">
                <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                  <Shirt className="w-3 h-3" />
                </td>
                <td className="py-1 text-gray-600">
                  <span className="text-gray-400">Category:</span>{' '}
                  <span className="font-medium text-purple-600">{clothingType}</span>
                </td>
              </tr>
            )}

            {/* Discount */}
            <tr className="border-b border-gray-50">
              <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                <BadgeCheck className="w-3 h-3" />
              </td>
              <td className="py-1 text-gray-600">
                <span className="text-gray-400">Discount:</span>{' '}
                <span className="font-bold text-[#db2777]">{discountLabel}</span>
              </td>
            </tr>

            {/* Min Purchase */}
            {promo.threshold > 0 && (
              <tr className="border-b border-gray-50">
                <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                  <Info className="w-3 h-3" />
                </td>
                <td className="py-1 text-gray-600">
                  <span className="text-gray-400">Min Purchase:</span>{' '}
                  <span className="font-medium text-gray-800">₹{promo.threshold}</span>
                  {promo.cap > 0 && (
                    <>
                      {' '}
                      <span className="text-gray-300">|</span>{' '}
                      <span className="text-gray-400">Cap:</span>{' '}
                      <span className="font-medium text-gray-800">₹{promo.cap}</span>
                    </>
                  )}
                </td>
              </tr>
            )}

            {/* Offer Status (Live / Upcoming) */}
            <tr>
              <td className="py-1 pr-2 text-gray-400 w-8 align-top">
                <Clock className="w-3 h-3" />
              </td>
              <td className="py-1">
                {isUpcoming ? (
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Upcoming
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live Now
                  </span>
                )}
              </td>
            </tr>
          </tbody>
        </table>

        {/* T&C */}
        {promo.exclusions.length > 0 && (
          <details className="text-gray-400 mt-1.5 border-t border-gray-50 pt-1.5">
            <summary className="cursor-pointer hover:text-gray-600 text-[9px] font-medium">
              Terms & Conditions
            </summary>
            <ul className="mt-1 pl-3 list-disc space-y-0.5 text-[9px] text-gray-500">
              {promo.exclusions.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {/* ── Action Bar ──────────────────────────────────────────────────── */}
      <div className="px-3 py-2 border-t border-gray-100 flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={handleWishlistToggle}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
            isWishlisted
              ? 'bg-red-50 text-red-600 border border-red-200'
              : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-500'
          }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <Heart className={`w-3 h-3 ${isWishlisted ? 'fill-current' : ''}`} />
          Save
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-gray-50 text-gray-600 border border-gray-200 hover:bg-green-50 hover:text-green-600 transition-colors"
          title="Share via WhatsApp"
        >
          <Share2 className="w-3 h-3" />
          Share
        </button>

        {isUpcoming && (
          <button
            type="button"
            onClick={handleReminderToggle}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
              isReminded
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-amber-50 hover:text-amber-600'
            }`}
            title={isReminded ? 'Cancel Reminder' : 'Set Reminder'}
          >
            <Bell className={`w-3 h-3 ${isReminded ? 'fill-current' : ''}`} />
            Remind
          </button>
        )}

        <button
          type="button"
          onClick={onMoreInfo}
          className="ml-auto flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition-colors"
          title="More Info"
        >
          <Info className="w-3 h-3" />
          More Info
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// Dual Sub-Section: Ongoing + Upcoming for a given offer list
// =============================================================================
interface DualOfferSectionProps {
  title: string;
  icon: React.ReactNode;
  ongoingOffers: Promotion[];
  upcomingOffers: Promotion[];
  emptyFallbackLabel: string;
  getStoreName: (storeId: string | null) => string | undefined;
  clothingType?: string;
  onSelectOffer: (promo: Promotion, clothingType?: string) => void;
}

function DualOfferSection({
  title,
  icon,
  ongoingOffers,
  upcomingOffers,
  emptyFallbackLabel,
  getStoreName,
  clothingType,
  onSelectOffer,
}: DualOfferSectionProps) {
  return (
    <div className="mb-2">
      {/* Section header */}
      <div className="flex items-center gap-1.5 mb-2 px-1">
        {icon}
        <span className="text-[11px] font-semibold text-gray-700">{title}</span>
        <span className="text-[9px] text-[#db2777] bg-pink-50 rounded-full px-1.5 py-0.5 font-semibold">
          {ongoingOffers.length + upcomingOffers.length}
        </span>
      </div>

      {/* ── Ongoing Offers ────────────────────────────────────────────────── */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5 mb-1.5 pl-6">
          <Zap className="w-3 h-3 text-emerald-500 flex-shrink-0" />
          <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wide">Ongoing Offers</span>
          <span className="text-[8px] text-emerald-600 bg-emerald-50 rounded-full px-1.5 py-0.5 font-semibold">{ongoingOffers.length}</span>
        </div>
        {ongoingOffers.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-2 px-1 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent" style={{ scrollbarWidth: 'thin' }}>
            {ongoingOffers.map((promo) => (
              <OfferCard
                key={promo.id}
                promo={promo}
                storeName={getStoreName(promo.store_id)}
                clothingType={clothingType}
                onMoreInfo={() => onSelectOffer(promo, clothingType)}
              />
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-gray-400 pl-6 py-2 italic">
            No ongoing {emptyFallbackLabel} for this card.
          </p>
        )}
      </div>

      {/* ── Upcoming Offers ───────────────────────────────────────────────── */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5 mb-1.5 pl-6">
          <TrendingUp className="w-3 h-3 text-amber-500 flex-shrink-0" />
          <span className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide">Upcoming Offers</span>
          <span className="text-[8px] text-amber-600 bg-amber-50 rounded-full px-1.5 py-0.5 font-semibold">{upcomingOffers.length}</span>
        </div>
        {upcomingOffers.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-2 px-1 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent" style={{ scrollbarWidth: 'thin' }}>
            {upcomingOffers.map((promo) => (
              <OfferCard
                key={promo.id}
                promo={promo}
                storeName={getStoreName(promo.store_id)}
                clothingType={clothingType}
                onMoreInfo={() => onSelectOffer(promo, clothingType)}
              />
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-gray-400 pl-6 py-2 italic">
            No upcoming {emptyFallbackLabel} for this card.
          </p>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// Category Toggle Type
// =============================================================================
type CategoryKey = 'stores' | 'brands' | 'clothing';

const CATEGORY_CONFIG: { key: CategoryKey; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'stores', label: 'Offers on Stores', icon: <Store className="w-3.5 h-3.5" />, color: 'emerald' },
  { key: 'brands', label: 'Offers on Brands', icon: <Building2 className="w-3.5 h-3.5" />, color: 'blue' },
  { key: 'clothing', label: 'Offers on Clothing Types', icon: <Shirt className="w-3.5 h-3.5" />, color: 'purple' },
];

// =============================================================================
// Single Expandable Card Row (Accordion) — Redesigned with 3-way category toggle
// =============================================================================
interface ExpandableCardRowProps {
  card: UserCard;
  isExpanded: boolean;
  onToggle: () => void;
  offerFilter: string;
  onOpenOfferDetails: (offer: ProductOffer) => void;
}

function ExpandableCardRow({
  card,
  isExpanded,
  onToggle,
  offerFilter,
  onOpenOfferDetails,
}: ExpandableCardRowProps) {
  const removeCard = useAppStore((s) => s.removeCard);

  // Per-card category toggle state — resets to 'stores' when card collapses
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('stores');

  // ── Compute card-specific offers (mockPromotions + mockOffers) ─────────
  const cardOffers = useMemo(() => {
    const now = new Date();
    const allOffers = [...mockPromotions, ...mockOffers];
    const cardBankLower = card.bank_name.toLowerCase();
    const cardVariantLower = card.card_variant.toLowerCase();
    const filtered = allOffers
      .filter((p) => {
        if (new Date(p.end_date) < now) return false;
        if (isBlocked(p.brand_name)) return false;
        // ── Fuzzy match: bank_name, card_variant, or title mentions ────
        const promoBankLower = (p.bank_name ?? '').toLowerCase();
        const promoVariantLower = (p.card_variant ?? '').toLowerCase();
        const promoTitleLower = p.title.toLowerCase();
        const hasBankName = promoBankLower && cardVariantLower.includes(promoBankLower);
        const hasVariant = promoVariantLower && (
          cardVariantLower.includes(promoVariantLower) ||
          promoVariantLower.split(' ').some((w) => w.length > 2 && cardVariantLower.includes(w))
        );
        const titleMentions = promoTitleLower.includes(cardBankLower) ||
          (promoBankLower && promoTitleLower.includes(promoBankLower));
        if (!hasBankName && !hasVariant && !titleMentions) return false;
        return true;
      });

    // ── Further filter by offerFilter (from autocomplete search) ─────────
    if (offerFilter) {
      const fLower = offerFilter.toLowerCase();
      return filtered.filter((p) => {
        const store = p.store_id ? mockStores.find((s) => s.id === p.store_id) : undefined;
        const storeNameMatch = store?.name.toLowerCase().includes(fLower);
        const brandNameMatch = p.brand_name.toLowerCase().includes(fLower);
        const titleMatch = p.title.toLowerCase().includes(fLower);
        const clothingMatch = store
          ? getClothingTypesFromTags(store.tags).some((ct) => ct.toLowerCase().includes(fLower))
          : false;
        return storeNameMatch || brandNameMatch || titleMatch || clothingMatch;
      });
    }

    return filtered.sort((a, b) => {
      const tierDiff = (TIER_ORDER[a.tier] ?? 9) - (TIER_ORDER[b.tier] ?? 9);
      if (tierDiff !== 0) return tierDiff;
      return new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
    });
  }, [card, offerFilter]);

  // ── Split by canonical promotion_type: 'Store' vs 'Brand' ────────────
  const storeOffers = useMemo(
    () => cardOffers.filter((p) => p.promotion_type === 'Store'),
    [cardOffers],
  );

  const brandOffers = useMemo(
    () => cardOffers.filter((p) => p.promotion_type === 'Brand'),
    [cardOffers],
  );

  // ── Clothing Type offers (mapped from store tags) ──────────────────────
  const clothingTypeOffers = useMemo(() => {
    return cardOffers
      .filter((p) => p.store_id)
      .map((p) => {
        const store = mockStores.find((s) => s.id === p.store_id);
        return {
          promo: p,
          clothingTypes: store ? getClothingTypesFromTags(store.tags) : [],
        };
      })
      .filter((item) => item.clothingTypes.length > 0);
  }, [cardOffers]);

  // ── Split store offers into ongoing / upcoming ─────────────────────────
  const storeOngoing = useMemo(() => storeOffers.filter(isOfferCurrentlyActive), [storeOffers]);
  const storeUpcoming = useMemo(() => storeOffers.filter(isOfferUpcoming), [storeOffers]);

  // ── Split brand offers into ongoing / upcoming ─────────────────────────
  const brandOngoing = useMemo(() => brandOffers.filter(isOfferCurrentlyActive), [brandOffers]);
  const brandUpcoming = useMemo(() => brandOffers.filter(isOfferUpcoming), [brandOffers]);

  // ── Group clothing type offers and split ongoing/upcoming ──────────────
  const clothingGroups = useMemo(() => {
    const grouped = new Map<string, { ongoing: Promotion[]; upcoming: Promotion[] }>();
    clothingTypeOffers.forEach(({ promo, clothingTypes }) => {
      clothingTypes.forEach((ct) => {
        if (!grouped.has(ct)) {
          grouped.set(ct, { ongoing: [], upcoming: [] });
        }
        const entry = grouped.get(ct)!;
        if (isOfferCurrentlyActive(promo)) {
          entry.ongoing.push(promo);
        } else if (isOfferUpcoming(promo)) {
          entry.upcoming.push(promo);
        }
      });
    });
    return Array.from(grouped.entries());
  }, [clothingTypeOffers]);

  const getStore = (storeId: string | null) => mockStores.find((s) => s.id === storeId);

  const handleSelectOffer = useCallback(
    (promo: Promotion, clothingType?: string) => {
      const store = getStore(promo.store_id);
      onOpenOfferDetails(toProductOfferFromPromotion(promo, store, clothingType));
    },
    [onOpenOfferDetails],
  );

  const bankMeta = BANKS.includes(card.bank_name as Bank)
    ? BANK_COLORS[card.bank_name as Bank]
    : undefined;

  // ── Reset active category when card collapses ──────────────────────────
  const handleToggle = useCallback(() => {
    if (isExpanded) {
      setActiveCategory('stores');
    }
    onToggle();
  }, [isExpanded, onToggle]);

  return (
    <div
      className={`bg-white rounded-2xl border-2 transition-all duration-300 ease-in-out overflow-hidden ${
        isExpanded
          ? 'border-[#db2777] shadow-lg shadow-pink-200/30'
          : 'border-pink-100 hover:border-pink-200 hover:shadow-md'
      }`}
    >
      {/* ── Card Header (clickable) ──────────────────────────────────────── */}
      <button
        type="button"
        onClick={handleToggle}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left group"
      >
        {/* Card Icon */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-sm ${
          isExpanded ? 'bg-[#db2777]/10' : 'bg-gradient-to-br from-[#db2777]/5 to-purple-50'
        }`}>
          {CARD_BRAND_EMOJI[card.card_variant] || (bankMeta?.logo ?? '💳')}
        </div>

        {/* Card Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900 truncate">{card.card_variant}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-gray-500 uppercase">
              {card.card_type} · {card.card_network}
            </span>
            <span className="text-[9px] text-[#db2777] bg-pink-50 rounded-full px-1.5 py-0.5 font-semibold">
              {cardOffers.length} offer{cardOffers.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeCard(card.card_id);
            }}
            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
            title="Remove card"
          >
            <X className="w-4 h-4" />
          </button>
          <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
            <ChevronDown className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </button>

      {/* ═══════════════════════════════════════════════════════════════════
          EXPANDED DETAIL AREA — 3-way category toggle + dual sub-sections
          ═══════════════════════════════════════════════════════════════════ */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-[4000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 border-t border-gray-100">
          {/* ── Summary Bar ──────────────────────────────────────────────── */}
          <div className="flex items-center gap-3 py-3 text-[10px] text-gray-500">
            <div className="flex items-center gap-1">
              <Store className="w-3 h-3 text-emerald-500" />
              <span>{storeOffers.length} Store</span>
            </div>
            <div className="flex items-center gap-1">
              <Building2 className="w-3 h-3 text-blue-500" />
              <span>{brandOffers.length} Brand</span>
            </div>
            <div className="flex items-center gap-1">
              <Shirt className="w-3 h-3 text-purple-500" />
              <span>{clothingTypeOffers.length} Category</span>
            </div>
            <div className="ml-auto text-[#db2777] font-semibold">
              {cardOffers.length} total
            </div>
          </div>

          {/* ── 3-Way Vertical Category Toggle Pills ──────────────────── */}
          <div className="flex gap-2 mb-4">
            {CATEGORY_CONFIG.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold transition-all active:scale-95 ${
                    isActive
                      ? 'bg-[#db2777] text-white shadow-md shadow-pink-300/30'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              CATEGORY: STORES
              ═══════════════════════════════════════════════════════════════ */}
          {activeCategory === 'stores' && (
            <DualOfferSection
              title="Store Offers"
              icon={<Store className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
              ongoingOffers={storeOngoing}
              upcomingOffers={storeUpcoming}
              emptyFallbackLabel="store offers"
              getStoreName={(storeId) => getStore(storeId)?.name}
              onSelectOffer={handleSelectOffer}
            />
          )}

          {/* ═══════════════════════════════════════════════════════════════
              CATEGORY: BRANDS
              ═══════════════════════════════════════════════════════════════ */}
          {activeCategory === 'brands' && (
            <DualOfferSection
              title="Brand Offers"
              icon={<Building2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
              ongoingOffers={brandOngoing}
              upcomingOffers={brandUpcoming}
              emptyFallbackLabel="brand offers"
              getStoreName={(storeId) => getStore(storeId)?.name}
              onSelectOffer={handleSelectOffer}
            />
          )}

          {/* ═══════════════════════════════════════════════════════════════
              CATEGORY: CLOTHING TYPES (grouped)
              ═══════════════════════════════════════════════════════════════ */}
          {activeCategory === 'clothing' && (
            <div className="mb-2">
              <div className="flex items-center gap-1.5 mb-2 px-1">
                <Shirt className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                <span className="text-[11px] font-semibold text-gray-700">Clothing Type Offers</span>
                <span className="text-[9px] text-[#db2777] bg-pink-50 rounded-full px-1.5 py-0.5 font-semibold">
                  {clothingTypeOffers.length}
                </span>
              </div>
              {clothingGroups.length > 0 ? (
                clothingGroups.map(([clothingType, { ongoing, upcoming }]) => (
                  <div key={clothingType} className="mb-3 last:mb-0">
                    {/* Clothing type badge */}
                    <span className="inline-block text-[9px] font-semibold text-purple-600 bg-purple-50 rounded-full px-2 py-0.5 mb-1.5 ml-1">
                      {clothingType} ({ongoing.length + upcoming.length})
                    </span>

                    {/* Ongoing under this clothing type */}
                    <div className="mb-2 pl-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Zap className="w-2.5 h-2.5 text-emerald-500 flex-shrink-0" />
                        <span className="text-[9px] font-semibold text-emerald-700 uppercase">Ongoing</span>
                        <span className="text-[8px] text-emerald-600 bg-emerald-50 rounded-full px-1 py-0.5">{ongoing.length}</span>
                      </div>
                      {ongoing.length > 0 ? (
                        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300" style={{ scrollbarWidth: 'thin' }}>
                          {ongoing.map((promo) => (
                            <OfferCard
                              key={promo.id}
                              promo={promo}
                              storeName={getStore(promo.store_id)?.name}
                              clothingType={clothingType}
                              onMoreInfo={() => handleSelectOffer(promo, clothingType)}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-gray-400 py-1 italic">No ongoing {clothingType.toLowerCase()} offers for this card.</p>
                      )}
                    </div>

                    {/* Upcoming under this clothing type */}
                    <div className="pl-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <TrendingUp className="w-2.5 h-2.5 text-amber-500 flex-shrink-0" />
                        <span className="text-[9px] font-semibold text-amber-700 uppercase">Upcoming</span>
                        <span className="text-[8px] text-amber-600 bg-amber-50 rounded-full px-1 py-0.5">{upcoming.length}</span>
                      </div>
                      {upcoming.length > 0 ? (
                        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-300" style={{ scrollbarWidth: 'thin' }}>
                          {upcoming.map((promo) => (
                            <OfferCard
                              key={promo.id}
                              promo={promo}
                              storeName={getStore(promo.store_id)?.name}
                              clothingType={clothingType}
                              onMoreInfo={() => handleSelectOffer(promo, clothingType)}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-gray-400 py-1 italic">No upcoming {clothingType.toLowerCase()} offers for this card.</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-gray-400 pl-6 py-3 italic">
                  No clothing type offers for this card.
                </p>
              )}
            </div>
          )}

          {/* ── Empty state when card has NO offers at all ────────────────── */}
          {cardOffers.length === 0 && (
            <div className="text-center py-6 text-gray-400">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs font-medium">No offers found for this card</p>
              <p className="text-[10px] mt-0.5">Check back later for new deals</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// SearchBarWithAutocomplete — Real-time autocomplete with debounce & dropdown
// =============================================================================
interface SearchBarWithAutocompleteProps {
  cardSearch: string;
  setCardSearch: (v: string) => void;
  query: string;
  searchedCardVariant: string | null;
  isSearchedCardAlreadyAdded: boolean;
  handleAddFromSearch: () => void;
  offerFilter: string;
  setOfferFilter: (v: string) => void;
}

function SearchBarWithAutocomplete({
  cardSearch,
  setCardSearch,
  query,
  searchedCardVariant,
  isSearchedCardAlreadyAdded,
  handleAddFromSearch,
  offerFilter,
  setOfferFilter,
}: SearchBarWithAutocompleteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Debounce input (300ms) ─────────────────────────────────────────────
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // ── Compute suggestions from debounced query ───────────────────────────
  const suggestions = useMemo(
    () => buildSuggestionSet(debouncedQuery, mockStores, mockPromotions, mockOffers),
    [debouncedQuery],
  );

  // ── Handle suggestion click ────────────────────────────────────────────
  const handleSuggestionClick = useCallback(
    (value: string) => {
      // Populate the search input with the selected suggestion
      setCardSearch(value);
      // Set offerFilter to filter displayed offer cards
      setOfferFilter(value);
      // Close dropdown
      setShowDropdown(false);
    },
    [setCardSearch, setOfferFilter],
  );

  // ── Click outside closes dropdown ──────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Category emoji for suggestions ─────────────────────────────────────
  const getSuggestionIcon = (value: string): string => {
    const lower = value.toLowerCase();
    // Check if it's a bank
    if (BANKS.some((b) => b.toLowerCase() === lower)) return '🏦';
    // Check if it's a card variant
    if (ALL_CARD_VARIANTS.some((v) => v.toLowerCase() === lower)) return '💳';
    // Check if it's a store
    if (mockStores.some((s) => s.name.toLowerCase() === lower)) return '🏪';
    // Check if it's a clothing type
    if (Object.values(CLOTHING_TYPE_LABELS).some((ct) => ct.toLowerCase() === lower)) return '👕';
    // Default: brand
    return '🏷️';
  };

  return (
    <div className="relative mb-4" ref={containerRef}>
      {/* ── Search Input ──────────────────────────────────────────────────── */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={cardSearch}
          onChange={(e) => {
            setCardSearch(e.target.value);
            setShowDropdown(true);
            // If input is cleared, also clear the offerFilter
            if (e.target.value === '') {
              setOfferFilter('');
            }
          }}
          onFocus={() => {
            // Always show dropdown on focus when there's text, regardless of debounce state
            if (cardSearch) {
              setShowDropdown(true);
            }
          }}
          placeholder="Search brands, stores, clothing types or cards (e.g., kurta, Westside, HDFC)..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#db2777]/30 focus:border-[#db2777]/40 transition-all bg-gray-50"
        />
        {cardSearch && (
          <>
            {/* Show active filter badge when offerFilter is applied */}
            {offerFilter && (
              <span className="absolute right-10 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#db2777] bg-pink-50 rounded-full px-2 py-0.5 max-w-[120px] truncate">
                🔍 {offerFilter}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setCardSearch('');
                setOfferFilter('');
                setShowDropdown(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* ── Autocomplete Dropdown ─────────────────────────────────────────── */}
      {showDropdown && cardSearch && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl border border-gray-200 shadow-xl shadow-gray-900/10 z-50 overflow-hidden max-h-[320px] overflow-y-auto">
          {suggestions.length > 0 ? (
            <div className="py-1">
              <div className="px-3 py-1.5 text-[9px] text-gray-400 uppercase tracking-wider font-semibold">
                Suggestions
              </div>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault(); // prevent input blur from closing dropdown before selection
                    handleSuggestionClick(s);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-gray-700 hover:bg-[#db2777]/5 hover:text-[#db2777] transition-colors font-medium"
                >
                  <span className="text-sm flex-shrink-0">{getSuggestionIcon(s)}</span>
                  <span className="truncate">{s}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-4 py-5 text-center">
              <p className="text-xs text-gray-400 mb-1">No matching results found</p>
              {!isSearchedCardAlreadyAdded && searchedCardVariant && (
                <button
                  type="button"
                  onClick={() => {
                    handleAddFromSearch();
                    setShowDropdown(false);
                  }}
                  className="mt-2 flex items-center gap-1 mx-auto px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold hover:bg-amber-100 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  Add "{searchedCardVariant}"
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// MyCardsPage — Main Page (Accordion + Search + Add Modal)
// =============================================================================
export default function MyCardsPage() {
  const userCards = useAppStore((s) => s.userCards);
  const addCard = useAppStore((s) => s.addCard);

  const [showAddModal, setShowAddModal] = useState(false);
  const [cardSearch, setCardSearch] = useState('');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [prefillBank, setPrefillBank] = useState<string | null>(null);
  const [offerFilter, setOfferFilter] = useState('');
  const [selectedOffer, setSelectedOffer] = useState<ProductOffer | null>(null);

  const query = cardSearch.toLowerCase().trim();

  // ── Filter user cards by search ──────────────────────────────────────────
  const filteredUserCards = useMemo(() => {
    if (!query) return userCards;
    return userCards.filter((c) => {
      const searchText = `${c.bank_name} ${c.card_variant} ${c.card_type} ${c.card_network}`.toLowerCase();
      return searchText.includes(query);
    });
  }, [userCards, query]);

  // ── Determine if the searched card is NOT already added ─────────────────
  const searchedCardVariant = useMemo(() => {
    if (!query) return null;
    const match = ALL_CARD_VARIANTS.find((v) => v.toLowerCase().includes(query));
    return match || null;
  }, [query]);

  const isSearchedCardAlreadyAdded = useMemo(() => {
    if (!searchedCardVariant) return true;
    return userCards.some((c) => c.card_variant.toLowerCase() === searchedCardVariant.toLowerCase());
  }, [searchedCardVariant, userCards]);

  const detectedBank = useMemo(() => {
    if (!query) return null;
    const upper = query.toUpperCase();
    for (const b of BANKS) {
      if (upper.includes(b.toUpperCase())) return b;
    }
    return null;
  }, [query]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSaveCard = useCallback(
    (card: UserCard) => {
      addCard(card);
    },
    [addCard],
  );

  const handleAddFromSearch = useCallback(() => {
    setPrefillBank(detectedBank);
    setShowAddModal(true);
  }, [detectedBank]);

  const handleToggleExpand = useCallback((cardId: string) => {
    setExpandedCardId((prev) => (prev === cardId ? null : cardId));
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="pb-8">
      {/* Header + Add Button */}
      <div className="flex items-center justify-between mb-3 mt-2">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#db2777]" />
          <h2 className="text-lg font-bold text-gray-900">My Cards</h2>
          <span className="text-xs text-[#db2777] bg-pink-50 rounded-full px-2 py-0.5 font-semibold">
            {userCards.length}
          </span>
        </div>
        <button
          onClick={() => {
            setPrefillBank(null);
            setShowAddModal(true);
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white text-xs font-semibold shadow-md shadow-pink-300/40 hover:shadow-lg active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />Add Card
        </button>
      </div>

      {/* ── Enhanced Autocomplete Search Bar ────────────────────────────────── */}
      <SearchBarWithAutocomplete
        cardSearch={cardSearch}
        setCardSearch={setCardSearch}
        query={query}
        searchedCardVariant={searchedCardVariant}
        isSearchedCardAlreadyAdded={isSearchedCardAlreadyAdded}
        handleAddFromSearch={handleAddFromSearch}
        offerFilter={offerFilter}
        setOfferFilter={setOfferFilter}
      />

      {/* ── Search Result: "Add" suggestion ───────────────────────────────── */}
      {query && !isSearchedCardAlreadyAdded && searchedCardVariant && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Plus className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <p className="text-xs text-amber-800 truncate">
              <span className="font-semibold">"{searchedCardVariant}"</span> not in your wallet.
            </p>
          </div>
          <button
            onClick={handleAddFromSearch}
            className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 active:scale-95 transition-all"
          >
            <Plus className="w-3 h-3" /> Add It
          </button>
        </div>
      )}

      {/* ── Filter indicator when offerFilter is active ─────────────────────── */}
      {offerFilter && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-[#db2777]/5 border border-[#db2777]/20 flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-[#db2777] flex-shrink-0" />
          <p className="text-[11px] text-gray-700 flex-1">
            Filtering offers by <span className="font-semibold text-[#db2777]">"{offerFilter}"</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setCardSearch('');
              setOfferFilter('');
            }}
            className="text-[10px] text-[#db2777] font-semibold hover:underline flex-shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      {/* ── No cards empty state ──────────────────────────────────────────── */}
      {userCards.length === 0 && !query && (
        <div className="text-center py-12 px-4 mb-4 rounded-2xl bg-pink-50 border border-pink-100">
          <CreditCard className="w-12 h-12 mx-auto mb-3 text-pink-300" />
          <p className="text-sm font-semibold text-gray-700">No cards added yet</p>
          <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
            Search for your bank/card above or tap "Add Card" to start seeing bank-specific offers
          </p>
        </div>
      )}

      {/* ── No search results ─────────────────────────────────────────────── */}
      {query && filteredUserCards.length === 0 && (
        <div className="text-center py-12 px-4 mb-4 rounded-2xl bg-gray-50 border border-gray-200">
          <Search className="w-10 h-10 mx-auto mb-2 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">No matching cards found</p>
          <p className="text-xs text-gray-500 mt-1">Try a different bank or card name</p>
        </div>
      )}

      {/* Info banner */}
      {userCards.length > 0 && (
        <p className="text-[10px] text-gray-500 mb-4 px-1">
          🛡️ Tap any card to expand and view its offers · Jaihind Retail clothing only (industrial endpoints excluded)
        </p>
      )}

      {/* ── Expandable Card Accordion List ────────────────────────────────── */}
      {filteredUserCards.length > 0 && (
        <div className="flex flex-col gap-3">
          {filteredUserCards.map((card) => (
            <ExpandableCardRow
              key={card.card_id}
              card={card}
              isExpanded={expandedCardId === card.card_id}
              onToggle={() => handleToggleExpand(card.card_id)}
              offerFilter={offerFilter}
              onOpenOfferDetails={setSelectedOffer}
            />
          ))}
        </div>
      )}

      {/* Add Card Modal */}
      <AddCardModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setPrefillBank(null);
        }}
        onSave={handleSaveCard}
        prefillBank={prefillBank}
      />

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}