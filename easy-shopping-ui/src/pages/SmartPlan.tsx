import { useState, useCallback, useMemo } from 'react';
import {
  Sparkles,
  Heart,
  Share2,
  Zap,
  ShoppingBag,
  Loader2,
  CheckCircle,
  Info,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import BudgetBreakdown from '../components/BudgetBreakdown';
import ItineraryCard from '../components/ItineraryCard';
import SavingsMaximizer from '../components/SavingsMaximizer';
import OfferDetailsModal from '../components/OfferDetailsModal';
import type { ProductOffer } from './ResultsFeed';

// =============================================================================
// EVENT CONFIG — Rule-Based Engine
// Each event defines: split (Clothing/Footwear/Accessories), stores, tip
// =============================================================================

interface EventSplit {
  clothing: number;
  footwear: number;
  accessories: number;
}

interface StoreRecommendation {
  name: string;
  locality: string;
  discountPercent: number;
  discountReason: string;
  bankName: string;
  cardVariant: string;
  extraDiscount: string;
}

interface EventConfig {
  eventName: string;
  split: EventSplit;
  stores: {
    clothing: StoreRecommendation[];
    footwear: StoreRecommendation[];
    accessories: StoreRecommendation[];
  };
  tip: string;
  icon: string;
}

const EVENT_CONFIG: Record<string, EventConfig> = {
  engagement: {
    eventName: 'Engagement Ceremony',
    split: { clothing: 0.55, footwear: 0.2, accessories: 0.25 },
    stores: {
      clothing: [
        {
          name: 'Manyavar',
          locality: 'Laxmi Road',
          discountPercent: 15,
          discountReason: 'Wedding Season Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 12,
          discountReason: 'Festive Collection Launch',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Jaihind Retail',
          locality: 'Camp',
          discountPercent: 10,
          discountReason: 'Bulk Purchase Discount',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
      ],
      footwear: [
        {
          name: 'Mochi',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Buy 2 Get 20% Off',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Seasonal Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      accessories: [
        {
          name: 'Tanishq',
          locality: 'Jangli Maharaj Road',
          discountPercent: 8,
          discountReason: 'Making Charges 50% Off',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 18,
          discountReason: 'Accessories Flash Sale',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
    },
    tip: 'For engagement ceremonies, pair a rich silk kurta with embroidered mojaris and a statement watch or bracelet for a regal look.',
    icon: '💍',
  },

  wedding: {
    eventName: 'Wedding Shopping',
    split: { clothing: 0.6, footwear: 0.15, accessories: 0.25 },
    stores: {
      clothing: [
        {
          name: 'Manyavar',
          locality: 'Laxmi Road',
          discountPercent: 20,
          discountReason: 'Bridal Collection Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Swamini Sarees',
          locality: 'Laxmi Road',
          discountPercent: 15,
          discountReason: 'Festive Discount',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Pallod',
          locality: 'Camp',
          discountPercent: 12,
          discountReason: 'Wedding Season Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      footwear: [
        {
          name: 'Metro Shoes',
          locality: 'MG Road',
          discountPercent: 25,
          discountReason: 'Summer Clearance',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Bata',
          locality: 'FC Road',
          discountPercent: 15,
          discountReason: 'Wedding Collection Launch',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
      accessories: [
        {
          name: 'Tanishq',
          locality: 'Jangli Maharaj Road',
          discountPercent: 10,
          discountReason: 'Wedding Season Special',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Accessories Bundle Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
    },
    tip: 'Invest in timeless wedding pieces — a well-tailored sherwani or silk saree paired with handcrafted mojaris and heritage jewelry lasts beyond the occasion.',
    icon: '💒',
  },

  diwali: {
    eventName: 'Diwali Festival Shopping',
    split: { clothing: 0.45, footwear: 0.2, accessories: 0.35 },
    stores: {
      clothing: [
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Diwali Dhamaka Sale',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Westside',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 18,
          discountReason: 'Festive Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Jaihind Retail',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Monsoon Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      footwear: [
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 20,
          discountReason: 'Festive Footwear Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Season End Sale',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
      ],
      accessories: [
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 22,
          discountReason: 'Diwali Accessories Bonanza',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Gift Hampers Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Swamini',
          locality: 'Laxmi Road',
          discountPercent: 20,
          discountReason: 'Annual Pooja Collection Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
    },
    tip: 'Diwali calls for vibrant ethnic wear. Opt for bright kurtas, embroidered footwear, and festive accessories like statement earrings or traditional watches.',
    icon: '🪔',
  },

  interview: {
    eventName: 'Interview Preparation',
    split: { clothing: 0.6, footwear: 0.25, accessories: 0.15 },
    stores: {
      clothing: [
        {
          name: 'Hugo Boss',
          locality: 'Phoenix Marketcity',
          discountPercent: 10,
          discountReason: 'Premium Suits Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Van Heusen',
          locality: 'Phoenix Marketcity',
          discountPercent: 25,
          discountReason: 'Formal Wear Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: "Levi's",
          locality: 'FC Road',
          discountPercent: 15,
          discountReason: 'Smart Casuals Offer',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
      footwear: [
        {
          name: 'Bata',
          locality: 'FC Road',
          discountPercent: 20,
          discountReason: 'Formal Collection Discount',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Metro Shoes',
          locality: 'MG Road',
          discountPercent: 15,
          discountReason: 'Office Wear Launch',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
      accessories: [
        {
          name: 'Tommy Hilfiger',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Watches & Belts Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 12,
          discountReason: 'Accessories Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
    },
    tip: 'First impressions matter. A crisp formal shirt with tailored trousers, polished leather shoes, and a minimal watch projects confidence and professionalism.',
    icon: '💼',
  },

  birthday: {
    eventName: 'Birthday Celebration',
    split: { clothing: 0.5, footwear: 0.3, accessories: 0.2 },
    stores: {
      clothing: [
        {
          name: 'Superdry',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Summer Drop Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'American Eagle',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Denim Fest Offer',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Calvin Klein',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 15,
          discountReason: 'Denim & Underwear Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
      footwear: [
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 30,
          discountReason: 'RCB Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 25,
          discountReason: 'Air Max Launch',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
      ],
      accessories: [
        {
          name: 'Armani Exchange',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Summer Capsule Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '15% off on Axis Cards',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 18,
          discountReason: 'Accessories Flash Sale',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
    },
    tip: 'Treat yourself! Go bold with trendy casuals, statement sneakers, and layered accessories. Your birthday is your personal runway.',
    icon: '🎂',
  },

  anniversary: {
    eventName: 'Anniversary Dinner',
    split: { clothing: 0.55, footwear: 0.2, accessories: 0.25 },
    stores: {
      clothing: [
        {
          name: 'Mango',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 20,
          discountReason: 'Summer Edit Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Lacoste',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 20,
          discountReason: 'Polo Launch Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Tommy Hilfiger',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Pre-Season Launch',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
      footwear: [
        {
          name: 'Mochi',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Buy 2 Get 20% Off',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Aldo',
          locality: 'Phoenix Marketcity',
          discountPercent: 18,
          discountReason: 'Premium Collection Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      accessories: [
        {
          name: 'Armani Exchange',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Summer Capsule Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '15% off on Axis Cards',
        },
        {
          name: 'Calvin Klein',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 15,
          discountReason: 'Summer Launch Offer',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
    },
    tip: 'Celebrate love in style. A sophisticated dress or tailored blazer with elegant heels and delicate jewelry sets the perfect anniversary mood.',
    icon: '💝',
  },

  party: {
    eventName: 'Party Night',
    split: { clothing: 0.5, footwear: 0.3, accessories: 0.2 },
    stores: {
      clothing: [
        {
          name: 'Superdry',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Summer Drop Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'American Eagle',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Denim Fest Offer',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Calvin Klein',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 15,
          discountReason: 'Premium Collection Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
      footwear: [
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 30,
          discountReason: 'RCB Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 25,
          discountReason: 'Air Max Launch',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
      ],
      accessories: [
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 18,
          discountReason: 'Accessories Flash Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Armani Exchange',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Summer Capsule Sale',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
    },
    tip: 'Turn heads on the dance floor! A sleek party shirt or dress paired with trendy sneakers or heels and bold accessories makes you the life of the party.',
    icon: '🎉',
  },

  casual: {
    eventName: 'Casual Day Out',
    split: { clothing: 0.45, footwear: 0.35, accessories: 0.2 },
    stores: {
      clothing: [
        {
          name: "Levi's",
          locality: 'FC Road',
          discountPercent: 20,
          discountReason: '501 Day Special',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
        {
          name: 'American Eagle',
          locality: 'Camp',
          discountPercent: 20,
          discountReason: 'Buy 2 Get 20% Off',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Westside',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Weekend Sale',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
      ],
      footwear: [
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Originals Drop Sale',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 10,
          discountReason: 'Footwear Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
      ],
      accessories: [
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Weekend Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 12,
          discountReason: 'Accessories Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
    },
    tip: 'Keep it relaxed but stylish. Comfortable denim, breathable tees, sporty sneakers, and minimal accessories make the perfect casual ensemble.',
    icon: '👕',
  },

  festive: {
    eventName: 'Festival Celebration',
    split: { clothing: 0.55, footwear: 0.2, accessories: 0.25 },
    stores: {
      clothing: [
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Festive Dhamaka Sale',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Jaihind Retail',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Monsoon Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Pallod',
          locality: 'Camp',
          discountPercent: 12,
          discountReason: 'Festive Season Offer',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
      ],
      footwear: [
        {
          name: 'Mochi',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Buy 2 Get 20% Off',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Metro Shoes',
          locality: 'MG Road',
          discountPercent: 15,
          discountReason: 'Festive Collection',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      accessories: [
        {
          name: 'Tanishq',
          locality: 'Jangli Maharaj Road',
          discountPercent: 10,
          discountReason: 'Making Charges 50% Off',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
        {
          name: 'Swamini Sarees',
          locality: 'Laxmi Road',
          discountPercent: 20,
          discountReason: 'Annual Pooja Collection',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
    },
    tip: 'Festivals are for dressing up! Rich ethnic fabrics, embroidered footwear, and traditional accessories bring out the celebratory spirit.',
    icon: '🎊',
  },

  college: {
    eventName: 'College Essentials',
    split: { clothing: 0.5, footwear: 0.35, accessories: 0.15 },
    stores: {
      clothing: [
        {
          name: "Levi's",
          locality: 'FC Road',
          discountPercent: 20,
          discountReason: 'Student Discount',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
        {
          name: 'American Eagle',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Denim Fest Offer',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 20,
          discountReason: 'Student Special',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
      ],
      footwear: [
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 30,
          discountReason: 'RCB Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Student Discount',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
      ],
      accessories: [
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Student Accessories Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Lifestyle',
          locality: 'Phoenix Marketcity',
          discountPercent: 12,
          discountReason: 'Accessories Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
    },
    tip: 'College style is all about self-expression. Mix and match comfortable jeans, graphic tees, cool sneakers, and fun accessories to create your signature look.',
    icon: '🎓',
  },

  date: {
    eventName: 'Date Night',
    split: { clothing: 0.5, footwear: 0.25, accessories: 0.25 },
    stores: {
      clothing: [
        {
          name: 'Tommy Hilfiger',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Pre-Season Launch',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Mango',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 20,
          discountReason: 'Summer Edit Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Calvin Klein',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 15,
          discountReason: 'Premium Collection Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
      footwear: [
        {
          name: 'Aldo',
          locality: 'Phoenix Marketcity',
          discountPercent: 18,
          discountReason: 'Premium Collection Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
        {
          name: 'Mochi',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Buy 2 Get 20% Off',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
      accessories: [
        {
          name: 'Armani Exchange',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Summer Capsule Sale',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '15% off on Axis Cards',
        },
        {
          name: 'Tommy Hilfiger',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Watches & Belts Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
      ],
    },
    tip: 'Strike the perfect balance between casual and polished. A smart-casual shirt, fitted chinos, sleek loafers, and a classic watch make a lasting impression.',
    icon: '💕',
  },

  gym: {
    eventName: 'Gym & Activewear',
    split: { clothing: 0.4, footwear: 0.45, accessories: 0.15 },
    stores: {
      clothing: [
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 25,
          discountReason: 'Air Max Launch',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Originals Drop Sale',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 30,
          discountReason: 'RCB Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
      ],
      footwear: [
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 10,
          discountReason: 'All Footwear Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Performance Range Discount',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
      ],
      accessories: [
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 15,
          discountReason: 'Gym Bag & Cap Bundle',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
        {
          name: 'Adidas',
          locality: 'Phoenix Marketcity',
          discountPercent: 12,
          discountReason: 'Accessories Sale',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '5% cashback on SBI',
        },
      ],
    },
    tip: 'Performance meets style. Invest in moisture-wicking activewear, supportive training shoes, and a sturdy gym bag to crush your fitness goals in comfort.',
    icon: '🏋️',
  },

  vacation: {
    eventName: 'Vacation Wardrobe',
    split: { clothing: 0.5, footwear: 0.3, accessories: 0.2 },
    stores: {
      clothing: [
        {
          name: 'Mango',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 20,
          discountReason: 'Summer Edit Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Superdry',
          locality: 'Phoenix Marketcity',
          discountPercent: 20,
          discountReason: 'Summer Drop Collection',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'American Eagle',
          locality: 'Camp',
          discountPercent: 25,
          discountReason: 'Denim Fest Offer',
          bankName: 'Axis',
          cardVariant: 'Flipkart Visa',
          extraDiscount: '5% cashback on Axis',
        },
      ],
      footwear: [
        {
          name: 'Puma',
          locality: 'Baner High Street',
          discountPercent: 30,
          discountReason: 'RCB Collection Launch',
          bankName: 'SBI',
          cardVariant: 'Elite Debit',
          extraDiscount: '₹500 off on SBI Debit',
        },
        {
          name: 'Nike',
          locality: 'Amanora Mall, Kharadi',
          discountPercent: 10,
          discountReason: 'Footwear Sale',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '10% off on ICICI Cards',
        },
      ],
      accessories: [
        {
          name: 'Shoppers Stop',
          locality: 'Phoenix Marketcity',
          discountPercent: 15,
          discountReason: 'Travel Accessories Offer',
          bankName: 'HDFC',
          cardVariant: 'Millennia',
          extraDiscount: '10% off on HDFC Cards',
        },
        {
          name: 'Calvin Klein',
          locality: 'Highstreet Mall, Baner',
          discountPercent: 15,
          discountReason: 'Summer Launch Offer',
          bankName: 'ICICI',
          cardVariant: 'Amazon Pay Credit',
          extraDiscount: '2% reward points on ICICI',
        },
      ],
    },
    tip: 'Pack light but pack right! Versatile pieces you can layer, comfortable walking shoes, and a stylish backpack or tote are vacation essentials.',
    icon: '✈️',
  },
};

// Default config for unrecognized events
const DEFAULT_CONFIG: EventConfig = {
  eventName: 'General Shopping',
  split: { clothing: 0.45, footwear: 0.3, accessories: 0.25 },
  stores: {
    clothing: [
      {
        name: 'Shoppers Stop',
        locality: 'Phoenix Marketcity',
        discountPercent: 15,
        discountReason: 'Store-wide Sale',
        bankName: 'HDFC',
        cardVariant: 'Millennia',
        extraDiscount: '10% off on HDFC Cards',
      },
      {
        name: 'Westside',
        locality: 'Amanora Mall, Kharadi',
        discountPercent: 12,
        discountReason: 'Seasonal Offer',
        bankName: 'SBI',
        cardVariant: 'Elite Debit',
        extraDiscount: '₹500 off on SBI Debit',
      },
    ],
    footwear: [
      {
        name: 'Bata',
        locality: 'FC Road',
        discountPercent: 15,
        discountReason: 'Store-wide Discount',
        bankName: 'SBI',
        cardVariant: 'Elite Debit',
        extraDiscount: '₹500 off on SBI Debit',
      },
      {
        name: 'Mochi',
        locality: 'Phoenix Marketcity',
        discountPercent: 20,
        discountReason: 'Buy 2 Get 20% Off',
        bankName: 'HDFC',
        cardVariant: 'Millennia',
        extraDiscount: '10% off on HDFC Cards',
      },
    ],
    accessories: [
      {
        name: 'Lifestyle',
        locality: 'Phoenix Marketcity',
        discountPercent: 12,
        discountReason: 'Accessories Sale',
        bankName: 'Axis',
        cardVariant: 'Flipkart Visa',
        extraDiscount: '5% cashback on Axis',
      },
      {
        name: 'Shoppers Stop',
        locality: 'Phoenix Marketcity',
        discountPercent: 15,
        discountReason: 'Accessories Offer',
        bankName: 'HDFC',
        cardVariant: 'Millennia',
        extraDiscount: '10% off on HDFC Cards',
      },
    ],
  },
  tip: 'Shop smart — look for seasonal discounts and credit card offers to maximize your savings on quality apparel.',
  icon: '🛍️',
};

// =============================================================================
// TYPES
// =============================================================================

export interface PlanBreakdownItem {
  category: string;
  allocated: number;
  color: string;
  icon: string;
}

export interface PlanItem {
  id: string;
  category: string;
  storeName: string;
  storeLocality: string;
  recommendedItem: string;
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  discountReason: string;
  bankTip: {
    bankName: string;
    cardVariant: string;
    extraDiscount: string;
  };
  styleTip: string;
}

interface ShoppingPlan {
  budget: number;
  eventName: string;
  eventIcon: string;
  eventTip: string;
  breakdown: PlanBreakdownItem[];
  items: PlanItem[];
  grandTotalOriginal: number;
  grandTotalSale: number;
  storeSavings: number;
  bankSavings: number;
  finalPayable: number;
}

// =============================================================================
// KEYWORD → EVENT MAPPING
// =============================================================================

const KEYWORD_MAP: [string[], string][] = [
  [['engagement', 'ring ceremony', 'roka', 'sagai', 'mangni'], 'engagement'],
  [['wedding', 'shaadi', 'marriage', 'baraat', 'reception'], 'wedding'],
  [['diwali', 'deepavali', 'festival of lights'], 'diwali'],
  [['interview', 'job interview', 'placement', 'corporate'], 'interview'],
  [['birthday', 'bday', "b'day"], 'birthday'],
  [['anniversary', 'anniv', 'marriage anniversary'], 'anniversary'],
  [['party', 'club', 'night out', 'pub', 'club night'], 'party'],
  [['casual', 'daily wear', 'everyday', 'regular', 'day out', 'hangout'], 'casual'],
  [['festive', 'festival', 'celebration', 'puja', 'navratri', 'ganesh', 'holi', 'eid', 'christmas'], 'festive'],
  [['college', 'university', 'student', 'campus'], 'college'],
  [['date', 'dinner date', 'romantic', 'valentine'], 'date'],
  [['gym', 'workout', 'fitness', 'sport', 'activewear', 'running', 'training'], 'gym'],
  [['vacation', 'holiday', 'trip', 'travel', 'beach', 'resort', 'goa'], 'vacation'],
];

// =============================================================================
// CATEGORY CONFIG
// =============================================================================

const CATEGORY_META: Record<string, { color: string; icon: string; label: string }> = {
  Clothing: { color: '#db2777', icon: '👔', label: 'Clothing' },
  Footwear: { color: '#f59e0b', icon: '👞', label: 'Footwear' },
  Accessories: { color: '#8b5cf6', icon: '⌚', label: 'Accessories' },
};

const ITEM_NAMES: Record<string, string[]> = {
  Clothing: [
    'Premium Ethnic Kurta', 'Designer Saree', 'Tailored Blazer', 'Embroidered Sherwani',
    'Silk Lehenga', 'Cotton Linen Shirt', 'Designer Dress', 'Party Wear Gown',
    'Classic Polo T-Shirt', 'Slim Fit Jeans', 'Casual Button-Down', 'Graphic Tee',
    'Chinos', 'Linen Trousers', 'Denim Jacket', 'Cashmere Sweater',
  ],
  Footwear: [
    'Handcrafted Mojaris', 'Leather Loafers', 'Embroidered Juttis', 'Classic Oxfords',
    'Running Shoes', 'Canvas Sneakers', 'Chunky Sneakers', 'Strappy Heels',
    'Ballet Flats', 'Kolhapuri Chappals', 'Slide Sandals', 'Training Shoes',
  ],
  Accessories: [
    'Statement Watch', 'Silver Anklets', 'Beaded Necklace', 'Leather Belt',
    'Designer Sunglasses', 'Silk Stole', 'Embroidered Clutch', 'Gold-Plated Earrings',
    'Bangle Set', 'Minimalist Bracelet', 'Printed Scarf', 'Gym Bag',
  ],
};

// =============================================================================
// UTILITY: Match event from prompt keywords
// =============================================================================

function matchEvent(prompt: string): EventConfig {
  const lower = prompt.toLowerCase();
  for (const [keywords, eventKey] of KEYWORD_MAP) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return EVENT_CONFIG[eventKey];
    }
  }
  return DEFAULT_CONFIG;
}

// =============================================================================
// UTILITY: Extract budget from prompt
// =============================================================================

function extractBudget(prompt: string): number {
  // Step 1: Normalize — remove ₹ symbol, commas, and extra whitespace
  const normalized = prompt.replace(/[₹$€]/g, '').replace(/,/g, '');

  // Step 2: Check for "k" suffix pattern (e.g., "30k", "30 k", "30K")
  const kMatch = normalized.match(/(\d+)\s*k\b/i);
  if (kMatch) {
    const val = parseInt(kMatch[1], 10);
    if (val >= 1 && val <= 500) {
      return val * 1000; // "30k" → 30000
    }
  }

  // Step 3: Find the largest standalone number (handles plain and comma-stripped)
  const numbers = normalized.match(/\b(\d+)\b/g);
  if (numbers) {
    const candidates = numbers
      .map((n) => parseInt(n, 10))
      .filter((n) => n >= 500 && n <= 500000)
      .sort((a, b) => b - a);
    if (candidates.length > 0) {
      return candidates[0];
    }
  }

  // Step 4: Fallback — any 3+ digit number
  const anyNumber = normalized.match(/\b(\d{3,})\b/);
  if (anyNumber) {
    const val = parseInt(anyNumber[1], 10);
    if (val >= 100) return val;
  }

  return 10000; // sensible default budget
}

// =============================================================================
// UTILITY: Parse bank discount percentage from extraDiscount string
// =============================================================================

function parseBankDiscountPct(extraDiscount: string): number {
  // Match patterns like "10% off", "₹500 off", "15% cashback", "2% reward"
  const pctMatch = extraDiscount.match(/(\d+)\s*%/);
  if (pctMatch) {
    return parseInt(pctMatch[1], 10);
  }
  // Fixed amount like "₹500 off" → estimate as 3%
  const fixedMatch = extraDiscount.match(/₹\s*(\d+)/);
  if (fixedMatch) {
    return 3; // conservative estimate for fixed-amount offers
  }
  return 5; // default estimate
}

// =============================================================================
// UTILITY: Pick a random item from array
// =============================================================================

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// =============================================================================
// UTILITY: Format INR
// =============================================================================

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// UTILITY: Map PlanItem to ProductOffer for OfferDetailsModal
// =============================================================================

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
// CORE: generatePlan — the dynamic plan engine
// =============================================================================

function generatePlan(prompt: string): ShoppingPlan {
  const budget = extractBudget(prompt);
  const config = matchEvent(prompt);

  const { split, stores } = config;

  const categories = ['Clothing', 'Footwear', 'Accessories'] as const;
  const splitMap: Record<string, number> = {
    Clothing: split.clothing,
    Footwear: split.footwear,
    Accessories: split.accessories,
  };

  // Build breakdown
  const breakdown: PlanBreakdownItem[] = categories.map((cat) => ({
    category: cat,
    allocated: Math.round(budget * splitMap[cat]),
    color: CATEGORY_META[cat].color,
    icon: CATEGORY_META[cat].icon,
  }));

  // Generate plan items — pick stores per category
  const items: PlanItem[] = [];
  let itemCounter = 0;

  // Map category name to stores key (lowercase)
  const categoryToStoreKey: Record<string, keyof typeof stores> = {
    Clothing: 'clothing',
    Footwear: 'footwear',
    Accessories: 'accessories',
  };

  for (const cat of categories) {
    const catAllocated = Math.round(budget * splitMap[cat]);
    const storeKey = categoryToStoreKey[cat];
    const catStores = stores[storeKey];
    // For higher budgets, generate 2 items per category; for lower, just 1
    const itemCount = budget >= 30000 ? 2 : 1;

    for (let i = 0; i < itemCount; i++) {
      const store = i < catStores.length ? catStores[i] : pick(catStores);
      const subAllocated = Math.round(catAllocated / itemCount);
      const discountPct = store.discountPercent;
      const originalPrice = Math.round(subAllocated * (1 + discountPct / 100));
      const salePrice = subAllocated;
      const itemName = pick(ITEM_NAMES[cat]);

      itemCounter++;
      items.push({
        id: `plan-${itemCounter}`,
        category: cat,
        storeName: store.name,
        storeLocality: store.locality,
        recommendedItem: itemName,
        originalPrice,
        salePrice,
        discountPercent: discountPct,
        discountReason: store.discountReason,
        bankTip: {
          bankName: store.bankName,
          cardVariant: store.cardVariant,
          extraDiscount: store.extraDiscount,
        },
        styleTip: config.tip,
      });
    }
  }

  // Calculate totals
  const grandTotalOriginal = items.reduce((sum, item) => sum + item.originalPrice, 0);
  const grandTotalSale = items.reduce((sum, item) => sum + item.salePrice, 0);
  const storeSavings = grandTotalOriginal - grandTotalSale;

  // Calculate per-item bank savings from actual bank offer percentages
  const bankSavings = items.reduce((sum, item) => {
    const bankPct = parseBankDiscountPct(item.bankTip.extraDiscount);
    return sum + Math.round(item.salePrice * bankPct / 100);
  }, 0);

  const finalPayable = grandTotalSale - bankSavings;

  return {
    budget,
    eventName: config.eventName,
    eventIcon: config.icon,
    eventTip: config.tip,
    breakdown,
    items,
    grandTotalOriginal,
    grandTotalSale,
    storeSavings,
    bankSavings,
    finalPayable,
  };
}

// =============================================================================
// MAIN: SmartPlan Component
// =============================================================================

export default function SmartPlan() {
  const [prompt, setPrompt] = useState('');
  const [currentPlan, setCurrentPlan] = useState<ShoppingPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<ProductOffer | null>(null);

  const stores = useAppStore((s) => s.stores);

  const handleGenerate = useCallback(() => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    // Simulate AI processing delay for smooth transition
    setTimeout(() => {
      const plan = generatePlan(prompt);
      setCurrentPlan(plan);
      setIsGenerating(false);
      setHasGenerated(true);
    }, 1200);
  }, [prompt]);

  const handleReset = useCallback(() => {
    setPrompt('');
    setCurrentPlan(null);
    setHasGenerated(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleGenerate();
      }
    },
    [handleGenerate],
  );

  const savedPlans = useAppStore((s) => s.savedPlans);
  const saveSmartPlan = useAppStore((s) => s.saveSmartPlan);

  // Group items by category for display
  const itemsByCategory = currentPlan
    ? currentPlan.items.reduce<Record<string, PlanItem[]>>((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
      }, {})
    : {};

  // Derive a stable plan ID from budget + event + timestamp (changes only when the plan changes)
  const planId = useMemo(() => {
    if (!currentPlan) return '';
    const itemIds = currentPlan.items.map((i) => i.id).sort().join(',');
    return `${currentPlan.eventName.replace(/\s+/g, '-').toLowerCase()}-${currentPlan.budget}-${itemIds}`;
  }, [currentPlan]);

  const isPlanSaved = savedPlans.some((p) => p.id === planId);

  const handleSaveAll = useCallback(() => {
    if (!currentPlan || isPlanSaved) return;
    const savedPlan = {
      id: planId,
      budget: currentPlan.budget,
      eventName: currentPlan.eventName,
      eventIcon: currentPlan.eventIcon,
      eventTip: currentPlan.eventTip,
      breakdown: currentPlan.breakdown,
      items: currentPlan.items,
      grandTotalOriginal: currentPlan.grandTotalOriginal,
      grandTotalSale: currentPlan.grandTotalSale,
      storeSavings: currentPlan.storeSavings,
      bankSavings: currentPlan.bankSavings,
      finalPayable: currentPlan.finalPayable,
      createdAt: new Date().toISOString(),
    };
    saveSmartPlan(savedPlan);
  }, [currentPlan, planId, isPlanSaved, saveSmartPlan]);

  // Build WhatsApp share text for the whole plan — dynamically from currentPlan
  const planShareText = useMemo(() => {
    if (!currentPlan) return '';
    const lines: string[] = [
      `🛍️ *My AI Shopping Plan — ${currentPlan.eventName}*`,
      `💰 Budget: ${formatINR(currentPlan.budget)}`,
      '',
    ];
    currentPlan.items.forEach((item, i) => {
      lines.push(`${i + 1}. *${item.storeName}* — ${item.recommendedItem}`);
      lines.push(`   ${formatINR(item.originalPrice)} → ${formatINR(item.salePrice)} (${item.discountPercent}% off)`);
      if (item.bankTip) {
        lines.push(`   💳 Use ${item.bankTip.bankName} Card for extra savings`);
      }
    });
    const storeSavings = currentPlan.grandTotalOriginal - currentPlan.grandTotalSale;
    const totalSavings = storeSavings + currentPlan.bankSavings;
    const finalTotal = currentPlan.grandTotalSale - currentPlan.bankSavings;
    lines.push('');
    lines.push(`💸 Total Savings: ${formatINR(totalSavings)} | Final: ${formatINR(finalTotal)}`);
    lines.push('👉 Generated via Easy Shopping App Smart Planner');
    return lines.join('\n');
  }, [currentPlan]);

  const waPlanLink = `https://wa.me/?text=${encodeURIComponent(planShareText)}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 via-white to-white">
      <div className="max-w-2xl mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-200 mb-3">
            <Sparkles size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">Smart Shopping Planner</h1>
          <p className="text-sm text-gray-500 mt-1.5 max-w-md mx-auto leading-relaxed">
            Tell us your occasion and budget — we'll build a personalized shopping plan with store picks, discounts, and bank offers.
          </p>
        </div>

        {/* Input Area */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-3">
          <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">
            What are you shopping for?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="E.g., Engagement ceremony shopping with budget ₹25,000"
            rows={3}
            className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-300 placeholder-gray-400 transition-all"
            disabled={isGenerating}
          />
          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-sm py-3 rounded-xl shadow-md shadow-pink-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Generating Plan...
                </>
              ) : (
                <>
                  <Zap size={18} />
                  Generate Smart Plan
                </>
              )}
            </button>
            {hasGenerated && !isGenerating && (
              <button
                onClick={handleReset}
                className="px-4 py-3 text-sm font-medium text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
              >
                Reset
              </button>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5">
            {[
              'Engagement budget 25000',
              'Diwali shopping ₹20000',
              'Interview outfit 15000',
              'Wedding 50000',
              'Birthday party 10000',
            ].map((chip) => (
              <button
                key={chip}
                onClick={() => {
                  setPrompt(chip);
                  if (hasGenerated) {
                    setHasGenerated(false);
                    setCurrentPlan(null);
                  }
                }}
                disabled={isGenerating}
                className="text-[11px] px-2.5 py-1.5 bg-pink-50 text-pink-700 rounded-full hover:bg-pink-100 border border-pink-100 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Skeleton */}
        {isGenerating && (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 bg-gray-100 rounded-2xl" />
            <div className="h-40 bg-gray-100 rounded-2xl" />
            <div className="h-40 bg-gray-100 rounded-2xl" />
          </div>
        )}

        {/* Generated Plan */}
        {currentPlan && !isGenerating && (
          <div className="space-y-5">
            {/* Event Header Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 p-5 text-white shadow-lg shadow-pink-200">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{currentPlan.eventIcon}</span>
                <div>
                  <h2 className="text-lg font-extrabold">{currentPlan.eventName}</h2>
                  <p className="text-xs text-pink-100 mt-0.5">
                    Budget:{' '}
                    <span className="font-bold">{formatINR(currentPlan.budget)}</span>
                  </p>
                </div>
              </div>
              <p className="text-xs text-pink-100 mt-3 leading-relaxed opacity-90">
                💡 {currentPlan.eventTip}
              </p>
            </div>

            {/* Budget Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <BudgetBreakdown breakdown={currentPlan.breakdown} grandTotal={currentPlan.budget} />
            </div>

            {/* Shopping Itinerary — grouped by category */}
            {Object.entries(itemsByCategory).map(([category, catItems]) => (
              <div key={category} className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{CATEGORY_META[category]?.icon || '🛍️'}</span>
                  <h3 className="text-sm font-extrabold text-gray-700 uppercase tracking-wide">
                    {category}
                  </h3>
                  <span className="text-xs text-gray-400">
                    ({catItems.length} store{catItems.length > 1 ? 's' : ''})
                  </span>
                </div>
                {catItems.map((item) => {
                  const matchedStore = stores.find(
                    (s) => s.name.toLowerCase() === item.storeName.toLowerCase(),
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
                                matchedStore ? String(matchedStore.id) : undefined,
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
            ))}

            {/* Savings Maximizer */}
            <SavingsMaximizer
              grandTotalOriginal={currentPlan.grandTotalOriginal}
              grandTotalSale={currentPlan.grandTotalSale}
              storeSavings={currentPlan.storeSavings}
              bankSavings={currentPlan.bankSavings}
              finalPayable={currentPlan.finalPayable}
              eventName={currentPlan.eventName}
            />

            {/* Share / Save Row */}
            <div className="flex gap-3">
              <a
                href={waPlanLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm py-3 rounded-xl shadow-md shadow-green-200 transition-all active:scale-[0.98] cursor-pointer"
              >
                <Share2 size={16} />
                Share Plan
              </a>
              <button
                onClick={handleSaveAll}
                disabled={isPlanSaved}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold text-sm py-3 rounded-xl shadow-sm transition-all active:scale-[0.98] ${
                  isPlanSaved
                    ? 'bg-green-50 border border-green-200 text-green-700 cursor-default'
                    : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                {isPlanSaved ? (
                  <>
                    <CheckCircle size={16} className="text-green-600" />
                    Plan Saved!
                  </>
                ) : (
                  <>
                    <Heart size={16} className="text-[#db2777]" />
                    Save Plan
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Empty State (not yet generated) */}
        {!currentPlan && !isGenerating && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-pink-50 mb-4">
              <ShoppingBag size={32} className="text-pink-300" />
            </div>
            <h3 className="text-sm font-bold text-gray-400">Your smart plan will appear here</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
              Enter your occasion and budget above, then tap "Generate Smart Plan" to get started.
            </p>
          </div>
        )}
      </div>

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}