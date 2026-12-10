import { Sparkles, Tag, Store, MapPin } from 'lucide-react';
import LocationSelector from './LocationSelector';

// =============================================================================
// WelcomeScreen — Refreshed Landing View (Screen 1)
// Multi-select location modal · resized CTA · fluid responsive layout
// =============================================================================

interface WelcomeScreenProps {
  onStartShopping: () => void;
}

/** Circle avatar used in social proof row */
function AvatarCircle({
  color,
  letter,
}: {
  color: string;
  letter: string;
}) {
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-white -ml-2 first:ml-0 shadow-sm"
      style={{ backgroundColor: color }}
    >
      {letter}
    </div>
  );
}

/** Feature tag pill */
function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-200 bg-white text-xs font-medium text-gray-700 shadow-sm">
      {icon}
      {label}
    </div>
  );
}

export default function WelcomeScreen({ onStartShopping }: WelcomeScreenProps) {

  // ── UI ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white flex flex-col overflow-x-hidden">
      {/* ──────────────────────────────────────────────────────────────── */}
      {/* MAX-WIDTH WRAPPER — centers on desktop, full-width on mobile */}
      {/* ──────────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-[1140px] mx-auto flex flex-col flex-1 px-4 sm:px-6 md:px-8">

        {/* ── Top Navigation ──────────────────────────────────────────── */}
        <div className="flex items-center justify-between pt-4 pb-2 sm:pt-6 sm:pb-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
              }}
            >
              <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-base sm:text-lg font-bold text-gray-900 tracking-tight">
              easyshopping
            </span>
          </div>

          {/* Location pill — reusable multi-select component */}
          <LocationSelector />
        </div>

        {/* ── Hero Illustration Card ──────────────────────────────────── */}
        <div
          className="mt-3 sm:mt-5 rounded-3xl px-5 py-6 sm:px-8 sm:py-10 md:px-10 md:py-12 flex flex-col md:flex-row items-center relative overflow-hidden gap-6 md:gap-8"
          style={{
            background: 'linear-gradient(135deg, #fff5f3 0%, #ffe4e1 40%, #ffd6e0 100%)',
          }}
        >
          {/* Illustration (stacked top on mobile, left on desktop) */}
          <div className="relative w-40 h-32 sm:w-48 sm:h-36 md:w-56 md:h-44 flex-shrink-0">
            {/* Rack bar */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 sm:w-44 h-1.5 rounded-full bg-gray-400" />
            {/* Rack poles */}
            <div className="absolute top-0 left-6 sm:left-8 w-1 h-5 sm:h-6 bg-gray-400 rounded-full" />
            <div className="absolute top-0 right-6 sm:right-8 w-1 h-5 sm:h-6 bg-gray-400 rounded-full" />
            {/* Hanging items */}
            <div className="absolute top-5 sm:top-6 left-8 sm:left-10 w-6 sm:w-7 h-12 sm:h-14 bg-pink-400 rounded-b-lg rounded-t-sm shadow-sm" />
            <div className="absolute top-5 sm:top-6 left-[46%] -translate-x-1/2 w-6 sm:w-7 h-10 sm:h-12 bg-gray-800 rounded-b-lg rounded-t-sm shadow-sm" />
            <div className="absolute top-5 sm:top-6 right-8 sm:right-10 w-6 sm:w-7 h-12 sm:h-14 bg-orange-400 rounded-b-lg rounded-t-sm shadow-sm" />
            {/* Shopping bag */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 sm:w-14 h-10 sm:h-12 bg-fuchsia-500 rounded-lg flex items-center justify-center shadow-lg">
              <Store className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            {/* Discount tag */}
            <div className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-[calc(-50%+44px)] sm:-translate-x-[calc(-50%+50px)] bg-white rounded-lg px-1.5 sm:px-2 py-0.5 shadow-md text-[8px] sm:text-[9px] font-bold text-gray-800 leading-tight text-center">
              <span className="text-gray-400 line-through text-[7px] sm:text-[8px]">₹2,499</span>{' '}
              <span className="text-fuchsia-600">₹899</span>
            </div>
            {/* Sparkles */}
            <span className="absolute top-2 sm:top-3 right-3 sm:right-4 text-yellow-400 text-xs sm:text-sm">✦</span>
            <span className="absolute top-11 sm:top-14 left-2 sm:left-3 text-yellow-400 text-[10px] sm:text-xs">✦</span>
            <span className="absolute bottom-5 sm:bottom-6 right-8 sm:right-10 text-yellow-400 text-[8px] sm:text-[10px]">✦</span>
          </div>

          {/* Feature Pills — inline on desktop, centered on mobile */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <FeaturePill
              icon={<Sparkles className="w-3 h-3 text-fuchsia-500" />}
              label="500+ Brands"
            />
            <FeaturePill
              icon={<Tag className="w-3 h-3 text-rose-500" />}
              label="Bank Offers"
            />
            <FeaturePill
              icon={<MapPin className="w-3 h-3 text-orange-500" />}
              label="Pune Exclusive"
            />
          </div>
        </div>

        {/* ── Headline (fluid responsive typography) ──────────────────── */}
        <h1 className="mt-5 sm:mt-6 md:mt-8 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight">
          Find the best{' '}
          <span
            className="text-transparent bg-clip-text"
            style={{
              backgroundImage: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
            }}
          >
            upcoming apparel sales
          </span>{' '}
          and bank discounts across Pune.
        </h1>

        {/* ── Subheadline ─────────────────────────────────────────────── */}
        <p className="mt-2 sm:mt-3 md:mt-4 text-xs sm:text-sm md:text-base text-gray-500 leading-relaxed">
          Curated deals from top stores — updated daily, just for you.
        </p>

        {/* ── Social Proof ────────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mt-3 sm:mt-4">
          <div className="flex items-center">
            <AvatarCircle color="#ec4899" letter="A" />
            <AvatarCircle color="#f97316" letter="P" />
            <AvatarCircle color="#a855f7" letter="R" />
            <AvatarCircle color="#eab308" letter="S" />
          </div>
          <span className="text-xs sm:text-sm font-semibold text-gray-700">
            12,400+ shoppers saving in Pune
          </span>
        </div>

        {/* ── Spacer (pushes CTA to bottom) ───────────────────────────── */}
        <div className="flex-1 min-h-[16px] sm:min-h-[24px]" />

        {/* ── Primary CTA — compact sizing, fluid width ───────────────── */}
        <div className="pb-2">
          <button
            type="button"
            onClick={onStartShopping}
            className="w-full max-w-md mx-auto py-2 px-5 rounded-2xl text-sm font-semibold tracking-wide text-white transition-all duration-300 flex items-center justify-center gap-2 hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
              boxShadow: '0 12px 32px -6px rgba(236,72,153,0.45)',
            }}
          >
            <Sparkles className="w-4 h-4" />
            Explore Deals
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>

          <p className="text-[10px] sm:text-[11px] text-gray-400 text-center mt-2 pb-6 sm:pb-8">
            No account needed · Free forever
          </p>
        </div>
      </div>

    </div>
  );
}