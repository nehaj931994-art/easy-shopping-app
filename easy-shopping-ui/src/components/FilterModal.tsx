import { useState, useMemo, useCallback } from 'react';
import { X, Store, Shirt, Search, Check, Package, Home, Globe, Building } from 'lucide-react';
import { useAppStore, type IntentFilters } from '../store/appStore';
import { ALL_ONLINE_MERCHANTS } from '../data/onlineMerchants';
import AlphabetFilter from './AlphabetFilter';

// =============================================================================
// FilterModal — Dynamic single-section overlay modal
//
// Modes:
//   - 'stores'   → Shows store list with In-Store / Online Hub / Brands tabs,
//                    compact search, A-Z alphabetical filter, and card grid
//   - 'types'    → Shows only the clothing types list with a local search bar
//                  DESIGN: Exact 1:1 match with IntentDetailsScreen (Page 3)
//
// Key behavior:
//   - No draft state — toggling a chip immediately commits to the Zustand store
//   - The results feed (Page 4) reactively updates in real-time as the user
//     interacts with the modal
//   - No "Apply" button needed — close is just dismissive (X button or backdrop)
//   - Strict data rule: Jaihind Retail ONLY, no Jaihind Mill
// =============================================================================

// ── Color palette for store/merchant initials ───────────────────────────────
const BRAND_COLORS = [
  '#6b21a8', '#059669', '#4f46e5', '#ca8a04', '#db2777', '#ea580c',
  '#d92d2a', '#0284c7', '#d97706', '#0d9488', '#2563eb', '#e11d48',
  '#65a30d', '#7c3aed', '#b45309', '#0891b2', '#c026d3', '#dc2626',
  '#9333ea',
];

function getColorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return BRAND_COLORS[Math.abs(hash) % BRAND_COLORS.length];
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

// =============================================================================
// StoreTab type — three-channel tab for consistent omnichannel UX
// =============================================================================
type StoreTab = 'offline' | 'online' | 'brands';

// =============================================================================
// Brand definitions for the Brands tab
// =============================================================================
interface OmnichannelBrand {
  id: string;
  name: string;
  type: 'omnichannel';
}

const OMNICHANNEL_BRANDS: OmnichannelBrand[] = [
  { id: 'brand-omn-001', name: 'Shoppers Stop', type: 'omnichannel' },
  { id: 'brand-omn-002', name: 'Westside', type: 'omnichannel' },
];

// =============================================================================
// StoreModeContent — Stores tab with 3-tab (Offline / Online / Brands),
// compact search, A-Z alphabetical filter, and card grid
// =============================================================================
interface StoreModeContentProps {
  //stores: import('../data/mockData').Store[];
   stores: any[];
  selectedStoreIds: string[];
  onToggleStore: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

function StoreModeContent({
  stores,
  selectedStoreIds,
  onToggleStore,
  searchQuery,
  setSearchQuery,
}: StoreModeContentProps) {
  const [tab, setTab] = useState<StoreTab>('offline');
  const [selectedLetter, setSelectedLetter] = useState('All');

  // ── Apparel-only stores, strictly Jaihind Retail (no Jaihind Mill) ───
  const apparelStores = useMemo(
    () =>
      stores.filter(
        (s) =>
          s.category === 'Apparel & Clothing' && s.name !== 'Jaihind Mill',
      ),
    [stores],
  );

  // ── Combined filter: tab + search + letter ───────────────────────────
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    if (tab === 'offline') {
      let result = apparelStores;
      if (selectedLetter !== 'All') {
        result = result.filter(
          (s) => s.name.charAt(0).toUpperCase() === selectedLetter,
        );
      }
      if (q) {
        result = result.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.locality.toLowerCase().includes(q),
        );
      }
      return result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (tab === 'online') {
      let result: Array<{ id: string; name: string }> = [...ALL_ONLINE_MERCHANTS];
      if (selectedLetter !== 'All') {
        result = result.filter(
          (m) => m.name.charAt(0).toUpperCase() === selectedLetter,
        );
      }
      if (q) {
        result = result.filter((m) => m.name.toLowerCase().includes(q));
      }
      return result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Brands tab: show omnichannel brands
      let result: Array<{ id: string; name: string; type: string }> = [...OMNICHANNEL_BRANDS];
      if (selectedLetter !== 'All') {
        result = result.filter(
          (b) => b.name.charAt(0).toUpperCase() === selectedLetter,
        );
      }
      if (q) {
        result = result.filter((b) => b.name.toLowerCase().includes(q));
      }
      return result.sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [tab, apparelStores, selectedLetter, searchQuery]);

  // ── Reset letter + search when switching tabs ────────────────────────
  const handleTabChange = (newTab: StoreTab) => {
    setTab(newTab);
    setSelectedLetter('All');
    setSearchQuery('');
  };

  // ── Counts for display ───────────────────────────────────────────────
  const offlineCount = apparelStores.length;
  const onlineCount = ALL_ONLINE_MERCHANTS.length;
  const brandsCount = OMNICHANNEL_BRANDS.length;

  // ── Section label helper ─────────────────────────────────────────────
  function getSectionLabel(): string {
    if (searchQuery) return 'Search Results';
    if (selectedLetter !== 'All') return 'Items starting with "' + selectedLetter + '"';
    if (tab === 'offline') return 'Select In-Store Branches';
    if (tab === 'online') return 'Select Online Platforms';
    return 'Select Brands';
  }

  return (
    <div className="space-y-3">
      {/* ── 3-Tab Segmented Control ─────────────────────────────────── */}
      <div className="flex p-1 rounded-full bg-gray-100 w-full" role="group">
        <button
          type="button"
          onClick={() => handleTabChange('offline')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
            tab === 'offline'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-gray-500 hover:text-purple-600'
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          In-Store
          <span className={`text-[10px] font-normal ml-0.5 ${tab === 'offline' ? 'text-purple-200' : 'text-gray-400'}`}>
            ({offlineCount})
          </span>
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('online')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
            tab === 'online'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-gray-500 hover:text-purple-600'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Online Hub
          <span className={`text-[10px] font-normal ml-0.5 ${tab === 'online' ? 'text-purple-200' : 'text-gray-400'}`}>
            ({onlineCount})
          </span>
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('brands')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 ${
            tab === 'brands'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-gray-500 hover:text-purple-600'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          Brands
          <span className={`text-[10px] font-normal ml-0.5 ${tab === 'brands' ? 'text-purple-200' : 'text-gray-400'}`}>
            ({brandsCount})
          </span>
        </button>
      </div>

      {/* ── Compact Search Bar ────────────────────────────────────────── */}
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            tab === 'offline'
              ? 'Search stores...'
              : tab === 'online'
                ? 'Search online platforms...'
                : 'Search brands...'
          }
          className="w-full pl-9 pr-9 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-300 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* ── A-Z Alphabetical Filter (both tabs) ────────────────────────── */}
      <AlphabetFilter selectedLetter={selectedLetter} onSelect={setSelectedLetter} />

      {/* ── Section Label ─────────────────────────────────────────────── */}
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider pt-1">
        {getSectionLabel()}
      </p>

      {/* ── Store / Merchant / Brand Grid ─────────────────────────────── */}
      {filteredItems.length > 0 ? (
        <div
          className="grid gap-2 content-start"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}
        >
          {filteredItems.map((item) => {
            const name = item.name;
            const color = getColorForName(name);
            const id = item.id;
            const isSelected = selectedStoreIds.includes(id);

            // Determine if item is a store (has locality), online merchant, or brand
            const isStore = 'locality' in item && !('type' in item && (item as any).type === 'omnichannel');
            const isOmnichannelBrand = 'type' in item && (item as any).type === 'omnichannel';

            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleStore(id)}
                className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all duration-200 ${
                  isSelected
                    ? 'border-violet-500 bg-violet-50 shadow-md shadow-violet-200/40 scale-[1.03]'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm hover:-translate-y-0.5'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                  </span>
                )}
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: color }}
                >
                  {getInitials(name)}
                </div>
                <span className={`text-[11px] font-semibold text-center leading-tight ${isSelected ? 'text-gray-900' : 'text-gray-700'}`}>
                  {name}
                </span>
                {isStore && 'locality' in item && (item as any).locality && (
                  <span className="text-[10px] text-gray-400 -mt-0.5 text-center leading-tight">
                    {(item as any).locality}
                  </span>
                )}
                {isOmnichannelBrand && (
                  <span className="text-[10px] text-violet-400 -mt-0.5 text-center leading-tight font-medium">
                    Online + In-Store
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Package className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 font-medium">
            {selectedLetter !== 'All' && !searchQuery
              ? 'No items found starting with "' + selectedLetter + '"'
              : searchQuery
                ? 'No ' + (tab === 'offline' ? 'offline stores' : tab === 'online' ? 'online platforms' : 'brands') + ' match your search'
                : 'All ' + (tab === 'offline' ? 'stores' : tab === 'online' ? 'platforms' : 'brands') + ' have been selected!'}
          </p>
          {(searchQuery || selectedLetter !== 'All') && (
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setSelectedLetter('All'); }}
              className="mt-2 text-xs text-violet-500 hover:text-violet-600 font-semibold transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* ── Selected Count Summary ───────────────────────────────────── */}
      {selectedStoreIds.length > 0 && (
        <div className="pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            <span className="font-semibold text-violet-700">
              {selectedStoreIds.length}
            </span>{' '}
            store{selectedStoreIds.length !== 1 ? 's' : ''} / brand{selectedStoreIds.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      )}
    </div>
  );
}

export type FilterModalMode = 'stores' | 'types';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: FilterModalMode;
}

// ── Clothing types BY CATEGORY — EXACT match with Page 3 ─────────────────
//     Must be identical to CLOTHING_TYPES_BY_CATEGORY in IntentDetailsScreen.tsx
const CLOTHING_TYPES_BY_CATEGORY: Record<string, string[]> = {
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

// ── Category tabs (same order and type as Page 3) ────────────────────────
type ModalCategory = 'Men' | 'Women' | 'Kids';
const CATEGORY_TABS: ModalCategory[] = ['Men', 'Women', 'Kids'];

// Map category display name to the key in clothingTypesByCategory
const CATEGORY_KEY_MAP: Record<ModalCategory, keyof IntentFilters['clothingTypesByCategory']> = {
  Men: 'men',
  Women: 'women',
  Kids: 'kids',
};

export default function FilterModal({ isOpen, onClose, mode }: FilterModalProps) {
  // ── Read current state directly from Zustand (no draft) ──────────────
  const stores = useAppStore((s) => s.stores);
  const selectedStoreIds = useAppStore((s) => s.selectedStoreIds);
  const setSelectedStoreIds = useAppStore((s) => s.setSelectedStoreIds);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const setIntentFilters = useAppStore((s) => s.setIntentFilters);

  // ── Local search state for filtering the visible list ────────────────
  const [searchQuery, setSearchQuery] = useState('');

  // ── Active category tab for Type Mode ────────────────────────────────
  const [activeModalCategory, setActiveModalCategory] = useState<ModalCategory>(() => {
    if (intentFilters.categories.length > 0) {
      const firstCat = intentFilters.categories[0];
      if (firstCat === 'Men' || firstCat === 'Women' || firstCat === 'Kids') {
        return firstCat;
      }
    }
    return 'Men';
  });

  // ── Filter clothing types by search query WITHIN the active category ─
  const filteredTypesForActiveCategory = useMemo(() => {
    const allTypes = CLOTHING_TYPES_BY_CATEGORY[activeModalCategory] ?? [];
    if (!searchQuery.trim()) return allTypes;
    const q = searchQuery.toLowerCase().trim();
    return allTypes.filter((ct) => ct.toLowerCase().includes(q));
  }, [activeModalCategory, searchQuery]);

  // ── Count selected types within each category (for tab badges) ───────
  const selectedCountByCategory = useMemo(() => {
    const byCat = intentFilters.clothingTypesByCategory;
    return {
      Men: byCat.men.length,
      Women: byCat.women.length,
      Kids: byCat.kids.length,
    };
  }, [intentFilters.clothingTypesByCategory]);

  // ── INSTANT: Toggle a store ID — commits directly to Zustand ──────────
  const toggleStore = useCallback(
    (storeId: string) => {
      setSelectedStoreIds(
        selectedStoreIds.includes(storeId)
          ? selectedStoreIds.filter((id) => id !== storeId)
          : [...selectedStoreIds, storeId],
      );
    },
    [selectedStoreIds, setSelectedStoreIds],
  );

  // ── INSTANT: Toggle a clothing type WITHIN a specific category ────────
  const toggleClothingType = useCallback(
    (clothingType: string, category: ModalCategory) => {
      const categoryKey = CATEGORY_KEY_MAP[category];
      const currentByCategory = intentFilters.clothingTypesByCategory;
      const currentInCat = currentByCategory[categoryKey];
      const isCurrentlySelected = currentInCat.includes(clothingType);

      const updatedInCat = isCurrentlySelected
        ? currentInCat.filter((ct: string) => ct !== clothingType)
        : [...currentInCat, clothingType];

      const newByCategory = {
        ...currentByCategory,
        [categoryKey]: updatedInCat,
      };

      const newClothingTypes = [
        ...newByCategory.men,
        ...newByCategory.women,
        ...newByCategory.kids,
      ];

      const newCategories: string[] = [];
      if (newByCategory.men.length > 0) newCategories.push('Men');
      if (newByCategory.women.length > 0) newCategories.push('Women');
      if (newByCategory.kids.length > 0) newCategories.push('Kids');

      const newFilters: IntentFilters = {
        ...intentFilters,
        categories: newCategories,
        clothingTypes: newClothingTypes,
        clothingTypesByCategory: newByCategory,
        applied:
          newCategories.length > 0 ||
          newClothingTypes.length > 0 ||
          intentFilters.budget !== null,
      };
      setIntentFilters(newFilters);
    },
    [intentFilters, setIntentFilters],
  );

  // ── Reset local search when modal closes ────────────────
  const handleClose = useCallback(() => {
    setSearchQuery('');
    onClose();
  }, [onClose]);

  // ── Check if a clothing type is selected WITHIN a specific category ───
  const isTypeSelected = useCallback(
    (ct: string, category: ModalCategory) => {
      const categoryKey = CATEGORY_KEY_MAP[category];
      return intentFilters.clothingTypesByCategory[categoryKey].includes(ct);
    },
    [intentFilters.clothingTypesByCategory],
  );

  if (!isOpen) return null;

  const isStoreMode = mode === 'stores';
  const title = isStoreMode ? 'Select Stores' : 'Select Clothing Types';
  const icon = isStoreMode ? (
    <Store className="w-4 h-4 text-violet-600" />
  ) : (
    <Shirt className="w-4 h-4 text-fuchsia-600" />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* ── Backdrop ──────────────────────────────────────────────────── */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* ── Modal Panel ───────────────────────────────────────────────── */}
      <div className="relative bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-lg w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col animate-slide-up">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            {icon}
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* ── Scrollable Content ──────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {isStoreMode ? (
            <StoreModeContent
              stores={stores}
              selectedStoreIds={selectedStoreIds}
              onToggleStore={toggleStore}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          ) : (
            <>
            {/* ═══════════════════════════════════════════════════════════════
                TYPE MODE — EXACT 1:1 MATCH WITH PAGE 3 (IntentDetailsScreen)
                ═══════════════════════════════════════════════════════════════ */}

            {/* ── SECTION: Category ───────────────────────────────────── */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Category
              </h3>
              <div className="flex justify-start gap-2 overflow-visible">
                {CATEGORY_TABS.map((cat) => {
                  const isActive = activeModalCategory === cat;
                  const selectedCount = selectedCountByCategory[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveModalCategory(cat);
                        setSearchQuery('');
                      }}
                      className={`
                        flex-1 sm:flex-none w-full sm:w-[130px] max-w-[140px] py-2.5 px-4
                        rounded-xl text-sm font-semibold border-2 transition-all duration-200
                        relative
                        ${
                          isActive
                            ? 'bg-fuchsia-50 border-fuchsia-400 text-fuchsia-700 shadow-sm shadow-fuchsia-200/40'
                            : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-100'
                        }
                      `}
                    >
                      {cat}
                      {selectedCount > 0 && (
                        <span
                          className={`absolute -top-2 -right-2 min-w-[20px] h-[20px] rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm px-1 ${
                            isActive
                              ? 'bg-fuchsia-500 text-white'
                              : 'bg-amber-400 text-fuchsia-900'
                          }`}
                        >
                          {selectedCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── SECTION: Clothing Type ──────────────────────────────── */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Clothing Type
                <span className="ml-1 text-fuchsia-600">
                  — {activeModalCategory}
                  <span className="text-xs font-normal text-gray-400 ml-1">
                    ({filteredTypesForActiveCategory.length} available)
                  </span>
                </span>
              </h3>

              {/* Local clothing type search bar */}
              <div className="relative mb-4 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeModalCategory.toLowerCase()}'s clothing types...`}
                  className="w-full pl-9 pr-9 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-300 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Pill buttons for the active category only */}
              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                {/* ── Select All / Deselect All toggle ────────────────── */}
                {filteredTypesForActiveCategory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const allTypes = CLOTHING_TYPES_BY_CATEGORY[activeModalCategory] ?? [];
                      const categoryKey = CATEGORY_KEY_MAP[activeModalCategory];
                      const currentlySelected = intentFilters.clothingTypesByCategory[categoryKey];
                      const allSelected = allTypes.every((ct) => currentlySelected.includes(ct));

                      // Single batched state update — all types flip at once,
                      // eliminating the staggered one-by-one visual re-renders.
                      const currentByCategory = intentFilters.clothingTypesByCategory;
                      const newByCategory = {
                        ...currentByCategory,
                        [categoryKey]: allSelected ? [] : allTypes,
                      };

                      const newClothingTypes = [
                        ...newByCategory.men,
                        ...newByCategory.women,
                        ...newByCategory.kids,
                      ];

                      const newCategories: string[] = [];
                      if (newByCategory.men.length > 0) newCategories.push('Men');
                      if (newByCategory.women.length > 0) newCategories.push('Women');
                      if (newByCategory.kids.length > 0) newCategories.push('Kids');

                      setIntentFilters({
                        ...intentFilters,
                        categories: newCategories,
                        clothingTypes: newClothingTypes,
                        clothingTypesByCategory: newByCategory,
                        applied:
                          newCategories.length > 0 ||
                          newClothingTypes.length > 0 ||
                          intentFilters.budget !== null,
                      });
                    }}
                    className={(() => {
                      const allTypes = CLOTHING_TYPES_BY_CATEGORY[activeModalCategory] ?? [];
                      const categoryKey = CATEGORY_KEY_MAP[activeModalCategory];
                      const currentlySelected = intentFilters.clothingTypesByCategory[categoryKey];
                      const allSelected = allTypes.length > 0 && allTypes.every((ct) => currentlySelected.includes(ct));
                      return `inline-flex items-center px-3.5 py-2 rounded-xl text-[13px] font-bold
                              border-2 transition-all duration-200 ${
                                allSelected
                                  ? 'bg-fuchsia-600 border-fuchsia-600 text-white shadow-md'
                                  : 'bg-gray-100 border-gray-300 text-gray-700 hover:border-fuchsia-400 hover:bg-fuchsia-50'
                              }`;
                    })()}
                  >
                    {(() => {
                      const allTypes = CLOTHING_TYPES_BY_CATEGORY[activeModalCategory] ?? [];
                      const categoryKey = CATEGORY_KEY_MAP[activeModalCategory];
                      const currentlySelected = intentFilters.clothingTypesByCategory[categoryKey];
                      const allSelected = allTypes.length > 0 && allTypes.every((ct) => currentlySelected.includes(ct));
                      return allSelected ? '✓ Deselect All' : '☐ Select All';
                    })()}
                  </button>
                )}
                {filteredTypesForActiveCategory.length > 0 ? (
                  filteredTypesForActiveCategory.map((ct) => {
                    const selected = isTypeSelected(ct, activeModalCategory);
                    return (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => toggleClothingType(ct, activeModalCategory)}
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
                    No clothing types match "{searchQuery}" in {activeModalCategory}.
                  </p>
                )}
              </div>
            </div>

            {/* ── Global selected count summary ────────────────────────── */}
            {intentFilters.clothingTypes.length > 0 && (
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  <span className="font-semibold text-fuchsia-700">
                    {intentFilters.clothingTypes.length}
                  </span>{' '}
                  type{intentFilters.clothingTypes.length !== 1 ? 's' : ''}{' '}
                  selected across all categories
                </p>
              </div>
            )}
            </>
          )}
        </div>

        {/* ── Footer: Close/Done button ────────────────────────────────── */}
        <div className="flex-shrink-0 px-5 py-4 border-t border-gray-100 bg-gray-50">
          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors shadow-md shadow-violet-200"
          >
            Done
          </button>
        </div>
      </div>

      {/* ── Slide-up animation style ──────────────────────────────────── */}
      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        @media (min-width: 640px) {
          @keyframes slide-up {
            from { transform: translateY(40px) scale(0.96); opacity: 0; }
            to   { transform: translateY(0) scale(1);       opacity: 1; }
          }
        }
      `}</style>
    </div>
  );
}