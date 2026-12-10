import { Zap, MapPin, Star } from 'lucide-react';
import type { TopStoreEntry } from '../data/homePageData';

// =============================================================================
// TopStoresGrid — 2x2 grid (mobile) / horizontal slider (desktop) of top stores
//
// • "New" badge on newly launched stores
// • Locality + offer count displayed
// • CSS scroll-snap on mobile for horizontal swipe
// =============================================================================

interface Props {
  stores: TopStoreEntry[];
}

export default function TopStoresGrid({ stores }: Props) {
  if (stores.length === 0) return null;

  return (
    <section className="mb-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-amber-400 to-orange-500" />
          <h3 className="text-sm font-bold text-gray-900">Top Stores</h3>
        </div>
        <span className="text-[10px] text-gray-400">
          {stores.length} stores
        </span>
      </div>

      {/* ── Desktop: 2-column grid ────────────────────────────────── */}
      <div className="hidden sm:grid sm:grid-cols-2 gap-3">
        {stores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>

      {/* ── Mobile: horizontal scroll-snap slider ─────────────────── */}
      <div
        className="sm:hidden flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth
                   scrollbar-hide pb-1
                   [&::-webkit-scrollbar]:hidden
                   [-ms-overflow-style:none]
                   [scrollbar-width:none]"
      >
        {stores.map((store) => (
          <div key={store.id} className="snap-start shrink-0 w-[75vw] max-w-[280px]">
            <StoreCard store={store} />
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Shared StoreCard sub-component ───────────────────────────────────────────
function StoreCard({ store }: { store: TopStoreEntry }) {
  return (
    <article
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden
                 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer h-full"
    >
      {/* Gradient header */}
      <div
        className={`h-16 sm:h-20 bg-gradient-to-br ${store.gradient} flex items-center justify-center relative`}
      >
        <span className="text-lg sm:text-xl font-extrabold text-white drop-shadow-md">
          {store.name.charAt(0)}
        </span>

        {/* New badge */}
        {store.isNew && (
          <span className="absolute top-2 right-2 flex items-center gap-0.5 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-400 shadow-md">
            <Zap className="w-2.5 h-2.5" fill="currentColor" />
            New
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
              {store.name}
            </h4>
            <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-400">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{store.locality}</span>
            </div>
          </div>
          <span className="flex items-center gap-0.5 shrink-0 bg-gray-50 text-[10px] font-medium text-gray-600 px-2 py-0.5 rounded-full">
            <Star className="w-3 h-3 text-amber-500" fill="currentColor" />
            {store.offerCount}
          </span>
        </div>
      </div>
    </article>
  );
}