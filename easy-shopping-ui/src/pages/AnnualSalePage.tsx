// =============================================================================
// AnnualSalePage.tsx — Year-Round Live-Synced Annual Sales + 12-Month Calendar
// =============================================================================

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from '../components/AuthModal';
import {
  CLOTHING_TYPES_BY_CATEGORY,
  extractRealProductSubcategories,
  inferMasterCategoriesFromOffer,
  matchesSelectedSubcategories,
  formatCategoryProductLabels,
  isStrictClothingOffer,
  isNonClothingSearchQuery,
  isUserCard,
  isBlocked,
  matchesFulfillmentChannel,
} from '../utils/offerFilters';
import {
  Calendar, MapPin, Store, Tag, Heart, Share2, Banknote, Bell,
  ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X, RefreshCw, ExternalLink,
  Building, ShoppingBag, Sparkles, Landmark, Star, ShieldCheck, CreditCard, Info
} from 'lucide-react';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:3001/api'
    : 'https://easy-shopping-app.onrender.com/api');

async function parseJsonResponse(response: Response): Promise<any> {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const rawText = await response.text();
    const snippet = rawText.slice(0, 140).replace(/\s+/g, ' ').trim();
    throw new Error(
      `Server returned non-JSON response (HTTP ${response.status}). Check that backend is running on port 3001. (${snippet})`,
    );
  }
  return response.json();
}

export type SalePhase = 'ongoing' | 'upcoming';

export interface DBPromotion {
  id: string;
  brand_name: string;
  store_name: string;
  locality: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  salePhase: SalePhase;
  channel: 'online' | 'offline' | 'both';
  discount_percentage?: number;
  discount_flat?: number;
  discountLabel: string;
  threshold: number;
  bank_name?: string;
  card_variant?: string;
  source: string;
  hasDirectSource: boolean;
  linkVerified?: boolean | null;
  clothing_types: string[];
  master_categories: string[];
  raw_categories?: any[];
  sub_category?: string;
}

const MONTHS_LIST: { index: number; short: string; full: string }[] = [
  { index: 0, short: 'Jan', full: 'January' },
  { index: 1, short: 'Feb', full: 'February' },
  { index: 2, short: 'Mar', full: 'March' },
  { index: 3, short: 'Apr', full: 'April' },
  { index: 4, short: 'May', full: 'May' },
  { index: 5, short: 'Jun', full: 'June' },
  { index: 6, short: 'Jul', full: 'July' },
  { index: 7, short: 'Aug', full: 'August' },
  { index: 8, short: 'Sep', full: 'September' },
  { index: 9, short: 'Oct', full: 'October' },
  { index: 10, short: 'Nov', full: 'November' },
  { index: 11, short: 'Dec', full: 'December' },
];

type MasterTab = 'All' | 'Men' | 'Women' | 'Kids';
type FulfillmentChannel = 'offline' | 'online' | 'brands' | 'banks';
type PhaseFilter = 'all' | 'ongoing' | 'upcoming';

const MASTER_TABS: { key: MasterTab; label: string; icon: string }[] = [
  { key: 'All', label: 'All', icon: '👥' },
  { key: 'Men', label: 'Men', icon: '👨' },
  { key: 'Women', label: 'Women', icon: '👩' },
  { key: 'Kids', label: 'Kids', icon: '👶' },
];

const VERIFIED_OFFICIAL_OFFER_URLS: Record<string, string> = {
  myntra: 'https://www.myntra.com/shop/offers',
  adidas: 'https://www.adidas.co.in/outlet',
  nike: 'https://www.nike.com/in/w/sale-3yaep',
  puma: 'https://in.puma.com/in/en/deals',
  reebok: 'https://reebok.abfrl.in/c/sale',
  ajio: 'https://www.ajio.com/s/offers',
  flipkart: 'https://www.flipkart.com/offers-store',
  amazon: 'https://www.amazon.in/deals',
  'tata cliq': 'https://www.tatacliq.com/offers',
  lifestyle: 'https://www.lifestylestores.com/in/en/offers',
  pantaloons: 'https://www.pantaloons.com/offers',
  westside: 'https://www.westside.com/collections/offers',
  'shoppers stop': 'https://www.shoppersstop.com/offers',
  max: 'https://www.maxfashion.in/in/en/offers',
  'max fashion': 'https://www.maxfashion.in/in/en/offers',
  zara: 'https://www.zara.com/in/',
  'h&m': 'https://www2.hm.com/en_in/sale.html',
  uniqlo: 'https://www.uniqlo.com/in/en/feature/limited-offers/women',
  "levi's": 'https://levi.in/collections/sale',
  levis: 'https://levi.in/collections/sale',
  'allen solly': 'https://allensolly.abfrl.in/c/sale',
  'van heusen': 'https://vanheusenindia.abfrl.in/c/sale',
  'louis philippe': 'https://louisphilippe.abfrl.in/c/sale',
  'peter england': 'https://peterengland.abfrl.in/c/sale',
  fabindia: 'https://www.fabindia.com/offers',
  biba: 'https://www.biba.in/sale',
  'w for woman': 'https://wforwoman.com/collections/sale',
  manyavar: 'https://www.manyavar.com/en-in',
  decathlon: 'https://www.decathlon.in/c/clearance-sale-24628',
  'marks & spencer': 'https://www.marksandspencer.in/l/offers/',
  'marks and spencer': 'https://www.marksandspencer.in/l/offers/',
  'phoenix marketcity': 'https://www.phoenixmarketcity.com/pune/offers',
  'amanora mall': 'https://www.amanoramall.com/offers',
  'the pavilion': 'https://www.thepavilionpune.com/offers',
  'the pavillion': 'https://www.thepavilionpune.com/offers',
  'westend mall': 'https://www.westendmallpune.com/',
  jaihind: 'https://www.jaihindcollections.com/',
  'jaihind collections': 'https://www.jaihindcollections.com/',
  pallod: 'https://pallod.com/',
  'hdfc bank': 'https://www.hdfcbank.com/personal/pay/cards/credit-cards/credit-card-offers',
  'icici bank': 'https://www.icicibank.com/offers',
  'sbi card': 'https://www.sbicard.com/en/personal/offers.page',
  'axis bank': 'https://www.axisbank.com/grab-deals/online-offers',
  'kotak mahindra bank': 'https://www.kotak.com/en/personal-banking/cards/credit-cards/credit-card-offers.html',
  'idfc first bank': 'https://www.idfcfirstbank.com/credit-card/credit-card-offers',
  'indusind bank': 'https://www.indusind.com/in/en/personal/cards/credit-card/credit-card-offers.html',
  'hsbc bank': 'https://www.hsbc.co.in/credit-cards/offers/',
  'american express': 'https://www.americanexpress.com/in/network/shopping.html',
};

const BLOCKED_REDIRECT_HOSTS = [
  'google.com',
  'google.co.in',
  'grabon.in',
  'coupondunia.in',
  'paisabazaar.com',
  'cardinsider.com',
  'desidime.com',
  'cashkaro.com',
];

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getValidOfficialUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim().replace(/[),.;]+$/, '');
  if (!trimmed) return null;

  const candidate = trimmed.startsWith('www.') ? `https://${trimmed}` : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;

    const host = parsed.hostname.toLowerCase();
    if (BLOCKED_REDIRECT_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`))) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

function extractUrlFromText(text?: string | null): string | null {
  if (!text || typeof text !== 'string') return null;
  const matches = text.match(/https?:\/\/[^\s)\]]+/gi) || [];
  for (const rawMatch of matches) {
    const valid = getValidOfficialUrl(rawMatch);
    if (valid) return valid;
  }
  return null;
}

function resolveOfficialPageForOffer(
  directUrl: string | null,
  brandName: string,
  storeName: string,
  bankName: string,
  title: string,
): string {
  if (directUrl) return directUrl;

  const candidates = [brandName, storeName, bankName, title]
    .filter(Boolean)
    .map((s) => s.toLowerCase().trim());

  for (const name of candidates) {
    if (VERIFIED_OFFICIAL_OFFER_URLS[name]) {
      return VERIFIED_OFFICIAL_OFFER_URLS[name];
    }
    for (const [key, url] of Object.entries(VERIFIED_OFFICIAL_OFFER_URLS)) {
      if (key.length >= 3 && (name.includes(key) || key.includes(name))) {
        return url;
      }
    }
  }

  return 'https://www.myntra.com/shop/offers';
}

function toIsoDateIST(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 10);
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function resolveAnnualSalePhase(startDateStr?: string | null, endDateStr?: string | null): SalePhase | null {
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const startIST = toIsoDateIST(startDateStr);
  const endIST = toIsoDateIST(endDateStr) || startIST;

  if (endIST && endIST < todayIST) return null;
  if (startIST && endIST && endIST < startIST) return null;

  if (startIST && startIST > todayIST) {
    return 'upcoming';
  }
  return 'ongoing';
}

function getCoveredMonths(startDateStr?: string | null, endDateStr?: string | null): number[] {
  const startIso = toIsoDateIST(startDateStr);
  const endIso = toIsoDateIST(endDateStr) || startIso;
  if (!startIso) return [];

  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso || startIso}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return [];

  const months = new Set<number>();
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  const limit = Number.isNaN(end.getTime())
    ? cursor
    : new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));

  let guard = 0;
  while (cursor <= limit && guard < 12) {
    months.add(cursor.getUTCMonth());
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    guard++;
  }
  return Array.from(months);
}

function getSubcategoryIcon(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('t-shirt') || lower.includes('top')) return '👕';
  if (lower.includes('casual shirt')) return '👔';
  if (lower.includes('formal shirt') || lower.includes('suit') || lower.includes('blazer')) return '🤵';
  if (lower.includes('shirt')) return '👔';
  if (lower.includes('jeans') || lower.includes('denim') || lower.includes('trouser') || lower.includes('legging')) return '👖';
  if (lower.includes('track') || lower.includes('active')) return '🏃';
  if (lower.includes('short')) return '🩳';
  if (lower.includes('kurta') || lower.includes('kurti') || lower.includes('ethnic') || lower.includes('saree')) return '🪡';
  if (lower.includes('dress') || lower.includes('frock') || lower.includes('skirt')) return '👗';
  if (lower.includes('romper') || lower.includes('onesie') || lower.includes('bodysuit')) return '👶';
  if (lower.includes('sweater')) return '🧥';
  if (lower.includes('sleep') || lower.includes('night')) return '🛌';
  if (lower.includes('innerwear') || lower.includes('lingerie')) return '👚';
  return '🏷️';
}

function normalizeName(name: string): string {
  return name.replace(/\bLevis\b/gi, "Levi's").trim();
}

function extractBankDetails(item: any): { bankName: string; cardVariant: string } {
  const bankCards: any[] = Array.isArray(item.bank_cards) ? item.bank_cards : [];

  if (item.bank_name && String(item.bank_name).trim()) {
    return {
      bankName: String(item.bank_name).trim(),
      cardVariant:
        (item.card_variant && String(item.card_variant).trim()) ||
        Array.from(new Set(bankCards.map((bc: any) => bc.card_name).filter(Boolean))).join(', ') ||
        'Credit / Debit Card',
    };
  }

  if (bankCards.length > 0 && (bankCards[0]?.bank_name || bankCards[0]?.banks?.name)) {
    return {
      bankName: String(bankCards[0].bank_name || bankCards[0].banks.name),
      cardVariant:
        Array.from(new Set(bankCards.map((bc: any) => bc.card_name).filter(Boolean))).join(', ') ||
        'Credit / Debit Card',
    };
  }

  const haystack = `${item.title || ''} ${item.description || ''} ${item.store_name || ''} ${item.brand_name || ''} ${item.source || ''} ${item.source_url || ''} ${item.offer_type || ''}`.toLowerCase();

  const bankRules: { pattern: RegExp; bankName: string; defaultCard: string }[] = [
    { pattern: /\bhdfc\b|millennia|regalia/, bankName: 'HDFC Bank', defaultCard: 'Millennia / Regalia Credit Card' },
    { pattern: /\bicici\b|amazon pay|coral/, bankName: 'ICICI Bank', defaultCard: 'Amazon Pay / Coral Credit Card' },
    { pattern: /\bsbi\b|simplyclick/, bankName: 'SBI Card', defaultCard: 'SimplyCLICK / Cashback Card' },
    { pattern: /\baxis\b|flipkart|my zone/, bankName: 'Axis Bank', defaultCard: 'Flipkart / My Zone Credit Card' },
    { pattern: /\bkotak\b/, bankName: 'Kotak Mahindra Bank', defaultCard: 'League / 811 Card' },
    { pattern: /\bidfc\b/, bankName: 'IDFC FIRST Bank', defaultCard: 'Millennia / Select Credit Card' },
    { pattern: /\bindusind\b/, bankName: 'IndusInd Bank', defaultCard: 'Legend / Platinum Card' },
    { pattern: /\bhsbc\b/, bankName: 'HSBC Bank', defaultCard: 'Cashback / Live+ Credit Card' },
    { pattern: /\bamex\b|\bamerican express\b/, bankName: 'American Express', defaultCard: 'Membership Rewards Card' },
    { pattern: /\byes bank\b/, bankName: 'Yes Bank', defaultCard: 'Prosperity Credit Card' },
  ];

  for (const rule of bankRules) {
    if (rule.pattern.test(haystack)) {
      let cardVariant = rule.defaultCard;
      if (haystack.includes('millennia')) cardVariant = 'Millennia Credit';
      else if (haystack.includes('regalia')) cardVariant = 'Regalia';
      else if (haystack.includes('simplyclick')) cardVariant = 'SimplyCLICK';
      else if (haystack.includes('amazon pay')) cardVariant = 'Amazon Pay';
      else if (haystack.includes('flipkart')) cardVariant = 'Flipkart';
      return { bankName: rule.bankName, cardVariant };
    }
  }

  return { bankName: '', cardVariant: '' };
}

function parseDatabasePromotion(item: any): DBPromotion | null {
  const salePhase = resolveAnnualSalePhase(item.start_date, item.end_date);
  if (!salePhase) return null;

  const title = item.title || '';
  const rawDesc = String(item.description || '');
  const embeddedUrl = extractUrlFromText(rawDesc);

  const isReachableFromTag = /\[Link reachable\]/i.test(rawDesc);
  const isUnreachableFromTag = /\[Link unreachable\]/i.test(rawDesc);
  const linkVerified =
    typeof item.link_verified === 'boolean'
      ? item.link_verified
      : isReachableFromTag
        ? true
        : isUnreachableFromTag
          ? false
          : null;

  const cleanDesc = rawDesc
    .replace(/\s*\[Link (?:reachable|unreachable)\]\s*/gi, ' ')
    .replace(/\s*\]+\]/gi, '')
    .trim();

  const stores: any[] = Array.isArray(item.stores) ? item.stores : [];
  const brands: any[] = Array.isArray(item.brands) ? item.brands : [];
  const clothingCategories: any[] = Array.isArray(item.clothing_categories) ? item.clothing_categories : [];

  let smartFallbackName = 'Retail Store';
  if (title) {
    if (title.toLowerCase().includes('amazon')) smartFallbackName = 'Amazon';
    else if (title.toLowerCase().includes('phoenix')) smartFallbackName = 'Phoenix MarketCity';
    else if (title.toLowerCase().includes('amanora')) smartFallbackName = 'Amanora Mall';
    else if (title.toLowerCase().includes('pavilion') || title.toLowerCase().includes('pavillion')) smartFallbackName = 'The Pavillion';
    else if (title.toLowerCase().includes('westend')) smartFallbackName = 'Westend Mall';
    else if (title.toLowerCase().includes('myntra')) smartFallbackName = 'Myntra';
    else if (title.toLowerCase().includes('ajio')) smartFallbackName = 'Ajio';
    else if (title.toLowerCase().includes('tata cliq')) smartFallbackName = 'Tata CLiQ';
    else if (title.toLowerCase().includes('flipkart')) smartFallbackName = 'Flipkart';
    else if (title.toLowerCase().includes('shoppers stop')) smartFallbackName = 'Shoppers Stop';
    else if (title.toLowerCase().includes('lifestyle')) smartFallbackName = 'Lifestyle';
    else if (title.toLowerCase().includes('westside')) smartFallbackName = 'Westside';
    else if (title.toLowerCase().includes('max fashion') || title.toLowerCase().includes('max ')) smartFallbackName = 'Max Fashion';
    else if (title.toLowerCase().includes('pantaloons')) smartFallbackName = 'Pantaloons';
    else smartFallbackName = title.split(' ').slice(0, 2).join(' ');
  }

  const brandName = normalizeName(
    item.brand_name || brands[0]?.name || stores[0]?.name || smartFallbackName,
  );
  const storeName = normalizeName(
    item.store_name || stores[0]?.name || brandName || smartFallbackName,
  );

  const rawChannel = String(item.channel || '').toLowerCase().trim();
  const isOnlineBrand = ['Amazon', 'Myntra', 'Ajio', 'Tata CLiQ', 'Flipkart', 'Nykaa'].includes(smartFallbackName);
  const offlineRetailPattern = /\b(pune|phoenix|amanora|pavillion|pavilion|westend|viman nagar|hadapsar|aundh|baner|wakad|kothrud|mg road|laxmi road|deccan|westside|pantaloons|shoppers stop|lifestyle|max fashion|reliance trends|marks\s*&\s*spencer|zara|h&m|uniqlo|fabindia|biba|jaihind)\b/i;

  const channel: 'online' | 'offline' | 'both' =
    rawChannel === 'offline'
      ? 'offline'
      : rawChannel === 'online' || isOnlineBrand
        ? 'online'
        : offlineRetailPattern.test(`${storeName} ${item.locality || ''} ${title}`)
          ? 'offline'
          : 'online';

  const locality: string =
    channel === 'offline'
      ? (stores[0]?.locality || stores[0]?.city || (item.locality && item.locality !== 'Online' ? item.locality : 'Pune'))
      : 'Online';

  const clothingTypes = extractRealProductSubcategories(
    title,
    cleanDesc,
    clothingCategories,
    item.sub_category || '',
  );

  const masterCategories = inferMasterCategoriesFromOffer(
    title,
    cleanDesc,
    clothingCategories,
    item.sub_category || '',
    clothingTypes,
  );

  const { bankName, cardVariant } = extractBankDetails(item);

  let discountLabel = 'Annual Deal';
  const dv = String(item.discount_value || '');
  if (dv.includes('B1G1') || dv.toLowerCase().includes('buy 1 get 1')) discountLabel = 'B1G1 Free';
  else if (dv.includes('B2G1') || dv.toLowerCase().includes('buy 2 get 1')) discountLabel = 'B2G1 Free';
  else if (dv.includes('%')) discountLabel = dv.toLowerCase().includes('off') ? dv : `${dv} Off`;
  else if (dv.includes('₹') || dv.toLowerCase().includes('flat'))
    discountLabel = dv.toLowerCase().includes('off') ? dv : `₹${dv.replace(/[^\d]/g, '')} Off`;
  else if (dv) discountLabel = dv;
  else if (item.discount_percentage) discountLabel = `${item.discount_percentage}% Off`;
  else if (item.discount_flat) discountLabel = `₹${item.discount_flat} Off`;
  else discountLabel = 'Annual Deal';

  const directSourceUrl =
    getValidOfficialUrl(item.source_url) ??
    getValidOfficialUrl(item.offer_url) ??
    getValidOfficialUrl(item.url) ??
    getValidOfficialUrl(item.source) ??
    embeddedUrl;

  const officialSourceUrl = resolveOfficialPageForOffer(
    directSourceUrl,
    brandName,
    storeName,
    bankName,
    title,
  );

  return {
    id: String(item.id),
    brand_name: brandName,
    store_name: storeName,
    locality,
    title,
    description: cleanDesc || title,
    start_date: item.start_date,
    end_date: item.end_date,
    salePhase,
    channel,
    discount_percentage: item.discount_percentage ?? undefined,
    discount_flat: item.discount_flat ?? undefined,
    discountLabel,
    threshold: item.threshold ?? (item.min_spend ? Number(item.min_spend) : 0),
    bank_name: bankName,
    card_variant: cardVariant,
    source: officialSourceUrl,
    hasDirectSource: true,
    linkVerified,
    clothing_types: clothingTypes,
    master_categories: masterCategories,
    raw_categories: clothingCategories,
    sub_category: item.sub_category || '',
  };
}

function isValidAnnualClothingPromo(p: DBPromotion | null): p is DBPromotion {
  return (
    p !== null &&
    !isBlocked(p.brand_name) &&
    !isBlocked(p.store_name) &&
    isStrictClothingOffer({
      title: p.title,
      description: p.description,
      brand_name: p.brand_name,
      store_name: p.store_name,
      clothing_types: p.clothing_types,
      master_categories: p.master_categories,
      sub_category: p.sub_category,
      rawCategories: p.raw_categories,
    })
  );
}

function SalePhaseBadge({ phase }: { phase: SalePhase }) {
  if (phase === 'ongoing') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
        Ongoing
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
      ⏳ Upcoming
    </span>
  );
}

function OfferSourceBadge({ promo, compact = false }: { promo: DBPromotion; compact?: boolean }) {
  if (!promo.source) return null;

  const label = compact ? 'Official Offer' : 'Verified Offer Page';

  return (
    <a
      href={promo.source}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      title={`Verify offer directly on ${promo.store_name || promo.brand_name} official website`}
      className="inline-flex items-center gap-0.5 text-[9px] font-semibold border px-1.5 py-0.5 rounded transition-colors text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
    >
      {label} <ExternalLink className="w-2.5 h-2.5" />
    </a>
  );
}

function FilterPopover({
  label,
  icon,
  options,
  selected,
  onToggle,
  colorClass,
}: {
  label: string;
  icon: React.ReactNode;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  colorClass: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
          selected.length > 0
            ? `${colorClass} text-white border-transparent`
            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
        }`}
      >
        {icon}
        {label}
        {selected.length > 0 && (
          <span className="ml-0.5 bg-white/30 text-[10px] rounded-full px-1.5 py-0 leading-tight">
            {selected.length}
          </span>
        )}
        <ChevronDown className="w-3 h-3 ml-0.5" />
      </button>
      {isOpen && (
        <div
          ref={popoverRef}
          className="absolute top-full left-0 mt-1.5 w-56 max-h-60 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-y-auto"
        >
          <div className="p-1.5 space-y-0.5">
            {options.length === 0 ? (
              <p className="text-[11px] text-gray-400 p-2 text-center">No options available</p>
            ) : (
              options.map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2 cursor-pointer hover:bg-purple-50 rounded-lg px-2.5 py-1.5 transition-colors"
                >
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

export default function AnnualSalePage() {
  const searchQuery = useAppStore((s) => s.searchQuery);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const fetchPromotions = useAppStore((s) => s.fetchPromotions);
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const activeReminders = useAppStore((s) => s.activeReminders);
  const addReminder = useAppStore((s) => s.addReminder);
  const removeReminder = useAppStore((s) => s.removeReminder);
  const userPhone = useAppStore((s) => s.userPhone);
  const setUserPhone = useAppStore((s) => s.setUserPhone);

  const { isAuthenticated, login, register } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const requireAuthAction = useCallback(
    (action: () => void) => {
      if (!isAuthenticated) {
        setIsAuthModalOpen(true);
      } else {
        action();
      }
    },
    [isAuthenticated],
  );

  const [fetchedPromotions, setFetchedPromotions] = useState<DBPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingLive, setSyncingLive] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadAnnualOffers = useCallback(async (): Promise<DBPromotion[]> => {
    const response = await fetch(`${API_BASE_URL}/offers?status=annual&limit=500`);
    const json = await parseJsonResponse(response);
    if (!response.ok) {
      throw new Error(json?.error || `HTTP ${response.status}`);
    }
    const rawList = Array.isArray(json) ? json : json.data || [];
    const mapped: DBPromotion[] = rawList
      .map((item: any) => parseDatabasePromotion(item))
      .filter(isValidAnnualClothingPromo);
    setFetchedPromotions(mapped);
    return mapped;
  }, []);

  const handleSyncAnnualLive = useCallback(async () => {
    setSyncingLive(true);
    setSyncError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/offers/sync-annual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purgeUnverified: true }),
      });
      const json = await parseJsonResponse(res);
      if (!res.ok || !json.success) {
        throw new Error(json.details || json.error || 'Annual live sync failed');
      }
      setLastSyncedAt(json.syncedAt || new Date().toISOString());

      if (Array.isArray(json.data) && json.data.length > 0) {
        const mapped: DBPromotion[] = json.data
          .map((item: any) => parseDatabasePromotion(item))
          .filter(isValidAnnualClothingPromo);
        setFetchedPromotions(mapped);
      } else {
        await loadAnnualOffers();
      }

      void fetchPromotions();
    } catch (err: any) {
      console.error('Annual live sync error:', err);
      setSyncError(err.message || 'Unable to sync live annual offers right now');
    } finally {
      setSyncingLive(false);
    }
  }, [loadAnnualOffers, fetchPromotions]);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      setLoading(true);
      try {
        const verified = await loadAnnualOffers();
        const hasOffline = verified.some((p: DBPromotion) => p.channel === 'offline');
        if (isMounted && (verified.length === 0 || !hasOffline)) {
          await handleSyncAnnualLive();
        }
      } catch (err: any) {
        console.error('Failed to load live annual sales:', err);
        if (isMounted) {
          setSyncError(err.message || 'Failed to load annual sales');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    init();

    return () => {
      isMounted = false;
    };
  }, [loadAnnualOffers, handleSyncAnnualLive]);

  const dbPromotions: DBPromotion[] = fetchedPromotions;

  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [masterTab, setMasterTab] = useState<MasterTab>('All');
  const [activeSubcategories, setActiveSubcategories] = useState<string[]>([]);
  const subcatScrollRef = useRef<HTMLDivElement>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentChannel>('offline');
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [pendingReminderPromo, setPendingReminderPromo] = useState<DBPromotion | null>(null);
  const [selectedOfferModal, setSelectedOfferModal] = useState<DBPromotion | null>(null);

  const [microLocationFilters, setMicroLocationFilters] = useState<string[]>([]);
  const [brandStoreFilters, setBrandStoreFilters] = useState<string[]>([]);
  const [bankOfferFilters, setBankOfferFilters] = useState<string[]>([]);
  const [myCardsOnly, setMyCardsOnly] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleCardOffers = useCallback((cardKey: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [cardKey]: !prev[cardKey],
    }));
  }, []);

  useEffect(() => {
    if (!selectedOfferModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedOfferModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOfferModal]);

  const query = searchQuery.toLowerCase().trim();

  const monthStats = useMemo(() => {
    const stats: Record<number, { total: number; ongoing: number; upcoming: number }> = {};
    for (let m = 0; m < 12; m++) {
      stats[m] = { total: 0, ongoing: 0, upcoming: 0 };
    }
    dbPromotions.forEach((p: DBPromotion) => {
      const covered = getCoveredMonths(p.start_date, p.end_date);
      covered.forEach((m) => {
        if (stats[m]) {
          stats[m].total += 1;
          if (p.salePhase === 'ongoing') stats[m].ongoing += 1;
          else stats[m].upcoming += 1;
        }
      });
    });
    return stats;
  }, [dbPromotions]);

  const dynamicSubcategories = useMemo(() => {
    if (masterTab === 'All') return [];
    const types = CLOTHING_TYPES_BY_CATEGORY[masterTab] || [];
    return types.map((label, i) => ({
      id: `dyn-sc-${i}`,
      label,
      icon: getSubcategoryIcon(label),
    }));
  }, [masterTab]);

  useEffect(() => {
    if (intentFilters.applied && intentFilters.categories.length === 1) {
      const cat = intentFilters.categories[0].toLowerCase();
      if (cat === 'men') setMasterTab('Men');
      else if (cat === 'women') setMasterTab('Women');
      else if (cat === 'kids') setMasterTab('Kids');
    }
  }, [intentFilters]);

  useEffect(() => {
    if (!intentFilters.applied) {
      setActiveSubcategories([]);
      return;
    }
    if (masterTab === 'All') {
      setActiveSubcategories(
        Array.from(
          new Set([
            ...(intentFilters.clothingTypesByCategory.men || []),
            ...(intentFilters.clothingTypesByCategory.women || []),
            ...(intentFilters.clothingTypesByCategory.kids || []),
          ]),
        ),
      );
    } else {
      const key = masterTab.toLowerCase() as 'men' | 'women' | 'kids';
      setActiveSubcategories(intentFilters.clothingTypesByCategory[key] || []);
    }
  }, [intentFilters, masterTab]);

  const scrollSubcategories = useCallback((direction: 'left' | 'right') => {
    if (subcatScrollRef.current) {
      subcatScrollRef.current.scrollBy({
        left: direction === 'left' ? -200 : 200,
        behavior: 'smooth',
      });
    }
  }, []);

  const getFilteredCardTypes = useCallback(
    (promos: DBPromotion[]) => {
      return Array.from(
        new Set(
          promos.flatMap((p: DBPromotion) =>
            formatCategoryProductLabels(p, masterTab, activeSubcategories),
          ),
        ),
      );
    },
    [masterTab, activeSubcategories],
  );

  const filteredDB = useMemo<DBPromotion[]>(() => {
    if (query && isNonClothingSearchQuery(query)) {
      return [];
    }

    let result: DBPromotion[] = dbPromotions.filter((p: DBPromotion) =>
      isValidAnnualClothingPromo(p),
    );

    if (selectedMonth !== null) {
      result = result.filter((p: DBPromotion) =>
        getCoveredMonths(p.start_date, p.end_date).includes(selectedMonth),
      );
    }

    if (phaseFilter !== 'all') {
      result = result.filter((p: DBPromotion) => p.salePhase === phaseFilter);
    }

    if (query) {
      result = result.filter((p: DBPromotion) =>
        `${p.title} ${p.description} ${p.brand_name} ${p.store_name} ${p.locality} ${p.bank_name || ''} ${p.salePhase} ${p.clothing_types.join(' ')}`
          .toLowerCase()
          .includes(query),
      );
    }

    result = result.filter((p: DBPromotion) => matchesFulfillmentChannel(p.channel, fulfillment));

    if (masterTab !== 'All') {
      const lowerTab = masterTab.toLowerCase();
      result = result.filter((p: DBPromotion) => p.master_categories.includes(lowerTab));
    } else if (
      intentFilters.applied &&
      intentFilters.categories.length > 0 &&
      activeSubcategories.length === 0
    ) {
      const allowedCats = intentFilters.categories.map((c) => c.toLowerCase());
      result = result.filter((p: DBPromotion) =>
        p.master_categories.some((mc) => allowedCats.includes(mc)),
      );
    }

    if (activeSubcategories.length > 0) {
      result = result.filter((p: DBPromotion) =>
        matchesSelectedSubcategories(p, activeSubcategories, masterTab),
      );
    }

    if (microLocationFilters.length > 0) {
      result = result.filter((p: DBPromotion) => microLocationFilters.includes(p.locality));
    }

    if (brandStoreFilters.length > 0) {
      result = result.filter((p: DBPromotion) => brandStoreFilters.includes(p.brand_name));
    }

    if (bankOfferFilters.length > 0) {
      result = result.filter((p: DBPromotion) => Boolean(p.bank_name) && bankOfferFilters.includes(p.bank_name!));
    }

    if (myCardsOnly) {
      result = result.filter((p: DBPromotion) =>
        isUserCard(p.card_variant || '', `${p.title} ${p.description}`),
      );
    }

    return result;
  }, [
    dbPromotions,
    selectedMonth,
    phaseFilter,
    query,
    fulfillment,
    masterTab,
    intentFilters,
    activeSubcategories,
    microLocationFilters,
    brandStoreFilters,
    bankOfferFilters,
    myCardsOnly,
  ]);

  const ongoingCount = useMemo(
    () => dbPromotions.filter((p: DBPromotion) => p.salePhase === 'ongoing').length,
    [dbPromotions],
  );
  const upcomingCount = useMemo(
    () => dbPromotions.filter((p: DBPromotion) => p.salePhase === 'upcoming').length,
    [dbPromotions],
  );

  const allLocalities = useMemo(
    () =>
      Array.from(
        new Set(
          dbPromotions
            .filter((p: DBPromotion) => p.channel !== 'online')
            .map((p: DBPromotion) => p.locality),
        ),
      )
        .filter(Boolean)
        .sort(),
    [dbPromotions],
  );
  const allStoreBrands = useMemo(
    () =>
      Array.from(new Set(dbPromotions.map((p: DBPromotion) => p.brand_name)))
        .filter(Boolean)
        .sort(),
    [dbPromotions],
  );
  const allBanks = useMemo(
    () =>
      Array.from(new Set(dbPromotions.map((p: DBPromotion) => p.bank_name)))
        .filter((b): b is string => Boolean(b))
        .sort(),
    [dbPromotions],
  );

  const storeCardsData = useMemo(() => {
    const storeMap = new Map<string, DBPromotion[]>();
    filteredDB.forEach((p: DBPromotion) => {
      const key = `${p.store_name}-${p.locality}`;
      const existing = storeMap.get(key) || [];
      existing.push(p);
      storeMap.set(key, existing);
    });
    return Array.from(storeMap.values());
  }, [filteredDB]);

  const brandCardsData = useMemo(() => {
    const brandMap = new Map<string, DBPromotion[]>();
    filteredDB.forEach((p: DBPromotion) => {
      const key = p.brand_name;
      const existing = brandMap.get(key) || [];
      existing.push(p);
      brandMap.set(key, existing);
    });
    return Array.from(brandMap.values());
  }, [filteredDB]);

  const bankCardsData = useMemo(() => {
    const bankMap = new Map<string, DBPromotion[]>();
    filteredDB
      .filter((p: DBPromotion) => Boolean(p.bank_name))
      .forEach((p: DBPromotion) => {
        const key = p.bank_name!;
        const existing = bankMap.get(key) || [];
        existing.push(p);
        bankMap.set(key, existing);
      });
    return Array.from(bankMap.values());
  }, [filteredDB]);

  const handleWishlistToggle = useCallback(
    (promoId: string) => {
      requireAuthAction(async () => {
        const isSaved = wishlistedItems.some((w) => String(w.id) === String(promoId));
        const promo = dbPromotions.find((p: DBPromotion) => String(p.id) === String(promoId));

        if (isSaved) {
          removeFromWishlist(promoId);
        } else if (promo) {
          addToWishlist(promo as any);
        }

        try {
          const userId = userPhone || localStorage.getItem('user_whatsapp_phone') || 'default_user';
          if (isSaved) {
            await fetch(`${API_BASE_URL}/wishlist`, {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ user_id: userId, offer_id: promoId }),
            });
          } else {
            await fetch(`${API_BASE_URL}/wishlist`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ user_id: userId, offer_id: promoId }),
            });
          }
        } catch (err) {
          console.error('Failed to sync wishlist with database:', err);
        }
      });
    },
    [wishlistedItems, dbPromotions, userPhone, addToWishlist, removeFromWishlist, requireAuthAction],
  );

  const handleReminderToggle = useCallback(
    (promoId: string) => {
      requireAuthAction(() => {
        if (activeReminders.some((r) => String(r.id) === String(promoId))) {
          removeReminder(promoId);
          return;
        }
        const promo = dbPromotions.find((p: DBPromotion) => String(p.id) === String(promoId));
        if (!promo) return;
        if (!userPhone) {
          setPhoneInput('');
          setPendingReminderPromo(promo);
          setShowPhoneModal(true);
          return;
        }
        addReminder(promo as any);
      });
    },
    [dbPromotions, activeReminders, removeReminder, userPhone, addReminder, requireAuthAction],
  );

  const handleShareClick = useCallback(
    (name: string) => {
      requireAuthAction(() => {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`Check out annual sale offers at ${name}`)}`,
          '_blank',
        );
      });
    },
    [requireAuthAction],
  );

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

  const activeFilterCount =
    microLocationFilters.length +
    brandStoreFilters.length +
    bankOfferFilters.length +
    activeSubcategories.length +
    (myCardsOnly ? 1 : 0) +
    (phaseFilter !== 'all' ? 1 : 0) +
    (selectedMonth !== null ? 1 : 0);

  return (
    <div className="pb-8">
      <div className="flex items-center justify-between gap-2 mb-2 mt-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-bold text-gray-900">Annual Sales</h2>
          <span className="text-xs text-purple-700 bg-purple-50 rounded-full px-2 py-0.5 font-semibold">
            {fulfillment === 'banks'
              ? `${bankCardsData.reduce((acc, grp) => acc + grp.length, 0)} bank offers`
              : `${filteredDB.length} year-round events`}
          </span>
          <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 font-semibold">
            {ongoingCount} Ongoing
          </span>
          <span className="text-[11px] text-purple-700 bg-purple-50 border border-purple-200 rounded-full px-2 py-0.5 font-semibold">
            {upcomingCount} Upcoming
          </span>
        </div>

        <button
          type="button"
          onClick={handleSyncAnnualLive}
          disabled={syncingLive}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-60 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingLive ? 'animate-spin' : ''}`} />
          {syncingLive ? 'Fetching Live Sources...' : 'Sync Live Offers'}
        </button>
      </div>

      <p className="text-xs text-gray-500 flex items-center gap-1.5 mb-3 flex-wrap">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Live year-round clothing &amp; retail sales (Ongoing &amp; Upcoming) · Saved in Neon DB</span>
        {lastSyncedAt && (
          <span className="text-gray-400">
            · Synced {new Date(lastSyncedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </p>

      {syncError && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {syncError}
        </div>
      )}

      {/* Month-Wise Annual Calendar (Jan – Dec with Indicator Dots) */}
      <div className="mb-3 bg-white rounded-xl border border-purple-100 p-2.5 shadow-sm">
        <div className="flex items-center justify-between mb-2 px-0.5 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-purple-600" />
            <span className="text-[11px] font-bold text-gray-700">Annual Sale Calendar</span>
            {selectedMonth !== null && (
              <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                Showing {MONTHS_LIST[selectedMonth].full}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-[10px] text-gray-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Ongoing offers
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-600 inline-block" /> Upcoming offers
            </span>
            {selectedMonth !== null && (
              <button
                type="button"
                onClick={() => setSelectedMonth(null)}
                className="text-purple-600 hover:text-purple-800 font-semibold underline"
              >
                All Months
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {MONTHS_LIST.map((m) => {
            const stat = monthStats[m.index] || { total: 0, ongoing: 0, upcoming: 0 };
            const hasOffers = stat.total > 0;
            const isSelected = selectedMonth === m.index;
            const dotColorClass =
              stat.ongoing > 0
                ? 'bg-emerald-500'
                : stat.upcoming > 0
                  ? 'bg-purple-600'
                  : 'bg-transparent';

            return (
              <button
                key={m.index}
                type="button"
                onClick={() => setSelectedMonth(isSelected ? null : m.index)}
                title={
                  hasOffers
                    ? `${m.full}: ${stat.total} offer${stat.total > 1 ? 's' : ''} (${stat.ongoing} ongoing, ${stat.upcoming} upcoming)`
                    : `${m.full}: No scheduled offers yet`
                }
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : hasOffers
                      ? 'bg-purple-50/70 text-gray-900 border-purple-200 hover:bg-purple-100'
                      : 'bg-gray-50/70 text-gray-400 border-gray-100 hover:bg-gray-100 hover:text-gray-600'
                }`}
              >
                <span>{m.short}</span>
                <span
                  className={`mt-1 w-1.5 h-1.5 rounded-full transition-opacity ${
                    hasOffers
                      ? isSelected
                        ? 'bg-white'
                        : dotColorClass
                      : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Master Category Tabs (All / Men / Women / Kids) + Phase Toggle */}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <div className="flex gap-2 bg-gray-100 rounded-xl p-1 w-fit">
          {MASTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setMasterTab(tab.key);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                masterTab === tab.key
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          <button
            type="button"
            onClick={() => setPhaseFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              phaseFilter === 'all'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            All ({dbPromotions.length})
          </button>
          <button
            type="button"
            onClick={() => setPhaseFilter('ongoing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              phaseFilter === 'ongoing'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-emerald-700'
            }`}
          >
            Ongoing ({ongoingCount})
          </button>
          <button
            type="button"
            onClick={() => setPhaseFilter('upcoming')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              phaseFilter === 'upcoming'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-purple-700'
            }`}
          >
            Upcoming ({upcomingCount})
          </button>
        </div>
      </div>

      {/* Subcategories Strip */}
      {masterTab !== 'All' && dynamicSubcategories.length > 0 && (
        <section className="mb-3 max-w-full">
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <span className="text-[11px] font-bold text-gray-600">
              {masterTab} Subcategories ({dynamicSubcategories.length})
            </span>
            {activeSubcategories.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveSubcategories([])}
                className="text-[11px] font-semibold text-purple-600 hover:text-purple-800"
              >
                Clear ({activeSubcategories.length})
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollSubcategories('left')}
              className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div
              ref={subcatScrollRef}
              className="flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 flex-1 min-w-0 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}
            >
              {dynamicSubcategories.map((sc) => {
                const isActive = activeSubcategories.includes(sc.label);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() =>
                      setActiveSubcategories((prev) =>
                        prev.includes(sc.label)
                          ? prev.filter((x) => x !== sc.label)
                          : [...prev, sc.label],
                      )
                    }
                    className={`snap-start shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all focus:outline-none whitespace-nowrap ${
                      isActive
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-sm">{sc.icon}</span>
                    {sc.label}
                    {isActive && <CheckSmall />}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => scrollSubcategories('right')}
              className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-purple-50 hover:text-purple-600 transition-colors shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      <div className="mb-2">
        <div className="flex gap-0 bg-gray-100 rounded-xl p-1 w-fit">
          <button
            type="button"
            onClick={() => setFulfillment('offline')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'offline'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Building className="w-3.5 h-3.5" /> Offline Stores
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('online')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'online'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Online Stores
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('brands')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'brands'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Brands
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('banks')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'banks'
                ? 'bg-white text-purple-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" /> Banks
            {allBanks.length > 0 && (
              <span className="ml-0.5 text-[10px] bg-blue-100 text-blue-700 rounded-full px-1.5 py-0">
                {allBanks.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3 flex-wrap bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
        {fulfillment !== 'online' && (
          <FilterPopover
            label="Location"
            icon={<MapPin className="w-3 h-3" />}
            options={allLocalities}
            selected={microLocationFilters}
            onToggle={(loc) =>
              setMicroLocationFilters((prev) =>
                prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc],
              )
            }
            colorClass="bg-purple-600"
          />
        )}
        <FilterPopover
          label="Brand"
          icon={<Store className="w-3 h-3" />}
          options={allStoreBrands}
          selected={brandStoreFilters}
          onToggle={(b) =>
            setBrandStoreFilters((prev) =>
              prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b],
            )
          }
          colorClass="bg-purple-600"
        />
        <FilterPopover
          label="Bank"
          icon={<Banknote className="w-3 h-3" />}
          options={allBanks}
          selected={bankOfferFilters}
          onToggle={(b) =>
            setBankOfferFilters((prev) =>
              prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b],
            )
          }
          colorClass="bg-purple-600"
        />

        <button
          type="button"
          onClick={() => setMyCardsOnly(!myCardsOnly)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap flex items-center gap-1 ${
            myCardsOnly
              ? 'bg-purple-600 text-white border-transparent'
              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
          }`}
        >
          <Star className={`w-3 h-3 ${myCardsOnly ? 'text-white' : 'text-gray-400'}`} /> My Cards
          Only
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setMicroLocationFilters([]);
              setBrandStoreFilters([]);
              setBankOfferFilters([]);
              setActiveSubcategories([]);
              setMyCardsOnly(false);
              setPhaseFilter('all');
              setSelectedMonth(null);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:text-purple-800"
          >
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {(loading || syncingLive) && dbPromotions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
          <p className="text-xs text-gray-500">Fetching annual clothing &amp; bank offers...</p>
        </div>
      ) : (
        <>
          {fulfillment === 'banks' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {bankCardsData.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                  <Landmark className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">
                    No annual clothing bank offers match your current filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleSyncAnnualLive}
                    className="mt-3 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Refresh Bank &amp; Store Offers
                  </button>
                </div>
              ) : (
                bankCardsData.map((promos, idx) => {
                  const firstPromo = promos[0];
                  const bankName = firstPromo.bank_name!;
                  const uniqueCards = Array.from(
                    new Set(promos.map((p: DBPromotion) => p.card_variant).filter(Boolean)),
                  );

                  const bankKey = `bank-${bankName}`;
                  const isExpanded = Boolean(expandedCards[bankKey]);
                  const hasOverflowOffers = promos.length > 3;
                  const visibleBankOffers =
                    hasOverflowOffers && !isExpanded ? promos.slice(0, 2) : promos;

                  const isBankWishlisted = wishlistedItems.some(
                    (w) => String(w.id) === String(firstPromo.id),
                  );
                  const isBankReminder = activeReminders.some((r) =>
                    promos.some((p: DBPromotion) => String(p.id) === String(r.id)),
                  );

                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-xl border border-blue-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 p-3">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold text-white shadow-sm flex-shrink-0 bg-blue-900">
                          🏦
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-gray-900">{bankName}</h4>
                          <p className="text-[11px] text-gray-500">
                            {promos.length} annual {promos.length === 1 ? 'offer' : 'offers'}
                            {uniqueCards.length > 0 && ` · ${uniqueCards.join(', ')}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleWishlistToggle(firstPromo.id)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isBankWishlisted
                                ? 'text-pink-600 bg-pink-50'
                                : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                            }`}
                            aria-label="Wishlist Bank"
                          >
                            <Heart
                              className={`w-4 h-4 ${isBankWishlisted ? 'fill-current' : ''}`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareClick(bankName)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                            aria-label="Share Bank"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReminderToggle(firstPromo.id)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isBankReminder
                                ? 'text-purple-500 bg-purple-50'
                                : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                            }`}
                            aria-label="Reminder Bank"
                          >
                            <Bell className={`w-4 h-4 ${isBankReminder ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-gray-100 p-3">
                        <div className="space-y-1.5">
                          {visibleBankOffers.map((p: DBPromotion) => {
                            const isOfferWishlisted = wishlistedItems.some(
                              (w) => String(w.id) === String(p.id),
                            );
                            const isOfferReminder = activeReminders.some(
                              (r) => String(r.id) === String(p.id),
                            );
                            const catLabels = formatCategoryProductLabels(
                              p,
                              masterTab,
                              activeSubcategories,
                            );

                            return (
                              <div
                                key={p.id}
                                className="flex justify-between items-start text-[10px] bg-blue-50 p-2.5 rounded-lg gap-2 border border-blue-100"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                    <SalePhaseBadge phase={p.salePhase} />
                                    <span className="font-bold text-gray-900 text-[11px]">
                                      {p.title}
                                    </span>
                                    {p.card_variant && (
                                      <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                                        <CreditCard className="w-2.5 h-2.5" />
                                        {p.card_variant}
                                      </span>
                                    )}
                                  </div>
                                  {p.description && p.description !== p.title && (
                                    <p className="text-[10px] text-gray-600 line-clamp-2 mb-0.5">
                                      {p.description}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-gray-500">
                                      Valid on {p.store_name} · {p.locality} ·{' '}
                                      {p.salePhase === 'ongoing'
                                        ? `Active till ${formatDate(p.end_date)}`
                                        : `Starts ${formatDate(p.start_date)} – ${formatDate(p.end_date)}`}
                                      {catLabels.length > 0 && ` · ${catLabels.join(', ')}`}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedOfferModal(p)}
                                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-blue-700 hover:text-blue-900 underline"
                                    >
                                      More info
                                    </button>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <OfferSourceBadge promo={p} compact />
                                  <button
                                    type="button"
                                    onClick={() => handleWishlistToggle(p.id)}
                                    className={`p-1 rounded transition-colors ${
                                      isOfferWishlisted
                                        ? 'text-pink-600 bg-pink-100'
                                        : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                                    }`}
                                    aria-label="Wishlist Offer"
                                  >
                                    <Heart
                                      className={`w-3.5 h-3.5 ${
                                        isOfferWishlisted ? 'fill-current' : ''
                                      }`}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleReminderToggle(p.id)}
                                    className={`p-1 rounded transition-colors ${
                                      isOfferReminder
                                        ? 'text-purple-500 bg-purple-100'
                                        : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                                    }`}
                                    aria-label="Reminder Offer"
                                  >
                                    <Bell
                                      className={`w-3.5 h-3.5 ${
                                        isOfferReminder ? 'fill-current' : ''
                                      }`}
                                    />
                                  </button>
                                  <div className="font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                                    {p.discountLabel}
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {hasOverflowOffers && (
                            <button
                              type="button"
                              onClick={() => toggleCardOffers(bankKey)}
                              className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 transition-colors flex items-center justify-center gap-1"
                            >
                              {isExpanded ? (
                                <>
                                  Show Less <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  Show All ({promos.length - 2} more offers){' '}
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {fulfillment === 'brands' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {brandCardsData.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
                  <Sparkles className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">No annual clothing brands found.</p>
                </div>
              ) : (
                brandCardsData.map((promos, idx) => {
                  const firstPromo = promos[0];
                  const brandName = firstPromo.brand_name;
                  const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    brandName,
                  )}&background=9333ea&color=fff&size=120&bold=true`;
                  const allTypes = getFilteredCardTypes(promos);

                  const brandKey = `brand-${brandName}`;
                  const isExpanded = Boolean(expandedCards[brandKey]);
                  const hasOverflowOffers = promos.length > 3;
                  const visibleBrandOffers =
                    hasOverflowOffers && !isExpanded ? promos.slice(0, 2) : promos;

                  const isBrandWishlisted = wishlistedItems.some(
                    (w) => String(w.id) === String(firstPromo.id),
                  );
                  const isBrandReminder = activeReminders.some((r) =>
                    promos.some((p: DBPromotion) => String(p.id) === String(r.id)),
                  );

                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-xl border border-purple-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow p-3"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={imageUrl}
                          alt={brandName}
                          className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-sm font-bold text-gray-900">{brandName}</h4>
                            <SalePhaseBadge phase={firstPromo.salePhase} />
                          </div>
                          <p className="text-[11px] text-gray-600 mt-1">{allTypes.join(' · ')}</p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleWishlistToggle(firstPromo.id)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isBrandWishlisted
                                ? 'text-pink-600 bg-pink-50'
                                : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                            }`}
                            aria-label="Wishlist Brand"
                          >
                            <Heart
                              className={`w-4 h-4 ${isBrandWishlisted ? 'fill-current' : ''}`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareClick(brandName)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                            aria-label="Share Brand"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReminderToggle(firstPromo.id)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isBrandReminder
                                ? 'text-purple-500 bg-purple-50'
                                : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                            }`}
                            aria-label="Reminder Brand"
                          >
                            <Bell className={`w-4 h-4 ${isBrandReminder ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3">
                        {visibleBrandOffers.map((p: DBPromotion) => {
                          const isOfferWishlisted = wishlistedItems.some(
                            (w) => String(w.id) === String(p.id),
                          );
                          const isOfferReminder = activeReminders.some(
                            (r) => String(r.id) === String(p.id),
                          );
                          const catLabels = formatCategoryProductLabels(
                            p,
                            masterTab,
                            activeSubcategories,
                          );

                          return (
                            <div
                              key={p.id}
                              className="flex items-start gap-2 p-2 rounded-lg bg-purple-50 border border-purple-100"
                            >
                              <Sparkles className="w-3 h-3 text-purple-500 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                  <SalePhaseBadge phase={p.salePhase} />
                                  <p className="text-[11px] font-semibold text-gray-800">{p.title}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                  {catLabels.length > 0 && (
                                    <span className="text-[9px] font-semibold text-purple-700 bg-purple-100/80 rounded px-1.5 py-0.5">
                                      {catLabels.join(' · ')}
                                    </span>
                                  )}
                                  <OfferSourceBadge promo={p} />
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOfferModal(p)}
                                    className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-purple-700 hover:text-purple-900 underline"
                                  >
                                    More info
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleWishlistToggle(p.id)}
                                  className={`p-1 rounded transition-colors ${
                                    isOfferWishlisted
                                      ? 'text-pink-600 bg-pink-100'
                                      : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                                  }`}
                                  aria-label="Wishlist Offer"
                                >
                                  <Heart
                                    className={`w-3.5 h-3.5 ${
                                      isOfferWishlisted ? 'fill-current' : ''
                                    }`}
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReminderToggle(p.id)}
                                  className={`p-1 rounded transition-colors ${
                                    isOfferReminder
                                      ? 'text-purple-500 bg-purple-100'
                                      : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                                  }`}
                                  aria-label="Reminder Offer"
                                >
                                  <Bell
                                    className={`w-3.5 h-3.5 ${
                                      isOfferReminder ? 'fill-current' : ''
                                    }`}
                                  />
                                </button>
                                <div className="text-right">
                                  <span className="text-[10px] font-bold text-purple-700 bg-purple-100 rounded px-1.5 py-0.5 block">
                                    {p.discountLabel}
                                  </span>
                                  <span className="text-[9px] text-gray-400 mt-0.5 block">
                                    {p.salePhase === 'ongoing'
                                      ? `Ends ${formatDate(p.end_date)}`
                                      : `Starts ${formatDate(p.start_date)}`}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {hasOverflowOffers && (
                          <button
                            type="button"
                            onClick={() => toggleCardOffers(brandKey)}
                            className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-purple-700 bg-white hover:bg-purple-50 border border-purple-200 transition-colors flex items-center justify-center gap-1"
                          >
                            {isExpanded ? (
                              <>
                                Show Less <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                Show All ({promos.length - 2} more offers){' '}
                                <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {(fulfillment === 'offline' || fulfillment === 'online') && (
            <div>
              {storeCardsData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Calendar className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-sm text-gray-400 font-medium">
                    No annual clothing sales match your selected month/filters
                  </p>
                  <button
                    type="button"
                    onClick={handleSyncAnnualLive}
                    className="mt-3 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700"
                  >
                    Sync Live Store &amp; Online Offers
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {storeCardsData.map((promos, idx) => {
                    const firstPromo = promos[0];
                    const storeName = firstPromo.store_name;
                    const locality = firstPromo.locality;
                    const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      storeName,
                    )}&background=9333ea&color=fff&size=120&bold=true`;
                    const allTypes = getFilteredCardTypes(promos);

                    const nonBankOffers = promos.filter((p: DBPromotion) => !p.bank_name);
                    const storeOffers = nonBankOffers.length > 0 ? nonBankOffers : promos;

                    const storeKey = `store-${storeName}-${locality}`;
                    const isExpanded = Boolean(expandedCards[storeKey]);
                    const hasOverflowOffers = storeOffers.length > 3;
                    const visibleStoreOffers =
                      hasOverflowOffers && !isExpanded ? storeOffers.slice(0, 2) : storeOffers;

                    const isStoreWishlisted = wishlistedItems.some(
                      (w) => String(w.id) === String(firstPromo.id),
                    );
                    const isStoreReminder = activeReminders.some((r) =>
                      promos.some((p: DBPromotion) => String(p.id) === String(r.id)),
                    );

                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-xl border border-purple-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3 p-3">
                          <img
                            src={imageUrl}
                            alt={storeName}
                            className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-sm font-bold text-gray-900">{storeName}</h4>
                              <SalePhaseBadge phase={firstPromo.salePhase} />
                            </div>
                            <p className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                              <MapPin className="w-3 h-3 text-gray-400" /> {locality}
                            </p>
                            <p className="text-[11px] text-gray-600 mt-1">
                              {allTypes.map((ct, i) => (
                                <span key={i}>
                                  <span
                                    className={
                                      activeSubcategories.some((sel) =>
                                        ct.toLowerCase().includes(sel.toLowerCase()),
                                      )
                                        ? 'font-bold text-purple-700 bg-purple-50 rounded px-1'
                                        : ''
                                    }
                                  >
                                    {ct}
                                  </span>
                                  {i < allTypes.length - 1 && <span className="mx-0.5">·</span>}
                                </span>
                              ))}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleWishlistToggle(firstPromo.id)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                isStoreWishlisted
                                  ? 'text-pink-600 bg-pink-50'
                                  : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                              }`}
                              aria-label="Wishlist"
                            >
                              <Heart
                                className={`w-4 h-4 ${isStoreWishlisted ? 'fill-current' : ''}`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShareClick(storeName)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReminderToggle(firstPromo.id)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                isStoreReminder
                                  ? 'text-purple-500 bg-purple-50'
                                  : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                              }`}
                            >
                              <Bell
                                className={`w-4 h-4 ${isStoreReminder ? 'fill-current' : ''}`}
                              />
                            </button>
                          </div>
                        </div>

                        {storeOffers.length > 0 && (
                          <div className="px-3 pb-2 border-t border-gray-100 pt-2 space-y-1.5">
                            {visibleStoreOffers.map((so: DBPromotion) => {
                              const isOfferWishlisted = wishlistedItems.some(
                                (w) => String(w.id) === String(so.id),
                              );
                              const isOfferReminder = activeReminders.some(
                                (r) => String(r.id) === String(so.id),
                              );
                              const catLabels = formatCategoryProductLabels(
                                so,
                                masterTab,
                                activeSubcategories,
                              );

                              return (
                                <div
                                  key={so.id}
                                  className="flex items-start gap-2 p-2 rounded-lg bg-purple-50 border border-purple-100"
                                >
                                  <Tag className="w-3 h-3 text-purple-500 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                      <SalePhaseBadge phase={so.salePhase} />
                                      <p className="text-[11px] font-semibold text-gray-800">
                                        {so.title}
                                      </p>
                                    </div>
                                    <p className="text-[10px] text-gray-500 line-clamp-2">
                                      {so.description}
                                    </p>
                                    <div className="mt-0.5 flex items-center gap-2 flex-wrap">
                                      {catLabels.length > 0 && (
                                        <span className="text-[9px] font-semibold text-purple-700 bg-purple-100/80 rounded px-1.5 py-0.5">
                                          {catLabels.join(' · ')}
                                        </span>
                                      )}
                                      <OfferSourceBadge promo={so} />
                                      <span className="text-[9px] text-gray-500">
                                        {so.salePhase === 'ongoing'
                                          ? `Active: ${formatDate(so.start_date)} – ${formatDate(so.end_date)}`
                                          : `Upcoming: ${formatDate(so.start_date)} – ${formatDate(so.end_date)}`}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setSelectedOfferModal(so)}
                                        className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-purple-700 hover:text-purple-900 underline"
                                      >
                                        More info
                                      </button>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleWishlistToggle(so.id)}
                                      className={`p-1 rounded transition-colors ${
                                        isOfferWishlisted
                                          ? 'text-pink-600 bg-pink-100'
                                          : 'text-gray-400 hover:text-pink-600 hover:bg-pink-50'
                                      }`}
                                      aria-label="Wishlist Offer"
                                      title={
                                        isOfferWishlisted
                                          ? 'Remove from Wishlist'
                                          : 'Add to Wishlist'
                                      }
                                    >
                                      <Heart
                                        className={`w-3.5 h-3.5 ${
                                          isOfferWishlisted ? 'fill-current' : ''
                                        }`}
                                      />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleReminderToggle(so.id)}
                                      className={`p-1 rounded transition-colors ${
                                        isOfferReminder
                                          ? 'text-purple-500 bg-purple-100'
                                          : 'text-gray-400 hover:text-purple-500 hover:bg-purple-50'
                                      }`}
                                      aria-label="Reminder Offer"
                                      title={isOfferReminder ? 'Remove Reminder' : 'Set Reminder'}
                                    >
                                      <Bell
                                        className={`w-3.5 h-3.5 ${
                                          isOfferReminder ? 'fill-current' : ''
                                        }`}
                                      />
                                    </button>

                                    <div className="text-right">
                                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 rounded px-1.5 py-0.5 block">
                                        {so.discountLabel}
                                      </span>
                                      <span className="text-[9px] text-gray-400 mt-0.5 block">
                                        {so.salePhase === 'ongoing'
                                          ? `Ends ${formatDate(so.end_date)}`
                                          : `Starts ${formatDate(so.start_date)}`}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}

                            {hasOverflowOffers && (
                              <button
                                type="button"
                                onClick={() => toggleCardOffers(storeKey)}
                                className="w-full py-1.5 px-3 rounded-lg text-[11px] font-semibold text-purple-700 bg-white hover:bg-purple-50 border border-purple-200 transition-colors flex items-center justify-center gap-1"
                              >
                                {isExpanded ? (
                                  <>
                                    Show Less <ChevronUp className="w-3.5 h-3.5" />
                                  </>
                                ) : (
                                  <>
                                    Show All ({storeOffers.length - 2} more offers){' '}
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </button>
                            )}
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

      {/* Offer Details Modal ("More info") */}
      {selectedOfferModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setSelectedOfferModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-purple-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 p-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-indigo-50">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <SalePhaseBadge phase={selectedOfferModal.salePhase} />
                  <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                    {selectedOfferModal.discountLabel}
                  </span>
                </div>
                <h3 className="text-base font-bold text-gray-900 leading-snug">
                  {selectedOfferModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfferModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-white/80 transition-colors"
                aria-label="Close Offer Details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-purple-500" /> Offer Description
                </p>
                <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded-xl border border-gray-100">
                  {selectedOfferModal.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[10px] font-semibold text-gray-400 block">Store / Brand</span>
                  <span className="font-bold text-gray-800">
                    {selectedOfferModal.store_name}
                    {selectedOfferModal.brand_name &&
                    selectedOfferModal.brand_name !== selectedOfferModal.store_name
                      ? ` (${selectedOfferModal.brand_name})`
                      : ''}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[10px] font-semibold text-gray-400 block">Location &amp; Channel</span>
                  <span className="font-bold text-gray-800 capitalize">
                    {selectedOfferModal.locality} · {selectedOfferModal.channel}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[10px] font-semibold text-gray-400 block">Validity Period</span>
                  <span className="font-bold text-gray-800">
                    {selectedOfferModal.start_date
                      ? `${formatDate(selectedOfferModal.start_date)} – `
                      : 'Active till '}
                    {formatDate(selectedOfferModal.end_date)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[10px] font-semibold text-gray-400 block">Minimum Spend</span>
                  <span className="font-bold text-gray-800">
                    {selectedOfferModal.threshold > 0
                      ? `₹${selectedOfferModal.threshold.toLocaleString('en-IN')}`
                      : 'No minimum spend specified'}
                  </span>
                </div>
              </div>

              {selectedOfferModal.bank_name && (
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-2 text-xs">
                  <Landmark className="w-4 h-4 text-blue-700 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-blue-900">{selectedOfferModal.bank_name}</span>
                    {selectedOfferModal.card_variant && (
                      <span className="text-blue-700"> · {selectedOfferModal.card_variant}</span>
                    )}
                  </div>
                </div>
              )}

              {(selectedOfferModal.master_categories.length > 0 ||
                selectedOfferModal.clothing_types.length > 0) && (
                <div>
                  <span className="text-[10px] font-semibold text-gray-400 block mb-1">
                    Applicable Categories &amp; Clothing Types
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedOfferModal.master_categories.map((cat) => (
                      <span
                        key={cat}
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800"
                      >
                        {cat}
                      </span>
                    ))}
                    {selectedOfferModal.clothing_types.map((ct) => (
                      <span
                        key={ct}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700"
                      >
                        {ct}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <OfferSourceBadge promo={selectedOfferModal} />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 p-3.5 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2">
                {(() => {
                  const isSaved = wishlistedItems.some(
                    (w) => String(w.id) === String(selectedOfferModal.id),
                  );
                  const isReminded = activeReminders.some(
                    (r) => String(r.id) === String(selectedOfferModal.id),
                  );
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => handleWishlistToggle(selectedOfferModal.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isSaved
                            ? 'bg-pink-50 text-pink-600 border-pink-200'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-pink-50 hover:text-pink-600'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReminderToggle(selectedOfferModal.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          isReminded
                            ? 'bg-purple-50 text-purple-600 border-purple-200'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-purple-50 hover:text-purple-600'
                        }`}
                      >
                        <Bell className={`w-3.5 h-3.5 ${isReminded ? 'fill-current' : ''}`} />
                        {isReminded ? 'Reminder On' : 'Remind Me'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleShareClick(
                            `${selectedOfferModal.store_name} - ${selectedOfferModal.title}`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-gray-700 border border-gray-200 hover:bg-green-50 hover:text-green-600 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Share
                      </button>
                    </>
                  );
                })()}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOfferModal(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4 w-full">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-purple-500" />
              <h3 className="text-base font-bold text-gray-900">Set Up Reminders</h3>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Enter your WhatsApp number to receive sale reminders.
            </p>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-purple-400 outline-none mb-4"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowPhoneModal(false);
                  setPendingReminderPromo(null);
                }}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePhone}
                disabled={phoneInput.trim().length < 10}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 shadow-md"
              >
                Save &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
        }}
        onLogin={login}
        onRegister={register}
      />
    </div>
  );
}

function CheckSmall() {
  return (
    <svg
      className="w-3 h-3 ml-0.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}