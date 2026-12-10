import { useMemo, useState } from 'react';
import { useAppStore } from '../store/appStore';
import {
  MapPin,
  Tag,
  Clock,
  Filter,
  Sparkles,
  Zap,
  TrendingUp,
  ShoppingBag,
  Calendar,
  SlidersHorizontal,
  Info,
} from 'lucide-react';
import OfferDetailsModal from './OfferDetailsModal';

// =============================================================================
// ProductOffer — A single shopping result card (Page 4)
// =============================================================================
export interface ProductOffer {
  id: string;
  brandName: string;
  storeId: string;
  area: string;            // locality e.g. "Baner", "Camp", "Viman Nagar"
  category: string;        // "Men" | "Women" | "Kids"
  clothingType: string;    // "T-Shirts", "Jeans", "Dresses", etc.
  price: number;           // in ₹
  originalPrice?: number;
  offerType: 'percentage' | 'flat' | 'bundle' | 'member_price';
  discountPercent?: number;
  discountFlat?: number;
  tier: 'upcoming' | 'current';
  title: string;
  description: string;
  startDate: string;       // ISO 8601
  endDate: string;         // ISO 8601
  threshold: number;
}

// =============================================================================
// MOCK PRODUCT OFFERS — Strict Business Rules Applied
// =============================================================================
// Rule 1: Jaihind Retail ONLY — NO Jaihind Mill entries
// Rule 2: Upcoming offers prioritized over current (tier-based sort)
// =============================================================================
export const mockProductOffers: ProductOffer[] = [
  // ── Shoppers Stop, Viman Nagar ──────────────────────────────────────────
  {
    id: 'prod-001',
    brandName: 'Shoppers Stop',
    storeId: 'store-001',
    area: 'Viman Nagar',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 1299,
    originalPrice: 1999,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'upcoming',
    title: 'Summer T-Shirt Collection Launch',
    description: '35% off on the new summer collection — preview pricing',
    startDate: '2026-06-13T00:00:00Z',
    endDate: '2026-06-15T23:59:59Z',
    threshold: 999,
  },
  {
    id: 'prod-002',
    brandName: 'Shoppers Stop',
    storeId: 'store-001',
    area: 'Viman Nagar',
    category: 'Women',
    clothingType: 'Jeans',
    price: 1799,
    originalPrice: 2599,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'Women Denim Fest — 30% Off',
    description: '30% off on all women jeans and denim',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1500,
  },
  {
    id: 'prod-003',
    brandName: 'Shoppers Stop',
    storeId: 'store-001',
    area: 'Viman Nagar',
    category: 'Kids',
    clothingType: 'Dresses',
    price: 899,
    originalPrice: 1299,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'Kids Summer Dresses — 30% Off',
    description: 'Adorable summer dresses for kids at 30% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 800,
  },

  // ── Jaihind Retail, Camp (NOT Jaihind Mill) ────────────────────────────
  {
    id: 'prod-004',
    brandName: 'Jaihind Retail',
    storeId: 'store-002',
    area: 'Camp',
    category: 'Men',
    clothingType: 'Kurtas',
    price: 1599,
    originalPrice: 2499,
    offerType: 'percentage',
    discountPercent: 36,
    tier: 'upcoming',
    title: 'Monsoon Kurta Collection — 36% Off Launch',
    description: 'Upcoming monsoon ethnic wear preview with 36% discount',
    startDate: '2026-07-01T00:00:00Z',
    endDate: '2026-07-15T23:59:59Z',
    threshold: 1500,
  },
  {
    id: 'prod-005',
    brandName: 'Jaihind Retail',
    storeId: 'store-002',
    area: 'Camp',
    category: 'Women',
    clothingType: 'Sarees',
    price: 3499,
    originalPrice: 4999,
    offerType: 'flat',
    discountFlat: 1500,
    tier: 'upcoming',
    title: 'Premium Silk Saree Drop — Flat ₹1500 Off',
    description: 'New silk saree collection with flat ₹1500 discount',
    startDate: '2026-06-14T00:00:00Z',
    endDate: '2026-06-21T23:59:59Z',
    threshold: 3000,
  },
  {
    id: 'prod-006',
    brandName: 'Jaihind Retail',
    storeId: 'store-002',
    area: 'Camp',
    category: 'Men',
    clothingType: 'Shirts',
    price: 899,
    originalPrice: 1299,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'Formal Shirts — 30% Off',
    description: 'Premium formal shirts at 30% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-07-15T23:59:59Z',
    threshold: 800,
  },

  // ── Lifestyle, Viman Nagar ──────────────────────────────────────────────
  {
    id: 'prod-007',
    brandName: 'Lifestyle',
    storeId: 'store-003',
    area: 'Viman Nagar',
    category: 'Men',
    clothingType: 'Jeans',
    price: 2199,
    originalPrice: 3299,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'upcoming',
    title: 'Denim Days Weekend — 33% Off Preview',
    description: 'Weekend-exclusive denim preview at 33% off',
    startDate: '2026-06-14T00:00:00Z',
    endDate: '2026-06-15T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-008',
    brandName: 'Lifestyle',
    storeId: 'store-003',
    area: 'Viman Nagar',
    category: 'Women',
    clothingType: 'T-Shirts',
    price: 799,
    originalPrice: 1199,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Women T-Shirts — 33% Off',
    description: 'Stylish women graphic tees at 33% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 700,
  },
  {
    id: 'prod-009',
    brandName: 'Lifestyle',
    storeId: 'store-003',
    area: 'Viman Nagar',
    category: 'Kids',
    clothingType: 'Jeans',
    price: 1099,
    originalPrice: 1699,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'current',
    title: 'Kids Denim Sale — 35% Off',
    description: 'Durable kids jeans with stretch fabric at 35% off',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1000,
  },

  // ── Westside, Baner ─────────────────────────────────────────────────────
  {
    id: 'prod-010',
    brandName: 'Westside',
    storeId: 'store-022',
    area: 'Baner',
    category: 'Women',
    clothingType: 'Dresses',
    price: 1499,
    originalPrice: 2299,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'upcoming',
    title: 'Summer Dress Collection — 35% Launch Offer',
    description: 'Beautiful summer dresses at 35% off — exclusive launch pricing',
    startDate: '2026-06-14T00:00:00Z',
    endDate: '2026-06-21T23:59:59Z',
    threshold: 1200,
  },
  {
    id: 'prod-011',
    brandName: 'Westside',
    storeId: 'store-022',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Shirts',
    price: 999,
    originalPrice: 1499,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Men Casual Shirts — 33% Off',
    description: 'Trendy casual shirts for men at 33% off',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 800,
  },
  {
    id: 'prod-012',
    brandName: 'Westside',
    storeId: 'store-022',
    area: 'Baner',
    category: 'Kids',
    clothingType: 'T-Shirts',
    price: 599,
    originalPrice: 899,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Kids Graphic Tees — 33% Off',
    description: 'Fun graphic t-shirts for kids at 33% off',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 500,
  },

  // ── Westside, Kharadi ───────────────────────────────────────────────────
  {
    id: 'prod-013',
    brandName: 'Westside',
    storeId: 'store-005',
    area: 'Kharadi',
    category: 'Women',
    clothingType: 'Jeans',
    price: 1899,
    originalPrice: 2799,
    offerType: 'percentage',
    discountPercent: 32,
    tier: 'current',
    title: 'Women Premium Jeans — 32% Off',
    description: 'Premium women jeans with perfect fit guarantee',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1500,
  },

  // ── Calvin Klein, Baner ─────────────────────────────────────────────────
  {
    id: 'prod-014',
    brandName: 'Calvin Klein',
    storeId: 'store-009',
    area: 'Baner',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 2499,
    originalPrice: 3999,
    offerType: 'percentage',
    discountPercent: 37,
    tier: 'upcoming',
    title: 'CK Summer Launch — 37% Off',
    description: 'Premium CK tees at exclusive launch pricing',
    startDate: '2026-06-15T00:00:00Z',
    endDate: '2026-06-22T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-015',
    brandName: 'Calvin Klein',
    storeId: 'store-009',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Jeans',
    price: 3499,
    originalPrice: 4999,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'CK Denim — 30% Off',
    description: 'Classic CK jeans at 30% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 3000,
  },
  {
    id: 'prod-016',
    brandName: 'Calvin Klein',
    storeId: 'store-009',
    area: 'Baner',
    category: 'Women',
    clothingType: 'Dresses',
    price: 4499,
    originalPrice: 6999,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'upcoming',
    title: 'CK Women Dress Collection — 35% Off',
    description: 'Elegant CK dresses launching at 35% off',
    startDate: '2026-06-15T00:00:00Z',
    endDate: '2026-06-22T23:59:59Z',
    threshold: 4000,
  },

  // ── Nike, Baner ─────────────────────────────────────────────────────────
  {
    id: 'prod-017',
    brandName: 'Nike',
    storeId: 'store-028',
    area: 'Baner',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 1799,
    originalPrice: 2699,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'upcoming',
    title: 'Nike Dri-FIT Launch — 33% Off',
    description: 'New Dri-FIT collection at 33% launch discount',
    startDate: '2026-06-11T00:00:00Z',
    endDate: '2026-06-18T23:59:59Z',
    threshold: 1500,
  },
  {
    id: 'prod-018',
    brandName: 'Nike',
    storeId: 'store-028',
    area: 'Baner',
    category: 'Women',
    clothingType: 'T-Shirts',
    price: 1699,
    originalPrice: 2499,
    offerType: 'percentage',
    discountPercent: 32,
    tier: 'current',
    title: 'Nike Women Training Tee — 32% Off',
    description: 'Performance training tees at great prices',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1500,
  },
  {
    id: 'prod-019',
    brandName: 'Nike',
    storeId: 'store-028',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Shorts',
    price: 1299,
    originalPrice: 1999,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'current',
    title: 'Nike Training Shorts — 35% Off',
    description: 'Lightweight training shorts for peak performance',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1000,
  },

  // ── Pallod, Camp ────────────────────────────────────────────────────────
  {
    id: 'prod-020',
    brandName: 'Pallod',
    storeId: 'store-007',
    area: 'Camp',
    category: 'Women',
    clothingType: 'Sarees',
    price: 5499,
    originalPrice: 7999,
    offerType: 'percentage',
    discountPercent: 31,
    tier: 'upcoming',
    title: 'Pallod Silk Fest — 31% Off Preview',
    description: 'Exquisite silk saree collection launching at 31% off',
    startDate: '2026-06-12T00:00:00Z',
    endDate: '2026-06-19T23:59:59Z',
    threshold: 5000,
  },
  {
    id: 'prod-021',
    brandName: 'Pallod',
    storeId: 'store-007',
    area: 'Camp',
    category: 'Women',
    clothingType: 'Salwar Kameez',
    price: 2499,
    originalPrice: 3499,
    offerType: 'percentage',
    discountPercent: 28,
    tier: 'current',
    title: 'Designer Salwar Kameez — 28% Off',
    description: 'Elegant designer salwar suits at 28% off',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2000,
  },

  // ── Tommy Hilfiger, Baner ───────────────────────────────────────────────
  {
    id: 'prod-022',
    brandName: 'Tommy Hilfiger',
    storeId: 'store-036',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Shirts',
    price: 3299,
    originalPrice: 4999,
    offerType: 'percentage',
    discountPercent: 34,
    tier: 'upcoming',
    title: 'Tommy Summer Shirts Launch — 34% Off',
    description: 'Classic Tommy shirts launching with 34% discount',
    startDate: '2026-06-12T00:00:00Z',
    endDate: '2026-06-19T23:59:59Z',
    threshold: 3000,
  },
  {
    id: 'prod-023',
    brandName: 'Tommy Hilfiger',
    storeId: 'store-036',
    area: 'Baner',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 2199,
    originalPrice: 3299,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Tommy Classic Tees — 33% Off',
    description: 'Iconic Tommy flag tees at 33% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-024',
    brandName: 'Tommy Hilfiger',
    storeId: 'store-036',
    area: 'Baner',
    category: 'Women',
    clothingType: 'Jeans',
    price: 2799,
    originalPrice: 4199,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Tommy Women Denim — 33% Off',
    description: 'Premium women jeans with classic Tommy styling',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2500,
  },

  // ── Mango, Baner ────────────────────────────────────────────────────────
  {
    id: 'prod-025',
    brandName: 'Mango',
    storeId: 'store-038',
    area: 'Baner',
    category: 'Women',
    clothingType: 'Dresses',
    price: 3199,
    originalPrice: 4599,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'upcoming',
    title: 'Mango Summer Edit — 30% Off Launch',
    description: 'Chic summer dresses at 30% off — new season',
    startDate: '2026-06-16T00:00:00Z',
    endDate: '2026-06-23T23:59:59Z',
    threshold: 3000,
  },
  {
    id: 'prod-026',
    brandName: 'Mango',
    storeId: 'store-038',
    area: 'Baner',
    category: 'Women',
    clothingType: 'T-Shirts',
    price: 1299,
    originalPrice: 1899,
    offerType: 'percentage',
    discountPercent: 31,
    tier: 'current',
    title: 'Mango Basic Tees — 31% Off',
    description: 'Essential Mango tees with modern cuts',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1000,
  },

  // ── Swamini Sarees, Laxmi Road ──────────────────────────────────────────
  {
    id: 'prod-027',
    brandName: 'Swamini Sarees',
    storeId: 'store-008',
    area: 'Laxmi Road',
    category: 'Women',
    clothingType: 'Sarees',
    price: 4999,
    originalPrice: 7499,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'upcoming',
    title: 'Festive Saree Collection — 33% Launch Offer',
    description: 'Premium festive sarees with intricate designs at 33% off',
    startDate: '2026-06-16T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 4000,
  },
  {
    id: 'prod-028',
    brandName: 'Swamini Sarees',
    storeId: 'store-008',
    area: 'Laxmi Road',
    category: 'Women',
    clothingType: 'Salwar Kameez',
    price: 1999,
    originalPrice: 2999,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Designer Salwar Suits — 33% Off',
    description: 'Beautiful designer salwar suits at 33% discount',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1500,
  },

  // ── Puma, Baner ─────────────────────────────────────────────────────────
  {
    id: 'prod-029',
    brandName: 'Puma',
    storeId: 'store-013',
    area: 'Baner',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 1299,
    originalPrice: 1999,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'upcoming',
    title: 'Puma x RCB Tee — 35% Launch',
    description: 'RCB collaboration tee launching at 35% off',
    startDate: '2026-06-13T00:00:00Z',
    endDate: '2026-06-20T23:59:59Z',
    threshold: 1000,
  },
  {
    id: 'prod-030',
    brandName: 'Puma',
    storeId: 'store-013',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Shorts',
    price: 899,
    originalPrice: 1299,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'Puma Training Shorts — 30% Off',
    description: 'Athletic shorts with moisture-wicking technology',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 800,
  },

  // ── Lifestyle, Camp ─────────────────────────────────────────────────────
  {
    id: 'prod-031',
    brandName: 'Lifestyle',
    storeId: 'store-025',
    area: 'Camp',
    category: 'Men',
    clothingType: 'Kurtas',
    price: 1799,
    originalPrice: 2599,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'current',
    title: 'Men Ethnic Kurtas — 30% Off',
    description: 'Premium ethnic kurtas at Lifestyle Camp',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1500,
  },
  {
    id: 'prod-032',
    brandName: 'Lifestyle',
    storeId: 'store-025',
    area: 'Camp',
    category: 'Kids',
    clothingType: 'Dresses',
    price: 699,
    originalPrice: 999,
    offerType: 'percentage',
    discountPercent: 30,
    tier: 'upcoming',
    title: 'Kids Party Dresses — 30% Launch',
    description: 'Adorable party dresses launching at 30% off',
    startDate: '2026-06-13T00:00:00Z',
    endDate: '2026-06-20T23:59:59Z',
    threshold: 600,
  },

  // ── American Eagle, Camp ────────────────────────────────────────────────
  {
    id: 'prod-033',
    brandName: 'American Eagle',
    storeId: 'store-014',
    area: 'Camp',
    category: 'Men',
    clothingType: 'Jeans',
    price: 2399,
    originalPrice: 3599,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'upcoming',
    title: 'AE Summer Denim Fest — 33% Launch',
    description: 'New denim collection with modern fits at 33% off',
    startDate: '2026-06-10T00:00:00Z',
    endDate: '2026-06-17T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-034',
    brandName: 'American Eagle',
    storeId: 'store-014',
    area: 'Camp',
    category: 'Women',
    clothingType: 'Jeans',
    price: 2199,
    originalPrice: 3299,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'AE Women Curvy Jeans — 33% Off',
    description: 'Curvy-fit jeans designed for comfort and style',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2000,
  },

  // ── Superdry, Viman Nagar ───────────────────────────────────────────────
  {
    id: 'prod-035',
    brandName: 'Superdry',
    storeId: 'store-016',
    area: 'Viman Nagar',
    category: 'Men',
    clothingType: 'T-Shirts',
    price: 2199,
    originalPrice: 3299,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'upcoming',
    title: 'Superdry Summer Drop — 33% Launch',
    description: 'Limited summer drop collection launching at 33% off',
    startDate: '2026-06-18T00:00:00Z',
    endDate: '2026-06-25T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-036',
    brandName: 'Superdry',
    storeId: 'store-016',
    area: 'Viman Nagar',
    category: 'Men',
    clothingType: 'Shirts',
    price: 2799,
    originalPrice: 4199,
    offerType: 'percentage',
    discountPercent: 33,
    tier: 'current',
    title: 'Superdry Premium Shirts — 33% Off',
    description: 'Premium Oxford shirts with Superdry signature styling',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2500,
  },

  // ── Adidas, Baner ───────────────────────────────────────────────────────
  {
    id: 'prod-037',
    brandName: 'Adidas',
    storeId: 'store-030',
    area: 'Baner',
    category: 'Men',
    clothingType: 'Shorts',
    price: 1099,
    originalPrice: 1699,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'upcoming',
    title: 'Adidas Originals Drop — 35% Launch',
    description: 'Originals collection shorts at 35% launch discount',
    startDate: '2026-06-14T00:00:00Z',
    endDate: '2026-06-21T23:59:59Z',
    threshold: 1000,
  },
  {
    id: 'prod-038',
    brandName: 'Adidas',
    storeId: 'store-030',
    area: 'Baner',
    category: 'Women',
    clothingType: 'T-Shirts',
    price: 1499,
    originalPrice: 2299,
    offerType: 'percentage',
    discountPercent: 35,
    tier: 'current',
    title: 'Adidas Women Training Tee — 35% Off',
    description: 'Performance women training tees at great prices',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 1200,
  },

  // ── Shoppers Stop, Shivaji Nagar ────────────────────────────────────────
  {
    id: 'prod-039',
    brandName: 'Shoppers Stop',
    storeId: 'store-020',
    area: 'Shivaji Nagar',
    category: 'Women',
    clothingType: 'Salwar Kameez',
    price: 2199,
    originalPrice: 3199,
    offerType: 'percentage',
    discountPercent: 31,
    tier: 'current',
    title: 'Designer Salwar Kameez — 31% Off',
    description: 'Elegant designer ethnic wear at 31% off',
    startDate: '2026-06-01T00:00:00Z',
    endDate: '2026-06-30T23:59:59Z',
    threshold: 2000,
  },
  {
    id: 'prod-040',
    brandName: 'Shoppers Stop',
    storeId: 'store-020',
    area: 'Shivaji Nagar',
    category: 'Men',
    clothingType: 'Jeans',
    price: 1899,
    originalPrice: 2799,
    offerType: 'percentage',
    discountPercent: 32,
    tier: 'upcoming',
    title: 'Men Premium Denim — 32% Launch Offer',
    description: 'Premium denim brands launching at 32% off',
    startDate: '2026-06-14T00:00:00Z',
    endDate: '2026-06-21T23:59:59Z',
    threshold: 1500,
  },
];

// =============================================================================
// SORT: Upcoming first (tier 0), then current (tier 1)
// =============================================================================
const TIER_SORT: Record<string, number> = { upcoming: 0, current: 1 };

// =============================================================================
// MASTER FILTER FUNCTION
// =============================================================================
// Intersection Logic (AND): An item must pass Location check AND Store check
//   AND Category/Type check AND Budget check.
// Union Logic (OR): Within each dimension, any match qualifies
//   (e.g., Westside OR Pallod passes the Store check).
//
// Dimensions checked:
//   1. LOCATION  — item.area must match selected localities (OR within)
//   2. STORE     — item.storeId must be in selectedStoreIds (OR within)
//   3. CATEGORY  — item.category must be in intentFilters.categories (OR within)
//   4. CLOTHING  — item.clothingType must be in intentFilters.clothingTypes (OR within)
//   5. BUDGET    — item.price must be <= intentFilters.budget
//
// If a dimension is empty/null (user hasn't set it), that dimension is skipped.
// Tier sort: upcoming (tier=0) always displayed before current (tier=1).
// =============================================================================
export function applyMasterFilter(
  offers: ProductOffer[],
  selectedLocalities: string[],
  selectedStoreIds: string[],
  categories: string[],
  clothingTypes: string[],
  budget: number | null,
): ProductOffer[] {
  // ── Step 1: Filter across all dimensions (AND gate) ──────────────────
  const filtered = offers.filter((item) => {
    // LOCATION check — skip if no localities or only city-level "Pune" selected
    const effectiveLocalities = selectedLocalities.filter(
      (loc) => loc.toLowerCase() !== 'pune',
    );
    if (effectiveLocalities.length > 0) {
      const matchesLocation = effectiveLocalities.some(
        (loc) => item.area.toLowerCase() === loc.toLowerCase(),
      );
      if (!matchesLocation) return false;
    }

    // STORE check — skip if no stores selected
    if (selectedStoreIds.length > 0) {
      const matchesStore = selectedStoreIds.includes(item.storeId);
      if (!matchesStore) return false;
    }

    // CATEGORY check — skip if no categories selected
    if (categories.length > 0) {
      const matchesCategory = categories.some(
        (cat) => item.category.toLowerCase() === cat.toLowerCase(),
      );
      if (!matchesCategory) return false;
    }

    // CLOTHING TYPE check — skip if no clothing types selected
    if (clothingTypes.length > 0) {
      const matchesClothing = clothingTypes.some(
        (ct) => item.clothingType.toLowerCase() === ct.toLowerCase(),
      );
      if (!matchesClothing) return false;
    }

    // BUDGET check — skip if budget is null (not set)
    if (budget !== null && budget !== undefined) {
      if (item.price > budget) return false;
    }

    return true;
  });

  // ── Step 2: Sort — Upcoming first, then current ──────────────────────
  return filtered.sort(
    (a, b) => TIER_SORT[a.tier] - TIER_SORT[b.tier],
  );
}

// =============================================================================
// HELPER: Unique filter dimensions (used to display active filters as chips)
// =============================================================================
export interface ActiveFilter {
  type: 'location' | 'store' | 'category' | 'type' | 'budget';
  label: string;
  value: string;
}

// =============================================================================
// RESULTS FEED COMPONENT
// =============================================================================
export default function ResultsFeed() {
  const [selectedProduct, setSelectedProduct] = useState<ProductOffer | null>(null);

  const location = useAppStore((s) => s.location);
  const selectedLocalities = useAppStore((s) => s.selectedLocalities);
  const selectedStoreIds = useAppStore((s) => s.selectedStoreIds);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const stores = useAppStore((s) => s.stores);

  // ── Master Filter ─────────────────────────────────────────────────────
  const filteredResults = useMemo(
    () =>
      applyMasterFilter(
        mockProductOffers,
        selectedLocalities,
        selectedStoreIds,
        intentFilters.categories,
        intentFilters.clothingTypes,
        intentFilters.budget,
      ),
    [
      selectedLocalities,
      selectedStoreIds,
      intentFilters.categories,
      intentFilters.clothingTypes,
      intentFilters.budget,
    ],
  );

  // ── Separated by tier ─────────────────────────────────────────────────
  const upcomingResults = useMemo(
    () => filteredResults.filter((r) => r.tier === 'upcoming'),
    [filteredResults],
  );
  const currentResults = useMemo(
    () => filteredResults.filter((r) => r.tier === 'current'),
    [filteredResults],
  );

  // ── Active filters (for chip display) ──────────────────────────────────
  const activeFilters = useMemo((): ActiveFilter[] => {
    const filters: ActiveFilter[] = [];
    selectedLocalities.forEach((l) =>
      filters.push({ type: 'location', label: 'Area', value: l }),
    );
    selectedStoreIds.forEach((sid) => {
      const store = stores.find((s) => s.id === sid);
      if (store) filters.push({ type: 'store', label: 'Store', value: store.name });
    });
    intentFilters.categories.forEach((c) =>
      filters.push({ type: 'category', label: 'Category', value: c }),
    );
    intentFilters.clothingTypes.forEach((ct) =>
      filters.push({ type: 'type', label: 'Type', value: ct }),
    );
    if (intentFilters.budget !== null && intentFilters.budget !== undefined) {
      filters.push({
        type: 'budget',
        label: 'Budget',
        value: `₹${intentFilters.budget.toLocaleString('en-IN')}`,
      });
    }
    return filters;
  }, [selectedLocalities, selectedStoreIds, stores, intentFilters]);

  // ── Display locality ──────────────────────────────────────────────────
  const displayLocality = location.neighborhood || location.city || 'Pune';

  // ── Has any filters applied? ──────────────────────────────────────────
  const hasFilters =
    activeFilters.length > 0 || intentFilters.applied;

  // ── Summary stats ─────────────────────────────────────────────────────
  const totalResults = filteredResults.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ================================================================ */}
      {/* HEADER */}
      {/* ================================================================ */}
      <div
        className="sticky top-0 z-40 px-4 pt-4 pb-3 shadow-md"
        style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)',
        }}
      >
        {/* Top Row: Title + Locality */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-white" />
            <h1 className="text-lg font-bold text-white">Your Results</h1>
          </div>
          <div className="flex items-center gap-2">
            {/* ── Locality Badge ──────────────────────────────────── */}
            <div className="flex items-center gap-1.5 bg-white/20 text-white px-3 py-1.5 rounded-full">
              <MapPin className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">{displayLocality}</span>
            </div>
          </div>
        </div>

        {/* Active Filters Bar */}
        {hasFilters && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <SlidersHorizontal className="w-3.5 h-3.5 text-white/60 flex-shrink-0" />
            {activeFilters.map((f, i) => (
              <span
                key={`${f.type}-${f.value}-${i}`}
                className="inline-flex items-center gap-1 bg-white/20 text-white text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0 backdrop-blur-sm"
              >
                <span className="text-white/50 text-[9px] uppercase tracking-wider">
                  {f.label}
                </span>
                {f.value}
              </span>
            ))}
            {totalResults > 0 && (
              <span className="text-white/70 text-[10px] font-medium ml-auto flex-shrink-0">
                {totalResults} result{totalResults !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ================================================================ */}
      {/* SCROLLABLE CONTENT */}
      {/* ================================================================ */}
      <div className="px-4 py-4 space-y-5">
        {/* ── EMPTY STATE ────────────────────────────────────────────────── */}
        {totalResults === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-violet-100 flex items-center justify-center mb-5">
              <Filter className="w-10 h-10 text-violet-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No Results Found</h2>
            <p className="text-gray-500 text-sm max-w-xs mb-6 leading-relaxed">
              {hasFilters
                ? "We couldn't find any items matching your current filters. Try broadening your preferences to see more options."
                : 'Use the filter funnel above to search for clothing types, stores, and your budget.'}
            </p>
            {hasFilters && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 w-full max-w-sm">
                <p className="text-xs text-gray-500 mb-2 font-semibold">Suggestions:</p>
                <ul className="text-xs text-gray-500 space-y-1.5 text-left">
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 mt-0.5">•</span>
                    Try increasing your budget range
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 mt-0.5">•</span>
                    Select more clothing types
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-violet-500 mt-0.5">•</span>
                    Explore more store options or areas
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* ── UPCOMING OFFERS — Pinned with high visual urgency ─────────── */}
        {upcomingResults.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h3 className="text-sm font-bold text-amber-700 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                Upcoming Sales — Don't Miss Out
              </h3>
              <span className="text-[10px] font-semibold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full">
                {upcomingResults.length}
              </span>
            </div>

            <div className="grid gap-3">
              {upcomingResults.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onMoreInfo={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── CURRENT/LIVE OFFERS ────────────────────────────────────────── */}
        {currentResults.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-green-700 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                Live Offers
              </h3>
              <span className="text-[10px] font-semibold text-green-500 bg-green-50 px-2 py-0.5 rounded-full">
                {currentResults.length}
              </span>
            </div>

            <div className="grid gap-3">
              {currentResults.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onMoreInfo={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Spacer */}
        <div className="pb-16" />
      </div>

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

// =============================================================================
// PRODUCT CARD
// =============================================================================
function ProductCard({
  product,
  onMoreInfo,
}: {
  product: ProductOffer;
  onMoreInfo: () => void;
}) {
  const isUpcoming = product.tier === 'upcoming';
  const discountLabel =
    product.offerType === 'percentage'
      ? `${product.discountPercent}% OFF`
      : product.offerType === 'flat'
        ? `₹${product.discountFlat?.toLocaleString('en-IN')} OFF`
        : product.offerType.toUpperCase();

  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${
        isUpcoming ? 'border-amber-200 hover:border-amber-400' : 'border-gray-100 hover:border-violet-200'
      }`}
    >
      <div className="p-4">
        {/* Top Row: Brand + Tier Badge */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-bold text-gray-900 truncate">
              {product.brandName}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">{product.area}</span>
              <span className="text-gray-300">·</span>
              <Tag className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">{product.clothingType}</span>
            </div>
          </div>

          {/* Tier Badge */}
          <span
            className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 ml-2 ${
              isUpcoming
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {isUpcoming ? (
              <>
                <Clock className="w-3 h-3" />
                Upcoming
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                Live
              </>
            )}
          </span>
        </div>

        {/* Product Title */}
        <p className="text-sm text-gray-700 font-medium mb-3">{product.title}</p>

        {/* Price Row */}
        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-gray-900">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-xs text-gray-400 mt-0.5">
                You save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}
              </p>
            )}
          </div>

          {/* Discount Badge */}
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${
              isUpcoming
                ? 'bg-amber-500 text-white'
                : 'bg-violet-600 text-white'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            {discountLabel}
          </span>
        </div>

        {/* Date Range + More Info Button */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span className="text-[11px] text-gray-400">
              {formatDate(product.startDate)} — {formatDate(product.endDate)}
            </span>
          </div>

          <button
            type="button"
            onClick={onMoreInfo}
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-3 py-1 rounded-full transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            More Info
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// UTILITY: Format ISO date to readable short format
// =============================================================================
function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}