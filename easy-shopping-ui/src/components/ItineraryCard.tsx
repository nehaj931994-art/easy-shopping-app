import { useCallback } from 'react';
import { MapPin, CreditCard, ChevronRight, Heart } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { PlanItem } from '../pages/SmartPlan';
import type { Promotion } from '../data/mockData';

// =============================================================================
// UTILITY: Format INR
// =============================================================================

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// UTILITY: Get category styles
// =============================================================================

function categoryStyles(category: string) {
  switch (category) {
    case 'Clothing':
      return {
        bg: 'bg-pink-50',
        text: 'text-[#db2777]',
        border: 'border-pink-200',
        badge: 'bg-pink-100 text-pink-700 border-pink-300',
      };
    case 'Footwear':
      return {
        bg: 'bg-amber-50',
        text: 'text-[#f59e0b]',
        border: 'border-amber-200',
        badge: 'bg-amber-100 text-amber-700 border-amber-300',
      };
    case 'Accessories':
      return {
        bg: 'bg-purple-50',
        text: 'text-[#8b5cf6]',
        border: 'border-purple-200',
        badge: 'bg-purple-100 text-purple-700 border-purple-300',
      };
    default:
      return {
        bg: 'bg-gray-50',
        text: 'text-gray-600',
        border: 'border-gray-200',
        badge: 'bg-gray-100 text-gray-600 border-gray-300',
      };
  }
}

// =============================================================================
// UTILITY: Generate avatar URL for store brand
// =============================================================================

function brandImageUrl(brandName: string): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(brandName)}&background=db2777&color=fff&size=120`;
}

// =============================================================================
// ItineraryCard Component
// =============================================================================

export default function ItineraryCard({ item }: { item: PlanItem }) {
  const styles = categoryStyles(item.category);
  const savingsAmount = item.originalPrice - item.salePrice;

  // Build a synthetic Promotion for individual save / wishlist
  const savingsPct =
    item.originalPrice > 0
      ? Math.round(((item.originalPrice - item.salePrice) / item.originalPrice) * 100)
      : 0;

  const syntheticPromo: Promotion = {
    id: item.id,
    store_id: null,
    online_merchant_id: null,
    brand_name: item.storeName,
    tier: 'current' as const,
    offer_type: 'instant_discount' as const,
    title: `${item.category} — ${item.recommendedItem}`,
    description: `${item.recommendedItem} at ${item.storeName}. ${item.discountReason}. Use ${item.bankTip.bankName} ${item.bankTip.cardVariant} for extra savings.`,
    start_date: new Date().toISOString(),
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    threshold: 0,
    cap: 0,
    discount_percentage: savingsPct,
    exclusions: [],
    channel: 'offline' as const,
    confidence_score: 1.0,
    source: 'ai_smart_plan',
    last_verified_at: new Date().toISOString(),
  };

  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const isSaved = wishlistedItems.some((w) => w.id === item.id);

  const handleToggleWishlist = useCallback(() => {
    if (isSaved) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(syntheticPromo);
    }
  }, [isSaved, item.id, syntheticPromo, addToWishlist, removeFromWishlist]);

  return (
    <div
      className={`rounded-2xl border ${styles.border} ${styles.bg} p-4 shadow-sm hover:shadow-md transition-shadow duration-200 relative`}
    >
      <div className="flex items-start gap-4">
        {/* Brand Image */}
        <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-white shadow-sm border border-gray-100">
          <img
            src={brandImageUrl(item.storeName)}
            alt={item.storeName}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${styles.badge}`}>
              {item.category}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin size={10} />
              {item.storeLocality}
            </span>
          </div>

          {/* Store Name & Item */}
          <h4 className="font-bold text-gray-900 text-sm">{item.storeName}</h4>
          <p className="text-xs text-gray-600 mt-0.5">{item.recommendedItem}</p>

          {/* Pricing */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-extrabold text-gray-900">{formatINR(item.salePrice)}</span>
            <span className="text-xs text-gray-400 line-through">{formatINR(item.originalPrice)}</span>
            <span className="text-xs font-bold text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
              {item.discountPercent}% OFF
            </span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">
            Save {formatINR(savingsAmount)} with {item.discountReason}
          </p>

          {/* Bank Tip */}
          <div className="mt-3 p-2.5 bg-white/70 rounded-lg border border-dashed border-gray-200">
            <div className="flex items-center gap-1.5 text-xs">
              <CreditCard size={12} className="text-[#db2777]" />
              <span className="font-semibold text-gray-700">
                {item.bankTip.bankName} {item.bankTip.cardVariant}
              </span>
            </div>
            <p className="text-[11px] text-green-700 font-medium mt-0.5 ml-[18px]">
              {item.bankTip.extraDiscount}
            </p>
          </div>
        </div>

        {/* Arrow + Save Button Column */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0 mt-2">
          <ChevronRight size={18} className="text-gray-300" />
          <button
            onClick={handleToggleWishlist}
            className="p-1.5 rounded-full bg-white/90 shadow-sm border border-gray-200 hover:bg-pink-50 hover:border-pink-200 active:scale-90 transition-all"
            title={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart
              size={16}
              className={isSaved ? 'text-[#db2777]' : 'text-gray-400'}
              fill={isSaved ? '#db2777' : 'none'}
            />
          </button>
        </div>
      </div>
    </div>
  );
}