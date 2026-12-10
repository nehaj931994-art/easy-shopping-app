import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import {
  Sparkles,
  ArrowLeft,
  Wallet,
  ShoppingBag,
  MapPin,
  Tag,
  CreditCard,
  Gift,
  TrendingUp,
  Heart,
  Share2,
  Zap,
  ChevronRight,
  CircleDollarSign,
  BadgePercent,
  ShieldCheck,
  Info,
} from 'lucide-react';
import WhatsAppShareButton from '../components/WhatsAppShareButton';
import SaveButton from '../components/SaveButton';
import OfferDetailsModal from '../components/OfferDetailsModal';
import type { Promotion } from '../data/mockData';

interface PlanItem {
  id: string;
  category: 'Clothing' | 'Footwear' | 'Accessories';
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
  } | null;
  instagramTip?: string;
}

const ENGAGEMENT_PLAN: {
  budget: number;
  breakdown: { category: 'Clothing' | 'Footwear' | 'Accessories'; allocated: number; color: string }[];
  items: PlanItem[];
  grandTotalOriginal: number;
  grandTotalSale: number;
  bankSavings: number;
} = {
  budget: 20000,
  breakdown: [
    { category: 'Clothing', allocated: 12000, color: '#db2777' },
    { category: 'Footwear', allocated: 4000, color: '#f59e0b' },
    { category: 'Accessories', allocated: 4000, color: '#8b5cf6' },
  ],
  items: [
    {
      id: 'plan-item-001',
      category: 'Clothing',
      storeName: 'Pallod',
      storeLocality: 'Camp, East Street',
      recommendedItem: 'Designer Silk Kurta + Churidar Set',
      originalPrice: 14000,
      salePrice: 10500,
      discountPercent: 25,
      discountReason: 'Monsoon Collection Launch — 25% off store-wide',
      bankTip: {
        bankName: 'HDFC',
        cardVariant: 'HDFC Millennia Credit',
        extraDiscount: 'Extra 10% instant discount (Max ₹1,500)',
      },
      instagramTip: '📸 Style it with a contrast Nehru jacket for the engagement ceremony look',
    },
    {
      id: 'plan-item-002',
      category: 'Footwear',
      storeName: 'Shoppers Stop',
      storeLocality: 'Phoenix Marketcity, Viman Nagar',
      recommendedItem: 'Premium Leather Mojaris / Kolhapuri Sandals',
      originalPrice: 4500,
      salePrice: 3600,
      discountPercent: 20,
      discountReason: 'Flat 20% off on footwear — Weekend Special',
      bankTip: {
        bankName: 'ICICI',
        cardVariant: 'ICICI Amazon Pay Credit',
        extraDiscount: '5% cashback on POS swipe',
      },
      instagramTip: '👞 Pro tip: Break in your mojaris 2-3 days before the event',
    },
    {
      id: 'plan-item-003',
      category: 'Accessories',
      storeName: 'Lifestyle',
      storeLocality: 'Phoenix Marketcity, Viman Nagar',
      recommendedItem: 'Premium Watch + Pocket Square + Brooch Set',
      originalPrice: 5000,
      salePrice: 3500,
      discountPercent: 30,
      discountReason: 'Buy 2 Accessories, Get 30% off on the 3rd',
      bankTip: {
        bankName: 'Axis',
        cardVariant: 'Axis Flipkart Visa',
        extraDiscount: '5% cashback on Axis Bank POS swipes',
      },
      instagramTip: '⌚ Match your watch strap to your footwear for a cohesive look',
    },
  ],
  grandTotalOriginal: 23500,
  grandTotalSale: 17600,
  bankSavings: 1500,
};

const SAMPLE_PROMPTS = [
  {
    label: '🎉 Engagement Shopping',
    prompt: 'My budget is ₹20,000, and I want to plan shopping for an engagement event.',
  },
  {
    label: '💼 Job Interview',
    prompt: 'I need a formal outfit for a job interview. Budget ₹5,000.',
  },
  {
    label: '🎓 Graduation Day',
    prompt: 'Plan my graduation day look. Budget ₹8,000.',
  },
  {
    label: '🪔 Diwali Shopping',
    prompt: 'Diwali ethnic shopping for the family. Budget ₹15,000.',
  },
];

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function brandImageUrl(brandName: string): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(brandName)}&background=db2777&color=fff&size=120&font-size=0.4&bold=true`;
}

function categoryColor(category: PlanItem['category']) {
  switch (category) {
    case 'Clothing':
      return { bg: 'bg-pink-50', text: 'text-[#db2777]', border: 'border-pink-200', badge: 'bg-pink-100 text-pink-700 border-pink-300' };
    case 'Footwear':
      return { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700 border-amber-300' };
    case 'Accessories':
      return { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-700 border-purple-300' };
  }
}

function BudgetPieChart({ breakdown }: { breakdown: typeof ENGAGEMENT_PLAN.breakdown }) {
  const total = breakdown.reduce((sum, b) => sum + b.allocated, 0);
  let cumulative = 0;
  const segments = breakdown.map((b) => {
    const start = (cumulative / total) * 360;
    const size = (b.allocated / total) * 360;
    cumulative += b.allocated;
    return { ...b, start, size };
  });

  const gradient = segments
    .map((s) => `${s.color} ${s.start}deg ${s.start + s.size}deg`)
    .join(', ');

  return (
    <div className="flex flex-col items-center">
      <div
        className="w-36 h-36 rounded-full shadow-lg shadow-pink-200/30 border-4 border-white"
        style={{ background: `conic-gradient(${gradient})` }}
      />
      <div className="flex gap-4 mt-3 flex-wrap justify-center">
        {breakdown.map((b) => (
          <div key={b.category} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color }} />
            <span className="text-[10px] font-semibold text-gray-600">{b.category}</span>
            <span className="text-[10px] font-bold text-gray-800">{formatINR(b.allocated)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BudgetProgressBar({
  breakdown,
  grandTotal,
}: {
  breakdown: typeof ENGAGEMENT_PLAN.breakdown;
  grandTotal: number;
}) {
  return (
    <div className="space-y-2">
      {breakdown.map((b) => {
        const pct = Math.round((b.allocated / grandTotal) * 100);
        return (
          <div key={b.category}>
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-[11px] font-semibold text-gray-600 flex items-center gap-1">
                {b.category === 'Clothing' && <ShoppingBag className="w-3 h-3" />}
                {b.category === 'Footwear' && <Tag className="w-3 h-3" />}
                {b.category === 'Accessories' && <Gift className="w-3 h-3" />}
                {b.category}
              </span>
              <span className="text-[11px] font-bold text-gray-800">
                {formatINR(b.allocated)} ({pct}%)
              </span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${pct}%`, backgroundColor: b.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ItineraryCard({
  item,
  onMoreInfo,
}: {
  item: PlanItem;
  onMoreInfo: (promo: Promotion, locality: string) => void;
}) {
  const colors = categoryColor(item.category);
  const savings = item.originalPrice - item.salePrice;
  const savingsPct = Math.round((savings / item.originalPrice) * 100);

  const syntheticPromo: Promotion = useMemo(
    () => ({
      id: item.id,
      store_id: null,
      online_merchant_id: null,
      brand_name: item.storeName,
      tier: 'current',
      offer_type: 'instant_discount',
      title: `${item.category} — ${item.recommendedItem}`,
      description: `${item.recommendedItem} at ${item.storeName}. Original: ${formatINR(item.originalPrice)} → Sale: ${formatINR(item.salePrice)}. ${item.discountReason}`,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      threshold: 0,
      cap: 0,
      discount_percentage: savingsPct,
      bank_name: item.bankTip?.bankName,
      card_variant: item.bankTip?.cardVariant,
      exclusions: [],
      channel: 'offline',
      confidence_score: 1.0,
      source: 'ai_concierge',
      last_verified_at: new Date().toISOString(),
    }),
    [item, savingsPct],
  );

  return (
    <div className={`bg-white rounded-2xl shadow-sm border-2 ${colors.border} overflow-hidden hover:shadow-md transition-all group`}>
      <div className={`${colors.bg} px-4 py-3 flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <img
            src={brandImageUrl(item.storeName)}
            alt={item.storeName}
            className="w-10 h-10 rounded-xl shadow-sm"
            loading="lazy"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-bold ${colors.text}`}>{item.storeName}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-gray-500">
              <MapPin className="w-3 h-3" />
              {item.storeLocality}
            </div>
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${colors.badge}`}>
          {item.category}
        </span>
      </div>

      <div className="px-4 py-3 space-y-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            🎯 Recommended Item
          </p>
          <p className="text-sm font-bold text-gray-900 leading-snug">
            {item.recommendedItem}
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400 line-through">{formatINR(item.originalPrice)}</span>
            <span className="text-[10px] text-gray-400">Original MRP</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold text-[#db2777]">
              {formatINR(item.salePrice)}
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3" />
              Save {formatINR(savings)} ({savingsPct}%)
            </span>
          </div>
          <p className="text-[10px] text-gray-400 leading-relaxed">{item.discountReason}</p>
        </div>

        {item.bankTip && (
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-amber-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-amber-800 mb-0.5">
                💳 Use {item.bankTip.bankName} Card
              </p>
              <p className="text-[10px] text-amber-700 leading-relaxed">
                Swipe your <strong>{item.bankTip.cardVariant}</strong> — {item.bankTip.extraDiscount}
              </p>
            </div>
          </div>
        )}

        {item.instagramTip && (
          <div className="bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-xl p-3 flex items-start gap-2.5">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-pink-500" />
            </div>
            <p className="text-[10px] text-pink-700 leading-relaxed flex-1">
              {item.instagramTip}
            </p>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-4 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center gap-2">
        <SaveButton promotion={syntheticPromo} size="sm" />
        <WhatsAppShareButton promotion={syntheticPromo} size="sm" />
        <button
          type="button"
          onClick={() => onMoreInfo(syntheticPromo, item.storeLocality)}
          className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200 text-xs font-semibold transition-colors"
        >
          <Info className="w-3.5 h-3.5" />
          More Info
        </button>
      </div>
    </div>
  );
}

function SavingsMaximizer({
  items,
  grandTotalOriginal,
  grandTotalSale,
  bankSavings,
}: {
  items: PlanItem[];
  grandTotalOriginal: number;
  grandTotalSale: number;
  bankSavings: number;
}) {
  const storeSavings = grandTotalOriginal - grandTotalSale;
  const totalSavings = storeSavings + bankSavings;
  const finalTotal = grandTotalSale - bankSavings;

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-300 rounded-2xl overflow-hidden shadow-lg shadow-emerald-200/30">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <BadgePercent className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">💰 Savings Maximizer</h3>
          <p className="text-[10px] text-emerald-100">Optimal card × store pairing for maximum savings</p>
        </div>
      </div>

      <div className="px-4 py-3 space-y-2.5">
        {items
          .filter((item) => item.bankTip)
          .map((item) => (
            <div
              key={`bank-${item.id}`}
              className="flex items-center gap-3 p-2.5 bg-white rounded-xl border border-emerald-100"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold text-gray-800 leading-snug">
                  Swipe your{' '}
                  <span className="text-emerald-700">{item.bankTip?.bankName} Card</span>{' '}
                  at <span className="text-[#db2777]">{item.storeName}</span>
                </p>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {item.bankTip?.extraDiscount}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            </div>
          ))}
      </div>

      <div className="px-4 py-3 bg-white/60 border-t border-emerald-200 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-[11px] text-gray-500">Original Total</span>
          <span className="text-xs text-gray-400 line-through">{formatINR(grandTotalOriginal)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-semibold text-emerald-700">Store Discounts</span>
          <span className="text-xs font-bold text-emerald-600">− {formatINR(storeSavings)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-semibold text-emerald-700">Bank Card Savings</span>
          <span className="text-xs font-bold text-emerald-600">− {formatINR(bankSavings)}</span>
        </div>
        <div className="border-t border-emerald-200" />
        <div className="flex justify-between items-center pt-1">
          <span className="text-sm font-extrabold text-gray-900 flex items-center gap-1">
            <CircleDollarSign className="w-4 h-4 text-[#db2777]" />
            Final Price
          </span>
          <span className="text-lg font-extrabold text-[#db2777]">{formatINR(finalTotal)}</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-1 py-1.5 bg-emerald-100 rounded-lg">
          <Zap className="w-3.5 h-3.5 text-emerald-700" />
          <span className="text-[11px] font-bold text-emerald-800">
            Total Estimated Savings: {formatINR(totalSavings)} ({Math.round((totalSavings / grandTotalOriginal) * 100)}% off)
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EventConcierge() {
  const navigate = useNavigate();
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);

  const [prompt, setPrompt] = useState('');
  const [planGenerated, setPlanGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<{
    promo: Promotion;
    locality: string;
  } | null>(null);

  const handleGenerate = useCallback(() => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setPlanGenerated(true);
    }, 1200);
  }, [prompt]);

  const handleSamplePrompt = useCallback((sample: string) => {
    setPrompt(sample);
  }, []);

  const planPromos: Promotion[] = useMemo(
    () =>
      ENGAGEMENT_PLAN.items.map((item) => {
        const savings = item.originalPrice - item.salePrice;
        const savingsPct = Math.round((savings / item.originalPrice) * 100);
        return {
          id: item.id,
          store_id: null,
          online_merchant_id: null,
          brand_name: item.storeName,
          tier: 'current' as const,
          offer_type: 'instant_discount' as const,
          title: `${item.category} — ${item.recommendedItem}`,
          description: `${item.recommendedItem} at ${item.storeName}. Original: ${formatINR(item.originalPrice)} → Sale: ${formatINR(item.salePrice)}. ${item.discountReason}`,
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          threshold: 0,
          cap: 0,
          discount_percentage: savingsPct,
          exclusions: [],
          channel: 'offline' as const,
          confidence_score: 1.0,
          source: 'ai_concierge',
          last_verified_at: new Date().toISOString(),
        };
      }),
    [],
  );

  const allSaved = planPromos.every((p) => wishlistedItems.some((w) => w.id === p.id));
  const anySaved = planPromos.some((p) => wishlistedItems.some((w) => w.id === p.id));

  const handleSaveAll = () => {
    planPromos.forEach((p) => {
      if (!wishlistedItems.some((w) => w.id === p.id)) {
        addToWishlist(p);
      }
    });
  };

  const planShareText = useMemo(() => {
    const lines: string[] = [
      '🛍️ *My AI Shopping Plan — Engagement Event*',
      `💰 Budget: ${formatINR(ENGAGEMENT_PLAN.budget)}`,
      '',
    ];
    ENGAGEMENT_PLAN.items.forEach((item, i) => {
      lines.push(`${i + 1}. *${item.storeName}* — ${item.recommendedItem}`);
      lines.push(`   ${formatINR(item.originalPrice)} → ${formatINR(item.salePrice)} (${item.discountPercent}% off)`);
      if (item.bankTip) {
        lines.push(`   💳 Use ${item.bankTip.bankName} Card for extra savings`);
      }
    });
    const storeSavings = ENGAGEMENT_PLAN.grandTotalOriginal - ENGAGEMENT_PLAN.grandTotalSale;
    const totalSavings = storeSavings + ENGAGEMENT_PLAN.bankSavings;
    const finalTotal = ENGAGEMENT_PLAN.grandTotalSale - ENGAGEMENT_PLAN.bankSavings;
    lines.push('');
    lines.push(`💸 Total Savings: ${formatINR(totalSavings)} | Final: ${formatINR(finalTotal)}`);
    lines.push('👉 Generated via Easy Shopping App AI Concierge');
    return lines.join('\n');
  }, []);

  const waPlanLink = `https://wa.me/?text=${encodeURIComponent(planShareText)}`;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#db2777] to-[#e11d48] shadow-lg">
        <div className="px-4 pt-2 pb-4">
          <div className="flex items-center gap-3 mb-1">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AI Event Concierge</h1>
              <p className="text-[10px] text-pink-200">Smart shopping plans for every occasion</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-24">
        <div className="mt-4 bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-2">
            <Sparkles className="w-4 h-4 text-[#db2777]" />
            Describe your shopping need
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='E.g., "My budget is ₹20,000, and I want to plan shopping for an engagement event."'
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#db2777]/30 focus:border-[#db2777]/50 resize-none transition-all"
          />

          <div className="flex flex-wrap gap-2 mt-3">
            {SAMPLE_PROMPTS.map((sample) => (
              <button
                key={sample.label}
                onClick={() => handleSamplePrompt(sample.prompt)}
                className="px-3 py-1.5 rounded-full bg-pink-50 text-[11px] font-semibold text-[#db2777] border border-pink-200 hover:bg-pink-100 hover:border-pink-300 active:scale-95 transition-all whitespace-nowrap"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white text-sm font-bold shadow-lg shadow-pink-300/30 hover:shadow-xl hover:from-[#c71d6b] hover:to-[#d11a3f] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Smart Plan...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Smart Plan
              </>
            )}
          </button>
        </div>

        {planGenerated && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-[#db2777]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-800">Budget Summary</h2>
                  <p className="text-[10px] text-gray-500">Total: {formatINR(ENGAGEMENT_PLAN.budget)}</p>
                </div>
                <span className="ml-auto text-[10px] font-semibold bg-pink-100 text-[#db2777] px-2 py-0.5 rounded-full border border-pink-200">
                  Engagement Plan
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <BudgetPieChart breakdown={ENGAGEMENT_PLAN.breakdown} />
                <BudgetProgressBar
                  breakdown={ENGAGEMENT_PLAN.breakdown}
                  grandTotal={ENGAGEMENT_PLAN.budget}
                />
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-800">Your Shopping Itinerary</h2>
                  <p className="text-[10px] text-gray-500">Store-by-store optimized plan</p>
                </div>
                <span className="ml-auto text-[10px] font-semibold text-gray-400">
                  {ENGAGEMENT_PLAN.items.length} stops
                </span>
              </div>

              <div className="space-y-3">
                {ENGAGEMENT_PLAN.items.map((item, idx) => (
                  <div key={item.id} className="relative">
                    {idx < ENGAGEMENT_PLAN.items.length - 1 && (
                      <div className="absolute left-[38px] top-full w-0.5 h-4 bg-gradient-to-b from-pink-300 to-transparent z-0" />
                    )}
                    <div className="absolute left-3 -top-2.5 z-10 w-6 h-6 rounded-full bg-[#db2777] text-white text-[10px] font-bold flex items-center justify-center shadow-md shadow-pink-300/30">
                      {idx + 1}
                    </div>
                    <ItineraryCard
                      item={item}
                      onMoreInfo={(promo, locality) => setSelectedOffer({ promo, locality })}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-800">Bank & Savings Optimizer</h2>
                  <p className="text-[10px] text-gray-500">Maximum savings with the right card</p>
                </div>
              </div>

              <SavingsMaximizer
                items={ENGAGEMENT_PLAN.items}
                grandTotalOriginal={ENGAGEMENT_PLAN.grandTotalOriginal}
                grandTotalSale={ENGAGEMENT_PLAN.grandTotalSale}
                bankSavings={ENGAGEMENT_PLAN.bankSavings}
              />
            </section>

            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <h2 className="text-sm font-bold text-gray-800">Save & Share Your Plan</h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSaveAll}
                  disabled={allSaved}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${
                    allSaved
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                      : anySaved
                        ? 'bg-pink-50 text-[#db2777] border-2 border-[#db2777] hover:bg-pink-100'
                        : 'bg-gradient-to-r from-[#db2777] to-[#e11d48] text-white shadow-md shadow-pink-300/20 hover:shadow-lg'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={allSaved ? '#9ca3af' : anySaved ? '#db2777' : 'white'}
                  />
                  {allSaved ? 'All Saved ✓' : anySaved ? 'Update Wishlist' : 'Save Plan to Wishlist'}
                </button>

                <a
                  href={waPlanLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-green-500 text-white text-sm font-bold shadow-md shadow-green-300/20 hover:bg-green-600 hover:shadow-lg active:scale-95 transition-all"
                >
                  <Share2 className="w-4 h-4" />
                  Share to WhatsApp
                </a>
              </div>

              <p className="text-[10px] text-gray-400 text-center">
                Your plan stays saved in Wishlist for easy reference anytime
              </p>
            </section>
          </div>
        )}

        {!planGenerated && !isGenerating && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 rounded-full bg-pink-50 flex items-center justify-center mb-4">
              <Sparkles className="w-10 h-10 text-[#db2777]" />
            </div>
            <p className="text-sm font-bold text-gray-600 mb-1">
              Your AI Shopping Concierge
            </p>
            <p className="text-xs text-gray-400 max-w-[280px] leading-relaxed">
              Tell me your budget and the occasion, and I'll craft a smart, store-by-store shopping plan with maximum savings.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                <BadgePercent className="w-3 h-3" />
                Bank Offers Optimized
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-[10px] font-semibold text-amber-700 border border-amber-200">
                <MapPin className="w-3 h-3" />
                Store-by-Store Plan
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 text-[10px] font-semibold text-purple-700 border border-purple-200">
                <TrendingUp className="w-3 h-3" />
                Max Savings Guaranteed
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer?.promo ?? null}
        store={
          selectedOffer
            ? {
                name: selectedOffer.promo.brand_name,
                locality: selectedOffer.locality,
              }
            : null
        }
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}