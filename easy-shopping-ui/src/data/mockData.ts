// =============================================================================
// Easy Shopping Assistant — Canonical TypeScript Interfaces & Mock Data
// Based on TDD_Easy_Shopping_Bolt_Optimized.docx (Cache Schema Definitions)
// =============================================================================

// -----------------------------------------------------------------------------
// 1. Store
// -----------------------------------------------------------------------------

/** In-mall navigation details for stores located inside large malls */
export interface InMallDetails {
  isInsideMall: true;
  mallName: string;
  floorNumber: string;
  landmark: string;
  walkingDirections: string;
}

export interface Store {
  id: string;
  name: string;
  type: 'mall' | 'high-street' | 'standalone';
  locality: string;
  category: string; // Must include "Apparel & Clothing" for valid matches
  tags: string[]; // e.g., ["clothing", "menswear", "womenswear", "kids"]
  address: string;
  geo?: {
    lat: number;
    lng: number;
  };
  hours_status: 'verified' | 'unverified' | 'unknown';
  mall_id?: string;
  /** Detailed indoor navigation data — present only when isInsideMall is true */
  inMallDetails?: InMallDetails;
  verification_status: 'verified' | 'unverified' | 'pending';
  last_verified_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// 1a. Brand (for the "Brands" tab on PreferenceScreen)
// -----------------------------------------------------------------------------

export interface Brand {
  id: string;
  name: string;
  category: string; // e.g., "Apparel & Clothing"
  tags: string[];   // e.g., ["clothing", "menswear", "womenswear", "kids"]
}

export const ALL_BRANDS: Brand[] = [
  { id: 'brd-001', name: 'Biba', category: 'Apparel & Clothing', tags: ['womenswear', 'ethnic'] },
  { id: 'brd-002', name: 'W for Woman', category: 'Apparel & Clothing', tags: ['womenswear', 'ethnic', 'fusion'] },
  { id: 'brd-003', name: 'Global Desi', category: 'Apparel & Clothing', tags: ['womenswear', 'fusion', 'boho'] },
  { id: 'brd-004', name: 'Fabindia', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'ethnic', 'handloom'] },
  { id: 'brd-005', name: 'Anouk', category: 'Apparel & Clothing', tags: ['womenswear', 'ethnic'] },
  { id: 'brd-006', name: 'Aurelia', category: 'Apparel & Clothing', tags: ['womenswear', 'ethnic', 'fusion'] },
  { id: 'brd-007', name: 'Soch', category: 'Apparel & Clothing', tags: ['womenswear', 'ethnic', 'occasion-wear'] },
  { id: 'brd-008', name: 'W', category: 'Apparel & Clothing', tags: ['womenswear', 'western'] },
  { id: 'brd-009', name: 'AND', category: 'Apparel & Clothing', tags: ['womenswear', 'western', 'workwear'] },
  { id: 'brd-010', name: 'Vero Moda', category: 'Apparel & Clothing', tags: ['womenswear', 'western', 'casual'] },
  { id: 'brd-011', name: 'Only', category: 'Apparel & Clothing', tags: ['womenswear', 'western', 'trendy'] },
  { id: 'brd-012', name: 'Forever 21', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'western', 'fast-fashion'] },
  { id: 'brd-013', name: 'H&M', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'fast-fashion'] },
  { id: 'brd-014', name: 'Zara', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'premium'] },
  { id: 'brd-015', name: 'Uniqlo', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'basics'] },
  { id: 'brd-016', name: 'Marks & Spencer', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'premium'] },
  { id: 'brd-017', name: 'Westside', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'ethnic'] },
  { id: 'brd-018', name: 'Pantaloons', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'ethnic'] },
  { id: 'brd-019', name: 'Shoppers Stop', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'premium'] },
  { id: 'brd-020', name: 'Lifestyle', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'casual'] },
  { id: 'brd-021', name: 'Max', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'value'] },
  { id: 'brd-022', name: 'Trends', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'value'] },
  { id: 'brd-023', name: 'Reliance Trends', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'value'] },
  { id: 'brd-024', name: 'Zudio', category: 'Apparel & Clothing', tags: ['womenswear', 'menswear', 'kids', 'western', 'value'] },
  { id: 'brd-025', name: 'Louis Philippe', category: 'Apparel & Clothing', tags: ['menswear', 'formal', 'premium'] },
  { id: 'brd-026', name: 'Van Heusen', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'formal', 'workwear'] },
  { id: 'brd-027', name: 'Allen Solly', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'western', 'casual'] },
  { id: 'brd-028', name: 'Peter England', category: 'Apparel & Clothing', tags: ['menswear', 'formal', 'casual'] },
  { id: 'brd-029', name: 'Raymond', category: 'Apparel & Clothing', tags: ['menswear', 'formal', 'premium', 'suits'] },
  { id: 'brd-030', name: 'Arrow', category: 'Apparel & Clothing', tags: ['menswear', 'formal', 'workwear'] },
  { id: 'brd-031', name: 'Park Avenue', category: 'Apparel & Clothing', tags: ['menswear', 'formal', 'premium'] },
  { id: 'brd-032', name: 'Mufti', category: 'Apparel & Clothing', tags: ['menswear', 'casual', 'trendy'] },
  { id: 'brd-033', name: 'Being Human', category: 'Apparel & Clothing', tags: ['menswear', 'casual', 'casual'] },
  { id: 'brd-034', name: 'Flying Machine', category: 'Apparel & Clothing', tags: ['menswear', 'casual', 'denim'] },
  { id: 'brd-035', name: 'Levi\'s', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'denim', 'casual'] },
  { id: 'brd-036', name: 'Wrangler', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'denim', 'casual'] },
  { id: 'brd-037', name: 'Pepe Jeans', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'denim', 'casual'] },
  { id: 'brd-038', name: 'Lee', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'denim'] },
  { id: 'brd-039', name: 'Nike', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'kids', 'sportswear', 'athleisure'] },
  { id: 'brd-040', name: 'Adidas', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'kids', 'sportswear', 'athleisure'] },
  { id: 'brd-041', name: 'Puma', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'kids', 'sportswear', 'casual'] },
  { id: 'brd-042', name: 'Reebok', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'sportswear', 'athleisure'] },
  { id: 'brd-043', name: 'Skechers', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'kids', 'footwear', 'casual'] },
  { id: 'brd-044', name: 'Jockey', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'innerwear', 'loungewear'] },
  { id: 'brd-045', name: 'Hanes', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'innerwear', 'basics'] },
  { id: 'brd-046', name: 'Amante', category: 'Apparel & Clothing', tags: ['womenswear', 'lingerie', 'innerwear'] },
  { id: 'brd-047', name: 'Clovia', category: 'Apparel & Clothing', tags: ['womenswear', 'lingerie', 'innerwear'] },
  { id: 'brd-048', name: 'Zivame', category: 'Apparel & Clothing', tags: ['womenswear', 'lingerie', 'innerwear'] },
  { id: 'brd-049', name: 'Jaihind Retail', category: 'Apparel & Clothing', tags: ['menswear', 'womenswear', 'ethnic', 'western'] },
];

// -----------------------------------------------------------------------------
// 2. Mall
// -----------------------------------------------------------------------------
export interface Mall {
  mall_id: string;
  name: string;
  address: string;
  geo?: {
    lat: number;
    lng: number;
  };
  directory_status: 'current' | 'outdated' | 'unknown';
  entrances: string[];
  parking_notes?: string;
  last_verified_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// 3. Online Option (Merchant)
// -----------------------------------------------------------------------------
export interface OnlineOption {
  merchant_id: string;
  merchant_name: string;
  channel: 'marketplace' | 'd2c' | 'aggregator';
  url: string;
  base_price: number;
  shipping_known_flag: boolean;
  shipping_cost?: number;
  source: string;
  last_verified_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// 4. Promotion / Offer
// -----------------------------------------------------------------------------
export type OfferTier = 'upcoming' | 'current' | 'annual_sale';
export type OfferType =
  | 'instant_discount'
  | 'flat_discount'
  | 'cashback'
  | 'coupon'
  | 'reward_points'
  | 'emi'
  | 'member_price'
  | 'bundle';

export type PromotionType = 'Store' | 'Brand';

export interface Promotion {
  id: string;
  store_id: string | null;
  online_merchant_id: string | null;
  brand_name: string;
  tier: OfferTier;
  offer_type: OfferType;
  title: string;
  description: string;
  start_date: string; // ISO 8601 — strict date string for TTL filtering
  end_date: string; // ISO 8601 — mandatory for deterministic expiration sweep
  threshold: number; // Minimum order value (MOV)
  cap: number; // Maximum discount cap
  discount_percentage?: number;
  discount_flat?: number;
  coupon_code?: string;
  bank_name?: string;
  card_variant?: string;
  exclusions: string[];
  channel: 'online' | 'offline' | 'both';
  confidence_score: number; // 0.0 — 1.0
  source: string;
  last_verified_at: string; // ISO 8601
  promotion_type?: PromotionType;
}

// -----------------------------------------------------------------------------
// 5. Bank Rule (Tabular Payment Matrix)
// -----------------------------------------------------------------------------
export interface BankRule {
  id: string;
  bank_name: string; // e.g., "HDFC", "Axis", "SBI", "ICICI"
  card_variant: string; // e.g., "HDFC Millennia Credit", "SBI Elite Debit"
  card_type: 'credit' | 'debit';
  card_network: 'Visa' | 'Mastercard' | 'Rupay' | 'Amex';
  merchant_name: string;
  channel: 'online' | 'offline';
  platform_or_retailer: string; // e.g., "Myntra (Online)", "Lifestyle (Phoenix Mall, Pune)"
  offer_category: OfferTier;
  discount_type: 'percentage' | 'flat' | 'cashback' | 'reward_points';
  discount_value_description: string; // e.g., "10% Instant Discount (Max ₹1,500)"
  min_spend: number;
  discount_percentage?: number;
  max_cap: number;
  applicable_days?: string[]; // e.g., ["Saturday", "Sunday"] for weekend-only offers
  exclusions: string[];
  is_stackable: boolean;
  confidence_score: number; // 0.0 — 1.0
  last_verified_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// 6. Membership / Loyalty
// -----------------------------------------------------------------------------
export interface Membership {
  program_id: string;
  program_name: string;
  tier?: string;
  benefit_type: 'member_price' | 'free_shipping' | 'points' | 'priority_access' | 'birthday';
  verification_state: 'verified' | 'unverified' | 'pending';
  store_ids: string[];
}

// -----------------------------------------------------------------------------
// 7. Shopping Mission (Planner)
// -----------------------------------------------------------------------------
export interface ShoppingMission {
  mission_id: string;
  occasion: string;
  budget?: number;
  budget_mode: 'strict' | 'optional';
  target_date?: string; // ISO 8601 — open-ended if missing
  items: MissionItem[];
  shortlisted_store_ids: string[];
  shortlisted_offer_ids: string[];
  notes?: string;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

export interface MissionItem {
  item_id: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  estimated_cost?: number;
  assigned_store_id?: string;
}

// -----------------------------------------------------------------------------
// 8. Issue Ticket (Trust & Feedback)
// -----------------------------------------------------------------------------
export interface IssueTicket {
  ticket_id: string;
  entity_id: string;
  entity_type: 'store' | 'offer' | 'online_option' | 'mall';
  issue_type: 'offer_expired' | 'store_closed' | 'terms_incorrect' | 'broken_link' | 'outdated_info';
  note?: string;
  evidence_url?: string;
  status: 'open' | 'in_review' | 'resolved' | 'closed';
  created_at: string; // ISO 8601
}

// -----------------------------------------------------------------------------
// 9. User Wallet (Card Portfolio)
// -----------------------------------------------------------------------------
export interface UserCard {
  card_id: string;
  bank_name: string;
  card_variant: string;
  card_type: 'credit' | 'debit';
  card_network: 'Visa' | 'Mastercard' | 'Rupay' | 'Amex';
  last_four_digits?: string; // Masked — never store full PAN/CVV
}

// =============================================================================
// MOCK DATA — Verified vectors for Shoppers Stop, Jaihind, Lifestyle, Swamini
// Per TDD Section 4: Data Cache Schema Definitions
// =============================================================================

/**
 * Mock Stores (Pune, Apparel & Clothing focus)
 * Negative filtering: Only "Apparel & Clothing" category stores.
 * Jaihind Mill is excluded; Jaihind Retail is included.
 */
export const mockStores: Store[] = [
  {
    id: 'store-001',
    name: 'Shoppers Stop',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'accessories'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the North Atrium, opposite Starbucks',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Take the central escalator from the ground-level atrium up one level. Turn left at the top. Shoppers Stop is the anchor store on your right, spanning the entire north wing.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'store-002',
    name: 'Jaihind Retail',
    type: 'high-street',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'ethnic', 'pune-local'],
    address: 'Camp Area, MG Road, Pune 411001',
    geo: { lat: 18.5176, lng: 73.8766 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-03T09:30:00Z',
  },
  {
    id: 'store-003',
    name: 'Lifestyle',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'footwear'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5630, lng: 73.9201 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Lower Ground Floor (LG)',
      landmark: 'Near the South Atrium, next to the food court',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk past the central information desk and take the escalator going down. At the Lower Ground level, turn right toward the food court. Lifestyle is located just before the food court entrance, on your left.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:15:00Z',
  },
  {
    id: 'store-004',
    name: 'Swamini',
    type: 'standalone',
    locality: 'Laxmi Road',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'womenswear', 'ethnic', 'pune-local', 'sarees'],
    address: 'Laxmi Road, Pune 411002',
    geo: { lat: 18.5133, lng: 73.8542 },
    hours_status: 'unverified',
    verification_status: 'pending',
    last_verified_at: '2026-05-25T14:00:00Z',
  },
  {
    id: 'store-005',
    name: 'Westside',
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'home'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'First Floor (1F)',
      landmark: 'Near the main escalator, opposite the kids\' play zone',
      walkingDirections:
        'Enter via the Main Entrance. Take the central escalator to the First Floor. Westside is located directly ahead, opposite the children\'s play area on the right wing.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-02T11:00:00Z',
  },
  {
    id: 'store-006',
    name: "Levi's",
    type: 'standalone',
    locality: 'FC Road',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'denim', 'menswear', 'womenswear', 'casual'],
    address: 'FC Road, Pune 411004',
    geo: { lat: 18.5273, lng: 73.8417 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-03T15:00:00Z',
  },
  {
    id: 'store-007',
    name: 'Pallod',
    type: 'standalone',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'ethnic', 'womenswear', 'sarees', 'pune-local'],
    address: 'Camp Area, East Street, Pune 411001',
    geo: { lat: 18.5165, lng: 73.8778 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-02T13:00:00Z',
  },
  {
    id: 'store-008',
    name: 'Swamini Sarees',
    type: 'standalone',
    locality: 'Laxmi Road',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'womenswear', 'ethnic', 'sarees', 'pune-local'],
    address: 'Laxmi Road, Pune 411002',
    geo: { lat: 18.5133, lng: 73.8542 },
    hours_status: 'unverified',
    verification_status: 'pending',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'store-009',
    name: 'Calvin Klein',
    type: 'mall',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'denim', 'underwear'],
    address: 'Highstreet Mall, Baner, Pune 411045',
    geo: { lat: 18.5593, lng: 73.7915 },
    hours_status: 'verified',
    mall_id: 'mall-003',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Highstreet Mall, Baner',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the Baner Road entrance, next to Lacoste',
      walkingDirections:
        'Enter via the Main Entrance on Baner Road. Walk straight past the lobby. Calvin Klein is on the Ground Floor, on the left side of the main corridor, next to Lacoste.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T10:00:00Z',
  },
  {
    id: 'store-010',
    name: 'Tommy Hilfiger',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'casual'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near Central Atrium, next to Calvin Klein',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk toward the central atrium. Tommy Hilfiger is on the left side of the atrium on the Upper Ground level, just past the information desk.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-04T11:00:00Z',
  },
  {
    id: 'store-011',
    name: 'Nike',
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near West Gate entrance, opposite Puma',
      walkingDirections:
        'Enter via the West Gate from the parking area. Walk straight past the food court. Nike is located on the Ground Floor, directly ahead on the right side next to the sports zone.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T12:00:00Z',
  },
  {
    id: 'store-012',
    name: 'Adidas',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5630, lng: 73.9201 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the North Atrium, opposite Starbucks',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Take the central escalator up one level. Turn left and walk past the mobile accessory kiosks. Adidas is located on the North wing, opposite Starbucks.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-04T13:00:00Z',
  },
  {
    id: 'store-013',
    name: 'Puma',
    type: 'standalone',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Baner High Street, Baner, Pune 411045',
    geo: { lat: 18.5590, lng: 73.7910 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-03T14:00:00Z',
  },
  {
    id: 'store-014',
    name: 'American Eagle',
    type: 'mall',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'casual', 'denim', 'menswear', 'womenswear'],
    address: 'Camp Area, MG Road, Pune 411001',
    geo: { lat: 18.5176, lng: 73.8766 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    id: 'store-015',
    name: 'Mango',
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'womenswear', 'premium', 'casual', 'formal'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'First Floor (1F)',
      landmark: 'Near the South Wing escalators, next to the women\'s section',
      walkingDirections:
        'Enter via the Main Entrance. Take the escalator to the First Floor and head toward the South Wing. Mango is located near the women\'s fashion section, just past the accessory kiosks.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T15:00:00Z',
  },
  {
    id: 'store-016',
    name: 'Superdry',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'casual', 'premium', 'menswear', 'womenswear', 'jackets'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5628, lng: 73.9199 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the Central Atrium, opposite the food court entrance',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk toward the central atrium. Superdry is located on the Upper Ground level, on the left wing near the atrium, opposite the food court staircase.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-06T11:00:00Z',
  },
  {
    id: 'store-017',
    name: 'Lacoste',
    type: 'mall',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'polo', 'sportswear'],
    address: 'Highstreet Mall, Baner, Pune 411045',
    geo: { lat: 18.5593, lng: 73.7915 },
    hours_status: 'verified',
    mall_id: 'mall-003',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Highstreet Mall, Baner',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the Baner Road entrance, next to Calvin Klein',
      walkingDirections:
        'Enter via the Main Entrance on Baner Road. Walk straight past the lobby. Lacoste is on the Ground Floor, on the right side of the main corridor, next to Calvin Klein.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T09:00:00Z',
  },
  {
    id: 'store-018',
    name: 'Hugo Boss',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'luxury', 'menswear', 'womenswear', 'formal', 'premium'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5631, lng: 73.9202 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near Central Atrium, luxury wing',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk to the central atrium and turn right. Hugo Boss is located in the luxury wing on the Upper Ground level, next to the premium watch boutiques.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-04T10:30:00Z',
  },
  {
    id: 'store-019',
    name: 'Armani Exchange',
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'casual', 'luxury'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5526, lng: 73.9511 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'First Floor (1F)',
      landmark: 'Near the West Gate escalator, premium fashion zone',
      walkingDirections:
        'Enter via the West Gate. Take the escalator to the First Floor. Turn right and walk through the premium fashion zone. Armani Exchange is on the right side, near the luxury accessories corridor.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-06T09:00:00Z',
  },
  // ── Branch entries: Same brand, different locality ─────────────────────────
  // Each physical branch is a separate Store entry per TDD Section 3.2 requirement.
  // This enables city-level ("Pune") → show all branches; area-level (e.g. "Baner")
  // → dynamically filter to only branches within that locality.
  {
    id: 'store-020',
    name: 'Shoppers Stop',
    type: 'mall',
    locality: 'Shivaji Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'accessories'],
    address: 'Shivaji Nagar, Pune 411005',
    geo: { lat: 18.5300, lng: 73.8500 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'store-021',
    name: 'Shoppers Stop',
    type: 'high-street',
    locality: 'Hadapsar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'accessories'],
    address: 'Hadapsar, Pune 411028',
    geo: { lat: 18.5060, lng: 73.9400 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'store-022',
    name: 'Westside',
    type: 'mall',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'home'],
    address: 'Highstreet Mall, Baner, Pune 411045',
    geo: { lat: 18.5593, lng: 73.7915 },
    hours_status: 'verified',
    mall_id: 'mall-003',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Highstreet Mall, Baner',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the Baner Road entrance, opposite the food court',
      walkingDirections:
        'Enter via the Main Entrance on Baner Road. Walk past the lobby and turn right at the central atrium. Westside is located on the Ground Floor, toward the south end of the mall.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-02T11:00:00Z',
  },
  {
    id: 'store-023',
    name: 'Westside',
    type: 'standalone',
    locality: 'Pimpri',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'home'],
    address: 'Pimpri, Pune 411018',
    geo: { lat: 18.6220, lng: 73.8040 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-02T11:00:00Z',
  },
  {
    id: 'store-024',
    name: 'Westside',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'home'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'First Floor (1F)',
      landmark: "Near the South Atrium, next to the kids' zone",
      walkingDirections:
        "Enter via the Main Entrance on Nagar Road. Take the escalator to the First Floor. Turn right at the top and walk toward the South Atrium. Westside is located next to the kids' zone.",
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-02T11:00:00Z',
  },
  {
    id: 'store-025',
    name: 'Lifestyle',
    type: 'high-street',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'footwear'],
    address: 'Camp Area, MG Road, Pune 411001',
    geo: { lat: 18.5176, lng: 73.8766 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:15:00Z',
  },
  {
    id: 'store-026',
    name: 'Lifestyle',
    type: 'mall',
    locality: 'Hinjewadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'kids', 'footwear'],
    address: 'Xion Mall, Hinjewadi, Pune 411057',
    geo: { lat: 18.5880, lng: 73.7350 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-01T10:15:00Z',
  },
  {
    id: 'store-027',
    name: 'Nike',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the North Atrium, opposite the sports section',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk toward the North Atrium. Nike is located on the Upper Ground level, opposite the sports section.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T12:00:00Z',
  },
  {
    id: 'store-028',
    name: 'Nike',
    type: 'standalone',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Baner High Street, Baner, Pune 411045',
    geo: { lat: 18.5590, lng: 73.7910 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-05T12:00:00Z',
  },
  {
    id: 'store-029',
    name: 'Adidas',
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the Main Entrance, opposite the food court',
      walkingDirections:
        'Enter via the Main Entrance. Walk past the lobby. Adidas is located on the Ground Floor, opposite the food court on the right wing.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-04T13:00:00Z',
  },
  {
    id: 'store-030',
    name: 'Adidas',
    type: 'standalone',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Baner High Street, Baner, Pune 411045',
    geo: { lat: 18.5590, lng: 73.7910 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-04T13:00:00Z',
  },
  {
    id: 'store-031',
    name: 'Puma',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Lower Ground Floor (LG)',
      landmark: 'Near the South Atrium, next to the food court entrance',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Take the escalator down to Lower Ground. Turn right toward the South Atrium. Puma is located next to the food court entrance.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-03T14:00:00Z',
  },
  {
    id: 'store-032',
    name: 'Puma',
    type: 'high-street',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'sportswear', 'footwear', 'menswear', 'womenswear', 'athleisure'],
    address: 'Camp Area, MG Road, Pune 411001',
    geo: { lat: 18.5176, lng: 73.8766 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-03T14:00:00Z',
  },
  {
    id: 'store-033',
    name: "Levi's",
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'denim', 'menswear', 'womenswear', 'casual'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the Central Atrium, denim zone',
      walkingDirections:
        "Enter via the Main Entrance on Nagar Road. Walk toward the Central Atrium. Levi's is on the Upper Ground level in the denim zone.",
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-03T15:00:00Z',
  },
  {
    id: 'store-034',
    name: "Levi's",
    type: 'mall',
    locality: 'Kharadi',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'denim', 'menswear', 'womenswear', 'casual'],
    address: 'Amanora Mall, Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    hours_status: 'verified',
    mall_id: 'mall-002',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Amanora Mall, Kharadi',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the West Gate entrance, casual wear zone',
      walkingDirections:
        "Enter via the West Gate. Walk straight past the electronics section. Levi's is on the Ground Floor in the casual wear zone.",
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-03T15:00:00Z',
  },
  {
    id: 'store-035',
    name: 'Calvin Klein',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'denim', 'underwear'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the Central Atrium, luxury wing',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk to the Central Atrium. Calvin Klein is located on the Upper Ground level in the luxury wing, next to the premium boutiques.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T10:00:00Z',
  },
  {
    id: 'store-036',
    name: 'Tommy Hilfiger',
    type: 'mall',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'premium', 'menswear', 'womenswear', 'casual'],
    address: 'Highstreet Mall, Baner, Pune 411045',
    geo: { lat: 18.5593, lng: 73.7915 },
    hours_status: 'verified',
    mall_id: 'mall-003',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Highstreet Mall, Baner',
      floorNumber: 'Ground Floor (G)',
      landmark: 'Near the Baner Road entrance, opposite the food court',
      walkingDirections:
        'Enter via the Main Entrance on Baner Road. Walk past the lobby. Tommy Hilfiger is on the Ground Floor, opposite the food court.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-04T11:00:00Z',
  },
  {
    id: 'store-037',
    name: 'Mango',
    type: 'mall',
    locality: 'Viman Nagar',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'womenswear', 'premium', 'casual', 'formal'],
    address: 'Phoenix Marketcity, Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    hours_status: 'verified',
    mall_id: 'mall-001',
    inMallDetails: {
      isInsideMall: true,
      mallName: 'Phoenix Marketcity, Viman Nagar',
      floorNumber: 'Upper Ground Floor (UG)',
      landmark: 'Near the South Atrium, womenswear zone',
      walkingDirections:
        'Enter via the Main Entrance on Nagar Road. Walk to the South Atrium on Upper Ground level. Mango is located in the womenswear zone.',
    },
    verification_status: 'verified',
    last_verified_at: '2026-06-05T15:00:00Z',
  },
  {
    id: 'store-038',
    name: 'Mango',
    type: 'standalone',
    locality: 'Baner',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'womenswear', 'premium', 'casual', 'formal'],
    address: 'Baner High Street, Baner, Pune 411045',
    geo: { lat: 18.5590, lng: 73.7910 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-05T15:00:00Z',
  },
  {
    id: 'store-039',
    name: 'Jaihind Retail',
    type: 'high-street',
    locality: 'Kothrud',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'ethnic', 'pune-local'],
    address: 'Karve Road, Near Kothrud Stand, Pune 411038',
    geo: { lat: 18.5074, lng: 73.8078 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-10T09:00:00Z',
  },
  {
    id: 'store-040',
    name: 'Westside',
    type: 'standalone',
    locality: 'Camp',
    category: 'Apparel & Clothing',
    tags: ['clothing', 'menswear', 'womenswear', 'home'],
    address: 'Moledina Road, Camp, Pune 411001',
    geo: { lat: 18.5165, lng: 73.8778 },
    hours_status: 'verified',
    verification_status: 'verified',
    last_verified_at: '2026-06-08T11:00:00Z',
  },
  // Jaihind Mill is intentionally NOT included — category would be "Manufacturing"
  // This demonstrates the negative filtering rule from TDD 3.2
];

/**
 * Mock Malls
 */
export const mockMalls: Mall[] = [
  {
    mall_id: 'mall-001',
    name: 'Phoenix Marketcity',
    address: 'Viman Nagar, Pune 411014',
    geo: { lat: 18.5626, lng: 73.9197 },
    directory_status: 'current',
    entrances: ['Main Entrance - Nagar Road', 'Basement Parking Entry'],
    parking_notes: 'Paid parking available, ₹50 for first 2 hours',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    mall_id: 'mall-002',
    name: 'Amanora Mall',
    address: 'Kharadi, Pune 411014',
    geo: { lat: 18.5525, lng: 73.9510 },
    directory_status: 'current',
    entrances: ['Main Entrance', 'West Gate'],
    parking_notes: 'Free parking for first 3 hours',
    last_verified_at: '2026-06-02T11:00:00Z',
  },
  {
    mall_id: 'mall-003',
    name: 'Highstreet Mall',
    address: 'Baner, Pune 411045',
    geo: { lat: 18.5593, lng: 73.7915 },
    directory_status: 'current',
    entrances: ['Main Entrance - Baner Road', 'Side Entrance'],
    parking_notes: 'Paid parking, ₹30 for first 2 hours',
    last_verified_at: '2026-06-05T09:00:00Z',
  },
];

/**
 * Mock Promotions (Offers)
 * Deterministic TTL filtering: only offers with end_date >= today survive the sweep.
 */
export const mockPromotions: Promotion[] = [
  {
    id: 'promo-001',
    store_id: 'store-001',
    online_merchant_id: null,
    brand_name: 'Shoppers Stop',
    tier: 'current',
    offer_type: 'instant_discount',
    title: 'Flat 15% off on apparel',
    description: '15% instant discount on all apparel items above ₹3,000',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 3000,
    cap: 1500,
    discount_percentage: 15,
    coupon_code: 'SHOP15',
    exclusions: ['Clearance items', 'Gift cards'],
    channel: 'offline',
    confidence_score: 0.95,
    source: 'store_official',
    last_verified_at: '2026-06-01T10:00:00Z',
  },
  {
    id: 'promo-002',
    store_id: 'store-001',
    online_merchant_id: null,
    brand_name: 'Shoppers Stop',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Weekend Sale — Up to 40% off',
    description: 'Weekend-exclusive sale with up to 40% off on select brands',
    start_date: '2026-06-13T00:00:00Z',
    end_date: '2026-06-15T23:59:59Z',
    threshold: 2000,
    cap: 4000,
    discount_percentage: 40,
    exclusions: ['Luxury watches', 'Perfumes'],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-06-05T08:00:00Z',
  },
  {
    id: 'promo-003',
    store_id: 'store-002',
    online_merchant_id: null,
    brand_name: 'Jaihind Retail',
    tier: 'current',
    offer_type: 'flat_discount',
    title: '₹500 off on ₹2,500+',
    description: 'Flat ₹500 discount on minimum purchase of ₹2,500',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-07-15T23:59:59Z',
    threshold: 2500,
    cap: 500,
    discount_flat: 500,
    exclusions: ['Already discounted items'],
    channel: 'offline',
    confidence_score: 0.88,
    source: 'in_store_verified',
    last_verified_at: '2026-06-03T09:30:00Z',
  },
  {
    id: 'promo-004',
    store_id: 'store-003',
    online_merchant_id: null,
    brand_name: 'Lifestyle',
    tier: 'current',
    offer_type: 'cashback',
    title: '5% Cashback on Axis Bank Cards',
    description: '5% cashback on Axis Bank credit/debit POS swipes at Lifestyle',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 3000,
    cap: 1000,
    discount_percentage: 5,
    bank_name: 'Axis',
    card_variant: 'Axis Flipkart Visa',
    exclusions: ['Gift vouchers'],
    channel: 'offline',
    confidence_score: 0.92,
    source: 'bank_official',
    last_verified_at: '2026-06-01T11:00:00Z',
  },
  {
    id: 'promo-005',
    store_id: 'store-003',
    online_merchant_id: 'onl-001',
    brand_name: 'Lifestyle',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '10% off on Online Orders (HDFC)',
    description: '10% instant discount on HDFC cards for Lifestyle online purchases',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 2500,
    cap: 1500,
    discount_percentage: 10,
    bank_name: 'HDFC',
    card_variant: 'HDFC Millennia Credit',
    exclusions: ['Electronics', 'Home furniture'],
    channel: 'online',
    confidence_score: 0.93,
    source: 'bank_official',
    last_verified_at: '2026-06-01T11:00:00Z',
  },
  {
    id: 'promo-006',
    store_id: 'store-004',
    online_merchant_id: null,
    brand_name: 'Swamini',
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: 'Annual Pooja Collection Sale',
    description: 'Special discounts on pooja-appropriate ethnic wear during festive season',
    start_date: '2026-09-01T00:00:00Z',
    end_date: '2026-10-31T23:59:59Z',
    threshold: 1000,
    cap: 2000,
    discount_percentage: 20,
    exclusions: ['Custom tailoring'],
    channel: 'offline',
    confidence_score: 0.80,
    source: 'store_announcement',
    last_verified_at: '2026-05-25T14:00:00Z',
  },
  {
    id: 'promo-007',
    store_id: 'store-005',
    online_merchant_id: null,
    brand_name: 'Westside',
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: 'Weekend Flat ₹500 off on ₹3,000+',
    description: 'SBI Debit Card weekend offer — Flat ₹500 off on minimum ₹3,000 spend',
    start_date: '2026-06-14T00:00:00Z',
    end_date: '2026-06-15T23:59:59Z',
    threshold: 3000,
    cap: 500,
    discount_flat: 500,
    bank_name: 'SBI',
    card_variant: 'SBI Elite Debit',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.91,
    source: 'bank_official',
    last_verified_at: '2026-06-06T09:00:00Z',
  },
  {
    id: 'promo-008',
    store_id: 'store-002',
    online_merchant_id: null,
    brand_name: 'Jaihind Retail',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Monsoon Sale — 25% off store-wide',
    description: 'Upcoming monsoon season sale with portal-wide discounts at Jaihind',
    start_date: '2026-07-01T00:00:00Z',
    end_date: '2026-07-15T23:59:59Z',
    threshold: 1500,
    cap: 3000,
    discount_percentage: 25,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.85,
    source: 'store_announcement',
    last_verified_at: '2026-06-04T10:00:00Z',
  },
  // Expired offer — will be swept by deterministic TTL filter
  {
    id: 'promo-009',
    store_id: 'store-001',
    online_merchant_id: null,
    brand_name: 'Shoppers Stop',
    tier: 'current',
    offer_type: 'instant_discount',
    title: 'Summer Sale — 30% off (EXPIRED)',
    description: 'Summer clearance sale — now expired',
    start_date: '2026-05-01T00:00:00Z',
    end_date: '2026-05-31T23:59:59Z', // Already expired
    threshold: 2000,
    cap: 2000,
    discount_percentage: 30,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-05-01T10:00:00Z',
  },
  // --- New Brand Promotions ---
  {
    id: 'promo-010',
    store_id: 'store-009',
    online_merchant_id: null,
    brand_name: 'Calvin Klein',
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: 'CK Summer Launch — Flat ₹1,500 off',
    description: 'Exclusive preview of summer collection, flat ₹1,500 off on ₹5,000+',
    start_date: '2026-06-15T00:00:00Z',
    end_date: '2026-06-22T23:59:59Z',
    threshold: 5000,
    cap: 1500,
    discount_flat: 1500,
    exclusions: ['Fragrances'],
    channel: 'offline',
    confidence_score: 0.92,
    source: 'store_official',
    last_verified_at: '2026-06-05T10:00:00Z',
  },
  {
    id: 'promo-011',
    store_id: 'store-009',
    online_merchant_id: null,
    brand_name: 'Calvin Klein',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '15% Off Denim & Underwear',
    description: '15% instant discount on all denim and underwear collections',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 3000,
    cap: 2000,
    discount_percentage: 15,
    exclusions: ['Premium Line'],
    channel: 'offline',
    confidence_score: 0.94,
    source: 'store_official',
    last_verified_at: '2026-06-05T10:30:00Z',
  },
  {
    id: 'promo-012',
    store_id: 'store-009',
    online_merchant_id: null,
    brand_name: 'Calvin Klein',
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: 'CK Annual Clearance — Up to 50% off',
    description: 'Annual clearance sale on previous season collections',
    start_date: '2026-12-26T00:00:00Z',
    end_date: '2027-01-15T23:59:59Z',
    threshold: 3000,
    cap: 5000,
    discount_percentage: 50,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.88,
    source: 'store_announcement',
    last_verified_at: '2026-06-05T11:00:00Z',
  },
  {
    id: 'promo-013',
    store_id: 'store-010',
    online_merchant_id: null,
    brand_name: 'Tommy Hilfiger',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Tommy Pre-Season Launch — 20% off',
    description: 'Early access to new season collection with 20% discount',
    start_date: '2026-06-12T00:00:00Z',
    end_date: '2026-06-19T23:59:59Z',
    threshold: 4000,
    cap: 2500,
    discount_percentage: 20,
    exclusions: ['Accessories'],
    channel: 'offline',
    confidence_score: 0.91,
    source: 'store_official',
    last_verified_at: '2026-06-06T09:00:00Z',
  },
  {
    id: 'promo-014',
    store_id: 'store-010',
    online_merchant_id: null,
    brand_name: 'Tommy Hilfiger',
    tier: 'current',
    offer_type: 'flat_discount',
    title: 'Flat ₹1,000 off on ₹4,000+',
    description: 'Store-wide flat discount on minimum purchase of ₹4,000',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 4000,
    cap: 1000,
    discount_flat: 1000,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.93,
    source: 'store_official',
    last_verified_at: '2026-06-04T11:00:00Z',
  },
  {
    id: 'promo-015',
    store_id: 'store-011',
    online_merchant_id: null,
    brand_name: 'Nike',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Nike Air Max Launch — 25% off',
    description: 'New Air Max collection launch with exclusive 25% discount',
    start_date: '2026-06-11T00:00:00Z',
    end_date: '2026-06-18T23:59:59Z',
    threshold: 5000,
    cap: 3000,
    discount_percentage: 25,
    exclusions: ['Limited editions'],
    channel: 'offline',
    confidence_score: 0.95,
    source: 'store_official',
    last_verified_at: '2026-06-05T12:00:00Z',
  },
  {
    id: 'promo-016',
    store_id: 'store-011',
    online_merchant_id: null,
    brand_name: 'Nike',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '10% Off All Footwear',
    description: '10% instant discount on all footwear above ₹5,000',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 5000,
    cap: 2000,
    discount_percentage: 10,
    bank_name: 'ICICI',
    card_variant: 'ICICI Amazon Pay Credit',
    exclusions: ['Gift cards'],
    channel: 'offline',
    confidence_score: 0.92,
    source: 'bank_official',
    last_verified_at: '2026-06-05T12:30:00Z',
  },
  {
    id: 'promo-017',
    store_id: 'store-011',
    online_merchant_id: null,
    brand_name: 'Nike',
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: 'Nike Annual Sport Fest — Up to 60% off',
    description: 'Massive annual sports festival with up to 60% discounts',
    start_date: '2026-11-01T00:00:00Z',
    end_date: '2026-11-30T23:59:59Z',
    threshold: 3000,
    cap: 6000,
    discount_percentage: 60,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.87,
    source: 'store_announcement',
    last_verified_at: '2026-06-05T13:00:00Z',
  },
  {
    id: 'promo-018',
    store_id: 'store-012',
    online_merchant_id: null,
    brand_name: 'Adidas',
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: 'Adidas Originals Drop — Flat ₹2,000 off',
    description: 'New Originals collection exclusive preview, flat ₹2,000 off on ₹6,000+',
    start_date: '2026-06-14T00:00:00Z',
    end_date: '2026-06-21T23:59:59Z',
    threshold: 6000,
    cap: 2000,
    discount_flat: 2000,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.93,
    source: 'store_official',
    last_verified_at: '2026-06-06T08:00:00Z',
  },
  {
    id: 'promo-019',
    store_id: 'store-012',
    online_merchant_id: null,
    brand_name: 'Adidas',
    tier: 'current',
    offer_type: 'cashback',
    title: '5% Cashback on SBI Cards',
    description: '5% cashback on SBI credit/debit cards at Adidas offline stores',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 4000,
    cap: 1500,
    discount_percentage: 5,
    bank_name: 'SBI',
    card_variant: 'SBI Elite Debit',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.91,
    source: 'bank_official',
    last_verified_at: '2026-06-04T13:00:00Z',
  },
  {
    id: 'promo-020',
    store_id: 'store-013',
    online_merchant_id: null,
    brand_name: 'Puma',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Puma x RCB Collection — 30% off',
    description: 'Exclusive RCB collaboration collection launch with 30% discount',
    start_date: '2026-06-13T00:00:00Z',
    end_date: '2026-06-20T23:59:59Z',
    threshold: 3500,
    cap: 3000,
    discount_percentage: 30,
    exclusions: ['Stadium jerseys'],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    id: 'promo-021',
    store_id: 'store-013',
    online_merchant_id: null,
    brand_name: 'Puma',
    tier: 'current',
    offer_type: 'flat_discount',
    title: 'Flat ₹800 off on ₹3,500+',
    description: 'Store-wide flat discount on minimum purchase of ₹3,500',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 3500,
    cap: 800,
    discount_flat: 800,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.92,
    source: 'store_official',
    last_verified_at: '2026-06-03T14:00:00Z',
  },
  {
    id: 'promo-022',
    store_id: 'store-014',
    online_merchant_id: null,
    brand_name: 'American Eagle',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'AE Summer Denim Fest — 25% off',
    description: 'New summer denim collection launch with 25% discount',
    start_date: '2026-06-10T00:00:00Z',
    end_date: '2026-06-17T23:59:59Z',
    threshold: 2500,
    cap: 2000,
    discount_percentage: 25,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.89,
    source: 'store_official',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    id: 'promo-023',
    store_id: 'store-014',
    online_merchant_id: null,
    brand_name: 'American Eagle',
    tier: 'current',
    offer_type: 'instant_discount',
    title: 'Buy 2 Get 20% Off',
    description: 'Buy any 2 items and get 20% off on total bill',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 2000,
    cap: 1500,
    discount_percentage: 20,
    exclusions: ['Sale items'],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-06-06T10:30:00Z',
  },
  {
    id: 'promo-024',
    store_id: 'store-015',
    online_merchant_id: null,
    brand_name: 'Mango',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Mango Summer Edit — Flat 20% off',
    description: 'Summer edit collection preview with flat 20% discount on all items',
    start_date: '2026-06-16T00:00:00Z',
    end_date: '2026-06-23T23:59:59Z',
    threshold: 3500,
    cap: 2500,
    discount_percentage: 20,
    exclusions: ['New Arrivals'],
    channel: 'offline',
    confidence_score: 0.88,
    source: 'store_official',
    last_verified_at: '2026-06-05T15:00:00Z',
  },
  {
    id: 'promo-025',
    store_id: 'store-015',
    online_merchant_id: null,
    brand_name: 'Mango',
    tier: 'current',
    offer_type: 'flat_discount',
    title: 'Flat ₹1,200 off on ₹4,000+',
    description: 'Store-wide flat discount on minimum purchase of ₹4,000',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 4000,
    cap: 1200,
    discount_flat: 1200,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.91,
    source: 'store_official',
    last_verified_at: '2026-06-05T15:30:00Z',
  },
  {
    id: 'promo-026',
    store_id: 'store-016',
    online_merchant_id: null,
    brand_name: 'Superdry',
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: 'Superdry Summer Drop — Flat ₹2,000 off',
    description: 'Limited summer drop collection, flat ₹2,000 off on ₹6,000+',
    start_date: '2026-06-18T00:00:00Z',
    end_date: '2026-06-25T23:59:59Z',
    threshold: 6000,
    cap: 2000,
    discount_flat: 2000,
    exclusions: ['Leather jackets'],
    channel: 'offline',
    confidence_score: 0.87,
    source: 'store_official',
    last_verified_at: '2026-06-06T11:00:00Z',
  },
  {
    id: 'promo-027',
    store_id: 'store-016',
    online_merchant_id: null,
    brand_name: 'Superdry',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '15% Off Premium Jackets & Hoodies',
    description: '15% instant discount on all premium jackets and hoodies',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 5000,
    cap: 2000,
    discount_percentage: 15,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-06-06T11:30:00Z',
  },
  {
    id: 'promo-028',
    store_id: 'store-017',
    online_merchant_id: null,
    brand_name: 'Lacoste',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Lacoste Polo Launch — 20% off',
    description: 'New season polo collection exclusive early access — 20% off',
    start_date: '2026-06-20T00:00:00Z',
    end_date: '2026-06-27T23:59:59Z',
    threshold: 5000,
    cap: 3000,
    discount_percentage: 20,
    exclusions: ['Limited editions'],
    channel: 'offline',
    confidence_score: 0.89,
    source: 'store_official',
    last_verified_at: '2026-06-05T09:00:00Z',
  },
  {
    id: 'promo-029',
    store_id: 'store-017',
    online_merchant_id: null,
    brand_name: 'Lacoste',
    tier: 'current',
    offer_type: 'flat_discount',
    title: 'Flat ₹1,500 off on ₹5,000+',
    description: 'Store-wide flat discount on minimum purchase of ₹5,000',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 5000,
    cap: 1500,
    discount_flat: 1500,
    bank_name: 'HDFC',
    card_variant: 'HDFC Millennia Credit',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.94,
    source: 'bank_official',
    last_verified_at: '2026-06-05T09:30:00Z',
  },
  {
    id: 'promo-030',
    store_id: 'store-017',
    online_merchant_id: null,
    brand_name: 'Lacoste',
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: 'Lacoste End of Season Sale — Up to 40% off',
    description: 'End of season mega sale with up to 40% discounts on all collections',
    start_date: '2027-01-05T00:00:00Z',
    end_date: '2027-01-20T23:59:59Z',
    threshold: 4000,
    cap: 4000,
    discount_percentage: 40,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.86,
    source: 'store_announcement',
    last_verified_at: '2026-06-05T10:00:00Z',
  },
  {
    id: 'promo-031',
    store_id: 'store-018',
    online_merchant_id: null,
    brand_name: 'Hugo Boss',
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: 'Hugo Boss Summer Formal — Flat ₹3,000 off',
    description: 'Premium summer formal collection preview, flat ₹3,000 off on ₹10,000+',
    start_date: '2026-06-22T00:00:00Z',
    end_date: '2026-06-29T23:59:59Z',
    threshold: 10000,
    cap: 3000,
    discount_flat: 3000,
    exclusions: ['Accessories'],
    channel: 'offline',
    confidence_score: 0.91,
    source: 'store_official',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    id: 'promo-032',
    store_id: 'store-018',
    online_merchant_id: null,
    brand_name: 'Hugo Boss',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '10% Off Premium Suits',
    description: '10% instant discount on all premium suits and blazers',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 8000,
    cap: 5000,
    discount_percentage: 10,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.93,
    source: 'store_official',
    last_verified_at: '2026-06-04T10:30:00Z',
  },
  {
    id: 'promo-033',
    store_id: 'store-019',
    online_merchant_id: null,
    brand_name: 'Armani Exchange',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'AX Summer Capsule — 25% off',
    description: 'Exclusive summer capsule collection launch with 25% discount',
    start_date: '2026-06-17T00:00:00Z',
    end_date: '2026-06-24T23:59:59Z',
    threshold: 5000,
    cap: 3500,
    discount_percentage: 25,
    exclusions: ['Watches'],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_official',
    last_verified_at: '2026-06-06T09:00:00Z',
  },
  {
    id: 'promo-034',
    store_id: 'store-019',
    online_merchant_id: null,
    brand_name: 'Armani Exchange',
    tier: 'current',
    offer_type: 'instant_discount',
    title: '15% Off on Axis Cards',
    description: '15% instant discount on Axis Bank credit cards at Armani Exchange',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 5000,
    cap: 2500,
    discount_percentage: 15,
    bank_name: 'Axis',
    card_variant: 'Axis Flipkart Visa',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.92,
    source: 'bank_official',
    last_verified_at: '2026-06-06T09:30:00Z',
  },
  {
    id: 'promo-035',
    store_id: 'store-019',
    online_merchant_id: null,
    brand_name: 'Armani Exchange',
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: 'AX Annual Luxury Sale — Up to 50% off',
    description: 'Annual luxury clearance sale with up to 50% on collections',
    start_date: '2026-12-26T00:00:00Z',
    end_date: '2027-01-15T23:59:59Z',
    threshold: 4000,
    cap: 8000,
    discount_percentage: 50,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.85,
    source: 'store_announcement',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    id: 'promo-036',
    store_id: 'store-006',
    online_merchant_id: null,
    brand_name: "Levi's",
    tier: 'upcoming',
    offer_type: 'flat_discount',
    title: "Levi's 501 Day — Flat ₹1,000 off",
    description: '501 Day special celebration, flat ₹1,000 off on all 501 jeans',
    start_date: '2026-06-12T00:00:00Z',
    end_date: '2026-06-15T23:59:59Z',
    threshold: 3000,
    cap: 1000,
    discount_flat: 1000,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.93,
    source: 'store_official',
    last_verified_at: '2026-06-06T12:00:00Z',
  },
  {
    id: 'promo-037',
    store_id: 'store-006',
    online_merchant_id: 'onl-003',
    brand_name: "Levi's",
    tier: 'current',
    offer_type: 'reward_points',
    title: '2x Reward Points on Levi\'s Online',
    description: 'Double reward points on all Levi\'s D2C online purchases',
    start_date: '2026-06-01T00:00:00Z',
    end_date: '2026-06-30T23:59:59Z',
    threshold: 2000,
    cap: 500,
    bank_name: 'ICICI',
    card_variant: 'ICICI Amazon Pay Credit',
    exclusions: ['Sale items'],
    channel: 'online',
    confidence_score: 0.90,
    source: 'bank_official',
    last_verified_at: '2026-06-06T12:30:00Z',
  },
  {
    id: 'promo-038',
    store_id: 'store-006',
    online_merchant_id: null,
    brand_name: "Levi's",
    tier: 'annual_sale',
    offer_type: 'instant_discount',
    title: "Levi's End of Season — Up to 50% off",
    description: 'End of season mega sale with up to 50% off on jeans and apparel',
    start_date: '2027-01-01T00:00:00Z',
    end_date: '2027-01-31T23:59:59Z',
    threshold: 2500,
    cap: 4000,
    discount_percentage: 50,
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.87,
    source: 'store_announcement',
    last_verified_at: '2026-06-06T13:00:00Z',
  },
  // --- ONGOING SALES (Live right now in July 2026) ---
  {
    id: 'promo-039',
    store_id: 'store-002',
    online_merchant_id: null,
    brand_name: 'Jaihind Retail',
    tier: 'current',
    offer_type: 'instant_discount',
    title: 'Monsoon Clearance Event',
    description: "Flat 40% off on all Men's Ethnic & Formal Wear.",
    start_date: '2026-07-15T00:00:00Z',
    end_date: '2026-07-30T23:59:59Z',
    threshold: 1500,
    cap: 4000,
    discount_percentage: 40,
    bank_name: 'HDFC',
    card_variant: 'HDFC Credit Card',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.94,
    source: 'store_official',
    last_verified_at: '2026-07-15T10:00:00Z',
  },
  {
    id: 'promo-040',
    store_id: 'store-033',
    online_merchant_id: null,
    brand_name: "Levi's",
    tier: 'current',
    offer_type: 'bundle',
    title: "Levi's Denim Fest",
    description: 'Buy 2 Get 1 Free on all classic denim and activewear.',
    start_date: '2026-07-10T00:00:00Z',
    end_date: '2026-07-31T23:59:59Z',
    threshold: 3000,
    cap: 3000,
    discount_flat: 3000,
    bank_name: 'ICICI',
    card_variant: 'ICICI Credit Card',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.93,
    source: 'store_official',
    last_verified_at: '2026-07-10T09:00:00Z',
  },
  {
    id: 'promo-041',
    store_id: 'store-001',
    online_merchant_id: 'onl-001',
    brand_name: 'Shoppers Stop',
    tier: 'current',
    offer_type: 'instant_discount',
    title: 'Shoppers Stop Mid-Season Sale',
    description: 'Up to 50% off top apparel brands.',
    start_date: '2026-07-01T00:00:00Z',
    end_date: '2026-08-05T23:59:59Z',
    threshold: 2500,
    cap: 2000,
    discount_percentage: 15,
    bank_name: 'Axis Bank',
    card_variant: 'Axis Bank Credit Card',
    exclusions: [],
    channel: 'online',
    confidence_score: 0.95,
    source: 'store_official',
    last_verified_at: '2026-07-01T08:00:00Z',
  },
  // --- UPCOMING SALES (Starts in August 2026) ---
  {
    id: 'promo-042',
    store_id: 'store-040',
    online_merchant_id: null,
    brand_name: 'Westside',
    tier: 'upcoming',
    offer_type: 'instant_discount',
    title: 'Westside Pre-Festive Collection Launch',
    description: 'Early bird access to festive wear with exclusive card discounts.',
    start_date: '2026-08-10T00:00:00Z',
    end_date: '2026-08-25T23:59:59Z',
    threshold: 3000,
    cap: 500,
    discount_flat: 500,
    bank_name: 'HDFC',
    card_variant: 'HDFC Credit Card',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.90,
    source: 'store_announcement',
    last_verified_at: '2026-07-20T10:00:00Z',
  },
  {
    id: 'promo-043',
    store_id: 'store-039',
    online_merchant_id: null,
    brand_name: 'Jaihind Retail',
    tier: 'upcoming',
    offer_type: 'reward_points',
    title: 'Jaihind Retail Wedding Preview',
    description: 'Exclusive showcase of upcoming wedding collections. VIP Cardholder access.',
    start_date: '2026-08-15T00:00:00Z',
    end_date: '2026-09-05T23:59:59Z',
    threshold: 5000,
    cap: 0,
    discount_percentage: 0,
    bank_name: 'SBI',
    card_variant: 'SBI Platinum Credit Card',
    exclusions: [],
    channel: 'offline',
    confidence_score: 0.88,
    source: 'store_announcement',
    last_verified_at: '2026-07-18T12:00:00Z',
  },
];

/**
 * Mock Online Options (Marketplace / D2C Merchants)
 */
export const mockOnlineOptions: OnlineOption[] = [
  {
    merchant_id: 'onl-001',
    merchant_name: 'Myntra',
    channel: 'marketplace',
    url: 'https://www.myntra.com/lifestyle',
    base_price: 3500,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'myntra_official',
    last_verified_at: '2026-06-05T12:00:00Z',
  },
  {
    merchant_id: 'onl-002',
    merchant_name: 'Ajio',
    channel: 'aggregator',
    url: 'https://www.ajio.com',
    base_price: 3400,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'ajio_official',
    last_verified_at: '2026-06-05T12:30:00Z',
  },
  {
    merchant_id: 'onl-003',
    merchant_name: "Levi's D2C Website",
    channel: 'd2c',
    url: 'https://www.levi.in',
    base_price: 4200,
    shipping_known_flag: true,
    shipping_cost: 99,
    source: 'levis_official',
    last_verified_at: '2026-06-04T16:00:00Z',
  },
  {
    merchant_id: 'onl-004',
    merchant_name: 'Tata CLiQ',
    channel: 'marketplace',
    url: 'https://www.tatacliq.com',
    base_price: 3800,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'tatacliq_official',
    last_verified_at: '2026-06-05T14:00:00Z',
  },
  {
    merchant_id: 'onl-005',
    merchant_name: 'Flipkart',
    channel: 'marketplace',
    url: 'https://www.flipkart.com',
    base_price: 3200,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'flipkart_official',
    last_verified_at: '2026-06-05T15:00:00Z',
  },
  {
    merchant_id: 'onl-006',
    merchant_name: 'Amazon',
    channel: 'marketplace',
    url: 'https://www.amazon.in',
    base_price: 3500,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'amazon_official',
    last_verified_at: '2026-06-06T10:00:00Z',
  },
  {
    merchant_id: 'onl-007',
    merchant_name: 'Zara',
    channel: 'd2c',
    url: 'https://www.zara.com/in',
    base_price: 4500,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'zara_official',
    last_verified_at: '2026-06-06T11:00:00Z',
  },
  {
    merchant_id: 'onl-008',
    merchant_name: 'H&M',
    channel: 'd2c',
    url: 'https://www2.hm.com/en_in',
    base_price: 2800,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'hm_official',
    last_verified_at: '2026-06-06T12:00:00Z',
  },
  {
    merchant_id: 'onl-009',
    merchant_name: 'Uniqlo',
    channel: 'd2c',
    url: 'https://www.uniqlo.com/in',
    base_price: 3800,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'uniqlo_official',
    last_verified_at: '2026-06-06T13:00:00Z',
  },
  {
    merchant_id: 'onl-010',
    merchant_name: 'Marks & Spencer',
    channel: 'd2c',
    url: 'https://www.marksandspencer.in',
    base_price: 4200,
    shipping_known_flag: true,
    shipping_cost: 0,
    source: 'mands_official',
    last_verified_at: '2026-06-06T14:00:00Z',
  },
];

/**
 * Mock Bank Rules (Tabular Payment Matrix per TDD 3.4)
 * Cross-join matrix: user's held cards × applicable store rules
 * Rendered in structured HTML <table> format
 */
export const mockBankRules: BankRule[] = [
  {
    id: 'bank-001',
    bank_name: 'HDFC',
    card_variant: 'HDFC Millennia Credit',
    card_type: 'credit',
    card_network: 'Visa',
    merchant_name: 'Myntra',
    channel: 'online',
    platform_or_retailer: 'Myntra (Online)',
    offer_category: 'upcoming',
    discount_type: 'percentage',
    discount_value_description: '10% Instant Discount (Max ₹1,500)',
    min_spend: 2500,
    discount_percentage: 10,
    max_cap: 1500,
    exclusions: ['Electronics', 'Home furniture'],
    is_stackable: false,
    confidence_score: 0.93,
    last_verified_at: '2026-06-01T11:00:00Z',
  },
  {
    id: 'bank-002',
    bank_name: 'Axis',
    card_variant: 'Axis Flipkart Visa',
    card_type: 'credit',
    card_network: 'Visa',
    merchant_name: 'Lifestyle',
    channel: 'offline',
    platform_or_retailer: 'Lifestyle (Phoenix Mall, Pune)',
    offer_category: 'current',
    discount_type: 'cashback',
    discount_value_description: '5% Cashback on POS swipe',
    min_spend: 3000,
    discount_percentage: 5,
    max_cap: 1000,
    exclusions: ['Gift vouchers'],
    is_stackable: false,
    confidence_score: 0.92,
    last_verified_at: '2026-06-01T11:00:00Z',
  },
  {
    id: 'bank-003',
    bank_name: 'SBI',
    card_variant: 'SBI Elite Debit',
    card_type: 'debit',
    card_network: 'Rupay',
    merchant_name: 'Westside',
    channel: 'offline',
    platform_or_retailer: 'Westside (Camp, Pune)',
    offer_category: 'upcoming',
    discount_type: 'flat',
    discount_value_description: 'Flat ₹500 off on ₹3,000+ spend',
    min_spend: 3000,
    max_cap: 500,
    applicable_days: ['Saturday', 'Sunday'],
    exclusions: [],
    is_stackable: false,
    confidence_score: 0.91,
    last_verified_at: '2026-06-06T09:00:00Z',
  },
  {
    id: 'bank-004',
    bank_name: 'ICICI',
    card_variant: 'ICICI Amazon Pay Credit',
    card_type: 'credit',
    card_network: 'Visa',
    merchant_name: "Levi's D2C Website",
    channel: 'online',
    platform_or_retailer: "Levi's D2C Website",
    offer_category: 'current',
    discount_type: 'reward_points',
    discount_value_description: '2% Reward Points',
    min_spend: 1000,
    max_cap: 500,
    exclusions: ['Sale items'],
    is_stackable: true,
    confidence_score: 0.88,
    last_verified_at: '2026-06-04T16:00:00Z',
  },
];

/**
 * Mock Memberships
 */
export const mockMemberships: Membership[] = [
  {
    program_id: 'mem-001',
    program_name: 'Shoppers Stop First Citizen',
    tier: 'Gold',
    benefit_type: 'points',
    verification_state: 'verified',
    store_ids: ['store-001'],
  },
  {
    program_id: 'mem-002',
    program_name: 'Lifestyle Insider',
    tier: 'Silver',
    benefit_type: 'member_price',
    verification_state: 'verified',
    store_ids: ['store-003'],
  },
  {
    program_id: 'mem-003',
    program_name: 'Westside Club',
    tier: undefined,
    benefit_type: 'free_shipping',
    verification_state: 'pending',
    store_ids: ['store-005'],
  },
];

/**
 * Mock User Cards (Sample Wallet Portfolio)
 */
export const mockUserCards: UserCard[] = [
  {
    card_id: 'card-001',
    bank_name: 'HDFC',
    card_variant: 'HDFC Millennia Credit',
    card_type: 'credit',
    card_network: 'Visa',
    last_four_digits: '1234',
  },
  {
    card_id: 'card-002',
    bank_name: 'SBI',
    card_variant: 'SBI Elite Debit',
    card_type: 'debit',
    card_network: 'Rupay',
    last_four_digits: '5678',
  },
  {
    card_id: 'card-003',
    bank_name: 'Axis',
    card_variant: 'Axis Flipkart Visa',
    card_type: 'credit',
    card_network: 'Visa',
    last_four_digits: '9012',
  },
];

/**
 * Mock Shopping Missions
 */
export const mockMissions: ShoppingMission[] = [
  {
    mission_id: 'mission-001',
    occasion: 'Wedding',
    budget: 20000,
    budget_mode: 'strict',
    target_date: '2026-07-15T00:00:00Z',
    items: [
      {
        item_id: 'item-001',
        description: 'Sherwani',
        category: 'Menswear',
        priority: 'high',
        estimated_cost: 12000,
      },
      {
        item_id: 'item-002',
        description: 'Mojaris',
        category: 'Footwear',
        priority: 'medium',
        estimated_cost: 3000,
      },
      {
        item_id: 'item-003',
        description: 'Stole/Dupatta set',
        category: 'Accessories',
        priority: 'low',
        estimated_cost: 1500,
      },
    ],
    shortlisted_store_ids: ['store-001', 'store-002'],
    shortlisted_offer_ids: ['promo-001', 'promo-003'],
    notes: 'Prioritize in-store try-on for sherwani. Jaihind for ethnic options.',
    created_at: '2026-06-05T09:00:00Z',
    updated_at: '2026-06-07T14:30:00Z',
  },
];

// =============================================================================
// Deterministic Utility: Active Offers TTL Sweep
// Per TDD 3.3: "every offer bound to end-timestamp; frontend executes filter"
// =============================================================================
export function getActivePromotions(promotions: Promotion[]): Promotion[] {
  const now = new Date();
  return promotions.filter((promo) => new Date(promo.end_date) >= now);
}

// =============================================================================
// Deterministic Utility: Negative Entity Filtering
// Per TDD 3.2: Category tag must match "Apparel & Clothing" or entity is stripped
// =============================================================================
export function filterApparelStores(stores: Store[]): Store[] {
  return stores.filter((store) => store.category === 'Apparel & Clothing');
}

// =============================================================================
// Deterministic Utility: Card × Offer Cross-Join Matrix
// Per TDD 3.4: Cross-join bank_rules against user's held cards
// =============================================================================
export function matchBankRulesToUserCards(
  bankRules: BankRule[],
  userCards: UserCard[],
): BankRule[] {
  return bankRules.filter((rule) =>
    userCards.some(
      (card) =>
        card.bank_name === rule.bank_name &&
        card.card_variant === rule.card_variant,
    ),
  );
}

// =============================================================================
// Aggregated database mock (simulating local Supabase caching plane)
// =============================================================================
export const mockDatabase = {
  stores: mockStores,
  malls: mockMalls,
  promotions: mockPromotions,
  onlineOptions: mockOnlineOptions,
  bankRules: mockBankRules,
  memberships: mockMemberships,
  userCards: mockUserCards,
  missions: mockMissions,
} as const;