import { useState, useMemo, useCallback } from 'react';
import { useAppStore, type IntentFilters } from '../store/appStore';
import { X, Search, Tag } from 'lucide-react';

// =============================================================================
// IntentDetailsScreen — Screen 3: Refine Your Search
//
// Matches WelcomeScreen & PreferenceScreen design system:
// - Max-width 880px centered container
// - Single active category tab (exclusive selection)
// - Clothing type pills rendered per active category only
// - Per-category isolated state: { men: [...], women: [...], kids: [...] }
// - Budget: manual number input
// - Footer: Previous / Next button row with cross-page validation
// =============================================================================

// ── NavigationRow — Reusable top / bottom navigation bar ─────────────────
//     Previous (left), Skip for now (center), Next (right)
//     Uses CSS Grid grid-cols-3 for perfect centering regardless of button widths.
//     Compact variant for the top row; full size for the bottom row.
// =============================================================================

interface NavigationRowProps {
  onPrevious: () => void;
  onNext: () => void;
  onSkip: () => void;
  isNextEnabled: boolean;
  skippedPage2: boolean;
}

function NavigationRow({
  onPrevious,
  onNext,
  onSkip,
  isNextEnabled,
  skippedPage2,
}: NavigationRowProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPrevious}
        className="py-1.5 px-3 rounded-2xl text-sm font-semibold transition-all duration-300
                    bg-white border-2 border-gray-200 text-gray-600
                    hover:border-gray-300 hover:bg-gray-50 active:scale-[0.98]"
      >
        Previous
      </button>

      <button
        type="button"
        onClick={onSkip}
        aria-disabled={skippedPage2}
        className={`py-1.5 px-3 rounded-2xl text-sm font-medium transition-all duration-300
                    ${skippedPage2
                        ? 'text-gray-300 cursor-not-allowed opacity-60 bg-transparent'
                        : 'text-gray-400 hover:text-gray-600 bg-transparent hover:bg-gray-100'
                    }`}
      >
        Skip for now
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={!isNextEnabled}
        className={`py-1.5 px-3 rounded-2xl text-sm font-bold transition-all duration-300
                    ${isNextEnabled
                        ? 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 text-white shadow-xl shadow-pink-300/50 hover:shadow-2xl hover:shadow-pink-400/50 active:scale-[0.98] cursor-pointer'
                        : 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed opacity-60'
                    }`}
      >
        Next
      </button>
    </div>
  );
}

// ── Clothing types keyed by category (comprehensive, category-specific) ──
export const CLOTHING_TYPES_BY_CATEGORY: Record<string, string[]> = {
  Men: [
    'T-Shirts',
    'Casual Shirts',
    'Formal Shirts',
    'Jeans',
    'Trousers',
    'Suits',
    'Blazers',
    'Shorts',
    'Track Pants',
    'Activewear',
    'Kurta Sets',
    'Ethnic Wear',
    'Innerwear',
  ],
  Women: [
    'Tops',
    'T-Shirts',
    'Dresses',
    'Kurtas & Kurtis',
    'Sarees',
    'Jeans',
    'Trousers',
    'Skirts',
    'Leggings & Jeggings',
    'Activewear',
    'Sleepwear',
    'Lingerie',
  ],
  Kids: [
    'Frocks & Dresses',
    'Rompers & Onesies',
    'T-Shirts',
    'Shirts',
    'Jeans',
    'Shorts',
    'Track Pants',
    'Night Suits',
    'Ethnic Wear',
    'Sweaters',
    'Bodysuits',
  ],
};

// Standard category tab order
const CATEGORIES = ['Men', 'Women', 'Kids'] as const;
type Category = (typeof CATEGORIES)[number];

// ── Per-category selected items state shape ──────────────────────────────
interface SelectedItemsByCategory {
  men: string[];
  women: string[];
  kids: string[];
}

const EMPTY_SELECTION: SelectedItemsByCategory = {
  men: [],
  women: [],
  kids: [],
};

// Map category display name to the key in SelectedItemsByCategory
const CATEGORY_KEY_MAP: Record<string, keyof SelectedItemsByCategory> = {
  Men: 'men',
  Women: 'women',
  Kids: 'kids',
};

// =============================================================================
// Props
// =============================================================================
interface IntentDetailsScreenProps {
  onApply: (filters: IntentFilters) => void;
  onSkip: () => void;
  onBack: () => void;
  onGoToWelcome: () => void;
}

export default function IntentDetailsScreen({
  onApply,
  onSkip,
  onBack,
  onGoToWelcome,
}: IntentDetailsScreenProps) {
  const intentFilters = useAppStore((s) => s.intentFilters);
  const setIntentFilters = useAppStore((s) => s.setIntentFilters);
  const selectedStoreIds = useAppStore((s) => s.selectedStoreIds);
  const selectedOnlineIds = useAppStore((s) => s.selectedOnlineIds);

  // ── Single active category (exclusive, not multi-select) ───────────────
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

  // ── Per-category isolated selected clothing types ──────────────────────
  const [selectedItems, setSelectedItems] = useState<SelectedItemsByCategory>(EMPTY_SELECTION);

  const [budget, setBudget] = useState<number | ''>(
    intentFilters.budget ?? '',
  );

  // ── Clothing type local search ─────────────────────────────────────────
  const [clothingSearch, setClothingSearch] = useState('');

  // ── Has the user skipped Page 2 (no stores AND no online selected)? ────
  const skippedPage2 = selectedStoreIds.length === 0 && selectedOnlineIds.length === 0;

  // ── Total selected items across all categories ─────────────────────────
  const totalSelectedCount = useMemo(
    () =>
      selectedItems.men.length +
      selectedItems.women.length +
      selectedItems.kids.length,
    [selectedItems],
  );

  // ── Does the user have any clothing type OR category selection? ────────
  const hasClothingSelection = activeCategory !== null || totalSelectedCount > 0;

  // ── Available clothing types based on active tab (conditional render) ──
  const availableClothingTypes = useMemo(() => {
    if (activeCategory === null) return [] as string[];

    const types = CLOTHING_TYPES_BY_CATEGORY[activeCategory] ?? [];

    // Apply local clothing search filter
    const query = clothingSearch.toLowerCase().trim();
    if (query) {
      return types.filter((ct: string) => ct.toLowerCase().includes(query));
    }
    return types;
  }, [activeCategory, clothingSearch]);

  // ── Active category key (lowercase) for accessing selectedItems ────────
  const activeKey = activeCategory !== null ? CATEGORY_KEY_MAP[activeCategory] : null;

  // ── Toggle a category tab (exclusive — only one active at a time) ──────
  const selectCategory = useCallback((cat: Category) => {
    setActiveCategory((prev) => (prev === cat ? null : cat));
    setClothingSearch('');
  }, []);

  // ── Toggle a clothing type within the active category only ─────────────
  const toggleClothingType = useCallback(
    (ct: string) => {
      if (activeKey === null) return;
      setSelectedItems((prev) => {
        const current = prev[activeKey];
        const next = current.includes(ct)
          ? current.filter((c: string) => c !== ct)
          : [...current, ct];
        return { ...prev, [activeKey]: next };
      });
    },
    [activeKey],
  );

  // ── Check if a clothing type is selected in the active category ────────
  const isClothingTypeSelected = useCallback(
    (ct: string) => {
      if (activeKey === null) return false;
      return selectedItems[activeKey].includes(ct);
    },
    [activeKey, selectedItems],
  );

  // ── Are all clothing types in the active category selected? ────────────
  const allClothingTypesSelected = useMemo(() => {
    if (activeKey === null || availableClothingTypes.length === 0) return false;
    const current = selectedItems[activeKey];
    return availableClothingTypes.every((ct) => current.includes(ct));
  }, [activeKey, availableClothingTypes, selectedItems]);

  // ── Select / Deselect all clothing types in the active category ────────
  const toggleSelectAllClothingTypes = useCallback(() => {
    if (activeKey === null || availableClothingTypes.length === 0) return;
    setSelectedItems((prev) => ({
      ...prev,
      [activeKey]: allClothingTypesSelected ? [] : [...availableClothingTypes],
    }));
  }, [activeKey, availableClothingTypes, allClothingTypesSelected]);

  // ── Clear all selected clothing types across all categories ────────────
  const clearAllClothingSelections = useCallback(() => {
    setSelectedItems(EMPTY_SELECTION);
  }, []);

  // ── Remove a specific clothing type from any category (for selection summary) ──
  const removeClothingType = useCallback(
    (ct: string, catDisplayName: string) => {
      const key = CATEGORY_KEY_MAP[catDisplayName];
      if (!key) return;
      setSelectedItems((prev) => ({
        ...prev,
        [key]: prev[key].filter((c: string) => c !== ct),
      }));
    },
    [],
  );

  // ── Derive intent filters from per-category state (flatten for store) ──
  const deriveIntentFilters = useCallback((): IntentFilters => {
    const categories: string[] = [];
    const clothingTypes: string[] = [];

    if (selectedItems.men.length > 0) {
      categories.push('Men');
      clothingTypes.push(...selectedItems.men);
    }
    if (selectedItems.women.length > 0) {
      categories.push('Women');
      clothingTypes.push(...selectedItems.women);
    }
    if (selectedItems.kids.length > 0) {
      categories.push('Kids');
      clothingTypes.push(...selectedItems.kids);
    }

    return {
      categories,
      clothingTypes,
      clothingTypesByCategory: {
        men: selectedItems.men,
        women: selectedItems.women,
        kids: selectedItems.kids,
      },
      budget: budget === '' ? null : budget,
      applied: true,
    };
  }, [selectedItems, budget]);

  // ── Validation: user must select on Page 2 OR Page 3 ───────────────────
  const handleNext = useCallback(() => {
    const filters = deriveIntentFilters();
    setIntentFilters(filters);
    onApply(filters);
  }, [deriveIntentFilters, setIntentFilters, onApply]);

  const handleSkip = useCallback(() => {
    // Block Skip only if nothing was selected on Page 2 AND nothing on Page 3
    if (skippedPage2 && !hasClothingSelection) {
      alert(
        'You must select at least one Store or one Clothing Type before you can proceed.',
      );
      return;
    }
    onSkip();
  }, [skippedPage2, hasClothingSelection, onSkip]);

  // ── Enable Next button when user has selected something ────────────────
  const isNextEnabled = hasClothingSelection;

  // ── Categories that have at least one selected clothing type ───────────
  const categoriesWithSelections = useMemo(() => {
    const result: { display: string; key: keyof SelectedItemsByCategory; items: string[] }[] = [];
    if (selectedItems.men.length > 0) {
      result.push({ display: 'Men', key: 'men', items: selectedItems.men });
    }
    if (selectedItems.women.length > 0) {
      result.push({ display: 'Women', key: 'women', items: selectedItems.women });
    }
    if (selectedItems.kids.length > 0) {
      result.push({ display: 'Kids', key: 'kids', items: selectedItems.kids });
    }
    return result;
  }, [selectedItems]);

  const hasSelection = categoriesWithSelections.length > 0;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="w-full max-w-[880px] mx-auto flex flex-col flex-1 px-4 sm:px-6 md:px-8">

        {/* Top Navigation: Logo only */}
        <div className="flex items-center pt-4 pb-2 sm:pt-6 sm:pb-4">
          <button
            type="button"
            onClick={onGoToWelcome}
            className="flex items-center gap-2"
          >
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
          </button>
        </div>

        {/* Header */}
        <div className="pb-1 sm:pb-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Refine Your Search
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-gray-500">
            Tell us what you're looking for so we can find the best deals.
          </p>
        </div>

        {/* Top Navigation — grouped right-aligned for quick access */}
        <div className="pb-4 border-b border-gray-100 mb-4 flex justify-end">
          <NavigationRow
            onPrevious={onBack}
            onNext={handleNext}
            onSkip={handleSkip}
            isNextEnabled={isNextEnabled}
            skippedPage2={skippedPage2}
          />
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto pb-6">
          {/* CATEGORY — Exclusive single-select tabs */}
          <section className="mb-8">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Category
            </h3>
            <div className="flex justify-start gap-2 overflow-visible">
              {CATEGORIES.map((cat) => {
                const selected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => selectCategory(cat)}
                    className={`
                      flex-1 sm:flex-none w-full sm:w-[130px] max-w-[140px] py-2.5 px-4
                      rounded-xl text-sm font-semibold border-2 transition-all duration-200
                      ${
                        selected
                          ? 'bg-fuchsia-50 border-fuchsia-400 text-fuchsia-700 shadow-sm shadow-fuchsia-200/40'
                          : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-100'
                      }
                    `}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* CLOTHING TYPE — Conditionally rendered per active category */}
          <section className="mb-8">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Clothing Type
              {activeCategory !== null && (
                <span className="ml-1 text-fuchsia-600">
                  — {activeCategory}
                  <span className="text-xs font-normal text-gray-400 ml-1">
                    ({selectedItems[CATEGORY_KEY_MAP[activeCategory]].length} selected)
                  </span>
                </span>
              )}
            </h3>

            {/* If no category is selected, show a hint */}
            {activeCategory === null && (
              <p className="text-sm text-gray-400 py-4">
                Select a category above to browse clothing types.
              </p>
            )}

            {/* Only render clothing types when a category is active */}
            {activeCategory !== null && (
              <>
                {/* Local clothing type search bar */}
                <div className="relative mb-4 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={clothingSearch}
                    onChange={(e) => setClothingSearch(e.target.value)}
                    placeholder={`Search ${activeCategory.toLowerCase()}'s clothing types...`}
                    className="w-full pl-9 pr-9 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-300 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100"
                  />
                  {clothingSearch && (
                    <button
                      type="button"
                      onClick={() => setClothingSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Select All / Deselect All toggle */}
                <div className="mb-3">
                  <button
                    type="button"
                    onClick={toggleSelectAllClothingTypes}
                    className="text-xs text-[#db2777] hover:underline font-medium"
                  >
                    {allClothingTypesSelected ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                {/* Pill buttons for the active category only */}
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  {availableClothingTypes.length > 0 ? (
                    availableClothingTypes.map((ct) => {
                      const selected = isClothingTypeSelected(ct);
                      return (
                        <button
                          key={ct}
                          type="button"
                          onClick={() => toggleClothingType(ct)}
                          className={`
                            inline-flex items-center px-3.5 py-2 rounded-xl text-[13px] font-medium
                            border-2 transition-all duration-200
                            ${
                              selected
                                ? 'bg-fuchsia-50 border-fuchsia-400 text-fuchsia-700 shadow-sm shadow-fuchsia-200/40'
                                : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-100'
                            }
                          `}
                        >
                          {ct}
                        </button>
                      );
                    })
                  ) : (
                    <p className="text-sm text-gray-400 py-4">
                      No clothing types match "{clothingSearch}" in {activeCategory}.
                    </p>
                  )}
                </div>
              </>
            )}
          </section>

          {/* BUDGET — Manual number input */}
          <section className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              Budget
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Set your maximum budget per item
            </p>

            <div className="w-full max-w-[280px]">
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400 pointer-events-none">
                  ₹
                </span>
                <input
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBudget(val === '' ? '' : Number(val));
                  }}
                  placeholder="Budget up to"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-300 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
            </div>
          </section>

          {/* SELECTION SUMMARY — Grouped by category (no leakage, isolated state) */}
          {hasSelection && (
            <section className="mb-4 p-4 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Your Selection
                </h3>
                <button
                  type="button"
                  onClick={clearAllClothingSelections}
                  className="text-xs text-[#db2777] hover:underline font-medium"
                >
                  Clear All
                </button>
              </div>

              {categoriesWithSelections.map(({ display, items }) => (
                <div key={display} className="mb-3 last:mb-0">
                  <h4 className="text-xs font-semibold text-gray-700 mb-1.5">
                    {display}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((ct) => (
                      <span
                        key={ct}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-fuchsia-100 text-fuchsia-700 text-xs font-medium border border-fuchsia-200"
                      >
                        {ct}
                        <button
                          type="button"
                          onClick={() => removeClothingType(ct, display)}
                          className="ml-0.5 hover:text-fuchsia-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* FOOTER — Bottom Navigation (Previous | Skip for now | Next) — centered */}
        <div className="pt-4 pb-6 sm:pt-6 sm:pb-8 border-t border-gray-100 flex justify-center">
          <NavigationRow
            onPrevious={onBack}
            onNext={handleNext}
            onSkip={handleSkip}
            isNextEnabled={isNextEnabled}
            skippedPage2={skippedPage2}
          />
        </div>
      </div>
    </div>
  );
}