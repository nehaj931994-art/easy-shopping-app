// =============================================================================
// AlphabetFilter — Reusable A-Z alphabet pill filter
//
// Used by both PreferenceScreen (Page 2) and FilterModal (Page 4) to ensure
// 100% visual and behavioral consistency across the app.
//
// Features:
// • Horizontal scrollable row of compact pill buttons (A-Z + All)
// • Active state: filled violet background, white text, shadow highlight
// • Inactive state: subtle gray outline pill with hover effect
// • Responsive: scroll-snap on narrow screens, centered flex-wrap otherwise
// =============================================================================

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export interface AlphabetFilterProps {
  /** Currently selected letter, or 'All' to show everything */
  selectedLetter: string;
  /** Called when user clicks a letter or 'All' */
  onSelect: (letter: string) => void;
}

export default function AlphabetFilter({
  selectedLetter,
  onSelect,
}: AlphabetFilterProps) {
  return (
    <div className="mb-3">
      {/* Label */}
      <p className="text-[11px] text-gray-400 font-medium text-center mb-1.5">
        Filter by first letter
      </p>

      {/* Pill row — horizontal scroll on mobile, centered wrap on desktop */}
      <div
        className="flex gap-1 pb-1
                   max-md:overflow-x-auto max-md:whitespace-nowrap max-md:snap-x max-md:snap-mandatory max-md:scroll-smooth
                   md:flex-wrap md:justify-center
                   scrollbar-hide
                   [&::-webkit-scrollbar]:hidden
                   [-ms-overflow-style:none]
                   [scrollbar-width:none]"
      >
        {/* "All" pill */}
        <button
          type="button"
          onClick={() => onSelect('All')}
          className={`shrink-0 snap-start px-3 py-1.5 rounded-lg text-[11px] font-semibold
            transition-all duration-200 border ${
            selectedLetter === 'All'
              ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200/40 scale-105'
              : 'bg-white text-gray-500 border-gray-200 hover:border-violet-300 hover:text-violet-600'
          }`}
        >
          All
        </button>

        {/* A-Z pills */}
        {ALPHABET.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => onSelect(letter)}
            className={`shrink-0 snap-start w-7 h-7 flex items-center justify-center
              rounded-lg text-[11px] font-semibold transition-all duration-200 border ${
              selectedLetter === letter
                ? 'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200/40 scale-105'
                : 'bg-white text-gray-500 border-gray-200 hover:border-violet-300 hover:text-violet-600'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}
