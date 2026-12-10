import { useMemo, useState } from 'react';
import { mockStores, mockPromotions, type Promotion } from '../data/mockData';
import { MapPin, Calendar, Shield, Info } from 'lucide-react';
import SaveButton from '../components/SaveButton';
import ReminderButton from '../components/ReminderButton';
import WhatsAppShareButton from '../components/WhatsAppShareButton';
import OfferDetailsModal from '../components/OfferDetailsModal';

const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

function isBlocked(name: string): boolean {
  const lower = name.toLowerCase();
  return BLOCKED_KEYWORDS.some((kw) => lower.includes(kw));
}

const TIER_ORDER: Record<string, number> = {
  upcoming: 0,
  current: 1,
  annual_sale: 2,
};

export default function AllPuneOffersPage() {
  const [selectedOffer, setSelectedOffer] = useState<Promotion | null>(null);

  const { upcomingDeals, ongoingDeals } = useMemo(() => {
    const now = new Date();

    const allActive = (mockPromotions || []).filter((p) => {
      if (new Date(p.end_date) < now) return false;
      if (isBlocked(p.brand_name)) return false;
      return true;
    });

    const sorted = [...allActive].sort((a, b) => {
      const tierDiff = (TIER_ORDER[a.tier] ?? 9) - (TIER_ORDER[b.tier] ?? 9);
      if (tierDiff !== 0) return tierDiff;
      if (a.tier === 'upcoming') {
        return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
      }
      return new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
    });

    const upcoming = sorted.filter((p) => p.tier === 'upcoming');
    const ongoing = sorted.filter((p) => p.tier === 'current' || p.tier === 'annual_sale');

    return { upcomingDeals: upcoming, ongoingDeals: ongoing };
  }, []);

  const getStore = (storeId: string | null) =>
    (mockStores || []).find((s) => s.id === storeId && !isBlocked(s.name));

  const citySummary = useMemo(() => {
    const localities = new Set<string>();
    (mockStores || [])
      .filter((s) => !isBlocked(s.name))
      .forEach((s) => localities.add(s.locality));
    return Array.from(localities).sort();
  }, []);

  return (
    <div className="px-4 pb-8">
      {/* Page Header */}
      <div className="mt-3 mb-4 p-4 rounded-2xl bg-gradient-to-br from-fuchsia-50 to-pink-50 border border-fuchsia-200 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">🔥</span>
          <h1 className="text-xl font-extrabold text-fuchsia-700">
            All Pune Offers
          </h1>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">
          City-wide override — showing{' '}
          <span className="font-semibold text-fuchsia-600">
            {upcomingDeals.length + ongoingDeals.length} active deals
          </span>{' '}
          across <span className="font-semibold text-fuchsia-600">{citySummary.length} localities</span> in
          Pune, regardless of your neighborhood selection.
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {citySummary.slice(0, 8).map((loc) => (
            <span
              key={loc}
              className="text-[10px] px-2 py-0.5 rounded-full bg-white text-fuchsia-600 font-medium border border-fuchsia-200"
            >
              {loc}
            </span>
          ))}
          {citySummary.length > 8 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-fuchsia-400 font-medium border border-fuchsia-200">
              +{citySummary.length - 8} more
            </span>
          )}
        </div>
      </div>

      {/* Rule 1 Shield */}
      <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-gray-50 rounded-xl border border-gray-200">
        <Shield className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <p className="text-xs text-gray-500">
          🛡️ Showing retail apparel brands only · Industrial/manufacturing endpoints excluded
        </p>
      </div>

      {/* Upcoming Section */}
      {upcomingDeals.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <h2 className="text-base font-bold text-gray-900">
              ⚡ Upcoming Deals
            </h2>
            <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
              {upcomingDeals.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {upcomingDeals.map((promo) => {
              const store = getStore(promo.store_id);
              const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(promo.brand_name)}&background=db2777&color=fff&size=120&font-size=0.4&bold=true`;

              return (
                <div
                  key={promo.id}
                  className="bg-white rounded-2xl shadow-sm border border-amber-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="relative bg-gradient-to-br from-amber-50 to-yellow-50 h-32 flex items-center justify-center">
                      <img
                        src={imageUrl}
                        alt={promo.brand_name}
                        className="w-20 h-20 rounded-xl object-cover shadow-sm"
                        loading="lazy"
                      />
                      <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-white shadow-sm animate-pulse">
                        ⚡ Starts {daysUntil(promo.start_date)}
                      </span>
                      <SaveButton promotion={promo} size="sm" className="absolute top-1.5 right-1.5" />
                      <WhatsAppShareButton promotion={promo} size="sm" className="absolute bottom-1.5 left-1.5" />
                      <ReminderButton promotion={promo} size="sm" className="absolute bottom-1.5 right-1.5" />
                    </div>

                    <div className="p-3 pb-2">
                      <h3 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2">
                        {promo.title}
                      </h3>

                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-5 h-5 rounded-full bg-fuchsia-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-bold text-fuchsia-600">
                            {promo.brand_name.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-600 truncate">{promo.brand_name}</span>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold text-fuchsia-600">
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

                      <div className="mt-2 text-[10px] text-amber-700 font-medium bg-amber-50 rounded-md px-2 py-1 text-center">
                        {formatDateRange(promo.start_date, promo.end_date)}
                      </div>
                    </div>
                  </div>

                  <div className="px-3 pb-3">
                    <button
                      type="button"
                      onClick={() => setSelectedOffer(promo)}
                      className="w-full py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                      More Info
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ongoing Section */}
      {ongoingDeals.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <h2 className="text-base font-bold text-gray-900">
              ● Live Offers Across Pune
            </h2>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
              {ongoingDeals.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {ongoingDeals.map((promo) => {
              const store = getStore(promo.store_id);
              const imageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(promo.brand_name)}&background=0d9488&color=fff&size=120&font-size=0.4&bold=true`;

              return (
                <div
                  key={promo.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 h-32 flex items-center justify-center">
                      <img
                        src={imageUrl}
                        alt={promo.brand_name}
                        className="w-20 h-20 rounded-xl object-cover shadow-sm"
                        loading="lazy"
                      />
                      <span
                        className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          promo.tier === 'current'
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                            : 'bg-blue-100 text-blue-700 border border-blue-300'
                        }`}
                      >
                        {promo.tier === 'current' ? '● Live' : '📅 Annual'}
                      </span>

                      {promo.tier === 'current' && (
                        <span className="absolute top-2 right-3 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      )}

                      <SaveButton promotion={promo} size="sm" className="absolute top-1.5 right-1.5" />
                      <WhatsAppShareButton promotion={promo} size="sm" className="absolute bottom-1.5 left-1.5" />
                    </div>

                    <div className="p-3 pb-2">
                      <h3 className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2">
                        {promo.title}
                      </h3>

                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-5 h-5 rounded-full bg-fuchsia-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-bold text-fuchsia-600">
                            {promo.brand_name.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-600 truncate">{promo.brand_name}</span>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold text-fuchsia-600">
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

                      <div className="mt-2 text-[10px] text-gray-500 font-medium bg-gray-50 rounded-md px-2 py-1 text-center">
                        {formatDateRange(promo.start_date, promo.end_date)}
                      </div>
                    </div>
                  </div>

                  <div className="px-3 pb-3">
                    <button
                      type="button"
                      onClick={() => setSelectedOffer(promo)}
                      className="w-full py-1.5 rounded-lg bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                      More Info
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty State */}
      {upcomingDeals.length === 0 && ongoingDeals.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No active offers found across Pune</p>
          <p className="text-xs mt-1">Check back later for new deals</p>
        </div>
      )}

      {/* Offer Details Modal */}
      <OfferDetailsModal
        offer={selectedOffer}
        store={selectedOffer ? getStore(selectedOffer.store_id) : null}
        onClose={() => setSelectedOffer(null)}
      />
    </div>
  );
}

function daysUntil(dateStr: string): string {
  const now = new Date();
  const target = new Date(dateStr);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return `in ${diff} days`;
}

function formatDateRange(startStr: string, endStr: string): string {
  const start = new Date(startStr);
  const end = new Date(endStr);
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  return `${start.toLocaleDateString('en-US', options)} → ${end.toLocaleDateString('en-US', options)}`;
}