import { useState, useMemo, useRef, useEffect } from 'react';
import { useAppStore, type ApiStore, type ApiPromotion } from '../store/appStore';
import type { OfferTier, UserCard, Store } from '../data/mockData';
import {
  Search,
  X,
  MapPin,
  Zap,
  TrendingUp,
  Calendar,
  Timer,
  Tag,
  Store as StoreIcon,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ShoppingBag,
  Navigation,
  ChevronRight,
  Sparkles,
  Building2,
  Image as ImageIcon,
  Info,
} from 'lucide-react';
import InMallLocator from './InMallLocator';
import OfferDetailsModal from './OfferDetailsModal';

const USER_CARDS_STORAGE_KEY = 'easy_shopping_user_cards';

const TIER_SORT_ORDER: Record<string, number> = {
  upcoming: 0,
  current: 1,
  annual_sale: 2,
};

interface TierVisualConfig {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeIcon: React.ReactNode;
}

const TIER_VISUAL: Record<OfferTier, TierVisualConfig> = {
  upcoming: {
    label: 'Upcoming',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-400',
    badgeIcon: <Zap className="w-3.5 h-3.5" />,
  },
  current: {
    label: 'Ongoing',
    bgClass: 'bg-green-50',
    textClass: 'text-green-700',
    borderClass: 'border-green-400',
    badgeIcon: <TrendingUp className="w-3.5 h-3.5" />,
  },
  annual_sale: {
    label: 'Annual Sale',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-400',
    badgeIcon: <Calendar className="w-3.5 h-3.5" />,
  },
};

const TOP_BRANDS = [
  'Shoppers Stop',
  'Jaihind Retail',
  'Lifestyle',
  'Westside',
  "Levi's",
  'Pallod',
  'Swamini Sarees',
  'Calvin Klein',
  'Tommy Hilfiger',
  'Nike',
  'Adidas',
  'Puma',
  'American Eagle',
  'Mango',
  'Superdry',
  'Lacoste',
  'Hugo Boss',
  'Armani Exchange',
  'Myntra',
  'Ajio',
  'Tata CLiQ',
  'Flipkart',
  'Amazon',
  'Zara',
  'H&M',
  'Uniqlo',
  'Marks & Spencer',
];

const BLOCKED_BRAND_KEYWORDS = [
  'mill',
  'manufactur',
  'industrial',
  'factory',
  'plant',
  'engineering',
  'textile mill',
  'spinning',
  'weaving',
];

const BANK_OPTIONS = [
  { name: 'HDFC', tiers: ['Millennia Credit', 'Regalia Credit', 'Platinum Debit'] },
  { name: 'Axis', tiers: ['Flipkart Visa', 'Ace Credit', 'My Zone'] },
  { name: 'SBI', tiers: ['Elite Debit', 'SimplyClick Credit', 'Pulse'] },
  { name: 'ICICI', tiers: ['Amazon Pay Credit', 'Coral Credit', 'Platinum Debit'] },
];

function getBrandColor(name: string): string {
  const colors: Record<string, string> = {
    'Jaihind Retail': 'bg-orange-500',
    'Shoppers Stop': 'bg-purple-500',
    Lifestyle: 'bg-emerald-500',
    Westside: 'bg-indigo-500',
    "Levi's": 'bg-red-500',
    Pallod: 'bg-yellow-500',
    'Swamini Sarees': 'bg-pink-500',
    'Calvin Klein': 'bg-slate-700',
    'Tommy Hilfiger': 'bg-blue-600',
    Nike: 'bg-orange-600',
    Adidas: 'bg-gray-800',
    Puma: 'bg-red-600',
    'American Eagle': 'bg-sky-600',
    Mango: 'bg-rose-600',
    Superdry: 'bg-amber-600',
    Lacoste: 'bg-green-600',
    'Hugo Boss': 'bg-neutral-800',
    'Armani Exchange': 'bg-stone-600',
    Myntra: 'bg-fuchsia-500',
    Ajio: 'bg-teal-500',
    'Tata CLiQ': 'bg-blue-500',
    Flipkart: 'bg-sky-500',
    Amazon: 'bg-amber-500',
    Zara: 'bg-stone-700',
    'H&M': 'bg-rose-500',
    Uniqlo: 'bg-lime-500',
    'Marks & Spencer': 'bg-violet-500',
  };
  return colors[name] || 'bg-fuchsia-500';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatDateRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const monthFmt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const endFmt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  return `${s.toLocaleDateString('en-US', monthFmt)} – ${e.toLocaleDateString('en-US', endFmt)}`;
}

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function isBrandBlocked(name: string): boolean {
  const lower = name.toLowerCase();
  return BLOCKED_BRAND_KEYWORDS.some((kw) => lower.includes(kw));
}

function toLocatorStore(store: ApiStore): Store {
  const existing = store as unknown as Partial<Store>;
  const floorLabel = store.floor_number || 'Ground Floor';

  const inMallDetails =
    existing.inMallDetails ??
    (store.mall_name
      ? {
          isInsideMall: true,
          mallName: store.mall_name,
          floor: floorLabel,
          floorNumber: floorLabel,
          nearestEntry: store.landmark || 'Main Entrance',
          landmark: store.landmark || store.mall_name,
          walkingDirections: store.walking_directions || `Located inside ${store.mall_name}`,
        }
      : undefined);

  const normalizedType: Store['type'] =
    store.type === 'mall' || store.type === 'high-street' || store.type === 'standalone'
      ? store.type
      : store.mall_name || store.store_type?.toLowerCase().includes('mall')
        ? 'mall'
        : 'high-street';

  return {
    ...store,
    type: normalizedType,
    hours_status: existing.hours_status ?? 'verified',
    verification_status: existing.verification_status ?? 'verified',
    last_verified_at: existing.last_verified_at ?? new Date().toISOString(),
    inMallDetails,
  };
}

const MOCK_COLLECTION_IMAGES: Record<string, string[]> = {
  'Shoppers Stop': ['🧥 Jackets', '👗 Dresses', '👔 Formals', '👜 Accessories'],
  'Jaihind Retail': ['👘 Ethnic Kurtas', '🪡 Sarees', '👰 Wedding Collection', '🧣 Stoles'],
  Lifestyle: ['👕 Casual Wear', '👟 Footwear', '👶 Kids Wear', '🕶️ Accessories'],
  'Swamini Sarees': ['🪡 Silk Sarees', '🧵 Cotton Sarees', '👰 Bridal Collection', '👜 Potli Bags'],
  Westside: ["👗 Women's Wear", "👔 Men's Wear", '🏠 Home Decor', '👶 Kids'],
  "Levi's": ['👖 501 Original', '👕 Denim Jackets', '🧥 Sherpa Trucker', '👗 Denim Dress'],
  Pallod: ['🪡 Banarasi', '🧵 Kanjivaram', '👰 Bridal', '👜 Accessories'],
  'Calvin Klein': ['👖 Denim', '🩲 Underwear', '🧥 Outerwear', '👕 T-Shirts'],
  'Tommy Hilfiger': ['👔 Polos', '🧥 Jackets', '👖 Chinos', '👟 Sneakers'],
  Nike: ['👟 Air Max', '🏃 Running', '🏀 Basketball', '🧥 Tech Fleece'],
  Adidas: ['👟 Originals', '⚽ Football', '🏃 Ultraboost', '🧥 Track Suits'],
  Puma: ['👟 Sneakers', '⚽ Sports', '🏏 Cricket', '🧥 Hoodies'],
  'American Eagle': ['👖 Jeans', '👕 Tees', '🧥 Hoodies', '🩳 Shorts'],
  Mango: ['👗 Dresses', '👔 Blazers', '👖 Trousers', '👜 Bags'],
  Superdry: ['🧥 Jackets', '👕 Tees', '👖 Jeans', '🧣 Accessories'],
  Lacoste: ['👕 Polos', '🧥 Outerwear', '👟 Footwear', '👜 Bags'],
  'Hugo Boss': ['👔 Suits', '👕 Shirts', '🧥 Blazers', '👞 Shoes'],
  'Armani Exchange': ['👔 Shirts', '👖 Jeans', '🧥 Jackets', '⌚ Watches'],
  Myntra: ['👗 Fashion', '👟 Footwear', '💄 Beauty', '👜 Accessories'],
  Ajio: ['👕 Indie', '👟 Sneakers', '👗 Western', '👜 Bags'],
  'Tata CLiQ': ['⌚ Watches', '👗 Fashion', '💻 Electronics', '💄 Beauty'],
  Flipkart: ['📱 Electronics', '👗 Fashion', '🏠 Home', '📚 Books'],
  Amazon: ['📦 Everything', '👗 Fashion', '💻 Electronics', '🏠 Home'],
  Zara: ['👗 Women', '👔 Men', '👶 Kids', '👟 Shoes'],
  'H&M': ['👗 Divided', '👔 Men', '👶 Kids', '🏠 Home'],
  Uniqlo: ['👕 UT Tees', '🧥 Ultra Light', '👖 Denim', '🧶 Knitwear'],
  'Marks & Spencer': ['👔 Autograph', '👗 Per Una', '🍽️ Food Hall', '👶 Kids'],
};

function PromotionCard({
  promo,
  onMoreInfo,
}: {
  promo: ApiPromotion;
  onMoreInfo: (promo: ApiPromotion) => void;
}) {
  const tierKey = (promo.tier in TIER_VISUAL ? promo.tier : 'current') as OfferTier;
  const visual = TIER_VISUAL[tierKey];
  const allStores = useAppStore((s) => s.stores);
  const daysLeft = daysUntil(promo.end_date);
  const isExpiringSoon = daysLeft > 0 && daysLeft <= 3;
  const storeName = promo.store_id
    ? allStores.find((s) => String(s.id) === String(promo.store_id))?.name ?? promo.brand_name
    : promo.stores?.[0]?.name ?? promo.brand_name;

  const threshold = promo.threshold ?? 0;
  const cap = promo.cap ?? 0;
  const exclusions = promo.exclusions ?? [];

  return (
    <div
      className={`rounded-2xl p-4 border-2 transition-all duration-200 hover:shadow-lg ${visual.borderClass}`}
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${visual.bgClass} ${visual.textClass}`}
        >
          {visual.badgeIcon}
          {visual.label}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Timer className="w-3.5 h-3.5" />
          {promo.tier === 'upcoming' ? (
            <span className="font-semibold text-fuchsia-600">Starts in {daysLeft}d</span>
          ) : promo.tier === 'current' ? (
            isExpiringSoon ? (
              <span className="font-semibold text-red-500 animate-pulse">
                ⚡ {daysLeft}d left — Hurry!
              </span>
            ) : (
              <span className="font-semibold text-green-600">{daysLeft}d remaining</span>
            )
          ) : (
            <span>{daysLeft}d away</span>
          )}
        </div>
      </div>

      <h4 className="text-base font-bold text-gray-900 mb-1">{promo.title}</h4>
      <p className="text-xs text-gray-500 mb-3">{promo.description}</p>

      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mb-3">
        <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
          <StoreIcon className="w-3 h-3" />
          {storeName}
        </span>
        <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
          <Calendar className="w-3 h-3" />
          {formatDateRange(promo.start_date, promo.end_date)}
        </span>
        {promo.channel !== 'offline' && (
          <span className="flex items-center gap-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
            <ShoppingBag className="w-3 h-3" />
            {promo.channel === 'online' ? 'Online' : 'Both'}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="space-y-1">
          {promo.discount_percentage && (
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-fuchsia-600">
                {promo.discount_percentage}%
              </span>
              <span className="text-sm font-medium text-gray-600">off</span>
            </div>
          )}
          {promo.discount_flat && (
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-fuchsia-600">
                {formatINR(promo.discount_flat)}
              </span>
              <span className="text-sm font-medium text-gray-600">off</span>
            </div>
          )}
          {threshold > 0 && (
            <p className="text-[11px] text-gray-400">
              On orders above {formatINR(threshold)}
            </p>
          )}
          {cap > 0 && !promo.discount_flat && (
            <p className="text-[11px] text-gray-400">
              Max discount {formatINR(cap)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMoreInfo(promo)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200 text-xs font-semibold transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            More Info
          </button>

          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-fuchsia-600 text-white text-xs font-semibold hover:bg-fuchsia-700 transition-colors shadow-sm shadow-fuchsia-200"
            onClick={() => {
              if (promo.coupon_code) {
                navigator.clipboard.writeText(promo.coupon_code);
                alert(`Coupon "${promo.coupon_code}" copied!`);
              } else {
                onMoreInfo(promo);
              }
            }}
          >
            {promo.coupon_code ? 'Copy Code' : promo.tier === 'upcoming' ? 'Set Reminder' : 'View Offer'}
          </button>
        </div>
      </div>

      {promo.coupon_code && (
        <div className="mt-3 flex items-center gap-2 bg-fuchsia-50 border border-dashed border-fuchsia-300 rounded-lg px-3 py-2">
          <Tag className="w-3.5 h-3.5 text-fuchsia-500" />
          <code className="text-sm font-mono font-bold text-fuchsia-700 tracking-wider">
            {promo.coupon_code}
          </code>
        </div>
      )}

      {promo.bank_name && (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-500">
          <CreditCard className="w-3 h-3" />
          {promo.bank_name} {promo.card_variant && `• ${promo.card_variant}`}
        </div>
      )}

      {exclusions.length > 0 && (
        <p className="mt-2 text-[10px] text-gray-400">
          ⚠️ Excludes: {exclusions.join(', ')}
        </p>
      )}
    </div>
  );
}

function OffersSubTab({
  promotions,
  label,
  onMoreInfo,
}: {
  promotions: ApiPromotion[];
  label: string;
  onMoreInfo: (promo: ApiPromotion) => void;
}) {
  if (promotions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400 text-sm">No {label.toLowerCase()} offers available right now.</p>
        <p className="text-gray-300 text-xs mt-1">Check back soon for new deals!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {promotions.map((promo) => (
        <PromotionCard key={promo.id} promo={promo} onMoreInfo={onMoreInfo} />
      ))}
    </div>
  );
}

function CardDisplay({ card, onRemove }: { card: UserCard; onRemove: () => void }) {
  const networkColors: Record<string, string> = {
    Visa: 'bg-blue-600',
    Mastercard: 'bg-red-500',
    Rupay: 'bg-green-600',
    Amex: 'bg-indigo-700',
  };

  return (
    <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-6 rounded ${networkColors[card.card_network] || 'bg-gray-500'} flex items-center justify-center text-white text-[10px] font-bold`}
        >
          {card.card_network.slice(0, 2)}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {card.bank_name} {card.card_variant}
          </p>
          <p className="text-[10px] text-gray-400">
            {card.card_type} · {card.card_network}{' '}
            {card.last_four_digits ? `·••••${card.last_four_digits}` : ''}
          </p>
        </div>
      </div>
      <button
        onClick={onRemove}
        className="text-gray-300 hover:text-red-400 transition-colors p-1"
        title="Remove card"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function AddCardPanel({ onSave }: { onSave: (card: UserCard) => void }) {
  const [bank, setBank] = useState('');
  const [variant, setVariant] = useState('');
  const [cardType, setCardType] = useState<'credit' | 'debit'>('credit');
  const [cardNetwork, setCardNetwork] = useState<'Visa' | 'Mastercard' | 'Rupay' | 'Amex'>('Visa');
  const [lastFour, setLastFour] = useState('');

  const availableVariants = BANK_OPTIONS.find((b) => b.name === bank)?.tiers ?? [];

  const handleSubmit = () => {
    if (!bank || !variant) return;
    onSave({
      card_id: `card-${Date.now()}`,
      bank_name: bank,
      card_variant: variant,
      card_type: cardType,
      card_network: cardNetwork,
      last_four_digits: lastFour || undefined,
    });
    setBank('');
    setVariant('');
    setLastFour('');
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-gray-700">Add Your Card</p>
      <div className="grid grid-cols-2 gap-2">
        <select
          value={bank}
          onChange={(e) => {
            setBank(e.target.value);
            setVariant('');
          }}
          className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-fuchsia-400"
        >
          <option value="">Select Bank</option>
          {BANK_OPTIONS.map((b) => (
            <option key={b.name} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          value={variant}
          onChange={(e) => setVariant(e.target.value)}
          disabled={!bank}
          className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-fuchsia-400 disabled:opacity-40"
        >
          <option value="">Select Card</option>
          {availableVariants.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select
          value={cardType}
          onChange={(e) => setCardType(e.target.value as 'credit' | 'debit')}
          className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-fuchsia-400"
        >
          <option value="credit">Credit</option>
          <option value="debit">Debit</option>
        </select>
        <select
          value={cardNetwork}
          onChange={(e) => setCardNetwork(e.target.value as 'Visa' | 'Mastercard' | 'Rupay' | 'Amex')}
          className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-fuchsia-400"
        >
          <option value="Visa">Visa</option>
          <option value="Mastercard">Mastercard</option>
          <option value="Rupay">Rupay</option>
          <option value="Amex">Amex</option>
        </select>
      </div>
      <input
        type="text"
        value={lastFour}
        onChange={(e) => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))}
        placeholder="Last 4 digits (optional)"
        className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-fuchsia-400"
        maxLength={4}
      />
      <button
        onClick={handleSubmit}
        disabled={!bank || !variant}
        className="w-full py-2 bg-fuchsia-600 text-white text-sm font-semibold rounded-xl hover:bg-fuchsia-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Save Card
      </button>
    </div>
  );
}

function BrandDetailDrawer({
  brand,
  onClose,
  onMoreInfo,
}: {
  brand: string;
  onClose: () => void;
  onMoreInfo: (promo: ApiPromotion) => void;
}) {
  const allStores = useAppStore((s) => s.stores);
  const allPromotions = useAppStore((s) => s.promotions);
  const isBlocked = isBrandBlocked(brand);

  const matchedApiStore = useMemo(
    () => allStores.find((s) => s.name === brand),
    [allStores, brand],
  );
  const store = useMemo(
    () => (matchedApiStore ? toLocatorStore(matchedApiStore) : undefined),
    [matchedApiStore],
  );
  const onlineOption = useMemo(
    () => (allStores.some((s) => s.name === brand) ? null : brand),
    [allStores, brand],
  );

  const brandPromos = useMemo(
    () =>
      allPromotions
        .filter((p) => p.brand_name === brand)
        .sort((a, b) => (TIER_SORT_ORDER[a.tier] ?? 99) - (TIER_SORT_ORDER[b.tier] ?? 99)),
    [allPromotions, brand],
  );

  const colorClass = getBrandColor(brand);
  const collectionImages = MOCK_COLLECTION_IMAGES[brand] ?? [
    '🛍️ New Collection',
    '✨ Trending',
    '🔥 Best Sellers',
    '🎯 Exclusive',
  ];

  const upcomingPromos = brandPromos.filter((p) => p.tier === 'upcoming');
  const currentPromos = brandPromos.filter((p) => p.tier === 'current');
  const annualPromos = brandPromos.filter((p) => p.tier === 'annual_sale');

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${colorClass} px-5 pt-5 pb-6 rounded-t-3xl text-white relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold mb-3">
            {getInitials(brand)}
          </div>
          <h2 className="text-xl font-bold">{brand}</h2>
          {store && (
            <p className="text-white/70 text-sm mt-1">
              {store.locality} ·{' '}
              {store.type === 'mall'
                ? 'Mall Store'
                : store.type === 'high-street'
                  ? 'High Street'
                  : 'Standalone'}
            </p>
          )}
          {onlineOption && <p className="text-white/70 text-sm mt-1">Online Platform</p>}
          {isBlocked && (
            <div className="mt-2 bg-red-500/30 text-white text-xs px-3 py-1 rounded-full inline-block">
              ⚠️ Industrial/Manufacturing — Not a retail endpoint
            </div>
          )}
        </div>

        {store && <InMallLocator store={store} />}

        <div className="px-5 py-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-fuchsia-600" />
            Featured Collections
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {collectionImages.slice(0, 4).map((item, i) => (
              <div
                key={i}
                className="bg-gray-50 rounded-xl p-4 text-center text-sm font-medium text-gray-700 border border-gray-100 hover:border-fuchsia-300 transition-colors"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        {upcomingPromos.length > 0 && (
          <div className="px-5 pb-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h3 className="text-sm font-bold text-amber-700">
                ⚡ Upcoming Sales — Don't Miss Out
              </h3>
            </div>
            <div className="space-y-3">
              {upcomingPromos.map((p) => (
                <PromotionCard key={p.id} promo={p} onMoreInfo={onMoreInfo} />
              ))}
            </div>
          </div>
        )}

        {currentPromos.length > 0 && (
          <div className="px-5 pb-4">
            <h3 className="text-sm font-bold text-green-700 mb-3">🔥 Current Offers</h3>
            <div className="space-y-3">
              {currentPromos.map((p) => (
                <PromotionCard key={p.id} promo={p} onMoreInfo={onMoreInfo} />
              ))}
            </div>
          </div>
        )}

        {annualPromos.length > 0 && (
          <div className="px-5 pb-4">
            <h3 className="text-sm font-bold text-blue-700 mb-3">📅 Annual Sale Calendar</h3>
            <div className="space-y-3">
              {annualPromos.map((p) => (
                <PromotionCard key={p.id} promo={p} onMoreInfo={onMoreInfo} />
              ))}
            </div>
          </div>
        )}

        {brandPromos.length === 0 && (
          <div className="px-5 pb-6 text-center">
            <p className="text-gray-400 text-sm">No active promotions for {brand} right now.</p>
            <p className="text-gray-300 text-xs mt-1">Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface DiscoveryFeedProps {
  preferredStoreIds?: string[] | null;
  preferredOnlineIds?: string[] | null;
  channelPreference?: 'in-store' | 'online' | null;
  onChangeLocation: () => void;
}

export default function DiscoveryFeed({
  preferredStoreIds,
  onChangeLocation,
}: DiscoveryFeedProps) {
  const location = useAppStore((s) => s.location);
  const allStores = useAppStore((s) => s.stores);
  const allPromotions = useAppStore((s) => s.promotions);

  const [userCards, setUserCards] = useState<UserCard[]>(() => {
    try {
      const saved = localStorage.getItem(USER_CARDS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as UserCard[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(USER_CARDS_STORAGE_KEY, JSON.stringify(userCards));
    } catch {
      // Ignore storage quota errors
    }
  }, [userCards]);

  const addCard = (card: UserCard) => {
    setUserCards((prev) => [...prev, card]);
  };

  const removeCard = (cardId: string) => {
    setUserCards((prev) => prev.filter((c) => c.card_id !== cardId));
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showAllOffers, setShowAllOffers] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [offersSubTab, setOffersSubTab] = useState<OfferTier>('upcoming');
  const [selectedBrandDrawer, setSelectedBrandDrawer] = useState<string | null>(null);
  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);
  const [selectedPromoModal, setSelectedPromoModal] = useState<ApiPromotion | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const displayLocality = location.neighborhood || location.city || 'Pune';

  const apparelStores = useMemo(
    () =>
      allStores
        .filter((s) => s.category === 'Apparel & Clothing' && !isBrandBlocked(s.name))
        .map(toLocatorStore),
    [allStores],
  );

  const sortedPromotions = useMemo(
    () =>
      [...allPromotions].sort(
        (a, b) => (TIER_SORT_ORDER[a.tier] ?? 99) - (TIER_SORT_ORDER[b.tier] ?? 99),
      ),
    [allPromotions],
  );

  const searchFiltered = useMemo(() => {
    if (!searchQuery.trim()) return sortedPromotions;
    const q = searchQuery.toLowerCase();
    return sortedPromotions.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand_name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.bank_name?.toLowerCase().includes(q) ||
        p.card_variant?.toLowerCase().includes(q) ||
        p.coupon_code?.toLowerCase().includes(q),
    );
  }, [sortedPromotions, searchQuery]);

  const preferredFiltered = useMemo(() => {
    if (!preferredStoreIds || preferredStoreIds.length === 0) return searchFiltered;
    return searchFiltered.filter(
      (p) => p.store_id && preferredStoreIds.includes(String(p.store_id)),
    );
  }, [searchFiltered, preferredStoreIds]);

  const displayedPromotions = preferredFiltered;

  const upcomingFiltered = useMemo(
    () => displayedPromotions.filter((p) => p.tier === 'upcoming'),
    [displayedPromotions],
  );
  const currentFiltered = useMemo(
    () => displayedPromotions.filter((p) => p.tier === 'current'),
    [displayedPromotions],
  );
  const annualFiltered = useMemo(
    () => displayedPromotions.filter((p) => p.tier === 'annual_sale'),
    [displayedPromotions],
  );

  const filteredTopBrands = useMemo(
    () => TOP_BRANDS.filter((b) => !isBrandBlocked(b)),
    [],
  );

  const cardFilteredOffers = useMemo(() => {
    if (userCards.length === 0) return [];
    const userBankNames = new Set(userCards.map((c: UserCard) => c.bank_name));
    const userCardVariants = new Set(userCards.map((c: UserCard) => c.card_variant));
    return sortedPromotions.filter(
      (p) =>
        (p.bank_name && userBankNames.has(p.bank_name)) ||
        (p.card_variant && userCardVariants.has(p.card_variant)),
    );
  }, [sortedPromotions, userCards]);

  const totalOffers = sortedPromotions.length;

  return (
    <div className="min-h-screen bg-white">
      <div
        className="sticky top-0 z-40 px-4 pt-4 pb-3 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, #ec4899 0%, #d946ef 50%, #a855f7 100%)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-full">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">{displayLocality}</span>
          </div>
          <button
            onClick={onChangeLocation}
            className="flex items-center gap-1 bg-white/20 text-white px-3 py-1.5 rounded-full text-xs font-medium hover:bg-white/30 transition-colors"
          >
            <Navigation className="w-3 h-3" />
            Change
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Kurta, Jeans, Brands..."
            className="w-full pl-11 pr-12 py-3 bg-white/15 text-white placeholder-white/40 text-sm rounded-2xl border border-white/20 focus:outline-none focus:bg-white/25 focus:border-white/40 transition-all backdrop-blur-sm"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-5">
        {upcomingFiltered.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
              <h3 className="text-sm font-bold text-fuchsia-700">
                ⚡ Upcoming Sales — Don't Miss Out
              </h3>
              <span className="text-[10px] font-semibold text-fuchsia-400 bg-fuchsia-50 px-2 py-0.5 rounded-full">
                {upcomingFiltered.length}
              </span>
            </div>
            {upcomingFiltered.slice(0, 3).map((promo) => (
              <PromotionCard
                key={promo.id}
                promo={promo}
                onMoreInfo={setSelectedPromoModal}
              />
            ))}
            {upcomingFiltered.length > 3 && (
              <button
                onClick={() => {
                  setShowAllOffers(true);
                  setOffersSubTab('upcoming');
                }}
                className="w-full text-center text-sm text-fuchsia-600 font-medium py-2 hover:text-fuchsia-700"
              >
                View all {upcomingFiltered.length} upcoming offers <ChevronRight className="w-4 h-4 inline" />
              </button>
            )}
          </div>
        )}

        {currentFiltered.length > 0 && !showAllOffers && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900">🔥 Top Ongoing Offers</h3>
            {currentFiltered.slice(0, 3).map((promo) => (
              <PromotionCard
                key={promo.id}
                promo={promo}
                onMoreInfo={setSelectedPromoModal}
              />
            ))}
            {currentFiltered.length > 3 && (
              <button
                onClick={() => {
                  setShowAllOffers(true);
                  setOffersSubTab('current');
                }}
                className="w-full text-center text-sm text-fuchsia-600 font-medium py-2 hover:text-fuchsia-700"
              >
                View all {currentFiltered.length} ongoing offers <ChevronRight className="w-4 h-4 inline" />
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => setShowAllOffers(!showAllOffers)}
          className="w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-200 border-2 border-fuchsia-200 hover:border-fuchsia-400 hover:shadow-md"
          style={{
            background: 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <div className="text-left">
              <p className="text-base font-bold text-fuchsia-700">Explore All Pune Offers</p>
              <p className="text-xs text-gray-500">{totalOffers} active offers available</p>
            </div>
          </div>
          {showAllOffers ? (
            <ChevronUp className="w-5 h-5 text-fuchsia-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-fuchsia-500" />
          )}
        </button>

        {showAllOffers && (
          <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
            <div className="flex gap-2">
              {[
                { tier: 'upcoming' as OfferTier, label: 'Upcoming Sales', count: upcomingFiltered.length, icon: <Zap className="w-4 h-4" /> },
                { tier: 'current' as OfferTier, label: 'Ongoing Sales', count: currentFiltered.length, icon: <TrendingUp className="w-4 h-4" /> },
                { tier: 'annual_sale' as OfferTier, label: 'Annual Sale Calendar', count: annualFiltered.length, icon: <Calendar className="w-4 h-4" /> },
              ].map((tab) => (
                <button
                  key={tab.tier}
                  onClick={() => setOffersSubTab(tab.tier)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    offersSubTab === tab.tier
                      ? 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-200'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-fuchsia-300'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.count > 0 && (
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                        offersSubTab === tab.tier ? 'bg-white/25 text-white' : 'bg-fuchsia-100 text-fuchsia-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <OffersSubTab
              promotions={
                offersSubTab === 'upcoming'
                  ? upcomingFiltered
                  : offersSubTab === 'current'
                    ? currentFiltered
                    : annualFiltered
              }
              label={
                offersSubTab === 'upcoming'
                  ? 'Upcoming'
                  : offersSubTab === 'current'
                    ? 'Ongoing'
                    : 'Annual Sale'
              }
              onMoreInfo={setSelectedPromoModal}
            />
          </div>
        )}

        <button
          onClick={() => setShowCards(!showCards)}
          className="w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-200 border-2 border-purple-200 hover:border-purple-400 hover:shadow-md"
          style={{
            background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-purple-600" />
            <div className="text-left">
              <p className="text-base font-bold text-purple-700">My Cards Only</p>
              <p className="text-xs text-gray-500">
                {userCards.length > 0
                  ? `${userCards.length} card${userCards.length > 1 ? 's' : ''} saved`
                  : 'Add your card to see offers'}
              </p>
            </div>
          </div>
          {showCards ? (
            <ChevronUp className="w-5 h-5 text-purple-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-purple-500" />
          )}
        </button>

        {showCards && (
          <div className="bg-gray-50 rounded-2xl p-4 space-y-4">
            {userCards.length === 0 && <AddCardPanel onSave={addCard} />}

            {userCards.length > 0 && (
              <>
                <div className="space-y-3">
                  {userCards.map((card: UserCard) => (
                    <CardDisplay key={card.card_id} card={card} onRemove={() => removeCard(card.card_id)} />
                  ))}
                </div>

                <div className="bg-white rounded-xl border border-dashed border-gray-300 p-3">
                  <AddCardPanel onSave={addCard} />
                </div>

                {cardFilteredOffers.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Offers for Your Cards
                      <span className="text-[10px] font-normal text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                        {cardFilteredOffers.length}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {cardFilteredOffers.map((promo) => (
                        <PromotionCard
                          key={promo.id}
                          promo={promo}
                          onMoreInfo={setSelectedPromoModal}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {cardFilteredOffers.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No card-specific offers match your filters right now. Check back soon!
                  </p>
                )}
              </>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-5 h-5 text-fuchsia-600" />
            <h2 className="text-base font-bold text-gray-900">Top Brands</h2>
            <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {filteredTopBrands.length} brands
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {filteredTopBrands.map((brand) => {
              const colorClass = getBrandColor(brand);
              return (
                <button
                  key={brand}
                  onClick={() => setSelectedBrandDrawer(brand)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-gray-100 hover:border-fuchsia-300 hover:shadow-md transition-all duration-200 group"
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center text-white text-sm font-bold shadow-sm group-hover:scale-110 transition-transform duration-200`}
                  >
                    {getInitials(brand)}
                  </div>
                  <span className="text-[10px] font-semibold text-gray-700 text-center leading-tight group-hover:text-fuchsia-600 transition-colors">
                    {brand}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] text-gray-400 text-center mt-3">
            🛡️ Showing retail apparel brands only · Tap any brand to explore offers & collections
          </p>
        </div>

        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <StoreIcon className="w-5 h-5 text-fuchsia-600" />
            <h2 className="text-base font-bold text-gray-900">Stores Nearby</h2>
            <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {apparelStores.length} stores
            </span>
          </div>

          <div className="space-y-2">
            {apparelStores.map((store) => {
              const isExpanded = expandedStoreId === store.id;
              const hasMallNav = Boolean(store.inMallDetails);
              return (
                <div key={store.id}>
                  <button
                    onClick={() =>
                      hasMallNav ? setExpandedStoreId(isExpanded ? null : store.id) : null
                    }
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-fuchsia-200 hover:shadow-sm transition-all duration-200 bg-white text-left ${
                      hasMallNav ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-fuchsia-100 flex items-center justify-center text-fuchsia-600 flex-shrink-0">
                      <StoreIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{store.name}</p>
                      <p className="text-[11px] text-gray-400">
                        {store.locality} ·{' '}
                        {store.type === 'mall'
                          ? 'Mall'
                          : store.type === 'high-street'
                            ? 'High Street'
                            : 'Standalone'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {store.verification_status === 'verified' && (
                        <span className="text-[10px] bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">
                          ✓ Verified
                        </span>
                      )}
                      {store.verification_status === 'pending' && (
                        <span className="text-[10px] bg-yellow-100 text-yellow-600 px-2 py-0.5 rounded-full font-medium">
                          Pending
                        </span>
                      )}
                      {store.hours_status === 'verified' && (
                        <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                          🕐 Open
                        </span>
                      )}
                      {hasMallNav &&
                        (isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-fuchsia-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-fuchsia-400" />
                        ))}
                    </div>
                  </button>
                  {isExpanded && hasMallNav && (
                    <div className="mt-1">
                      <InMallLocator store={store} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[10px] text-gray-400 text-center mt-3">
            🛡️ Showing verified apparel stores only · Industrial/manufacturing endpoints excluded
          </p>
        </div>

        <div className="pb-16" />
      </div>

      {selectedBrandDrawer && (
        <BrandDetailDrawer
          brand={selectedBrandDrawer}
          onClose={() => setSelectedBrandDrawer(null)}
          onMoreInfo={setSelectedPromoModal}
        />
      )}

      <OfferDetailsModal
        offer={selectedPromoModal}
        onClose={() => setSelectedPromoModal(null)}
      />
    </div>
  );
}