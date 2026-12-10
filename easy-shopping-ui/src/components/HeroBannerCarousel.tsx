import { useState, useEffect, useCallback, useRef } from 'react';
import { Zap } from 'lucide-react';
import type { HeroBanner } from '../data/homePageData';

// =============================================================================
// HeroBannerCarousel — Auto-sliding promotional banner carousel
//
// • 5-second auto-advance with smooth CSS transitions
// • Pagination dots at bottom-right
// • Upcoming banners get a glowing pulse badge (offer priority rule)
// • Pauses auto-advance on hover/touch
// =============================================================================

interface Props {
  banners: HeroBanner[];
}

const AUTO_ADVANCE_MS = 5000;

export default function HeroBannerCarousel({ banners }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = banners.length;

  const goTo = useCallback((index: number) => {
    setActiveIndex(((index % total) + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // ── Auto-advance timer ──────────────────────────────────────────
  useEffect(() => {
    if (isPaused || total <= 1) return;
    intervalRef.current = setInterval(goNext, AUTO_ADVANCE_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, goNext, total]);

  if (total === 0) return null;

  const banner = banners[activeIndex];

  return (
    <section
      className="relative w-full overflow-hidden rounded-2xl mb-6 group/hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* ═══════════════════════════════════════════════════════════════
          BANNER SLIDE — gradient background with text overlay
          ═══════════════════════════════════════════════════════════════ */}
      <div
        className={`relative bg-gradient-to-br ${banner.gradient} h-44 sm:h-52 lg:h-60 px-6 sm:px-8 flex flex-col justify-center 
                     transition-all duration-500 ease-in-out`}
        key={banner.id}
      >
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-white/5 translate-y-1/3 -translate-x-1/4" />

        {/* ── Offer Status Badge ──────────────────────────────────── */}
        <div className="relative z-10 mb-2">
          {banner.offerStatus === 'Upcoming' ? (
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-amber-900 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full shadow-lg shadow-amber-400/40 animate-pulse border border-amber-300">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="currentColor" />
              Upcoming
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-[10px] sm:text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm border border-white/30">
              ● Live
            </span>
          )}
        </div>

        {/* Title & Subtitle */}
        <h2 className="relative z-10 text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight mb-1.5">
          {banner.title}
        </h2>
        <p className="relative z-10 text-xs sm:text-sm text-white/80 max-w-lg leading-relaxed">
          {banner.subtitle}
        </p>

        {/* CTA */}
        <div className="relative z-10 mt-3">
          <button className="inline-flex items-center gap-1.5 bg-white text-gray-900 text-xs sm:text-sm font-bold px-4 py-2 rounded-full hover:bg-white/95 hover:scale-105 active:scale-95 transition-all shadow-lg">
            {banner.cta}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          PAGINATION DOTS — bottom-right overlay
          ═══════════════════════════════════════════════════════════════ */}
      {total > 1 && (
        <div className="absolute bottom-3 right-4 sm:right-6 z-20 flex items-center gap-1.5">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 ${
                i === activeIndex
                  ? 'w-5 h-2 bg-white shadow-md'
                  : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}