import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, type ApiPromotion } from '../store/appStore';
//import { api } from '../services/api';
import { BRANDS } from '../data/brands';
import type { BrandEntry } from '../data/brands';
import { BrandCard, BrandDetailsView } from '../components/BrandCard';
import OfferDetailsModal from '../components/OfferDetailsModal';
import type { ProductOffer } from './ResultsFeed';
import {
  Heart,
  Bell,
  BellOff,
  ArrowLeft,
  ShoppingBag,
  AlarmClock,
  MapPin,
  Store,
  Clock,
  Sparkles,
  Trash2,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import BudgetBreakdown from '../components/BudgetBreakdown';
import ItineraryCard from '../components/ItineraryCard';
import SavingsMaximizer from '../components/SavingsMaximizer';
import type { PlanItem } from './SmartPlan';

// =============================================================================
// Negative brand filter — industrial/manufacturing exclusion
// =============================================================================
const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

function isBlocked(name: string): boolean {
  const lower = name.toLowerCase();
  return BLOCKED_KEYWORDS.some((kw) => lower.includes(kw));
}

// =============================================================================
// Image URL builder
// =============================================================================
function brandImageUrl(brandName: string): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(brandName)}&background=db2777&color=fff&size=120&font-size=0.4&bold=true`;
}

// =============================================================================
// Format INR
// =============================================================================
function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// Map ApiPromotion / PlanItem to ProductOffer for OfferDetailsModal
// =============================================================================
function toProductOfferFromApi(promo: ApiPromotion, store: any): ProductOffer {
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
    area: store?.locality || store?.mall_name || 'Pune',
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

function toProductOfferFromPlanItem(
  item: PlanItem,
  matchedStoreId?: string,
): ProductOffer {
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    id: item.id,
    brandName: item.storeName,
    storeId: matchedStoreId || '',
    area: item.storeLocality,
    category: item.category,
    clothingType: item.recommendedItem,
    price: item.salePrice,
    originalPrice: item.originalPrice,
    offerType: 'percentage',
    discountPercent: item.discountPercent,
    tier: 'current',
    title: `${item.recommendedItem} — ${item.discountReason}`,
    description: `${item.styleTip} (${item.bankTip.bankName} ${item.bankTip.cardVariant}: ${item.bankTip.extraDiscount})`,
    startDate: now.toISOString(),
    endDate: nextMonth.toISOString(),
    threshold: 0,
  };
}

// =============================================================================
// Category Meta for Plan display
// =============================================================================
const CATEGORY_META: Record<string, { color: string; icon: string; label: string }> = {
  Clothing: { color: '#db2777', icon: '👔', label: 'Clothing' },
  Footwear: { color: '#f59e0b', icon: '👞', label: 'Footwear' },
  Accessories: { color: '#8b5cf6', icon: '⌚', label: 'Accessories' },
};

// =============================================================================
// Days countdown helper
// =============================================================================
function countdownText(dateStr: string): { label: string; urgent: boolean } {
  const now = new Date();
  const target = new Date(dateStr);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return { label: 'Starts today!', urgent: true };
  if (diff === 1) return { label: 'Starts tomorrow', urgent: true };
  if (diff <= 3) return { label: `Starts in ${diff} days`, urgent: true };
  return { label: `Starts in ${diff} days`, urgent: false };
}

// =============================================================================
// WishlistPage — "My Saved Items" with Saved Products + Active Reminders + Plans
// =============================================================================
export default function WishlistPage() {
  const navigate = useNavigate();
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const activeReminders = useAppStore((s) => s.activeReminders);
  const savedPlans = useAppStore((s) => s.savedPlans);
  const wishlistedBrands = useAppStore((s) => s.wishlistedBrands);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const removeReminder = useAppStore((s) => s.removeReminder);
  const deleteSmartPlan = useAppStore((s) => s.deleteSmartPlan);
  const removeFromWishlistedBrands = useAppStore((s) => s.removeFromWishlistedBrands);
  const stores = useAppStore((s) => s.stores);

  const [activeTab, setActiveTab] = useState<'saved' | 'reminders' | 'plans'>('saved');
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandEntry | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<ProductOffer | null>(null);

  // Filter out blocked/expired items from both lists
  const validWishlist = useMemo(() => {
    const now = new Date();
    return wishlistedItems.filter((p) => {
      if (p.end_date && new Date(p.end_date) < now) return false;
      if (isBlocked(p.brand_name)) return false;
      return true;
    });
  }, [wishlistedItems]);

  const validReminders = useMemo(() => {
    const now = new Date();
    return activeReminders.filter((p) => {
      if (p.end_date && new Date(p.end_date) < now) return false;
      if (isBlocked(p.brand_name)) return false;
      return true;
    }).sort((a, b) => {
      const aDays = a.start_date ? Math.ceil((new Date(a.start_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      const bDays = b.start_date ? Math.ceil((new Date(b.start_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      return aDays - bDays;
    });
  }, [activeReminders]);

  const getStore = (storeId: string | null) =>
    stores.find((s) => s.id === storeId && !isBlocked(s.name));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ══════════════════════════════════════════════════════════════════════
          HEADER — Clean magenta top bar with back button + heart icon
          ══════════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#db2777] to-[#e11d48] shadow-lg">
        <div className="px-4 pt-2 pb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Heart className="w-5 h-5 text-white" fill="white" />
            <h1 className="text-lg font-bold text-white">My Saved Items</h1>
            <div className="ml-auto flex items-center gap-1">
              {wishlistedItems.length > 0 && (
                <span className="text-[10px] font-semibold bg-white/20 text-white rounded-full px-2 py-0.5">
                  {wishlistedItems.length} saved
                </span>
              )}
              {savedPlans.length > 0 && (
                <span className="text-[10px] font-semibold bg-amber-400/30 text-white rounded-full px-2 py-0.5">
                  {savedPlans.length} plans
                </span>
              )}
              {activeReminders.length > 0 && (
                <span className="text-[10px] font-semibold bg-amber-400/30 text-white rounded-full px-2 py-0.5">
                  {activeReminders.length} alerts
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            SEGMENTED CONTROL — Saved Products | Active Reminders | Saved Plans
            Vibrant Magenta for active tab
            ══════════════════════════════════════════════════════════════════ */}
        <div className="px-4 pb-3">
          <div className="flex bg-white/15 rounded-xl p-1 backdrop-blur-sm">
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'saved'
                  ? 'bg-white text-[#db2777] shadow-md shadow-pink-200/30'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={activeTab === 'saved' ? '#db2777' : 'none'}
              />
              Saved Products
            </button>
            <button
              onClick={() => setActiveTab('reminders')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'reminders'
                  ? 'bg-white text-[#db2777] shadow-md shadow-pink-200/30'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Bell
                className="w-4 h-4"
                fill={activeTab === 'reminders' ? '#db2777' : 'none'}
              />
              Active Reminders
            </button>
            <button
              onClick={() => setActiveTab('plans')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'plans'
                  ? 'bg-white text-[#db2777] shadow-md shadow-pink-200/30'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Sparkles
                className="w-4 h-4"
                fill={activeTab === 'plans' ? '#db2777' : 'none'}
              />
              Saved Plans
            </button>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════════
          CONTENT AREA
          ══════════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 px-4 pb-8">
        {activeTab === 'saved' && (
          <SavedProductsTab
            validWishlist={validWishlist}
            wishlistedBrands={wishlistedBrands}
            removeFromWishlist={removeFromWishlist}
            removeFromWishlistedBrands={removeFromWishlistedBrands}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            getStore={getStore}
            brandImageUrl={brandImageUrl}
            navigate={navigate}
            onOpenOfferDetails={setSelectedOffer}
          />
        )}

        {activeTab === 'reminders' && (
          <>
            {/* ── Active Reminders Tab ────────────────────────────────── */}
            <div className="flex items-center gap-2 mt-4 mb-3">
              <Bell className="w-4 h-4 text-[#db2777]" fill="#db2777" />
              <h2 className="text-sm font-bold text-gray-700">
                Active Reminders ({validReminders.length})
              </h2>
            </div>

            {validReminders.length === 0 ? (
              /* ── Empty State: Active Reminders ─────────────────────── */
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <AlarmClock className="w-10 h-10 text-gray-300" />
                </div>
                <p className="text-sm font-semibold text-gray-400 mb-1">
                  No active reminders
                </p>
                <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed">
                  Don't miss out on upcoming deals! Tap the bell icon on any upcoming sale to get alerted.
                </p>
                <button
                  onClick={() => navigate('/feed')}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white text-sm font-semibold shadow-md shadow-pink-300/30 hover:shadow-lg active:scale-95 transition-all"
                >
                  View Upcoming Sales
                </button>
              </div>
            ) : (
              /* ── Vertical List ──────────────────────────────────── */
              <div className="space-y-3">
                {validReminders.map((promo) => {
                  const store = getStore(promo.store_id);
                  const cta = countdownText(promo.start_date || new Date().toISOString());
                  return (
                    <div
                      key={promo.id}
                      className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4 flex gap-4 hover:shadow-md transition-all group"
                    >
                      {/* Brand image */}
                      <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center overflow-hidden">
                        <img
                          src={brandImageUrl(promo.brand_name)}
                          alt={promo.brand_name}
                          className="w-10 h-10 rounded-lg object-cover"
                          loading="lazy"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <Store className="w-3.5 h-3.5 text-[#db2777]" />
                          <span className="text-[11px] font-semibold text-[#db2777]">
                            {promo.brand_name}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2 mb-1.5">
                          {promo.title}
                        </h3>

                        {/* Countdown badge — prominent */}
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            cta.urgent
                              ? 'bg-amber-100 text-amber-700 border border-amber-300 animate-pulse'
                              : 'bg-amber-50 text-amber-600 border border-amber-200'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {cta.label}
                        </div>

                        {/* Discount + store info */}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm font-bold text-[#db2777]">
                            {promo.discount_percentage
                              ? `${promo.discount_percentage}% Off`
                              : promo.discount_flat
                                ? `₹${promo.discount_flat} Off`
                                : 'Offer'}
                          </span>
                          {store && (
                            <span className="flex items-center gap-0.5 text-[10px] text-gray-400">
                              <MapPin className="w-3 h-3" />
                              {store.locality}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex-shrink-0 flex flex-col justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedOffer(toProductOfferFromApi(promo, store))
                          }
                          className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 text-xs font-semibold border border-violet-200 hover:bg-violet-100 active:scale-95 transition-all"
                          title="View Offer Details"
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">More Info</span>
                        </button>
                        <button
                          onClick={() => removeReminder(promo.id)}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 text-[#db2777] text-xs font-semibold border border-pink-200 hover:bg-[#db2777] hover:text-white hover:border-[#db2777] active:scale-95 transition-all group/btn"
                          title="Cancel reminder"
                        >
                          <BellOff className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                          <span className="hidden sm:inline">Cancel</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'plans' && (
          <>
            {/* ── Saved Plans Tab ────────────────────────────────────── */}
            <div className="flex items-center gap-2 mt-4 mb-3">
              <Sparkles className="w-4 h-4 text-[#db2777]" fill="#db2777" />
              <h2 className="text-sm font-bold text-gray-700">
                Saved Plans ({savedPlans.length})
              </h2>
            </div>

            {savedPlans.length === 0 ? (
              /* ── Empty State: Saved Plans ────────────────────────── */
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-gray-300" />
                </div>
                <p className="text-sm font-semibold text-gray-400 mb-1">
                  No saved plans
                </p>
                <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed">
                  Generate a smart shopping plan and save it to access it later. Plans saved here are always ready for your next shopping trip.
                </p>
                <button
                  onClick={() => navigate('/smart-plan')}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white text-sm font-semibold shadow-md shadow-pink-300/30 hover:shadow-lg active:scale-95 transition-all"
                >
                  Create Smart Plan
                </button>
              </div>
            ) : (
              /* ── Saved Plans Cards ───────────────────────────────── */
              <div className="space-y-4">
                {savedPlans.map((plan) => {
                  const isExpanded = expandedPlan === plan.id;
                  const toggleExpand = () =>
                    setExpandedPlan(isExpanded ? null : plan.id);

                  // Group items by category
                  const itemsByCategory = plan.items.reduce<Record<string, PlanItem[]>>(
                    (acc, item) => {
                      if (!acc[item.category]) acc[item.category] = [];
                      acc[item.category].push(item);
                      return acc;
                    },
                    {},
                  );

                  const totalSavings = plan.storeSavings + plan.bankSavings;

                  return (
                    <div
                      key={plan.id}
                      className="bg-white rounded-2xl shadow-sm border border-pink-100 overflow-hidden transition-all"
                    >
                      {/* Plan Summary Header */}
                      <button
                        onClick={toggleExpand}
                        className="w-full p-4 flex items-center gap-3 text-left hover:bg-pink-50/40 transition-colors"
                      >
                        <span className="text-2xl">{plan.eventIcon}</span>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-gray-900">{plan.eventName}</h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {formatINR(plan.budget)} budget · {plan.items.length} items ·{' '}
                            {formatINR(totalSavings)} saved
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSmartPlan(plan.id);
                            }}
                            className="p-1.5 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="Delete plan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      </button>

                      {/* Expanded Detail */}
                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-4 border-t border-gray-100">
                          {/* Tip */}
                          <div className="mt-4 p-3 rounded-xl bg-pink-50 border border-pink-100">
                            <p className="text-xs text-pink-700 leading-relaxed">
                              💡 {plan.eventTip}
                            </p>
                          </div>

                          {/* Budget Breakdown */}
                          <BudgetBreakdown
                            breakdown={plan.breakdown}
                            grandTotal={plan.budget}
                          />

                          {/* Shopping Itinerary by Category */}
                          {Object.entries(itemsByCategory).map(
                            ([category, catItems]) => (
                              <div key={category} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">
                                    {CATEGORY_META[category]?.icon || '🛍️'}
                                  </span>
                                  <h4 className="text-xs font-extrabold text-gray-600 uppercase tracking-wide">
                                    {category}
                                  </h4>
                                </div>
                                {catItems.map((item) => {
                                  const matchedStore = stores.find(
                                    (s) =>
                                      s.name.toLowerCase() === item.storeName.toLowerCase(),
                                  );
                                  return (
                                    <div key={item.id} className="space-y-1.5">
                                      <ItineraryCard item={item} />
                                      <div className="flex justify-end px-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedOffer(
                                              toProductOfferFromPlanItem(
                                                item,
                                                matchedStore
                                                  ? String(matchedStore.id)
                                                  : undefined,
                                              ),
                                            )
                                          }
                                          className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-3 py-1 rounded-full transition-colors"
                                        >
                                          <Info className="w-3.5 h-3.5" />
                                          More Info
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ),
                          )}

                          {/* Savings Maximizer */}
                          <SavingsMaximizer
                            grandTotalOriginal={plan.grandTotalOriginal}
                            grandTotalSale={plan.grandTotalSale}
                            storeSavings={plan.storeSavings}
                            bankSavings={plan.bankSavings}
                            finalPayable={plan.finalPayable}
                            eventName={plan.eventName}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}

// =============================================================================
// SavedProductsTab — Unified saved products view
// Shows:
//   1. BrandCards for wishlisted brands (with inline BrandDetailsView on tap)
//   2. Standalone product cards for individually-saved items not covered by a brand
// Prioritizes upcoming/annual_sale items first
// Maintains data integrity: only shows valid, non-expired, non-blocked items
// =============================================================================
function SavedProductsTab({
  validWishlist,
  wishlistedBrands,
  removeFromWishlist,
  //removeFromWishlistedBrands,
  selectedBrand,
  setSelectedBrand,
  getStore,
  brandImageUrl,
  navigate,
  onOpenOfferDetails,
}: {
  validWishlist: ApiPromotion[];
  wishlistedBrands: string[];
  removeFromWishlist: (id: string) => void;
  removeFromWishlistedBrands: (brandName: string) => void;
  selectedBrand: BrandEntry | null;
  setSelectedBrand: (b: BrandEntry | null) => void;
  getStore: (storeId: string | null) => any;
  brandImageUrl: (brandName: string) => string;
  navigate: (path: string) => void;
  onOpenOfferDetails: (offer: ProductOffer) => void;
}) {
  const promotions = useAppStore((s) => s.promotions);

  // Brand entries for wishlisted brands
  const wishlistedBrandEntries = useMemo(
    () => BRANDS.filter((b) => wishlistedBrands.includes(b.name)),
    [wishlistedBrands],
  );

  // Set of all promo IDs covered by wishlisted brands
  const brandCoveredPromoIds = useMemo(() => {
    const ids = new Set<string>();
    wishlistedBrandEntries.forEach((brand) => {
      const offers = promotions.filter((p) => brand.storeIds.includes(p.store_id ?? ''));
      offers.forEach((o) => ids.add(o.id));
    });
    return ids;
  }, [wishlistedBrandEntries, promotions]);

  // Standalone items: items NOT covered by any wishlisted brand
  const standaloneItems = useMemo(() => {
    return validWishlist.filter((p) => !brandCoveredPromoIds.has(p.id));
  }, [validWishlist, brandCoveredPromoIds]);

  // Sort standalone items: upcoming first, then current
  const sortedStandalone = useMemo(() => {
    return [...standaloneItems].sort((a, b) => {
      const aUpcoming = ['upcoming', 'annual_sale'].includes(a.tier);
      const bUpcoming = ['upcoming', 'annual_sale'].includes(b.tier);
      if (aUpcoming && !bUpcoming) return -1;
      if (!aUpcoming && bUpcoming) return 1;
      return 0;
    });
  }, [standaloneItems]);

  const hasContent =
    wishlistedBrandEntries.length > 0 || sortedStandalone.length > 0;

  // ── Brand detail inline view ───────────────────────────────────────
  if (selectedBrand) {
    return (
      <div className="mt-4">
        <BrandDetailsView
          brand={selectedBrand}
          onBack={() => setSelectedBrand(null)}
        />
      </div>
    );
  }

  // ── Empty state ────────────────────────────────────────────────────
  if (!hasContent) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <ShoppingBag className="w-10 h-10 text-gray-300" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">
          Your wishlist is empty
        </p>
        <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed">
          Explore top brands to discover your next look. Tap the heart icon on any deal to save it here.
        </p>
        <button
          onClick={() => navigate('/feed')}
          className="mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white text-sm font-semibold shadow-md shadow-pink-300/30 hover:shadow-lg active:scale-95 transition-all"
        >
          Browse Deals
        </button>
      </div>
    );
  }

  return (
    <>
      {/* ── Saved Products Header ─────────────────────────────────────── */}
      <div className="flex items-center gap-2 mt-4 mb-3">
        <Heart className="w-4 h-4 text-[#db2777]" fill="#db2777" />
        <h2 className="text-sm font-bold text-gray-700">
          Saved Products ({wishlistedBrandEntries.length + sortedStandalone.length})
        </h2>
      </div>

      {/* ── Wishlisted Brands as BrandCards ──────────────────────────── */}
      {wishlistedBrandEntries.length > 0 && (
        <section className="mb-5">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Saved Brands
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {wishlistedBrandEntries.map((brand) => (
              <BrandCard
                key={brand.id}
                brand={brand}
                onClick={() => setSelectedBrand(brand)}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Standalone Items (2-column grid, upcoming first) ─────────── */}
      {sortedStandalone.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Saved Items
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {sortedStandalone.map((promo) => {
              const store = getStore(promo.store_id);
              const isUpcoming = ['upcoming', 'annual_sale'].includes(promo.tier);
              return (
                <div
                  key={promo.id}
                  className="bg-white rounded-2xl shadow-sm border border-pink-100 overflow-hidden hover:shadow-md transition-all group"
                >
                  {/* Product image */}
                  <div className="relative bg-gradient-to-br from-pink-50 to-rose-50 h-32 flex items-center justify-center">
                    <img
                      src={brandImageUrl(promo.brand_name)}
                      alt={promo.brand_name}
                      className="w-20 h-20 rounded-xl object-cover shadow-sm"
                      loading="lazy"
                    />
                    {/* Filled heart — remove from wishlist */}
                    <button
                      onClick={() => removeFromWishlist(promo.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 shadow-md hover:bg-white hover:scale-110 active:scale-90 transition-all"
                      title="Remove from wishlist"
                    >
                      <Heart className="w-4 h-4 text-[#db2777]" fill="#db2777" />
                    </button>
                    {/* Tier badge */}
                    <span
                      className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${isUpcoming
                        ? 'bg-amber-100 text-amber-700 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}
                    >
                      {isUpcoming ? '⚡ Soon' : '● Live'}
                    </span>
                  </div>

                  {/* Card details */}
                  <div className="p-3">
                    {/* Brand name */}
                    <div className="flex items-center gap-1.5 mb-1">
                      <Store className="w-3.5 h-3.5 text-[#db2777]" />
                      <span className="text-[11px] font-semibold text-[#db2777]">
                        {promo.brand_name}
                      </span>
                    </div>

                    {/* Item / Deal name */}
                    <h3 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2 mb-2">
                      {promo.title}
                    </h3>

                    {/* Price/Discount */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#db2777]">
                        {promo.discount_percentage
                          ? `${promo.discount_percentage}% Off`
                          : promo.discount_flat
                            ? `₹${promo.discount_flat} Off`
                            : 'Offer'}
                      </span>
                      {store && (
                        <span className="flex items-center gap-0.5 text-[10px] text-gray-400">
                          <MapPin className="w-3 h-3" />
                          {store.locality}
                        </span>
                      )}
                    </div>

                    {/* More Info Button */}
                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenOfferDetails(toProductOfferFromApi(promo, store))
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
        </section>
      )}

      {/* ── Data Integrity Note ────────────────────────────────────────── */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <Sparkles className="w-3 h-3" />
          <span>
            Shows only active & upcoming deals · Expired offers are automatically hidden
          </span>
        </div>
      </div>
    </>
  );
}