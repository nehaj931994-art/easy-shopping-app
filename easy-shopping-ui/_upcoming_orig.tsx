import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { mockStores, mockPromotions, type Promotion } from '../data/mockData';
import { mockOffers } from '../data/mockOffers';
import { useAppStore } from '../store/appStore';
import { CLOTHING_TYPES_BY_CATEGORY } from '../components/IntentDetailsScreen';
import {
  Timer, MapPin, Store, Tag, Heart, Share2, Banknote, Bell,
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, SlidersHorizontal, X,
  Building, ShoppingBag, Sparkles, Landmark, CreditCard, Star,
} from 'lucide-react';

// =============================================================================
// Constants
// =============================================================================

const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

type MasterTab = 'All' | 'Men' | 'Women' | 'Kids';
type FulfillmentChannel = 'offline' | 'online' | 'brands' | 'banks';
type CardDetailTab = 'none' | 'brand' | 'bank';

const MASTER_TABS: { key: MasterTab; label: string; icon: string }[] = [
  { key: 'All', label: 'All', icon: '≡ƒæÑ' },
  { key: 'Men', label: 'Men', icon: '≡ƒæ¿' },
  { key: 'Women', label: 'Women', icon: '≡ƒæ⌐' },
  { key: 'Kids', label: 'Kids', icon: '≡ƒæ╢' },
];

/**
 * Returns a semantically appropriate icon for a given subcategory label.
 * Uses keyword matching against the label text to assign a meaningful emoji.
 */
function getSubcategoryIcon(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('shirt') || lower.includes('top') || lower.includes('tee') || lower.includes('polo')) return '≡ƒæò';
  if (lower.includes('formal') || lower.includes('blazer') || lower.includes('suit') || lower.includes('blouse')) return '≡ƒæö';
  if (lower.includes('jeans') || lower.includes('denim') || lower.includes('pant') || lower.includes('trouser')) return '≡ƒæû';
  if (lower.includes('active') || lower.includes('sport') || lower.includes('gym') || lower.includes('track')) return '≡ƒÅâ';
  if (lower.includes('ethnic') || lower.includes('kurt') || lower.includes('saree') || lower.includes('lehenga')) return '≡ƒ¬í';
  if (lower.includes('shoe') || lower.includes('footwear') || lower.includes('sneaker') || lower.includes('heel')) return '≡ƒæƒ';
  if (lower.includes('watch') || lower.includes('accessor') || lower.includes('belt') || lower.includes('wallet')) return 'ΓîÜ';
  if (lower.includes('jewel') || lower.includes('ring') || lower.includes('necklace') || lower.includes('bracelet')) return '≡ƒÆÄ';
  if (lower.includes('dress') || lower.includes('skirt') || lower.includes('gown')) return '≡ƒæù';
  if (lower.includes('bag') || lower.includes('purse') || lower.includes('handbag') || lower.includes('backpack')) return '≡ƒæ£';
  if (lower.includes('kid') || lower.includes('toy') || lower.includes('baby') || lower.includes('child')) return '≡ƒº╕';
  if (lower.includes('jacket') || lower.includes('coat') || lower.includes('sweater') || lower.includes('hoodie')) return '≡ƒºÑ';
  if (lower.includes('innerwear') || lower.includes('lingerie') || lower.includes('under') || lower.includes('sleep')) return '≡ƒæÜ';
  if (lower.includes('winter') || lower.includes('scarf') || lower.includes('glove') || lower.includes('hat')) return '≡ƒºú';
  if (lower.includes('cosmetic') || lower.includes('makeup') || lower.includes('beauty') || lower.includes('skin')) return '≡ƒÆä';
  if (lower.includes('fragrance') || lower.includes('perfume') || lower.includes('deodorant')) return '≡ƒî╕';
  if (lower.includes('electronic') || lower.includes('gadget') || lower.includes('phone') || lower.includes('laptop')) return '≡ƒô▒';
  if (lower.includes('home') || lower.includes('decor') || lower.includes('furniture') || lower.includes('kitchen')) return '≡ƒÅá';
  if (lower.includes('food') || lower.includes('grocery') || lower.includes('snack') || lower.includes('dining')) return '≡ƒì╜∩╕Å';
  if (lower.includes('book') || lower.includes('stationery') || lower.includes('office')) return '≡ƒôÜ';
  return '≡ƒÅ╖∩╕Å'; // fallback
}

interface BankOfferChip {
  bank: string;
  color: string;
}

const BANK_FILTERS: BankOfferChip[] = [
  { bank: 'HDFC', color: 'from-blue-500 to-blue-700' },
  { bank: 'Axis', color: 'from-fuchsia-500 to-purple-700' },
  { bank: 'SBI', color: 'from-indigo-500 to-indigo-700' },
  { bank: 'ICICI', color: 'from-orange-500 to-red-600' },
];

const UPCOMING_BANK_OFFERS = [
  { bank: 'HDFC', cardVariant: 'Millennia Credit', cardType: 'Credit', discount: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', applicableOn: 'Jaihind Retail, Lifestyle, Westside', validTill: '31 Dec 2026' },
  { bank: 'Axis', cardVariant: 'Flipkart Axis', cardType: 'Credit', discount: '5% Unlimited', minSpend: 'Γé╣2,000', applicableOn: 'Jaihind Retail, Shoppers Stop', validTill: '31 Dec 2026' },
  { bank: 'SBI', cardVariant: 'SimplyCLICK', cardType: 'Credit', discount: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', applicableOn: 'Online & Jaihind Retail', validTill: '31 Dec 2026' },
  { bank: 'ICICI', cardVariant: 'Amazon Pay', cardType: 'Credit', discount: '5% Cashback', minSpend: 'Γé╣1,500', applicableOn: 'Jaihind Retail, Westside, Pallod', validTill: '31 Dec 2026' },
];

const MOCK_BRAND_OFFERS: Record<string, { title: string; description: string; discountLabel: string; endDate: string }[]> = {
  'Shoppers Stop': [
    { title: 'Levi\'s ΓÇö Buy 2 Get 1 Free', description: 'On all denim & casual wear at Shoppers Stop.', discountLabel: 'B2G1 Free', endDate: '2026-08-15T23:59:59Z' },
    { title: 'W for Women ΓÇö 30% Off', description: 'Flat 30% off on ethnic & fusion wear.', discountLabel: '30% Off', endDate: '2026-08-31T23:59:59Z' },
  ],
  'Lifestyle': [
    { title: 'Roadster ΓÇö Flat 40% Off', description: 'On all casual t-shirts & jeans.', discountLabel: '40% Off', endDate: '2026-08-20T23:59:59Z' },
    { title: 'Kappa ΓÇö Buy 1 Get 1', description: 'On selected sportswear range.', discountLabel: 'B1G1', endDate: '2026-07-31T23:59:59Z' },
  ],
  'Westside': [
    { title: 'WES ΓÇö Flat 50% Off', description: 'On all women\'s ethnic wear collection.', discountLabel: '50% Off', endDate: '2026-08-10T23:59:59Z' },
    { title: 'L.O.V ΓÇö 25% Off', description: 'Flat 25% off on premium womenswear.', discountLabel: '25% Off', endDate: '2026-08-25T23:59:59Z' },
  ],
};

// =============================================================================
// Mock Brand Card Data for Upcoming Brands View
// =============================================================================

interface BrandCardEntry {
  brandId: string;
  brandName: string;
  brandColor: string;
  clothingTypes: string[];
  searchedClothingTypes: string[];
  primaryOffer: {
    title: string;
    description: string;
    discountLabel: string;
    endDate: string;
  };
  offlineStores: {
    storeName: string;
    locality: string;
    microLocation: string;
    offerNote?: string;
  }[];
  onlineStores: {
    platformName: string;
    offerTerms: string;
    promoCode?: string;
  }[];
  bankOffers: {
    bank: string;
    cardVariant: string;
    discount: string;
    minSpend: string;
    validTill: string;
  }[];
}

const MOCK_BRAND_CARDS: BrandCardEntry[] = [
  {
    brandId: 'brand-001',
    brandName: "Levi's",
    brandColor: '#e53935',
    clothingTypes: ['denim', 'menswear', 'womenswear', 'casual', 'jackets'],
    searchedClothingTypes: ['denim', 'menswear'],
    primaryOffer: {
      title: "Buy 2 Get 1 Free on all classic denim",
      description: "Valid on all regular-priced denim across jeans, jackets, and shorts. Mix & match allowed ΓÇö lowest priced item free.",
      discountLabel: 'B2G1 Free',
      endDate: '2026-08-01T23:59:59Z',
    },
    offlineStores: [
      { storeName: "Levi's Exclusive", locality: 'FC Road', microLocation: 'FC Road, Near Fergusson College Main Gate', offerNote: 'Same B2G1 terms apply' },
      { storeName: "Levi's Exclusive", locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor ΓÇö Denim Zone', offerNote: 'Same B2G1 terms apply' },
      { storeName: "Levi's Exclusive", locality: 'Kharadi', microLocation: 'Amanora Mall, Ground Floor ΓÇö Casual Wear Zone', offerNote: 'Same B2G1 terms apply' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor', offerNote: 'Levi\'s counter ΓÇö B2G1 on select styles' },
      { storeName: 'Jaihind Retail', locality: 'Camp', microLocation: 'Camp Area, MG Road', offerNote: 'Levi\'s section ΓÇö 30% off on denim' },
      { storeName: 'Jaihind Retail', locality: 'Kothrud', microLocation: 'Karve Road, Near Kothrud Stand', offerNote: 'Levi\'s section ΓÇö B2G1 on classics' },
    ],
    onlineStores: [
      { platformName: 'Myntra', offerTerms: 'Extra 15% off on Levi\'s denim with code LV15', promoCode: 'LV15' },
      { platformName: 'Ajio', offerTerms: 'Flat 30% off + 10% cashback on Levi\'s', promoCode: 'LV30' },
      { platformName: 'Flipkart', offerTerms: 'Buy 2 Get 10% off on Levi\'s casuals', promoCode: undefined },
      { platformName: 'Tata CLiQ', offerTerms: 'Levi\'s at 25-40% off sitewide', promoCode: undefined },
    ],
    bankOffers: [
      { bank: 'HDFC', cardVariant: 'Millennia Credit', discount: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { bank: 'Axis', cardVariant: 'Flipkart Axis', discount: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { bank: 'ICICI', cardVariant: 'Amazon Pay', discount: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
    ],
  },
  {
    brandId: 'brand-002',
    brandName: 'Calvin Klein',
    brandColor: '#1a1a1a',
    clothingTypes: ['premium', 'menswear', 'womenswear', 'denim', 'underwear', 'casual'],
    searchedClothingTypes: ['premium', 'denim'],
    primaryOffer: {
      title: 'Flat 40% Off on all Calvin Klein apparel',
      description: 'Discount applicable on premium denim, shirts, dresses, and underwear. Excludes accessories and fragrances.',
      discountLabel: '40% Off',
      endDate: '2026-08-15T23:59:59Z',
    },
    offlineStores: [
      { storeName: 'Calvin Klein Exclusive', locality: 'Baner', microLocation: 'Highstreet Mall, Ground Floor ΓÇö Next to Lacoste', offerNote: 'Flat 40% off storewide' },
      { storeName: 'Calvin Klein Exclusive', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor ΓÇö Luxury Wing', offerNote: 'Flat 40% off storewide' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor', offerNote: 'CK counter ΓÇö 30% off' },
      { storeName: 'Lifestyle', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Lower Ground Floor', offerNote: 'CK section ΓÇö 25% off on denim' },
    ],
    onlineStores: [
      { platformName: 'Myntra', offerTerms: 'Min 40% to 60% off on CK apparel', promoCode: undefined },
      { platformName: 'Ajio', offerTerms: 'Flat 50% off on Calvin Klein + extra card discount', promoCode: undefined },
      { platformName: 'Tata CLiQ', offerTerms: '30-50% off on CK premium selection', promoCode: undefined },
    ],
    bankOffers: [
      { bank: 'HDFC', cardVariant: 'Millennia Credit', discount: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { bank: 'Axis', cardVariant: 'Flipkart Axis', discount: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { bank: 'SBI', cardVariant: 'SimplyCLICK', discount: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
    ],
  },
  {
    brandId: 'brand-003',
    brandName: 'Nike',
    brandColor: '#ff5722',
    clothingTypes: ['sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    searchedClothingTypes: ['sportswear'],
    primaryOffer: {
      title: 'Up to 50% Off on Nike Sportswear & Footwear',
      description: 'End of season clearance ΓÇö discounts across running, training, and lifestyle categories. Select styles only.',
      discountLabel: 'Up to 50%',
      endDate: '2026-07-31T23:59:59Z',
    },
    offlineStores: [
      { storeName: 'Nike Exclusive', locality: 'Kharadi', microLocation: 'Amanora Mall, Ground Floor ΓÇö Near West Gate', offerNote: 'Up to 50% off ΓÇö storewide participation' },
      { storeName: 'Nike Exclusive', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor ΓÇö North Atrium', offerNote: 'Up to 50% off ΓÇö select styles' },
      { storeName: 'Nike Exclusive', locality: 'Baner', microLocation: 'Baner High Street', offerNote: 'Up to 40% off on running & training' },
      { storeName: 'Lifestyle', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Lower Ground Floor', offerNote: 'Nike counter ΓÇö 30% off' },
      { storeName: 'Lifestyle', locality: 'Camp', microLocation: 'Camp Area, MG Road', offerNote: 'Nike section ΓÇö 25% off' },
    ],
    onlineStores: [
      { platformName: 'Myntra', offerTerms: 'Min 30% to 60% off on Nike footwear', promoCode: undefined },
      { platformName: 'Ajio', offerTerms: 'Extra 10% off Nike with coupon NIKE10', promoCode: 'NIKE10' },
      { platformName: 'Flipkart', offerTerms: 'Nike at 40-60% off during Sport Fest', promoCode: undefined },
    ],
    bankOffers: [
      { bank: 'HDFC', cardVariant: 'Millennia Credit', discount: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { bank: 'ICICI', cardVariant: 'Amazon Pay', discount: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
    ],
  },
  {
    brandId: 'brand-004',
    brandName: 'Tommy Hilfiger',
    brandColor: '#003399',
    clothingTypes: ['premium', 'menswear', 'womenswear', 'casual', 'formal'],
    searchedClothingTypes: ['premium', 'casual'],
    primaryOffer: {
      title: 'Buy 3 Get 2 Free on Tommy Hilfiger Casuals',
      description: 'Mix & match across polos, tees, shirts, and chinos. Lowest priced 2 items free. Valid at all Tommy stores & participating retailers.',
      discountLabel: 'B3G2 Free',
      endDate: '2026-08-10T23:59:59Z',
    },
    offlineStores: [
      { storeName: 'Tommy Hilfiger Exclusive', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor ΓÇö Central Atrium', offerNote: 'B3G2 Free storewide' },
      { storeName: 'Tommy Hilfiger Exclusive', locality: 'Baner', microLocation: 'Highstreet Mall, Ground Floor ΓÇö Opposite Food Court', offerNote: 'B3G2 Free storewide' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', microLocation: 'Phoenix Marketcity, Upper Ground Floor', offerNote: 'TH counter ΓÇö B2G1 Free' },
      { storeName: 'Westside', locality: 'Kharadi', microLocation: 'Amanora Mall, First Floor', offerNote: 'Select Tommy styles at 30% off' },
    ],
    onlineStores: [
      { platformName: 'Myntra', offerTerms: 'Tommy Hilfiger at 30-50% off throughout sale', promoCode: undefined },
      { platformName: 'Ajio', offerTerms: 'Flat 40% + extra 10% on Tommy', promoCode: 'TOMMY40' },
      { platformName: 'Tata CLiQ', offerTerms: 'Buy 2 Get 20% off Tommy collection', promoCode: undefined },
    ],
    bankOffers: [
      { bank: 'HDFC', cardVariant: 'Millennia Credit', discount: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { bank: 'Axis', cardVariant: 'Flipkart Axis', discount: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { bank: 'SBI', cardVariant: 'SimplyCLICK', discount: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { bank: 'ICICI', cardVariant: 'Amazon Pay', discount: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
    ],
  },
];

// =============================================================================
// Mock Bank Card Data for Upcoming Banks View
// =============================================================================

interface BankCardEntry {
  bankId: string;
  bankName: string;
  bankColor: string;
  bankIcon: string;
  activeOfferCount: number;
  offlineStores: {
    storeName: string;
    locality: string;
    cardType: string;
    offerDetails: string;
    minSpend: string;
    validTill: string;
  }[];
  onlineStores: {
    platformName: string;
    cardType: string;
    offerDetails: string;
    minSpend: string;
    validTill: string;
  }[];
  brands: {
    brandName: string;
    cardType: string;
    offerDetails: string;
    minSpend: string;
    validTill: string;
  }[];
}

// Simulated user's saved cards (My Cards): HDFC Millennia Credit, SBI SimplyCLICK
const USER_SAVED_CARD_VARIANTS = new Set(['Millennia Credit', 'SimplyCLICK']);

function isUserCard(cardType: string): boolean {
  return USER_SAVED_CARD_VARIANTS.has(cardType);
}

const MOCK_BANK_CARDS: BankCardEntry[] = [
  {
    bankId: 'bank-001',
    bankName: 'HDFC',
    bankColor: '#1a237e',
    bankIcon: '≡ƒÅª',
    activeOfferCount: 12,
    offlineStores: [
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { storeName: 'Jaihind Retail', locality: 'Kothrud', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'Regalia Gold', offerDetails: '15% (Max Γé╣2,500)', minSpend: 'Γé╣8,000', validTill: '31 Dec 2026' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { storeName: 'Shoppers Stop', locality: 'Shivaji Nagar', cardType: 'Diners Club Black', offerDetails: '20% (Max Γé╣3,000)', minSpend: 'Γé╣10,000', validTill: '31 Dec 2026' },
      { storeName: 'Lifestyle', locality: 'Viman Nagar', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { storeName: 'Westside', locality: 'Kharadi', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
    ],
    onlineStores: [
      { platformName: 'Myntra', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { platformName: 'Ajio', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,200)', minSpend: 'Γé╣4,000', validTill: '31 Dec 2026' },
      { platformName: 'Flipkart', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { platformName: 'Tata CLiQ', cardType: 'Regalia Gold', offerDetails: '15% (Max Γé╣2,000)', minSpend: 'Γé╣7,500', validTill: '31 Dec 2026' },
    ],
    brands: [
      { brandName: "Levi's", cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { brandName: 'Calvin Klein', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { brandName: 'Nike', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { brandName: 'Tommy Hilfiger', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
      { brandName: 'Shoppers Stop', cardType: 'Regalia Gold', offerDetails: '15% (Max Γé╣2,500)', minSpend: 'Γé╣8,000', validTill: '31 Dec 2026' },
      { brandName: 'Westside', cardType: 'Millennia Credit', offerDetails: '10% (Max Γé╣1,500)', minSpend: 'Γé╣5,000', validTill: '31 Dec 2026' },
    ],
  },
  {
    bankId: 'bank-002',
    bankName: 'Axis',
    bankColor: '#872a7e',
    bankIcon: '≡ƒÅª',
    activeOfferCount: 8,
    offlineStores: [
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { storeName: 'Jaihind Retail', locality: 'Kothrud', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { storeName: 'Lifestyle', locality: 'Viman Nagar', cardType: 'Axis Neo', offerDetails: '10% (Max Γé╣750)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
    ],
    onlineStores: [
      { platformName: 'Myntra', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { platformName: 'Ajio', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { platformName: 'Flipkart', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { platformName: 'Tata CLiQ', cardType: 'Axis Neo', offerDetails: '10% (Max Γé╣750)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
    ],
    brands: [
      { brandName: "Levi's", cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { brandName: 'Calvin Klein', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { brandName: 'Tommy Hilfiger', cardType: 'Flipkart Axis', offerDetails: '5% Unlimited', minSpend: 'Γé╣2,000', validTill: '31 Dec 2026' },
      { brandName: 'Shoppers Stop', cardType: 'Axis Neo', offerDetails: '10% (Max Γé╣750)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
    ],
  },
  {
    bankId: 'bank-003',
    bankName: 'SBI',
    bankColor: '#1a5276',
    bankIcon: '≡ƒÅª',
    activeOfferCount: 10,
    offlineStores: [
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { storeName: 'Jaihind Retail', locality: 'Kothrud', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'SBI Elite', offerDetails: 'Γé╣1,000 Off (Min Γé╣6,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { storeName: 'Westside', locality: 'Kharadi', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { storeName: 'Pallod', locality: 'Camp', cardType: 'SBI Elite', offerDetails: 'Γé╣1,000 Off (Min Γé╣6,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
    ],
    onlineStores: [
      { platformName: 'Myntra', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { platformName: 'Ajio', cardType: 'SimplyCLICK', offerDetails: 'Γé╣400 Off (Min Γé╣2,500)', minSpend: 'Γé╣2,500', validTill: '31 Dec 2026' },
      { platformName: 'Tata CLiQ', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { platformName: 'Flipkart', cardType: 'SBI Elite', offerDetails: 'Γé╣1,000 Off (Min Γé╣6,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
    ],
    brands: [
      { brandName: "Levi's", cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { brandName: 'Calvin Klein', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { brandName: 'Tommy Hilfiger', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
      { brandName: 'Nike', cardType: 'SBI Elite', offerDetails: 'Γé╣1,000 Off (Min Γé╣6,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
      { brandName: 'Shoppers Stop', cardType: 'SBI Elite', offerDetails: 'Γé╣1,000 Off (Min Γé╣6,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
      { brandName: 'Westside', cardType: 'SimplyCLICK', offerDetails: 'Γé╣500 Off (Min Γé╣3,000)', minSpend: 'Γé╣3,000', validTill: '31 Dec 2026' },
    ],
  },
  {
    bankId: 'bank-004',
    bankName: 'ICICI',
    bankColor: '#e65100',
    bankIcon: '≡ƒÅª',
    activeOfferCount: 6,
    offlineStores: [
      { storeName: 'Jaihind Retail', locality: 'Camp', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { storeName: 'Westside', locality: 'Kharadi', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { storeName: 'Pallod', locality: 'Camp', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { storeName: 'Shoppers Stop', locality: 'Viman Nagar', cardType: 'ICICI Coral', offerDetails: '12.5% (Max Γé╣2,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
    ],
    onlineStores: [
      { platformName: 'Myntra', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { platformName: 'Ajio', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { platformName: 'Flipkart', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { platformName: 'Tata CLiQ', cardType: 'ICICI Coral', offerDetails: '12.5% (Max Γé╣2,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
    ],
    brands: [
      { brandName: "Levi's", cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { brandName: 'Nike', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { brandName: 'Tommy Hilfiger', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
      { brandName: 'Shoppers Stop', cardType: 'ICICI Coral', offerDetails: '12.5% (Max Γé╣2,000)', minSpend: 'Γé╣6,000', validTill: '31 Dec 2026' },
      { brandName: 'Westside', cardType: 'Amazon Pay', offerDetails: '5% Cashback', minSpend: 'Γé╣1,500', validTill: '31 Dec 2026' },
    ],
  },
];

// =============================================================================
// Helpers
// =============================================================================

function isBlocked(name: string): boolean {
  return BLOCKED_KEYWORDS.some((kw) => name.toLowerCase().includes(kw));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// =============================================================================
// Types
// =============================================================================

interface StoreOfferCard {
  storeId: string;
  storeName: string;
  storeType: 'mall' | 'high-street' | 'standalone';
  locality: string;
  address: string;
  mallName?: string;
  floorNumber?: string;
  channel: 'online' | 'offline' | 'both';
  clothingTypes: string[];
  searchedClothingTypes: string[];
  storeOffers: Promotion[];
  brandOffers: Promotion[];
  mockBrandOffers: { title: string; description: string; discountLabel: string; endDate: string }[];
  bankOffers: typeof UPCOMING_BANK_OFFERS;
  otherBrands: string[];
}

// =============================================================================
// Bank Offers Table (3-column compressed format)
// =============================================================================

function BankOffersTable({ offers }: { offers: typeof UPCOMING_BANK_OFFERS }) {
  if (offers.length === 0) return null;
  return (
    <div className="mt-2">
      <div className="overflow-x-auto">
        <table className="w-full text-[10px] border-collapse">
          <thead>
            <tr className="bg-green-50">
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-l">Bank & Card</th>
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600">Offer Details</th>
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-r">Valid Till</th>
            </tr>
          </thead>
          <tbody>
            {offers.map((o, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                <td className="px-2 py-1.5">
                  <span className="font-semibold text-gray-800">{o.bank}</span>{' '}
                  <span className="text-gray-500">{o.cardVariant}</span>
                </td>
                <td className="px-2 py-1.5">
                  <span className="font-semibold text-green-700">{o.discount}</span>
                  <span className="text-gray-400 mx-1">|</span>
                  <span className="text-gray-500">Min {o.minSpend}</span>
                </td>
                <td className="px-2 py-1.5 text-gray-500">{o.validTill}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// Filter Popover Component
// =============================================================================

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
            {options.map((opt) => (
              <label
                key={opt}
                className="flex items-center gap-2 cursor-pointer hover:bg-violet-50 rounded-lg px-2.5 py-1.5 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(opt)}
                  onChange={() => onToggle(opt)}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-violet-600 accent-violet-600"
                />
                <span className="text-[11px] text-gray-700">{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Store Card Component
// =============================================================================

function StoreCard({
  card,
  wishlisted,
  reminded,
  onWishlistToggle,
  onReminderToggle,
  onShare,
}: {
  card: StoreOfferCard;
  wishlisted: boolean;
  reminded: boolean;
  onWishlistToggle: () => void;
  onReminderToggle: () => void;
  onShare: () => void;
}) {
  const [detailTab, setDetailTab] = useState<CardDetailTab>('none');
  const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(card.storeName)}&background=8b5cf6&color=fff&size=120&font-size=0.4&bold=true`;

  const brandOfferCount = card.brandOffers.length + card.mockBrandOffers.length;
  const bankOfferCount = card.bankOffers.length;

  return (
    <div className="bg-white rounded-xl border border-violet-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* ΓöÇΓöÇ Essential Identity (Always Visible) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      <div className="flex items-start gap-3 p-3">
        <img
          src={imageUrl}
          alt={card.storeName}
          className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          {/* Store Name + Upcoming Badge */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-gray-900">
              {card.storeName}
            </h4>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex-shrink-0">
              ≡ƒôà Upcoming
            </span>
          </div>

          {/* Location (Offline Only) */}
          {card.channel !== 'online' && (
            <p className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
              <MapPin className="w-3 h-3 flex-shrink-0 text-gray-400" />
              <span>
                {card.locality}{card.mallName ? ` ┬╖ ${card.mallName}` : ''}{card.floorNumber ? ` ┬╖ ${card.floorNumber}` : ''}
              </span>
            </p>
          )}

          {/* Available Clothing ΓÇö list all, highlight searched ones */}
          <p className="text-[11px] text-gray-600 mt-1">
            <span className="text-gray-400">Available Clothing: </span>
            {card.clothingTypes.map((ct, idx) => {
              const isSearched = card.searchedClothingTypes.some(
                (sct) => sct.toLowerCase() === ct.toLowerCase(),
              );
              return (
                <span key={idx}>
                  <span
                    className={
                      isSearched
                        ? 'font-bold text-violet-700 bg-violet-50 rounded px-1 py-0.5'
                        : 'text-gray-600'
                    }
                  >
                    {ct}
                  </span>
                  {idx < card.clothingTypes.length - 1 && (
                    <span className="text-gray-300 mx-0.5">┬╖</span>
                  )}
                </span>
              );
            })}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={onWishlistToggle}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              wishlisted
                ? 'text-[#db2777] bg-pink-50'
                : 'text-gray-400 hover:text-[#db2777] hover:bg-pink-50'
            }`}
            title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onShare}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
            title="Share via WhatsApp"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onReminderToggle}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              reminded
                ? 'text-amber-500 bg-amber-50 ring-1 ring-amber-300'
                : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'
            }`}
            title={reminded ? 'Cancel Reminder' : 'Set Reminder'}
          >
            <Bell className={`w-4 h-4 ${reminded ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* ΓöÇΓöÇ Store Offers Tier (Always Visible) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      {card.storeOffers.length > 0 && (
        <div className="px-3 pb-2 border-t border-gray-100">
          <div className="mt-2 space-y-1.5">
            {card.storeOffers.map((so) => (
              <div
                key={so.id}
                className="flex items-start gap-2 p-2 rounded-lg bg-violet-50/50 border border-violet-100"
              >
                <Tag className="w-3 h-3 text-violet-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-gray-800">{so.title}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{so.description}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[10px] font-bold text-violet-700 bg-violet-100 rounded px-1.5 py-0.5 block">
                    {so.discount_percentage ? `${so.discount_percentage}% Off` : so.discount_flat ? `Γé╣${so.discount_flat} Off` : 'Offer'}
                  </span>
                  <span className="text-[9px] text-gray-400 mt-0.5 block">
                    Ends {formatDate(so.end_date)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ΓöÇΓöÇ Inline Tabs for Brand & Bank Offers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      {(brandOfferCount > 0 || bankOfferCount > 0) && (
        <div className="border-t border-gray-100">
          <div className="flex gap-0 px-3 py-1.5">
            {brandOfferCount > 0 && (
              <button
                type="button"
                onClick={() => setDetailTab(detailTab === 'brand' ? 'none' : 'brand')}
                className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${
                  detailTab === 'brand'
                    ? 'bg-amber-100 text-amber-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Tag className="w-3 h-3" />
                Brand Offers ({brandOfferCount})
                {detailTab === 'brand' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
            {bankOfferCount > 0 && (
              <button
                type="button"
                onClick={() => setDetailTab(detailTab === 'bank' ? 'none' : 'bank')}
                className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${
                  detailTab === 'bank'
                    ? 'bg-green-100 text-green-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Banknote className="w-3 h-3" />
                Bank Offers ({bankOfferCount})
                {detailTab === 'bank' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>

          {/* Brand Offers Content */}
          {detailTab === 'brand' && brandOfferCount > 0 && (
            <div className="px-3 pb-3">
              <div className="space-y-1.5">
                {card.brandOffers.map((bo) => (
                  <div
                    key={bo.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-amber-50/50 border border-amber-100"
                  >
                    <Tag className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold text-gray-800">{bo.title}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{bo.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 rounded px-1.5 py-0.5 block">
                        {bo.discount_percentage ? `${bo.discount_percentage}% Off` : bo.discount_flat ? `Γé╣${bo.discount_flat} Off` : 'Offer'}
                      </span>
                      <span className="text-[9px] text-gray-400 mt-0.5 block">
                        Ends {formatDate(bo.end_date)}
                      </span>
                    </div>
                  </div>
                ))}
                {card.mockBrandOffers.map((mbo, i) => (
                  <div
                    key={`mock-${i}`}
                    className="flex items-start gap-2 p-2 rounded-lg bg-amber-50/50 border border-amber-100"
                  >
                    <Tag className="w-3 h-3 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold text-gray-800">{mbo.title}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">{mbo.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 rounded px-1.5 py-0.5 block">
                        {mbo.discountLabel}
                      </span>
                      <span className="text-[9px] text-gray-400 mt-0.5 block">
                        Ends {formatDate(mbo.endDate)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bank Offers Content */}
          {detailTab === 'bank' && bankOfferCount > 0 && (
            <div className="px-3 pb-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Banknote className="w-3.5 h-3.5 text-green-600" />
                <span className="text-[11px] font-bold text-gray-700">Bank Offers You Can Stack</span>
              </div>
              <BankOffersTable offers={card.bankOffers} />
            </div>
          )}
        </div>
      )}

      {/* Other Brands Roster */}
      {card.otherBrands.length > 0 && (
        <div className="px-3 pb-3 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 mt-2">
            <span className="font-semibold text-gray-500">Other Brands: </span>
            {card.otherBrands.join(', ')}
          </p>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Upcoming Brand Card Component (for Brands view)
// =============================================================================

type BrandDetailTab = 'none' | 'offline' | 'online' | 'bank';

function UpcomingBrandCard({
  brand,
}: {
  brand: BrandCardEntry;
}) {
  const [detailTab, setDetailTab] = useState<BrandDetailTab>('none');
  const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(brand.brandName)}&background=${brand.brandColor.replace('#', '')}&color=fff&size=120&font-size=0.35&bold=true`;

  return (
    <div className="bg-white rounded-xl border border-fuchsia-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* ΓöÇΓöÇ Essential Identity (Always Visible) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      <div className="flex items-start gap-3 p-3">
        <img
          src={imageUrl}
          alt={brand.brandName}
          className="w-12 h-12 rounded-xl object-cover shadow-sm flex-shrink-0"
          loading="lazy"
          style={{ backgroundColor: brand.brandColor }}
        />
        <div className="flex-1 min-w-0">
          {/* Brand Name + Upcoming Badge */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-gray-900">
              {brand.brandName}
            </h4>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex-shrink-0">
              ≡ƒôà Upcoming
            </span>
          </div>

          {/* Available Clothing ΓÇö list all, highlight searched ones */}
          <p className="text-[11px] text-gray-600 mt-1">
            <span className="text-gray-400">Available Clothing: </span>
            {brand.clothingTypes.map((ct, idx) => {
              const isSearched = brand.searchedClothingTypes.some(
                (sct) => sct.toLowerCase() === ct.toLowerCase(),
              );
              return (
                <span key={idx}>
                  <span
                    className={
                      isSearched
                        ? 'font-bold text-fuchsia-700 bg-fuchsia-50 rounded px-1 py-0.5'
                        : 'text-gray-600'
                    }
                  >
                    {ct}
                  </span>
                  {idx < brand.clothingTypes.length - 1 && (
                    <span className="text-gray-300 mx-0.5">┬╖</span>
                  )}
                </span>
              );
            })}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#db2777] hover:bg-pink-50 transition-colors"
            title="Save to Wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
            title="Share via WhatsApp"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 transition-colors"
            title="Set Reminder"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ΓöÇΓöÇ Primary Brand Offer (Always Visible) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      <div className="px-3 pb-2 border-t border-gray-100">
        <div className="mt-2">
          <div className="flex items-start gap-2 p-2 rounded-lg bg-fuchsia-50/50 border border-fuchsia-100">
            <Sparkles className="w-3 h-3 text-fuchsia-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-gray-800">{brand.primaryOffer.title}</p>
              <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-2">{brand.primaryOffer.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <span className="text-[10px] font-bold text-fuchsia-700 bg-fuchsia-100 rounded px-1.5 py-0.5 block">
                {brand.primaryOffer.discountLabel}
              </span>
              <span className="text-[9px] text-gray-400 mt-0.5 block">
                Ends {formatDate(brand.primaryOffer.endDate)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ΓöÇΓöÇ Inline Tabs: Offline Stores / Online Stores / Bank Offers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      <div className="border-t border-gray-100">
        <div className="flex gap-0 px-3 py-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setDetailTab(detailTab === 'offline' ? 'none' : 'offline')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${
              detailTab === 'offline'
                ? 'bg-violet-100 text-violet-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Building className="w-3 h-3" />
            Offline Stores ({brand.offlineStores.length})
            {detailTab === 'offline' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={() => setDetailTab(detailTab === 'online' ? 'none' : 'online')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${
              detailTab === 'online'
                ? 'bg-blue-100 text-blue-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <ShoppingBag className="w-3 h-3" />
            Online Stores ({brand.onlineStores.length})
            {detailTab === 'online' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={() => setDetailTab(detailTab === 'bank' ? 'none' : 'bank')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${
              detailTab === 'bank'
                ? 'bg-green-100 text-green-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Banknote className="w-3 h-3" />
            Bank Offers ({brand.bankOffers.length})
            {detailTab === 'bank' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {/* Offline Stores Content */}
        {detailTab === 'offline' && (
          <div className="px-3 pb-3">
            <div className="space-y-1.5">
              {brand.offlineStores.map((store, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-2 rounded-lg bg-violet-50/50 border border-violet-100"
                >
                  <MapPin className="w-3 h-3 text-violet-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-gray-800">
                      {store.storeName}
                      <span className="text-gray-400 font-normal ml-1">┬╖ {store.locality}</span>
                    </p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{store.microLocation}</p>
                    {store.offerNote && (
                      <p className="text-[10px] text-violet-600 font-medium mt-0.5">≡ƒÄ½ {store.offerNote}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Online Stores Content */}
        {detailTab === 'online' && (
          <div className="px-3 pb-3">
            <div className="space-y-1.5">
              {brand.onlineStores.map((store, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-2 rounded-lg bg-blue-50/50 border border-blue-100"
                >
                  <ShoppingBag className="w-3 h-3 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-gray-800">{store.platformName}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{store.offerTerms}</p>
                  </div>
                  {store.promoCode && (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-100 rounded px-1.5 py-0.5 flex-shrink-0 self-start">
                      {store.promoCode}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bank Offers Content (3-column table format, same as StoreCard) */}
        {detailTab === 'bank' && (
          <div className="px-3 pb-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Banknote className="w-3.5 h-3.5 text-green-600" />
              <span className="text-[11px] font-bold text-gray-700">Bank Offers You Can Stack</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px] border-collapse">
                <thead>
                  <tr className="bg-green-50">
                    <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-l">Bank & Card</th>
                    <th className="text-left px-2 py-1.5 font-semibold text-gray-600">Offer Details</th>
                    <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-r">Valid Till</th>
                  </tr>
                </thead>
                <tbody>
                  {brand.bankOffers.map((o, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                      <td className="px-2 py-1.5">
                        <span className="font-semibold text-gray-800">{o.bank}</span>{' '}
                        <span className="text-gray-500">{o.cardVariant}</span>
                      </td>
                      <td className="px-2 py-1.5">
                        <span className="font-semibold text-green-700">{o.discount}</span>
                        <span className="text-gray-400 mx-1">|</span>
                        <span className="text-gray-500">Min {o.minSpend}</span>
                      </td>
                      <td className="px-2 py-1.5 text-gray-500">{o.validTill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// Upcoming Bank Card Component (for Banks view)
// =============================================================================

type BankDetailTab = 'none' | 'offline' | 'online' | 'brands';

function UpcomingBankCard({ bank }: { bank: BankCardEntry }) {
  const [detailTab, setDetailTab] = useState<BankDetailTab>('none');

  function renderTable(
    rows: { col1: string; col2: string; cardType: string; offerDetails: string; minSpend: string; validTill: string }[],
  ) {
    const sorted = [...rows].sort((a, b) => {
      const aUser = isUserCard(a.cardType) ? 1 : 0;
      const bUser = isUserCard(b.cardType) ? 1 : 0;
      return bUser - aUser;
    });

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-[10px] border-collapse">
          <thead>
            <tr className="bg-blue-50">
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-l">{detailTab === 'offline' ? 'Store & Location' : detailTab === 'online' ? 'Platform' : 'Brand Name'}</th>
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600">Card Type</th>
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600">Offer Details & Min Spend</th>
              <th className="text-left px-2 py-1.5 font-semibold text-gray-600 rounded-r">Valid Till</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, i) => {
              const isMyCard = isUserCard(r.cardType);
              return (
                <tr key={i} className={isMyCard ? 'bg-amber-50' : i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="px-2 py-1.5">
                    <span className="font-semibold text-gray-800">{r.col1}</span>
                    {detailTab === 'offline' && (
                      <span className="text-gray-400 ml-1">{r.col2}</span>
                    )}
                  </td>
                  <td className="px-2 py-1.5">
                    <span className={`font-semibold ${isMyCard ? 'text-amber-700' : 'text-gray-700'}`}>
                      {r.cardType}
                    </span>
                    {isMyCard && (
                      <span className="ml-1 text-[9px] font-bold text-amber-600 bg-amber-200 rounded px-1 py-0.5">
                        Γÿà Your Card
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-1.5">
                    <span className="font-semibold text-green-700">{r.offerDetails}</span>
                    <span className="text-gray-400 mx-1">|</span>
                    <span className="text-gray-500">Min {r.minSpend}</span>
                  </td>
                  <td className="px-2 py-1.5 text-gray-500">{r.validTill}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-blue-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 p-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shadow-sm flex-shrink-0"
          style={{ backgroundColor: bank.bankColor }}
        >
          <span className="text-white text-xl">{bank.bankIcon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-gray-900">{bank.bankName}</h4>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex-shrink-0">
              ≡ƒôà Upcoming
            </span>
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5">
            <CreditCard className="w-3 h-3 inline mr-0.5 text-blue-400" />
            {bank.activeOfferCount} upcoming offers across stores & platforms
          </p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button type="button" className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-[#db2777] hover:bg-pink-50 transition-colors" title="Save to Wishlist">
            <Heart className="w-4 h-4" />
          </button>
          <button type="button" className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors" title="Share via WhatsApp">
            <Share2 className="w-4 h-4" />
          </button>
          <button type="button" className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-amber-500 hover:bg-amber-50 transition-colors" title="Set Reminder">
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="border-t border-gray-100">
        <div className="flex gap-0 px-3 py-1.5 flex-wrap">
          <button type="button" onClick={() => setDetailTab(detailTab === 'offline' ? 'none' : 'offline')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${detailTab === 'offline' ? 'bg-violet-100 text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            <Building className="w-3 h-3" /> Offline Stores ({bank.offlineStores.length})
            {detailTab === 'offline' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button type="button" onClick={() => setDetailTab(detailTab === 'online' ? 'none' : 'online')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${detailTab === 'online' ? 'bg-blue-100 text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            <ShoppingBag className="w-3 h-3" /> Online Stores ({bank.onlineStores.length})
            {detailTab === 'online' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button type="button" onClick={() => setDetailTab(detailTab === 'brands' ? 'none' : 'brands')}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all flex items-center gap-1 ${detailTab === 'brands' ? 'bg-fuchsia-100 text-fuchsia-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            <Tag className="w-3 h-3" /> Brands ({bank.brands.length})
            {detailTab === 'brands' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {detailTab === 'offline' && (
          <div className="px-3 pb-3">
            {renderTable(bank.offlineStores.map((s) => ({ col1: s.storeName, col2: s.locality, cardType: s.cardType, offerDetails: s.offerDetails, minSpend: s.minSpend, validTill: s.validTill })))}
          </div>
        )}
        {detailTab === 'online' && (
          <div className="px-3 pb-3">
            {renderTable(bank.onlineStores.map((s) => ({ col1: s.platformName, col2: '', cardType: s.cardType, offerDetails: s.offerDetails, minSpend: s.minSpend, validTill: s.validTill })))}
          </div>
        )}
        {detailTab === 'brands' && (
          <div className="px-3 pb-3">
            {renderTable(bank.brands.map((b) => ({ col1: b.brandName, col2: '', cardType: b.cardType, offerDetails: b.offerDetails, minSpend: b.minSpend, validTill: b.validTill })))}
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// UpcomingPage Component
// =============================================================================

export default function UpcomingPage() {
  const selectedLocalities = useAppStore((s) => s.selectedLocalities);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const selectedStoreIds = useAppStore((s) => s.selectedStoreIds);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);
  const activeReminders = useAppStore((s) => s.activeReminders);
  const addReminder = useAppStore((s) => s.addReminder);
  const removeReminder = useAppStore((s) => s.removeReminder);
  const userPhone = useAppStore((s) => s.userPhone);
  const setUserPhone = useAppStore((s) => s.setUserPhone);
  const triggerRegistration = useAppStore((s) => s.triggerRegistration);

  // ΓöÇΓöÇ Page State ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const [masterTab, setMasterTab] = useState<MasterTab>('All');
  const [activeSubcategories, setActiveSubcategories] = useState<string[]>([]);

  // ΓöÇΓöÇ Subcategory scroll ref ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const subcatScrollRef = useRef<HTMLDivElement>(null);

  const scrollSubcategories = useCallback((direction: 'left' | 'right') => {
    const el = subcatScrollRef.current;
    if (!el) return;
    const scrollAmount = 200;
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }, []);

  const [fulfillment, setFulfillment] = useState<FulfillmentChannel>('offline');
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [pendingReminderPromo, setPendingReminderPromo] = useState<Promotion | null>(null);

  // Horizontal filter state
  const [microLocationFilters, setMicroLocationFilters] = useState<string[]>([]);
  const [brandStoreFilters, setBrandStoreFilters] = useState<string[]>([]);
  const [bankOfferFilters, setBankOfferFilters] = useState<string[]>([]);

  const query = searchQuery.toLowerCase().trim();

  // ΓöÇΓöÇ Detect mobile ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  useEffect(() => {
    const handle = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, []);

  // ΓöÇΓöÇ Determine disabled master tabs based on global search ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const globalHasMen = intentFilters.categories.length === 0 || intentFilters.categories.includes('Men');
  const globalHasWomen = intentFilters.categories.length === 0 || intentFilters.categories.includes('Women');
  const globalHasKids = intentFilters.categories.length === 0 || intentFilters.categories.includes('Kids');

  // ΓöÇΓöÇ Category ΓåÆ parent key mapping ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const CATEGORY_KEYS: Record<string, 'men' | 'women' | 'kids' | null> = {
    Men: 'men',
    Women: 'women',
    Kids: 'kids',
    All: null,
  };

  // ΓöÇΓöÇ Dynamic subcategory chips ΓÇö filtered by parent master tab ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const dynamicSubcategories = useMemo(() => {
    const byCat = intentFilters.clothingTypesByCategory;
    let types: string[];

    if (masterTab === 'All') {
      // For All tab: show all clothing types from Men + Women + Kids as a unified chip set
      types = [
        ...(CLOTHING_TYPES_BY_CATEGORY.Men || []),
        ...(CLOTHING_TYPES_BY_CATEGORY.Women || []),
        ...(CLOTHING_TYPES_BY_CATEGORY.Kids || []),
      ];
    } else {
      const key = CATEGORY_KEYS[masterTab];
      if (!key) return [];
      // Use intent-filter selections if available, otherwise fall back to the full master list for this category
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

  // ΓöÇΓöÇ Clear subcategory selections when master tab changes ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  useEffect(() => {
    setActiveSubcategories([]);
  }, [masterTab]);

  // ΓöÇΓöÇ Base: all active promotions ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const allPromotions = useMemo(() => [...mockPromotions, ...mockOffers], []);

  const upcomingPromotions = useMemo(() => {
    const now = new Date();
    return allPromotions.filter((p) => {
      if (p.tier !== 'upcoming') return false;
      if (new Date(p.start_date) < now) return false;
      if (isBlocked(p.brand_name)) return false;
      if (p.store_id) {
        const store = mockStores.find((s) => s.id === p.store_id);
        if (store && isBlocked(store.name)) return false;
      }
      return true;
    });
  }, [allPromotions]);

  // ΓöÇΓöÇ Fulfillment filter ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const fulfillmentFiltered = useMemo(() => {
    if (fulfillment === 'online') {
      return upcomingPromotions.filter((p) => p.channel === 'online' || p.channel === 'both');
    }
    return upcomingPromotions.filter((p) => p.channel !== 'online');
  }, [upcomingPromotions, fulfillment]);

  // ΓöÇΓöÇ Store-filtered ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const storeFiltered = useMemo(() => {
    return fulfillmentFiltered.filter((p) => {
      if (selectedStoreIds.length === 0) return true;
      if (!p.store_id) return false;
      return selectedStoreIds.includes(p.store_id);
    });
  }, [fulfillmentFiltered, selectedStoreIds]);

  // ΓöÇΓöÇ Locality-filtered ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const localityFiltered = useMemo(() => {
    return storeFiltered.filter((p) => {
      if (selectedLocalities.length === 1 && selectedLocalities[0] === 'Pune') return true;
      if (!p.store_id) return selectedLocalities.length === 0;
      const store = mockStores.find((s) => s.id === p.store_id);
      if (!store || isBlocked(store.name)) return false;
      return selectedLocalities.some((loc) =>
        store.locality.toLowerCase().includes(loc.toLowerCase()),
      );
    });
  }, [storeFiltered, selectedLocalities]);

  // ΓöÇΓöÇ Intent-filtered ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const intentFiltered = useMemo(() => {
    if (!intentFilters.applied) return localityFiltered;
    return localityFiltered.filter((p) => {
      if (intentFilters.budget !== null && p.threshold > intentFilters.budget) return false;
      if (intentFilters.categories.length === 0 && intentFilters.clothingTypes.length === 0) return true;
      if (!p.store_id) return false;
      const store = mockStores.find((s) => s.id === p.store_id);
      if (!store) return false;
      const catMatch =
        intentFilters.categories.length === 0 ||
        intentFilters.categories.some((cat) =>
          store.tags.some((t) => t.toLowerCase().includes(cat.toLowerCase())),
        );
      const tagMatch =
        intentFilters.clothingTypes.length === 0 ||
        intentFilters.clothingTypes.some((ct) =>
          store.tags.some((t) => t.toLowerCase().includes(ct.toLowerCase())),
        );
      return catMatch || tagMatch;
    });
  }, [localityFiltered, intentFilters]);

  // ΓöÇΓöÇ Master tab filter ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const tabFiltered = useMemo(() => {
    if (masterTab === 'All') return intentFiltered;
    return intentFiltered.filter((p) => {
      if (!p.store_id) return false;
      const store = mockStores.find((s) => s.id === p.store_id);
      if (!store) return false;
      const lower = store.tags.map((t) => t.toLowerCase());
      return lower.some((t) => t.includes(masterTab.toLowerCase()));
    });
  }, [intentFiltered, masterTab]);

  // ΓöÇΓöÇ Subcategory filter ΓÇö multi-select, fuzzy match against store tags + promo data ΓöÇΓöÇ
  const subcategoryFiltered = useMemo(() => {
    if (activeSubcategories.length === 0) return tabFiltered;
    return tabFiltered.filter((p) => {
      if (!p.store_id) return false;
      const store = mockStores.find((s) => s.id === p.store_id);
      if (!store) return false;

      // Build a rich search text from store tags + promotion data
      const searchPool = [
        ...store.tags.map((t) => t.toLowerCase()),
        p.brand_name.toLowerCase(),
        p.title.toLowerCase(),
        p.description.toLowerCase(),
      ];

      // Check if ANY of the active subcategories matches anything in the search pool
      return activeSubcategories.some((subcat) => {
        const q = subcat.toLowerCase();
        return searchPool.some((text) => text.includes(q));
      });
    });
  }, [tabFiltered, activeSubcategories]);

  // ΓöÇΓöÇ Search filter ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const searchFiltered = useMemo(() => {
    if (!query) return subcategoryFiltered;
    return subcategoryFiltered.filter((p) => {
      const store = p.store_id ? mockStores.find((s) => s.id === p.store_id) : null;
      const fields = [p.title, p.description, p.brand_name];
      if (store && !isBlocked(store.name)) {
        fields.push(store.name, store.category, store.locality, ...store.tags);
      }
      return fields.join(' ').toLowerCase().includes(query);
    });
  }, [subcategoryFiltered, query]);

  // ΓöÇΓöÇ Aggregate into StoreOfferCards ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const storeCards = useMemo<StoreOfferCard[]>(() => {
    const storeMap = new Map<string, Promotion[]>();
    searchFiltered.forEach((p) => {
      const key = p.store_id || `online-${p.online_merchant_id}` || p.id;
      const existing = storeMap.get(key) || [];
      existing.push(p);
      storeMap.set(key, existing);
    });

    const cards: StoreOfferCard[] = [];
    storeMap.forEach((promos, key) => {
      const firstPromo = promos[0];
      const store = firstPromo.store_id ? mockStores.find((s) => s.id === firstPromo.store_id) : null;
      if (store && isBlocked(store.name)) return;

      const storeOffers = promos.filter(
        (p) => !p.bank_name && p.promotion_type !== 'Brand',
      );
      const brandOffers = promos.filter(
        (p) => p.promotion_type === 'Brand' && !p.bank_name,
      );

      const applicableBankOffers = UPCOMING_BANK_OFFERS.filter((bo) =>
        promos.some((p) => {
          const brand = p.brand_name;
          const normalizedBrand = brand.toLowerCase().replace(/\bmill\b/, 'retail');
          const normalizedApplicableOn = bo.applicableOn.toLowerCase();
          return (
            normalizedApplicableOn.includes(brand.toLowerCase()) ||
            normalizedApplicableOn.includes(normalizedBrand)
          );
        }),
      );

      const allBankOffers = [...applicableBankOffers];

      const storeTags = store?.tags || [];
      const clothingTypes = storeTags.filter(
        (t) =>
          !['clothing', 'pune-local', 'premium', 'luxury', 'sportswear', 'athleisure'].includes(t),
      );

      const searchedClothingTypes = intentFilters.applied
        ? intentFilters.clothingTypes
        : [];

      const mockBrands = MOCK_BRAND_OFFERS[store?.name || ''] || [];

      const brandsInStore = promos
        .map((p) => p.brand_name)
        .filter((b, i, arr) => arr.indexOf(b) === i);
      const brandsWithActiveOffers = [...storeOffers, ...brandOffers]
        .map((p) => p.brand_name)
        .filter((b, i, arr) => arr.indexOf(b) === i);
      const otherBrands = brandsInStore.filter(
        (b) => !brandsWithActiveOffers.includes(b),
      );

      cards.push({
        storeId: key,
        storeName: store?.name || firstPromo.brand_name,
        storeType: store?.type || 'standalone',
        locality: store?.locality || '',
        address: store?.address || '',
        mallName: store?.inMallDetails?.mallName,
        floorNumber: store?.inMallDetails?.floorNumber,
        channel: firstPromo.channel,
        clothingTypes,
        searchedClothingTypes,
        storeOffers,
        brandOffers,
        mockBrandOffers: mockBrands,
        bankOffers: allBankOffers,
        otherBrands,
      });
    });

    return cards;
  }, [searchFiltered, intentFilters]);

  // ΓöÇΓöÇ Horizontal filter applications ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const finalCards = useMemo(() => {
    let result = storeCards;

    if (microLocationFilters.length > 0) {
      result = result.filter((c) =>
        microLocationFilters.some((ml) => c.locality.toLowerCase().includes(ml.toLowerCase())),
      );
    }

    if (brandStoreFilters.length > 0) {
      result = result.filter((c) =>
        brandStoreFilters.some((bs) => c.storeName.toLowerCase().includes(bs.toLowerCase())),
      );
    }

    if (bankOfferFilters.length > 0) {
      result = result.filter((c) =>
        c.bankOffers.some((bo) =>
          bankOfferFilters.some((bf) => bo.bank.toLowerCase() === bf.toLowerCase()),
        ),
      );
    }

    return result;
  }, [storeCards, microLocationFilters, brandStoreFilters, bankOfferFilters]);

  // ΓöÇΓöÇ Derive filter option lists ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const allLocalities = useMemo(() => {
    const set = new Set<string>();
    mockStores.forEach((s) => {
      if (!isBlocked(s.name)) set.add(s.locality);
    });
    return [...set].sort();
  }, []);

  const allStoreBrands = useMemo(() => {
    const set = new Set<string>();
    mockStores.forEach((s) => {
      if (!isBlocked(s.name)) set.add(s.name);
    });
    return [...set].sort();
  }, []);

  // ΓöÇΓöÇ Wishlist / Reminder handlers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const getPromotionById = useCallback(
    (id: string) => allPromotions.find((p) => p.id === id) ?? null,
    [allPromotions],
  );

  const handleWishlistToggle = useCallback(
    (promoId: string) => {
      const promo = getPromotionById(promoId);
      if (!promo) return;
      if (wishlistedItems.some((w) => w.id === promoId)) {
        removeFromWishlist(promoId);
      } else {
        addToWishlist(promo);
      }
    },
    [wishlistedItems, addToWishlist, removeFromWishlist, getPromotionById],
  );

  const executeReminder = useCallback(
    (promo: Promotion) => {
      addReminder(promo);
    },
    [addReminder],
  );

  const handleReminderToggle = useCallback(
    (promoId: string) => {
      const promo = getPromotionById(promoId);
      if (!promo) return;
      if (activeReminders.some((r) => r.id === promoId)) {
        removeReminder(promoId);
        return;
      }
      if (!userPhone) {
        setPhoneInput('');
        setPendingReminderPromo(promo);
        setShowPhoneModal(true);
        return;
      }
      executeReminder(promo);
    },
    [getPromotionById, activeReminders, removeReminder, userPhone, executeReminder],
  );

  const handleSavePhone = useCallback(() => {
    const cleaned = phoneInput.replace(/[\s\-()]/g, '');
    if (/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
      setUserPhone(cleaned.startsWith('+91') ? cleaned : `+91${cleaned.slice(-10)}`);
      setShowPhoneModal(false);
      if (pendingReminderPromo) {
        executeReminder(pendingReminderPromo);
        setPendingReminderPromo(null);
      }
    }
  }, [phoneInput, setUserPhone, pendingReminderPromo, executeReminder]);

  const handleShare = useCallback(
    (storeName: string) => {
      triggerRegistration(() => {
        const url = `https://wa.me/?text=${encodeURIComponent(
          `≡ƒôà UPCOMING ΓÇö ${storeName}\n≡ƒ¢ì∩╕Å Check out the upcoming offers at ${storeName}!\n≡ƒæë Shared via Easy Shopping App`,
        )}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    },
    [triggerRegistration],
  );

  // ΓöÇΓöÇ My Cards toggle state ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const [myCardsOnly, setMyCardsOnly] = useState(false);

  // ΓöÇΓöÇ Active filter count ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const activeFilterCount =
    microLocationFilters.length + brandStoreFilters.length + bankOfferFilters.length + (myCardsOnly ? 1 : 0);

  // ΓöÇΓöÇ Brand Cards (for Brands view) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const filteredBrandCards = useMemo(() => {
    let result = MOCK_BRAND_CARDS;

    if (query) {
      result = result.filter((b) => {
        const searchText = [
          b.brandName,
          b.primaryOffer.title,
          b.primaryOffer.description,
          ...b.clothingTypes,
          ...b.offlineStores.map((s) => `${s.storeName} ${s.locality} ${s.microLocation} ${s.offerNote || ''}`),
          ...b.onlineStores.map((s) => `${s.platformName} ${s.offerTerms}`),
        ].join(' ').toLowerCase();
        return searchText.includes(query);
      });
    }

    // Location filter for Brands tab: only show brands with at least one offline store in selected localities
    if (microLocationFilters.length > 0) {
      result = result.filter((b) =>
        b.offlineStores.some((os) =>
          microLocationFilters.some((ml) => os.locality.toLowerCase().includes(ml.toLowerCase())),
        ),
      );
    }

    // Brand filter: filter brand cards by matching brand name (isolating entities like Jaihind Retail)
    if (brandStoreFilters.length > 0) {
      result = result.filter((b) =>
        brandStoreFilters.some((bs) => b.brandName.toLowerCase().includes(bs.toLowerCase())),
      );
    }

    if (bankOfferFilters.length > 0) {
      result = result.filter((b) =>
        b.bankOffers.some((bo) =>
          bankOfferFilters.some((bf) => bo.bank.toLowerCase() === bf.toLowerCase()),
        ),
      );
    }

    return result;
  }, [query, microLocationFilters, brandStoreFilters, bankOfferFilters]);

  // ΓöÇΓöÇ Bank Cards (for Banks view) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const filteredBankCards = useMemo(() => {
    let result = MOCK_BANK_CARDS;

    if (query) {
      result = result.filter((bk) => {
        const searchText = [
          bk.bankName,
          ...bk.offlineStores.map((s) => `${s.storeName} ${s.locality} ${s.cardType} ${s.offerDetails}`),
          ...bk.onlineStores.map((s) => `${s.platformName} ${s.cardType} ${s.offerDetails}`),
          ...bk.brands.map((b) => `${b.brandName} ${b.cardType} ${b.offerDetails}`),
        ].join(' ').toLowerCase();
        return searchText.includes(query);
      });
    }

    // Location filter for Banks tab: filter by offline store localities
    if (microLocationFilters.length > 0) {
      result = result.filter((bk) =>
        bk.offlineStores.some((os) =>
          microLocationFilters.some((ml) => os.locality.toLowerCase().includes(ml.toLowerCase())),
        ),
      );
    }

    // Brand filter: filter bank cards by checking nested brands array
    if (brandStoreFilters.length > 0) {
      result = result.filter((bk) =>
        bk.brands.some((b) =>
          brandStoreFilters.some((bs) => b.brandName.toLowerCase().includes(bs.toLowerCase())),
        ),
      );
    }

    // Bank filter: filter bank cards by bank name itself
    if (bankOfferFilters.length > 0) {
      result = result.filter((bk) =>
        bankOfferFilters.some((bf) => bk.bankName.toLowerCase() === bf.toLowerCase()),
      );
    }

    // My Cards filter: only show bank cards where user has a saved card
    if (myCardsOnly) {
      result = result.filter((bk) => {
        const allCardTypes = [
          ...bk.offlineStores.map((s) => s.cardType),
          ...bk.onlineStores.map((s) => s.cardType),
          ...bk.brands.map((b) => b.cardType),
        ];
        return allCardTypes.some((ct) => isUserCard(ct));
      });
    }

    return result;
  }, [query, microLocationFilters, brandStoreFilters, bankOfferFilters, myCardsOnly]);

  // ΓöÇΓöÇ Toggle a subcategory chip (multi-select) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
  const toggleSubcategory = useCallback((label: string) => {
    setActiveSubcategories((prev) =>
      prev.includes(label)
        ? prev.filter((x) => x !== label)
        : [...prev, label],
    );
  }, []);

  return (
    <div className="pb-8">
      {/* ΓöÇΓöÇ Page Header ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
      <div className="flex items-center gap-2 mb-3 mt-2">
        <Timer className="w-5 h-5 text-violet-600" />
        <h2 className="text-lg font-bold text-gray-900">Upcoming Sales</h2>
        <span className="text-xs text-violet-600 bg-violet-50 rounded-full px-2 py-0.5 font-semibold">
          {searchFiltered.length} upcoming
        </span>
      </div>
      <p className="text-xs text-gray-500 mb-3">
        ≡ƒ¢í∩╕Å Showing retail apparel brands only ┬╖ Industrial/manufacturing endpoints excluded
        {query && (
          <span className="ml-1 text-gray-600 font-medium">
            ┬╖ Results for "{searchQuery}" ({searchFiltered.length})
          </span>
        )}
      </p>

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* 1. Master Category Tabs (Men / Women / Kids / All)                  */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      <div className="flex gap-2 bg-gray-100 rounded-xl p-1 mb-3 w-fit">
        {MASTER_TABS.map((tab) => {
          const isDisabled =
            (tab.key === 'Men' && !globalHasMen) ||
            (tab.key === 'Women' && !globalHasWomen) ||
            (tab.key === 'Kids' && !globalHasKids);
          const isActive = masterTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              disabled={isDisabled}
              onClick={() => {
                setMasterTab(tab.key);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white text-violet-700 shadow-sm'
                  : isDisabled
                    ? 'text-gray-300 cursor-not-allowed bg-transparent'
                    : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* 2. Dynamic Subcategory Chips (multi-select, filtered by parent tab)  */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {masterTab !== 'All' && dynamicSubcategories.length > 0 && (
        <section className="mb-3 max-w-full">
          <div className="flex items-center gap-1">
            {/* Left Arrow */}
            <button
              type="button"
              onClick={() => scrollSubcategories('left')}
              className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-colors shadow-sm"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Scrollable Chips Container ΓÇö visible scrollbar */}
            <div
              ref={subcatScrollRef}
              className="flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 flex-1 min-w-0
                         [&::-webkit-scrollbar]:h-1.5
                         [&::-webkit-scrollbar-track]:bg-transparent
                         [&::-webkit-scrollbar-thumb]:bg-gray-300
                         [&::-webkit-scrollbar-thumb]:rounded-full
                         hover:[&::-webkit-scrollbar-thumb]:bg-gray-400"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}
            >
              {dynamicSubcategories.map((sc) => {
                const isActive = activeSubcategories.includes(sc.label);
                return (
                  <button
                    key={sc.id}
                    onClick={() => toggleSubcategory(sc.label)}
                    className={`snap-start shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold
                               transition-all focus:outline-none whitespace-nowrap ${
                                 isActive
                                   ? 'bg-violet-600 text-white shadow-sm'
                                   : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                               }`}
                    aria-label={`Filter ${sc.label}`}
                  >
                    <span className="text-sm">{sc.icon}</span>
                    {sc.label}
                    {isActive && <CheckSmall />}
                  </button>
                );
              })}
            </div>

            {/* Right Arrow */}
            <button
              type="button"
              onClick={() => scrollSubcategories('right')}
              className="shrink-0 w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-colors shadow-sm"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* 3. Row 1: View Controller (Offline / Online / Brands / Banks)        */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      <div className="mb-2">
        <div className="flex gap-0 bg-gray-100 rounded-xl p-1 w-fit">
          <button
            type="button"
            onClick={() => setFulfillment('offline')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'offline'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Offline Stores
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('online')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'online'
                ? 'bg-white text-violet-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Online Stores
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('brands')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'brands'
                ? 'bg-white text-fuchsia-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Brands
          </button>
          <button
            type="button"
            onClick={() => setFulfillment('banks')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              fulfillment === 'banks'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            Banks
          </button>
        </div>
      </div>

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* 4. Row 2: Filter Bar                                                 */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      <div className="flex items-center gap-2 mb-3 flex-wrap bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
        {isMobile && (
          <button
            type="button"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-700 hover:bg-violet-200 transition-colors relative lg:hidden"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-[10px] font-bold text-violet-900 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}

        {/* ΓöÇΓöÇ Location Filter: visible on Offline Stores & Brands, hidden on Online Stores ΓöÇΓöÇ */}
        {fulfillment !== 'online' && (
          <FilterPopover
            label="Location"
            icon={<MapPin className="w-3 h-3" />}
            options={allLocalities}
            selected={microLocationFilters}
            onToggle={(loc) => {
              if (microLocationFilters.includes(loc)) {
                setMicroLocationFilters(microLocationFilters.filter((l) => l !== loc));
              } else {
                setMicroLocationFilters([...microLocationFilters, loc]);
              }
            }}
            colorClass="bg-violet-600"
          />
        )}

        {/* ΓöÇΓöÇ Brand Filter: always visible ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
        <FilterPopover
          label="Brand"
          icon={<Store className="w-3 h-3" />}
          options={allStoreBrands}
          selected={brandStoreFilters}
          onToggle={(b) => {
            if (brandStoreFilters.includes(b)) {
              setBrandStoreFilters(brandStoreFilters.filter((x) => x !== b));
            } else {
              setBrandStoreFilters([...brandStoreFilters, b]);
            }
          }}
          colorClass="bg-violet-600"
        />

        {/* ΓöÇΓöÇ Bank Filter: always visible ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
        <FilterPopover
          label="Bank"
          icon={<Banknote className="w-3 h-3" />}
          options={BANK_FILTERS.map((bf) => bf.bank)}
          selected={bankOfferFilters}
          onToggle={(b) => {
            if (bankOfferFilters.includes(b)) {
              setBankOfferFilters(bankOfferFilters.filter((x) => x !== b));
            } else {
              setBankOfferFilters([...bankOfferFilters, b]);
            }
          }}
          colorClass="bg-violet-600"
        />

        {/* ΓöÇΓöÇ My Cards Toggle ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */}
        <button
          type="button"
          onClick={() => setMyCardsOnly(!myCardsOnly)}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap flex items-center gap-1 ${
            myCardsOnly
              ? 'bg-amber-500 text-white border-transparent'
              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
          }`}
        >
          <Star className="w-3 h-3" />
          My Cards Only
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setMicroLocationFilters([]);
              setBrandStoreFilters([]);
              setBankOfferFilters([]);
              setMyCardsOnly(false);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* Main Content: Full-width result cards                             */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {fulfillment === 'banks' ? (
        /* ΓöÇΓöÇ Banks View ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */
        <div>
          {filteredBankCards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Landmark className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-400 font-medium">
                No bank offers match your filters
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Try adjusting your search or check back soon
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredBankCards.map((bank) => (
                <div key={bank.bankId}>
                  <UpcomingBankCard bank={bank} />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : fulfillment === 'brands' ? (
        /* ΓöÇΓöÇ Brands View ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */
        <div>
          {filteredBrandCards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Sparkles className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-400 font-medium">
                No brand offers match your filters
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Try adjusting your search or check back soon
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredBrandCards.map((brand) => (
                <div key={brand.brandId}>
                  <UpcomingBrandCard brand={brand} />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ΓöÇΓöÇ Store Cards View (Offline / Online) ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ */
        <div>
          {finalCards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Timer className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-400 font-medium">
                No upcoming sales match your filters
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Try adjusting your filters or check back soon
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {finalCards.map((card) => (
                <div key={card.storeId}>
                  <StoreCard
                    card={card}
                    wishlisted={wishlistedItems.some(
                      (w) =>
                        card.storeOffers.some((so) => so.id === w.id) ||
                        card.brandOffers.some((bo) => bo.id === w.id),
                    )}
                    reminded={activeReminders.some(
                      (r) =>
                        card.storeOffers.some((so) => so.id === r.id) ||
                        card.brandOffers.some((bo) => bo.id === r.id),
                    )}
                    onWishlistToggle={() => {
                      const firstPromo =
                        card.storeOffers[0] || card.brandOffers[0];
                      if (firstPromo) handleWishlistToggle(firstPromo.id);
                    }}
                    onReminderToggle={() => {
                      const firstPromo =
                        card.storeOffers[0] || card.brandOffers[0];
                      if (firstPromo) handleReminderToggle(firstPromo.id);
                    }}
                    onShare={() => handleShare(card.storeName)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {/* Phone Modal ΓÇö first-time reminder setup                           */}
      {/* ΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉΓòÉ */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm mx-4 w-full">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-gray-900">Set Up Reminders</h3>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Enter your WhatsApp number to receive sale reminders and schedule notifications.
            </p>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm
                         focus:ring-2 focus:ring-amber-400 focus:border-transparent
                         outline-none transition-all mb-4"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowPhoneModal(false);
                  setPendingReminderPromo(null);
                }}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-gray-600
                           bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePhone}
                disabled={phoneInput.trim().length < 10}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold text-white
                           bg-gradient-to-r from-amber-500 to-orange-600
                           hover:from-amber-600 hover:to-orange-700
                           disabled:opacity-50 disabled:cursor-not-allowed
                           shadow-md transition-all"
              >
                Save & Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ΓöÇΓöÇ Small inline check icon for selected chips ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
function CheckSmall() {
  return (
    <svg className="w-3 h-3 ml-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
