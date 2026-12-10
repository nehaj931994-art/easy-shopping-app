import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';
import { CLOTHING_TYPES_BY_CATEGORY } from '../components/IntentDetailsScreen';
import {
  Calendar, MapPin, Store, Tag, Heart, Share2, Banknote, Bell,
  ChevronDown, ChevronLeft, ChevronRight, X,
  Building, ShoppingBag, Sparkles, Landmark, Star, ShieldCheck
} from 'lucide-react';

// =============================================================================
// Database Types & Interfaces
// =============================================================================

export interface DBPromotion {
  id: string;
  brand_name: string;
  store_name: string;
  locality: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  channel: 'online' | 'offline' | 'both';
  discount_percentage?: number;
  discount_flat?: number;
  discountLabel: string;
  threshold: number;
  bank_name?: string;
  card_variant?: string;
  clothing_types: string[];
  master_categories: string[];
}

const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

type MasterTab = 'All' | 'Men' | 'Women' | 'Kids';
type FulfillmentChannel = 'offline' | 'online' | 'brands' | 'banks';

const MASTER_TABS: { key: MasterTab; label: string; icon: string }[] = [
  { key: 'All', label: 'All', icon: '👥' },
  { key: 'Men', label: 'Men', icon: '👨' },
  { key: 'Women', label: 'Women', icon: '👩' },
  { key: 'Kids', label: 'Kids', icon: '👶' },
];

const MONTHS = [
  { id: 0, name: 'Jan', fullName: 'January' },
  { id: 1, name: 'Feb', fullName: 'February' },
  { id: 2, name: 'Mar', fullName: 'March' },
  { id: 3, name: 'Apr', fullName: 'April' },
  { id: 4, name: 'May', fullName: 'May' },
  { id: 5, name: 'Jun', fullName: 'June' },
  { id: 6, name: 'Jul', fullName: 'July' },
  { id: 7, name: 'Aug', fullName: 'August' },
  { id: 8, name: 'Sep', fullName: 'September' },
  { id: 9, name: 'Oct', fullName: 'October' },
  { id: 10, name: 'Nov', fullName: 'November' },
  { id: 11, name: 'Dec', fullName: 'December' },
];

const USER_SAVED_CARD_VARIANTS = new Set(['Millennia Credit', 'SimplyCLICK', 'Amazon Pay']);

// =============================================================================
// Smart Database Record Normalizer & Parser
// =============================================================================

function isBlocked(name: string): boolean {
  if (!name) return false;
  return BLOCKED_KEYWORDS.some((kw) => name.toLowerCase().includes(kw));
}

function matchesFulfillmentChannel(channel: string, fulfillment: FulfillmentChannel): boolean {
  if (fulfillment === 'online') return channel === 'online' || channel === 'both';
  if (fulfillment === 'offline') return channel === 'offline' || channel === 'both';
  return true;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isUserCard(cardType: string): boolean {
  if (!cardType) return false;
  return Array.from(USER_SAVED_CARD_VARIANTS).some(v => cardType.includes(v));
}

function getSubcategoryIcon(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('shirt') || lower.includes('top') || lower.includes('tee') || lower.includes('polo')) return '👕';
  if (lower.includes('formal') || lower.includes('blazer') || lower.includes('suit') || lower.includes('blouse')) return '👔';
  if (lower.includes('jeans') || lower.includes('denim') || lower.includes('pant') || lower.includes('trouser')) return '👖';
  if (lower.includes('active') || lower.includes('sport') || lower.includes('gym') || lower.includes('track')) return '🏃';
  if (lower.includes('ethnic') || lower.includes('kurt') || lower.includes('saree') || lower.includes('lehenga')) return '🪡';
  if (lower.includes('shoe') || lower.includes('footwear') || lower.includes('sneaker') || lower.includes('heel')) return '👟';
  if (lower.includes('watch') || lower.includes('accessor') || lower.includes('belt') || lower.includes('wallet')) return '⌚';
  if (lower.includes('jewel') || lower.includes('ring') || lower.includes('necklace') || lower.includes('bracelet')) return '💎';
  if (lower.includes('dress') || lower.includes('skirt') || lower.includes('gown')) return '👗';
  if (lower.includes('bag') || lower.includes('purse') || lower.includes('handbag') || lower.includes('backpack')) return '👜';
  if (lower.includes('kid') || lower.includes('toy') || lower.includes('baby') || lower.includes('child')) return '🧸';
  if (lower.includes('jacket') || lower.includes('coat') || lower.includes('sweater') || lower.includes('hoodie')) return '🧥';
  if (lower.includes('innerwear') || lower.includes('lingerie') || lower.includes('under') || lower.includes('sleep')) return '👚';
  if (lower.includes('winter') || lower.includes('scarf') || lower.includes('glove') || lower.includes('hat')) return '🧣';
  if (lower.includes('cosmetic') || lower.includes('makeup') || lower.includes('beauty') || lower.includes('skin')) return '💄';
  return '🏷️';
}

function parseDatabasePromotion(item: any): DBPromotion {
  const title = item.title || '';
  const desc = item.description || '';

  const stores: any[] = Array.isArray(item.stores) ? item.stores : [];
  const brands: any[] = Array.isArray(item.brands) ? item.brands : [];
  const bankCards: any[] = Array.isArray(item.bank_cards) ? item.bank_cards : [];
  const clothingCategories: any[] = Array.isArray(item.clothing_categories) ? item.clothing_categories : [];

  const brandName: string = item.brand_name || brands[0]?.name || '';
  const storeName: string = stores[0]?.name || brandName || 'Retail Store';
  const locality: string = stores[0]?.locality || stores[0]?.city || '';
  const rawChannel = String(item.channel || '').toLowerCase().trim();
  const channel: 'online' | 'offline' | 'both' = (
    rawChannel === 'online' ? 'online' :
    rawChannel === 'both' ? 'both' :
    'offline'
  );

  const clothingTypes: string[] = Array.from(
    new Set(clothingCategories.map((c: any) => c.sub_category).filter(Boolean)),
  );

  const masterCategories: string[] = Array.from(
    new Set(
      clothingCategories
        .map((c: any) => String(c.master_category || '').toLowerCase())
        .filter(Boolean)
        .map((mc: string) => {
          if (mc.includes('women')) return 'women';
          if (mc.includes('men')) return 'men';
          if (mc.includes('kid')) return 'kids';
          return mc;
        }),
    ),
  );

  const bankName: string = item.bank_name || bankCards[0]?.bank_name || '';
  const cardVariant: string = item.card_variant
    || Array.from(new Set(bankCards.map((bc: any) => bc.card_name).filter(Boolean))).join(', ')
    || (bankName ? 'Credit Card' : '');

  let discountLabel = 'Offer';
  const dv = String(item.discount_value || '');
  if (dv.includes('B1G1') || dv.toLowerCase().includes('buy 1 get 1')) discountLabel = 'B1G1 Free';
  else if (dv.includes('B2G1') || dv.toLowerCase().includes('buy 2 get 1')) discountLabel = 'B2G1 Free';
  else if (dv.includes('%')) discountLabel = dv.toLowerCase().includes('off') ? dv : `${dv} Off`;
  else if (dv.includes('₹') || dv.toLowerCase().includes('flat')) discountLabel = dv.toLowerCase().includes('off') ? dv : `₹${dv.replace(/[^\d]/g, '')} Off`;
  else if (dv) discountLabel = dv;

  return {
    id: String(item.id),
    brand_name: brandName,
    store_name: storeName,
    locality,
    title,
    description: desc,
    start_date: item.start_date,
    end_date: item.end_date,
    channel,
    discount_percentage: item.discount_percentage ?? undefined,
    discount_flat: item.discount_flat ?? undefined,
    discountLabel,
    threshold: item.threshold ?? (item.min_spend ? Number(item.min_spend) : 0),
    bank_name: bankName,
    card_variant: cardVariant,
    clothing_types: clothingTypes,
    master_categories: masterCategories,
  };
}

// =============================================================================
// Filter Popover Component
// =============================================================================

function FilterPopover({ label, icon, options, selected, onToggle, colorClass }: { label: string; icon: React.ReactNode; options: string[]; selected: string[]; onToggle: (val: string) => void; colorClass: string; }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node) && buttonRef.current && !buttonRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative">
      <button ref={buttonRef} type="button" onClick={() => setIsOpen(!isOpen)} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${selected.length > 0 ? `${colorClass} text-white border-transparent` : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
        {icon}
        {label}
        {selected.length > 0 && <span className="ml-0.5 bg-white/30 text-[10px] rounded-full px-1.5 py-0 leading-tight">{selected.length}</span>}
        <ChevronDown className="w-3 h-3 ml-0.5" />
      </button>
      {isOpen && (
        <div ref={popoverRef} className="absolute top-full left-0 mt-1.5 w-56 max-h-60 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-y-auto">
          <div className="p-1.5 space-y-0.5">
            {options.length === 0 ? (
              <p className="text-[11px] text-gray-400 p-2 text-center">No options available</p>
            ) : (
              options.map((opt) => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer hover:bg-purple-50 rounded-lg px-2.5 py-1.5 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={selected.includes(opt)} 
                    onChange={() => {
                      onToggle(opt);
                      setIsOpen(false);
                    }} 
                    className="w-3.5 h-3.5 rounded border-gray-300 text-purple-600 accent-purple-600" 
                  />
                  <span className="text-[11px] text-gray-700">{opt}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// AnnualSalePage Component
// =============================================================================

export default function AnnualSalePage() {
  const searchQuery = useAppStore((s) => s.searchQuery);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const activeReminders = useAppStore((s) => s.activeReminders);
  const addReminder = useAppStore((s) => s.addReminder);
  const removeReminder = useAppStore((s) => s.removeReminder);
  const userPhone = useAppStore((s) => s.userPhone);
  const setUserPhone = useAppStore((s) => s.setUserPhone);
  const fetchPromotions = useAppStore((s) => s.fetchPromotions);
  const storePromotions = useAppStore((s) => s.promotions);

  const [dbPromotions, setDbPromotions] = useState<DBPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  useEffect(() => {
    const loadOffers = async () => {
      setLoading(true);
      try {
        await fetchPromotions();
      } catch (err) {
        console.error('Failed to fetch annual sales:', err);
      } finally {
        setLoading(false);
      }
    };
    loadOffers();
  }, [fetchPromotions]);

  useEffect(() => {
    if (storePromotions) {
      const mapped = storePromotions.map((item: any) => parseDatabasePromotion(item));
      setDbPromotions(mapped.filter((p: DBPromotion) => !isBlocked(p.brand_name) && !isBlocked(p.store_name)));
    }
  }, [storePromotions]);

  const monthsWithOffers = useMemo(() => {
    const monthsSet = new Set<number>();
    dbPromotions.forEach((p) => {
      if (p.start_date) {
        const d = new Date(p.start_date);
        if (!isNaN(d.getTime())) {
          monthsSet.add(d.getMonth());
        }
      }
      if (p.end_date) {
        const d = new Date(p.end_date);
        if (!isNaN(d.getTime())) {
          monthsSet.add(d.getMonth());
        }
      }
    });
    return monthsSet;
  }, [dbPromotions]);

  const [masterTab, setMasterTab] = useState<MasterTab>('All');
  const [activeSubcategories, setActiveSubcategories] = useState<string[]>([]);
  const subcatScrollRef = useRef<HTMLDivElement>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentChannel>('offline');
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [pendingReminderPromo, setPendingReminderPromo] = useState<DBPromotion | null>(null);

  const [microLocationFilters, setMicroLocationFilters] = useState<string[]>([]);
  const [brandStoreFilters, setBrandStoreFilters] = useState<string[]>([]);
  const [bankOfferFilters, setBankOfferFilters] = useState<string[]>([]);
  const [myCardsOnly, setMyCardsOnly] = useState(false);

  const query = searchQuery.toLowerCase().trim();

  const globalHasMen = intentFilters.categories.length === 0 || intentFilters.categories.includes('Men');
  const globalHasWomen = intentFilters.categories.length === 0 || intentFilters.categories.includes('Women');
  const globalHasKids = intentFilters.categories.length === 0 || intentFilters.categories.includes('Kids');

  const CATEGORY_KEYS: Record<string, 'men' | 'women' | 'kids' | null> = {
    Men: 'men',
    Women: 'women',
    Kids: 'kids',
    All: null,
  };

  const dynamicSubcategories = useMemo(() => {
    const byCat = intentFilters.clothingTypesByCategory;
    let types: string[];

    if (masterTab === 'All') {
      types = [
        ...(CLOTHING_TYPES_BY_CATEGORY.Men || []),
        ...(CLOTHING_TYPES_BY_CATEGORY.Women || []),
        ...(CLOTHING_TYPES_BY_CATEGORY.Kids || []),
      ];
    } else {
      const key = CATEGORY_KEYS[masterTab];
      if (!key) return [];
      if (intentFilters.applied && byCat[key] && byCat[key].length > 0) {
        types = byCat[key];
      } else {
        types = CLOTHING_TYPES_BY_CATEGORY[masterTab] || [];
      }
    }

    if (types.length === 0) return [];
    return types.map((label, i) => ({
      id: `dyn-sc-${i}`,
      label,
      icon: getSubcategoryIcon(label),
    }));
  }, [intentFilters, masterTab]);

  useEffect(() => {
    setActiveSubcategories([]);
  }, [masterTab]);

  const scrollSubcategories = useCallback((direction: 'left' | 'right') => {
    if (subcatScrollRef.current) {
      subcatScrollRef.current.scrollBy({ left: direction === 'left' ? -200 : 200, behavior: 'smooth' });
    }
  }, []);

  const filteredDB = useMemo(() => {
    let result = dbPromotions;

    if (query) {
      result = result.filter(p => `${p.title} ${p.description} ${p.brand_name} ${p.store_name} ${p.locality}`.toLowerCase().includes(query));
    }

    result = result.filter(p => matchesFulfillmentChannel(p.channel, fulfillment));

    if (selectedMonth !== null) {
      result = result.filter((p) => {
        const start = p.start_date ? new Date(p.start_date).getMonth() : -1;
        const end = p.end_date ? new Date(p.end_date).getMonth() : -1;
        return start === selectedMonth || end === selectedMonth;
      });
    }

    if (masterTab !== 'All') {
      const lowerTab = masterTab.toLowerCase();
      result = result.filter(p => p.master_categories.includes(lowerTab));
    }

    if (activeSubcategories.length > 0) {
      result = result.filter(p => {
        const pool = `${p.title} ${p.description} ${p.clothing_types.join(' ')}`.toLowerCase();
        return activeSubcategories.some(sub => pool.includes(sub.toLowerCase()));
      });
    }

    if (microLocationFilters.length > 0) {
      result = result.filter(p => microLocationFilters.includes(p.locality));
    }

    if (brandStoreFilters.length > 0) {
      result = result.filter(p => brandStoreFilters.includes(p.brand_name));
    }

    if (bankOfferFilters.length > 0) {
      result = result.filter(p => p.bank_name && bankOfferFilters.includes(p.bank_name));
    }

    if (myCardsOnly) {
      result = result.filter(p => p.card_variant && isUserCard(p.card_variant));
    }

    return result;
  }, [dbPromotions, query, fulfillment, selectedMonth, masterTab, activeSubcategories, microLocationFilters, brandStoreFilters, bankOfferFilters, myCardsOnly]);

  const allLocalities = useMemo(() => Array.from(new Set(dbPromotions.filter(p => p.channel !== 'online').map(p => p.locality))).filter(Boolean).sort(), [dbPromotions]);
  const allStoreBrands = useMemo(() => Array.from(new Set(dbPromotions.map(p => p.brand_name))).filter(Boolean).sort(), [dbPromotions]);
  const allBanks = useMemo(() => Array.from(new Set(dbPromotions.map(p => p.bank_name))).filter((b): b is string => Boolean(b)).sort(), [dbPromotions]);

  const storeCardsData = useMemo(() => {
    const storeMap = new Map<string, DBPromotion[]>();
    filteredDB.forEach(p => {
      const key = `${p.store_name}-${p.locality}`;
      const existing = storeMap.get(key) || [];
      existing.push(p);
      storeMap.set(key, existing);
    });
    return Array.from(storeMap.values());
  }, [filteredDB]);

  const brandCardsData = useMemo(() => {
    const brandMap = new Map<string, DBPromotion[]>();
    filteredDB.forEach(p => {
      const key = p.brand_name;
      const existing = brandMap.get(key) || [];
      existing.push(p);
      brandMap.set(key, existing);
    });
    return Array.from(brandMap.values());
  }, [filteredDB]);

  const bankCardsData = useMemo(() => {
    const bankMap = new Map<string, DBPromotion[]>();
    filteredDB.filter(p => p.bank_name).forEach(p => {
      const key = p.bank_name!;
      const existing = bankMap.get(key) || [];
      existing.push(p);
      bankMap.set(key, existing);
    });
    return Array.from(bankMap.values());
  }, [filteredDB]);

  const handleWishlistToggle = useCallback((promoId: string) => {
    if (wishlistedItems.some((w) => w.id === promoId)) {
      removeFromWishlist(promoId);
      return;
    }
    const promo = dbPromotions.find((p) => p.id === promoId);
    if (promo) {
      addToWishlist(promo as any);
    }
  }, [wishlistedItems, dbPromotions, removeFromWishlist, addToWishlist]);

  const handleReminderToggle = useCallback((promoId: string) => {
    if (activeReminders.some((r) => r.id === promoId)) {
      removeReminder(promoId);
      return;
    }
    const promo = dbPromotions.find((p) => p.id === promoId);
    if (!promo) return;
    if (!userPhone) {
      setPhoneInput('');
      setPendingReminderPromo(promo);
      setShowPhoneModal(true);
      return;
    }
    addReminder(promo as any);
  }, [dbPromotions, activeReminders, removeReminder, userPhone, addReminder]);

  const handleSavePhone = useCallback(() => {
    const cleaned = phoneInput.replace(/[\s\-()]/g, '');
    if (/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
      setUserPhone(cleaned.startsWith('+91') ? cleaned : `+91${cleaned.slice(-10)}`);
      setShowPhoneModal(false);
      if (pendingReminderPromo) {
        addReminder(pendingReminderPromo as any);
        setPendingReminderPromo(null);
      }
    }
  }, [phoneInput, setUserPhone, pendingReminderPromo, addReminder]);

  const activeFilterCount = microLocationFilters.length + brandStoreFilters.length + bankOfferFilters.length + (myCardsOnly ? 1 : 0) + (selectedMonth !== null ? 1 : 0);

  return (
    <div className="pb-8">
      {/* ── Header ── */}
      <div className="flex items-center gap-2 mb-3 mt-2">
        <Calendar className="w-5 h-5 text-purple-600" />
        <h2 className="text-lg font-bold text-gray-900">Annual Sale Events</h2>
        <span className="text-xs text-purple-600 bg-purple-50 rounded-full px-2 py-0.5 font-semibold">
          {filteredDB.length} annual offers
        </span>
      </div>
      <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
        <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
        Showing database records only · Mocks disabled
      </p>

      {/* Month-wise Calendar View (Jan - Dec) */}
      <div className="bg-white rounded-xl border border-purple-100 shadow-sm p-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-gray-700">Select Month (Overview)</span>
          {selectedMonth !== null && (
            <button
              type="button"
              onClick={() => setSelectedMonth(null)}
              className="text-[11px] font-semibold text-purple-600 hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear Month Filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {MONTHS.map((m) => {
            const hasOffers = monthsWithOffers.has(m.id);
            const isSelected = selectedMonth === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMonth(isSelected ? null : m.id)}
                className={`relative flex flex-col items-center justify-center p-2 rounded-lg border text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : hasOffers
                    ? 'bg-purple-50/50 text-gray-800 border-purple-200 hover:bg-purple-100/60'
                    : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span>{m.name}</span>
                {hasOffers && (
                  <span
                    className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-purple-600'
                    }`}
                    title="Sales available in this month"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Master Tabs (All, Men, Women, Kids) ── */}
      <div className="flex gap-2 bg-gray-100 rounded-xl p-1 mb-3 w-fit">
        {MASTER_TABS.map((tab) => {
          const isDisabled = (tab.key === 'Men' && !globalHasMen) || (tab.key === 'Women' && !globalHasWomen) || (tab.key === 'Kids' && !globalHasKids);
          return (
            <button
              key={tab.key}
              type="button"
              disabled={isDisabled}
              onClick={() => { setMasterTab(tab.key); setActiveSubcategories([]); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                masterTab === tab.key ? 'bg-white text-purple-700 shadow-sm' : isDisabled ? 'text-gray-300 cursor-not-allowed bg-transparent' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Dynamic Subcategories Horizontal Scroll Bar ── */}
      {masterTab !== 'All' && dynamicSubcategories.length > 0 && (
        <section className="mb-3 max-w-full">
          <div className="flex items-center gap-1">
            <button onClick={() => scrollSubcategories('left')} className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div ref={subcatScrollRef} className="flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 flex-1 min-w-0 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
              {dynamicSubcategories.map((sc) => {
                const isActive = activeSubcategories.includes(sc.label);
                return (
                  <button
                    key={sc.id}
                    onClick={() => setActiveSubcategories(prev => prev.includes(sc.label) ? prev.filter(x => x !== sc.label) : [...prev, sc.label])}
                    className={`snap-start shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all focus:outline-none whitespace-nowrap ${
                      isActive ? 'bg-purple-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-sm">{sc.icon}</span>{sc.label}
                    {isActive && <CheckSmall />}
                  </button>
                );
              })}
            </div>
            <button onClick={() => scrollSubcategories('right')} className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ── Fulfillment / Channel Tabs ── */}
      <div className="mb-2">
        <div className="flex gap-0 bg-gray-100 rounded-xl p-1 w-fit">
          <button onClick={() => setFulfillment('offline')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${fulfillment === 'offline' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <Building className="w-3.5 h-3.5" /> Offline Stores
          </button>
          <button onClick={() => setFulfillment('online')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${fulfillment === 'online' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <ShoppingBag className="w-3.5 h-3.5" /> Online Stores
          </button>
          <button onClick={() => setFulfillment('brands')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${fulfillment === 'brands' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <Sparkles className="w-3.5 h-3.5" /> Brands
          </button>
          <button onClick={() => setFulfillment('banks')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${fulfillment === 'banks' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <Landmark className="w-3.5 h-3.5" /> Banks
          </button>
        </div>
      </div>

      {/* ── Filters Bar ── */}
      <div className="flex items-center gap-2 mb-3 flex-wrap bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
        {fulfillment !== 'online' && (
          <FilterPopover label="Location" icon={<MapPin className="w-3 h-3" />} options={allLocalities} selected={microLocationFilters} onToggle={(loc) => setMicroLocationFilters(prev => prev.includes(loc) ? prev.filter(l => l !== loc) : [...prev, loc])} colorClass="bg-purple-600" />
        )}
        <FilterPopover label="Brand" icon={<Store className="w-3 h-3" />} options={allStoreBrands} selected={brandStoreFilters} onToggle={(b) => setBrandStoreFilters(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b])} colorClass="bg-purple-600" />
        <FilterPopover label="Bank" icon={<Banknote className="w-3 h-3" />} options={allBanks} selected={bankOfferFilters} onToggle={(b) => setBankOfferFilters(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b])} colorClass="bg-purple-600" />
        
        <button onClick={() => setMyCardsOnly(!myCardsOnly)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap flex items-center gap-1 ${myCardsOnly ? 'bg-purple-600 text-white border-transparent' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
          <Star className={`w-3 h-3 ${myCardsOnly ? 'text-white' : 'text-gray-400'}`} /> My Cards Only
        </button>

        {activeFilterCount > 0 && (
          <button onClick={() => { setSelectedMonth(null); setMicroLocationFilters([]); setBrandStoreFilters([]); setBankOfferFilters([]); setMyCardsOnly(false); }} className="flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:text-purple-800">
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {/* ── Loading State ── */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div></div>
      ) : (
        <>
          {/* BANKS TAB */}
          {fulfillment === 'banks' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {bankCardsData.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                  <Landmark className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">No database bank offers found.</p>
                </div>
              ) : (
                bankCardsData.map((promos, idx) => {
                  const bankName = promos[0].bank_name!;
                  return (
                    <div key={idx} className="bg-white rounded-xl border border-blue-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 p-3">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold text-white shadow-sm flex-shrink-0 bg-blue-900">
                          🏦
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-gray-900">{bankName}</h4>
                          <p className="text-[11px] text-gray-500">{promos.length} database offers</p>
                        </div>
                      </div>
                      <div className="border-t border-gray-100 p-3">
                         <div className="space-y-1.5">
                            {promos.map(p => (
                              <div key={p.id} className="flex justify-between items-center text-[10px] bg-blue-50 p-2 rounded">
                                <div><span className="font-semibold">{p.title}</span> <span className="text-gray-500">at {p.store_name}</span></div>
                                <div className="font-bold text-green-700">{p.discountLabel}</div>
                              </div>
                            ))}
                         </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* BRANDS TAB */}
          {fulfillment === 'brands' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {brandCardsData.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                  <Sparkles className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">No database brands found.</p>
                </div>
              ) : (
                brandCardsData.map((promos, idx) => {
                  const brandName = promos[0].brand_name;
                  const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(brandName)}&background=9333ea&color=fff&size=120&bold=true`;
                  const allTypes = Array.from(new Set(promos.flatMap(p => p.clothing_types)));

                  return (
                    <div key={idx} className="bg-white rounded-xl border border-purple-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow p-3">
                      <div className="flex items-start gap-3">
                        <img src={imageUrl} alt={brandName} className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0" />
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{brandName}</h4>
                          <p className="text-[11px] text-gray-600 mt-1">{allTypes.join(', ')}</p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3">
                        {promos.map(p => (
                          <div key={p.id} className="flex items-start gap-2 p-2 rounded-lg bg-purple-50 border border-purple-100">
                             <Sparkles className="w-3 h-3 text-purple-400 mt-0.5" />
                             <div className="flex-1"><p className="text-[11px] font-semibold">{p.title}</p></div>
                             <span className="text-[10px] font-bold text-purple-700">{p.discountLabel}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* OFFLINE / ONLINE STORES TAB */}
          {(fulfillment === 'offline' || fulfillment === 'online') && (
            <div>
              {storeCardsData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Calendar className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">No database sales match your category/filters</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {storeCardsData.map((promos, idx) => {
                    const firstPromo = promos[0];
                    const storeName = firstPromo.store_name;
                    const locality = firstPromo.locality;
                    const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(storeName)}&background=9333ea&color=fff&size=120&bold=true`;
                    const allTypes = Array.from(new Set(promos.flatMap(p => p.clothing_types)));
                    
                    const storeOffers = promos.filter(p => !p.bank_name);

                    return (
                      <div key={idx} className="bg-white rounded-xl border border-purple-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-3 p-3">
                          <img src={imageUrl} alt={storeName} className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-sm font-bold text-gray-900">{storeName}</h4>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700">🎉 Annual Sale</span>
                            </div>
                            <p className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                              <MapPin className="w-3 h-3 text-gray-400" /> {locality}
                            </p>
                            <p className="text-[11px] text-gray-600 mt-1">
                              {allTypes.map((ct, i) => (
                                <span key={i}>
                                  <span className={activeSubcategories.includes(ct) ? 'font-bold text-purple-700 bg-purple-50 rounded px-1' : ''}>{ct}</span>
                                  {i < allTypes.length - 1 && <span className="mx-0.5">·</span>}
                                </span>
                              ))}
                            </p>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleWishlistToggle(firstPromo.id)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                wishlistedItems.some(w => w.id === firstPromo.id)
                                  ? 'text-pink-600 bg-pink-50'
                                  : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                              }`}
                              aria-label="Wishlist"
                            >
                              <Heart className={`w-4 h-4 ${wishlistedItems.some(w => w.id === firstPromo.id) ? 'fill-current' : ''}`} />
                            </button>
                            <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Check out DB offers at ${storeName}`)}`, '_blank')} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors">
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleReminderToggle(firstPromo.id)} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${activeReminders.some(r => promos.some(p => p.id === r.id)) ? 'text-amber-500 bg-amber-50' : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'}`}>
                              <Bell className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Offers List */}
                        {storeOffers.length > 0 && (
                          <div className="px-3 pb-2 border-t border-gray-100 pt-2 space-y-1.5">
                            {storeOffers.map(so => {
                              const isOfferWishlisted = wishlistedItems.some(w => w.id === so.id);
                              return (
                                <div key={so.id} className="flex items-start gap-2 p-2 rounded-lg bg-purple-50 border border-purple-100">
                                  <Tag className="w-3 h-3 text-purple-400 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[11px] font-semibold text-gray-800">{so.title}</p>
                                    <p className="text-[10px] text-gray-500 truncate">{so.description}</p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleWishlistToggle(so.id)}
                                      className={`p-1 rounded transition-colors ${
                                        isOfferWishlisted ? 'text-pink-600 bg-pink-100' : 'text-gray-400 hover:text-pink-600'
                                      }`}
                                      aria-label="Wishlist Offer"
                                      title={isOfferWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                                    >
                                      <Heart className={`w-3.5 h-3.5 ${isOfferWishlisted ? 'fill-current' : ''}`} />
                                    </button>
                                    <div className="text-right">
                                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 rounded px-1.5 py-0.5 block">{so.discountLabel}</span>
                                      <span className="text-[9px] text-gray-400 mt-0.5 block">Ends {formatDate(so.end_date)}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Modal ── */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4 w-full">
            <div className="flex items-center gap-2 mb-4"><Bell className="w-5 h-5 text-amber-500" /><h3 className="text-base font-bold text-gray-900">Set Up Reminders</h3></div>
            <p className="text-xs text-gray-500 mb-4">Enter your WhatsApp number to receive sale reminders.</p>
            <input type="tel" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="+91 9876543210" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-amber-400 outline-none mb-4" />
            <div className="flex gap-2">
              <button onClick={() => { setShowPhoneModal(false); setPendingReminderPromo(null); }} className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200">Cancel</button>
              <button onClick={handleSavePhone} disabled={phoneInput.trim().length < 10} className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-600 shadow-md">Save & Continue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckSmall() {
  return <svg className="w-3 h-3 ml-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>;
}