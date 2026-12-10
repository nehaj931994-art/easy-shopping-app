import { Zap } from 'lucide-react';
import type { PromoBrand } from '../data/homePageData';

// =============================================================================
// HomeBrandSlider — Horizontal scrollable row of brand logo cards
//
// • CSS scroll-snap for native mobile swipe
// • Standardized square cards with brand initials + gradient
// • "Upcoming" badge on items with upcoming offers (offer priority rule)
// • Hidden scrollbar for clean look
// =============================================================================

interface Props {
  brands: PromoBrand[];
}

export default function HomeBrandSlider({ brands }: Props) {
  if (brands.length === 0) return null;

  return (
    <section className="mb-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-rose-400 to-pink-500" />
          <h3 className="text-sm font-bold text-gray-900">Top Brands</h3>
        </div>
        <span className="text-[10px] text-gray-400">
          {brands.length} brands
        </span>
      </div>

      {/* Scroll Container */}
      <div
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth
                   scrollbar-hide pb-1
                   [&::-webkit-scrollbar]:hidden
                   [-ms-overflow-style:none]
                   [scrollbar-width:none]"
      >
        {brands.map((brand) => (
          <article
            key={brand.id}
            className="snap-start shrink-0 w-[110px] sm:w-[130px] 
                       bg-white rounded-xl shadow-sm border border-gray-100 
                       overflow-hidden hover:shadow-md active:scale-[0.98] 
                       transition-all cursor-pointer"
          >
            {/* Brand Logo Area — gradient block with letter */}
            <div
              className={`h-20 sm:h-24 bg-gradient-to-br ${brand.gradient} flex items-center justify-center relative`}
            >
              <span className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-md">
                {brand.name.charAt(0)}
              </span>

              {/* Offer Status Badge */}
              <span
                className={`absolute top-1.5 left-1.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full border
                  ${brand.offerStatus === 'Upcoming'
                    ? 'bg-amber-400 text-amber-900 border-amber-300 animate-pulse'
                    : brand.offerStatus === 'New'
                    ? 'bg-emerald-500 text-white border-emerald-400'
                    : 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}
              >
                {brand.offerStatus === 'Upcoming' && (
                  <Zap className="w-2.5 h-2.5 inline mr-0.5" fill="currentColor" />
                )}
                {brand.offerStatus}
              </span>
            </div>

            {/* Brand Info */}
            <div className="p-2 sm:p-2.5 text-center">
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                {brand.name}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5 truncate">
                {brand.offerCount} offers
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}