import type { ClothingCategory } from '../data/homePageData';

// =============================================================================
// CategoryCircleRow — Horizontal scrollable row of circular category avatars
//
// • CSS scroll-snap for native mobile swipe
// • Emoji + label inside a gradient circle
// • Hidden scrollbar for clean look
// • Responsive: scrollable on mobile, centered wrap on wider screens
// =============================================================================

interface Props {
  categories: ClothingCategory[];
}

export default function CategoryCircleRow({ categories }: Props) {
  if (categories.length === 0) return null;

  return (
    <section className="mb-6">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-fuchsia-400 to-violet-500" />
        <h3 className="text-sm font-bold text-gray-900">
          Shop by Category
        </h3>
      </div>

      {/* Scroll Container */}
      <div
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth
                   scrollbar-hide pb-1
                   [&::-webkit-scrollbar]:hidden
                   [-ms-overflow-style:none]
                   [scrollbar-width:none]"
      >
        {categories.map((cat) => (
          <button
            key={cat.id}
            className="snap-start shrink-0 flex flex-col items-center gap-1.5 w-[72px] 
                       hover:scale-105 active:scale-95 transition-transform focus:outline-none
                       group/cat"
            aria-label={`Shop ${cat.label}`}
          >
            {/* Circle with gradient + emoji */}
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br ${cat.gradient} 
                          flex items-center justify-center shadow-md group-hover/cat:shadow-lg
                          transition-shadow text-2xl sm:text-3xl`}
            >
              {cat.icon}
            </div>
            {/* Label */}
            <span className="text-[11px] sm:text-xs text-gray-700 font-medium text-center leading-tight line-clamp-2">
              {cat.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}