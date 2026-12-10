import { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Zap, TrendingUp, MapPin } from 'lucide-react';
import type { PuneTrendingItem } from '../data/puneTrending';

// =============================================================================
// TrendingCarousel — responsive, swipeable horizontal slider
//
// • CSS scroll-snap for native-feeling swipe on mobile
// • 1–1.5 cards peek on mobile, 3–4 on desktop
// • Upcoming items get a glowing badge & are shown first (data is pre-sorted)
// • Smooth left/right arrow navigation
// =============================================================================

interface Props {
  items: PuneTrendingItem[];
}

export default function TrendingCarousel({ items }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // ── Update arrow state on scroll ──────────────────────────────────
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, items]);

  // ── Arrow handlers ────────────────────────────────────────────────
  const scrollBy = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.querySelector('article')?.offsetWidth ?? 300;
    const gap = 16;
    const amount = cardWidth + gap;
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <div className="relative group/carousel">
      {/* ── Left Arrow ──────────────────────────────────────────────── */}
      {canScrollLeft && (
        <button
          onClick={() => scrollBy('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 shadow-lg border border-gray-200 flex items-center justify-center hover:bg-white hover:scale-110 active:scale-95 transition-all opacity-0 group-hover/carousel:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {/* ── Right Arrow ─────────────────────────────────────────────── */}
      {canScrollRight && (
        <button
          onClick={() => scrollBy('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 shadow-lg border border-gray-200 flex items-center justify-center hover:bg-white hover:scale-110 active:scale-95 transition-all opacity-0 group-hover/carousel:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          SCROLL CONTAINER — CSS scroll-snap for swipeable cards
          ═══════════════════════════════════════════════════════════════ */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth
                   scrollbar-hide pb-2 -mx-4 px-4
                   [&::-webkit-scrollbar]:hidden
                   [-ms-overflow-style:none]
                   [scrollbar-width:none]"
      >
        {items.map((item) => (
          <article
            key={item.id}
            className="snap-start shrink-0
                       w-[75vw] max-w-[300px]
                       sm:w-[42vw] sm:max-w-[280px]
                       lg:w-[26vw] lg:max-w-[260px]
                       bg-white rounded-2xl shadow-md border border-gray-100
                       overflow-hidden transition-all
                       hover:shadow-xl hover:-translate-y-1
                       active:scale-[0.98]"
          >
            {/* ── Placeholder image area with gradient ──────────────── */}
            <div
              className={`relative h-36 bg-gradient-to-br ${item.gradient} flex items-center justify-center overflow-hidden`}
            >
              {/* Decorative pattern overlay */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white_0%,transparent_60%)]" />

              {/* Center icon */}
              <TrendingUp className="w-12 h-12 text-white/80" />

              {/* ── Offer Status Badge ────────────────────────────────── */}
              {item.offerStatus === 'Upcoming' ? (
                <span className="absolute top-3 left-3 flex items-center gap-1.5 bg-amber-400 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg shadow-amber-300/50 animate-pulse border border-amber-300">
                  <Zap className="w-3 h-3" fill="currentColor" />
                  Upcoming Sale
                </span>
              ) : (
                <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md shadow-emerald-300/30 border border-emerald-400">
                  ● Live
                </span>
              )}
            </div>

            {/* ── Card Body ─────────────────────────────────────────── */}
            <div className="p-4">
              {/* Headline */}
              <h3 className="text-sm font-extrabold text-gray-900 leading-tight mb-1.5">
                {item.headline}
              </h3>

              {/* Brand name */}
              <p className="text-xs font-semibold text-[#db2777] mb-1.5">
                {item.brandName}
              </p>

              {/* Subtext / offer description */}
              <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-3">
                {item.subtext}
              </p>

              {/* Location */}
              <div className="flex items-center gap-1 text-[10px] text-gray-400">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{item.location}</span>
              </div>

              {/* Category tag */}
              <span className="inline-block mt-2 text-[10px] font-medium text-gray-500 bg-gray-100 rounded-full px-2.5 py-0.5">
                {item.category}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* ── Swipe hint (mobile only) ───────────────────────────────── */}
      <div className="flex items-center justify-center gap-1.5 mt-2 sm:hidden">
        <span className="text-[10px] text-gray-400 flex items-center gap-1">
          <ChevronLeft className="w-3 h-3" />
          Swipe to explore
          <ChevronRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}