import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { MapPin, X, Check, Search, Plus, MapPinOff, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../store/appStore';

// =============================================================================
// Predefined Pune localities (can be extended later from a CMS / API)
// =============================================================================
const PUNE_LOCALITIES = [
  'Koregaon Park',
  'Kothrud',
  'Viman Nagar',
  'Baner',
  'Hinjawadi',
  'Hadapsar',
  'Wakad',
  'Pimpri',
  'Aundh',
  'Shivaji Nagar',
  'Camp',
  'Kharadi',
  'Magarpatta',
  'NIBM Road',
  'Undri',
] as const;

// =============================================================================
// Known Pune localities (including common variations) for fuzzy matching
// =============================================================================
const KNOWN_LOCALITIES: string[] = [
  ...PUNE_LOCALITIES,
  'Koregaon',          // common abbreviation
  'Hinjewadi',         // common misspelling
  'Wiman Nagar',       // common misspelling
  'Kothrod',           // common misspelling
  'Baner Road',
  'Hadpsar',           // common misspelling
  'Pimpri-Chinchwad',
  'Deccan',
  'FC Road',
  'JM Road',
  'MG Road',
];

// =============================================================================
// Helpers
// =============================================================================
function buildLocationLabel(selected: string[]): string {
  if (selected.length === 0) return 'Pune';
  if (selected.length === 1 && selected[0] === 'Pune') return 'Pune';
  if (selected.length <= 2) return selected.join(', ');
  return `${selected.length} Locations Selected`;
}

/**
 * Very basic string-distance heuristic for suggesting nearby matches.
 * In production, this would be replaced by a Geocoding / Maps API call.
 */
function fuzzySuggest(input: string, candidates: string[], maxDistance = 3): string[] {
  const needle = input.toLowerCase().trim();
  if (needle.length < 2) return [];

  return candidates
    .filter((c) => {
      const hay = c.toLowerCase();
      // Starts-with match always passes
      if (hay.startsWith(needle)) return true;
      // Simple Levenshtein-style substring overlap
      let mismatches = 0;
      const shorter = needle.length < hay.length ? needle : hay;
      for (let i = 0; i < shorter.length && mismatches <= maxDistance; i++) {
        if (needle[i] !== hay[i]) mismatches++;
      }
      const lengthDiff = Math.abs(needle.length - hay.length);
      return mismatches + lengthDiff <= maxDistance;
    })
    .slice(0, 3); // top 3 suggestions
}

// =============================================================================
// LocationSelector — searchable multi-select modal with "Add New Location"
// =============================================================================
export default function LocationSelector() {
  // ── Zustand state ──────────────────────────────────────────────────────
  const selectedLocalities = useAppStore((s) => s.selectedLocalities);
  const setSelectedLocalities = useAppStore((s) => s.setSelectedLocalities);
  const customLocalities = useAppStore((s) => s.customLocalities);
  const addCustomLocality = useAppStore((s) => s.addCustomLocality);
  const removeCustomLocality = useAppStore((s) => s.removeCustomLocality);

  // ── Local UI state ─────────────────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftSelection, setDraftSelection] = useState<string[]>(['Pune']);
  const [searchText, setSearchText] = useState('');

  // Add-new-location flow state
  const [addFlowStep, setAddFlowStep] = useState<
    'idle' | 'validating' | 'suggestions' | 'confirmed'
  >('idle');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [pendingNewLocality, setPendingNewLocality] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // ── Merge predefined + custom localities into one unified list ─────────
  const allLocalities: string[] = useMemo(() => {
    const merged = new Set([...PUNE_LOCALITIES, ...customLocalities]);
    return Array.from(merged).sort();
  }, [customLocalities]);

  // ── Filter visible localities based on search text ─────────────────────
  const filteredLocalities = useMemo(() => {
    if (searchText.trim().length === 0) return allLocalities;
    const q = searchText.toLowerCase().trim();
    return allLocalities.filter((l) => l.toLowerCase().includes(q));
  }, [searchText, allLocalities]);

  const hasNoResults =
    searchText.trim().length >= 2 &&
    filteredLocalities.length === 0 &&
    addFlowStep === 'idle';

  // ── Modal open / close ─────────────────────────────────────────────────
  const openModal = useCallback(() => {
    setDraftSelection([...selectedLocalities]);
    setSearchText('');
    setAddFlowStep('idle');
    setSuggestions([]);
    setPendingNewLocality('');
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
    // Focus search input after render
    setTimeout(() => searchInputRef.current?.focus(), 100);
  }, [selectedLocalities]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    document.body.style.overflow = '';
    setSearchText('');
    setAddFlowStep('idle');
    setSuggestions([]);
    setPendingNewLocality('');
  }, []);

  // ── Toggle locality in draft ───────────────────────────────────────────
  const toggleDraft = useCallback((locality: string) => {
    setDraftSelection((prev) =>
      prev.includes(locality)
        ? prev.filter((l) => l !== locality)
        : [...prev, locality],
    );
  }, []);

  // ── Apply selection ────────────────────────────────────────────────────
  const applySelection = useCallback(() => {
    const final = draftSelection.length === 0 ? ['Pune'] : draftSelection;
    setSelectedLocalities(final);
    closeModal();
  }, [draftSelection, setSelectedLocalities, closeModal]);

  // ── "Add [searchText] as a new location" handler ────────────────────────
  const handleAddNewLocation = useCallback(() => {
    const raw = searchText.trim();
    if (raw.length < 2) return;

    setPendingNewLocality(raw);
    setAddFlowStep('validating');

    // ── Mock validation: simulate a brief geocode / fuzzy-match ─────────
    setTimeout(() => {
      const matches = fuzzySuggest(raw, KNOWN_LOCALITIES, 3);

      if (matches.length > 0) {
        // Show "Did you mean…?" suggestions
        setSuggestions(matches);
        setAddFlowStep('suggestions');
      } else {
        // No nearby match — treat as brand-new locality
        // In production, you'd call a real Geocoding API here and
        // either accept or reject the input.
        setSuggestions([]);
        setAddFlowStep('confirmed');
      }
    }, 600);
  }, [searchText]);

  // ── User picks a suggestion from "Did you mean…?" ──────────────────────
  const handleAcceptSuggestion = useCallback(
    (suggestion: string) => {
      // Select it directly in the draft
      if (!draftSelection.includes(suggestion)) {
        setDraftSelection((prev) => [...prev, suggestion]);
      }
      // Also add to customLocalities if it's not already a known one
      if (!allLocalities.includes(suggestion)) {
        addCustomLocality(suggestion);
      }
      setSearchText('');
      setAddFlowStep('idle');
      setSuggestions([]);
      setPendingNewLocality('');
    },
    [draftSelection, allLocalities, addCustomLocality],
  );

  // ── User confirms the brand-new location (no suggestions available) ────
  const handleConfirmNewLocality = useCallback(() => {
    const name = pendingNewLocality.trim();
    if (name.length < 2) return;

    // Add to custom store + select in draft
    addCustomLocality(name);
    if (!draftSelection.includes(name)) {
      setDraftSelection((prev) => [...prev, name]);
    }
    setSearchText('');
    setAddFlowStep('idle');
    setSuggestions([]);
    setPendingNewLocality('');
  }, [pendingNewLocality, draftSelection, addCustomLocality]);

  // ── User declines the suggestions and insists on their own input ───────
  const handleOverrideSuggestions = useCallback(() => {
    setAddFlowStep('confirmed');
  }, []);

  // ── Remove a custom locality (only our own additions) ──────────────────
  const handleRemoveCustom = useCallback(
    (locality: string) => {
      removeCustomLocality(locality);
      setDraftSelection((prev) => prev.filter((l) => l !== locality));
    },
    [removeCustomLocality],
  );

  // ── Derived values ─────────────────────────────────────────────────────
  const locationLabel = buildLocationLabel(selectedLocalities);
  const isModified =
    draftSelection.some((l) => !selectedLocalities.includes(l)) ||
    selectedLocalities.some((l) => !draftSelection.includes(l));

  // ── Escape key to go back in add-flow or close modal ───────────────────
  useEffect(() => {
    if (!isModalOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (addFlowStep !== 'idle') {
          // Step back from add-flow to idle
          setAddFlowStep('idle');
          setSuggestions([]);
          setPendingNewLocality('');
          setSearchText('');
        } else {
          closeModal();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isModalOpen, addFlowStep, closeModal]);

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <>
      {/* ── Trigger pill (always visible in header) ──────────────────────── */}
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-200 bg-gray-50 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors max-w-[200px]"
      >
        <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
        <span className="truncate">{locationLabel}</span>
        <svg
          className="w-3 h-3 text-gray-400 flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* ── Modal ────────────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={closeModal}
          />

          {/* Modal card */}
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Select Locations
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Choose localities within Pune
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ── Search bar ────────────────────────────────────────────── */}
            <div className="px-5 pt-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    // Reset add-flow when user starts typing something different
                    if (
                      addFlowStep !== 'idle' &&
                      e.target.value.trim() !== pendingNewLocality
                    ) {
                      setAddFlowStep('idle');
                      setSuggestions([]);
                    }
                  }}
                  placeholder="Search locality…"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-gray-100 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/40 focus:bg-white border border-transparent focus:border-fuchsia-200 transition-all"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText('');
                      setAddFlowStep('idle');
                      setSuggestions([]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* ── Body ──────────────────────────────────────────────────── */}
            <div className="px-5 py-3 max-h-[320px] overflow-y-auto">
              {/* ─── Custom locality chips (user-added) ─────────────────── */}
              {customLocalities.length > 0 && (
                <div className="mb-3">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Your Added Locations
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {customLocalities.map((loc) => {
                      const isSelected = draftSelection.includes(loc);
                      return (
                        <div
                          key={loc}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer select-none ${
                            isSelected
                              ? 'bg-fuchsia-50 border-fuchsia-300 text-fuchsia-700'
                              : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-fuchsia-200 hover:bg-fuchsia-50'
                          }`}
                          onClick={() => toggleDraft(loc)}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3 text-fuchsia-600" strokeWidth={3} />
                          )}
                          {loc}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveCustom(loc);
                            }}
                            className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            title="Remove this location"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── Pune base — always shown, non-removable ────────────── */}
              <label className="flex items-center gap-3 py-2.5 cursor-pointer select-none opacity-60">
                <div className="w-5 h-5 rounded-md border-2 border-rose-400 bg-rose-50 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-rose-500" strokeWidth={3} />
                </div>
                <span className="text-sm font-medium text-gray-500">Pune</span>
                <span className="ml-auto text-[10px] text-gray-300">Default</span>
              </label>

              <div className="my-1 border-t border-gray-100" />

              {/* ─── Zero-results state ──────────────────────────────────── */}
              {hasNoResults && addFlowStep === 'idle' && (
                <div className="py-6 flex flex-col items-center text-center">
                  <MapPinOff className="w-10 h-10 text-gray-300 mb-2" />
                  <p className="text-sm font-medium text-gray-600">
                    No results for <span className="text-gray-800">"{searchText.trim()}"</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-1 mb-4">
                    This location isn't in our list yet. Would you like to add it?
                  </p>
                  <button
                    type="button"
                    onClick={handleAddNewLocation}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{
                      background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
                      boxShadow: '0 6px 20px -4px rgba(236,72,153,0.35)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add "{searchText.trim()}"
                  </button>
                </div>
              )}

              {/* ─── Validating spinner state ────────────────────────────── */}
              {addFlowStep === 'validating' && (
                <div className="py-6 flex flex-col items-center text-center">
                  <div className="w-8 h-8 rounded-full border-[3px] border-fuchsia-200 border-t-fuchsia-500 animate-spin mb-3" />
                  <p className="text-sm font-medium text-gray-600">Validating location…</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Checking "{pendingNewLocality}" against known locations
                  </p>
                </div>
              )}

              {/* ─── "Did you mean…?" suggestions ────────────────────────── */}
              {addFlowStep === 'suggestions' && (
                <div className="py-4">
                  <div className="flex items-start gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Did you mean…?
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        We couldn't find "{pendingNewLocality}". Here are similar locations:
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => handleAcceptSuggestion(sug)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-fuchsia-50 hover:border-fuchsia-200 transition-colors text-left"
                      >
                        <MapPin className="w-4 h-4 text-fuchsia-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-gray-700">{sug}</span>
                        <span className="ml-auto text-[10px] text-fuchsia-500 font-semibold">
                          Select
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleOverrideSuggestions}
                      className="w-full text-center text-xs text-gray-400 hover:text-gray-600 py-1 transition-colors"
                    >
                      None of these — use "{pendingNewLocality}" anyway
                    </button>
                  </div>
                </div>
              )}

              {/* ─── Confirmed new location preview ──────────────────────── */}
              {addFlowStep === 'confirmed' && (
                <div className="py-4">
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Add new location
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Add "{pendingNewLocality}" to your location list
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmNewLocality}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      boxShadow: '0 6px 20px -4px rgba(16,185,129,0.35)',
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Confirm "{pendingNewLocality}"
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddFlowStep('idle');
                      setPendingNewLocality('');
                      setSearchText('');
                    }}
                    className="w-full text-center text-xs text-gray-400 hover:text-gray-600 py-2 transition-colors mt-1"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* ─── Locality checklist ──────────────────────────────────── */}
              {addFlowStep === 'idle' &&
                filteredLocalities.map((locality) => {
                  const isChecked = draftSelection.includes(locality);
                  const isCustom = customLocalities.includes(locality);
                  return (
                    <label
                      key={locality}
                      onClick={() => toggleDraft(locality)}
                      className="flex items-center gap-3 py-2.5 cursor-pointer select-none hover:bg-gray-50 rounded-lg px-1 transition-colors"
                    >
                      <div
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                          isChecked
                            ? 'border-fuchsia-500 bg-fuchsia-50'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {isChecked && (
                          <Check className="w-3 h-3 text-fuchsia-600" strokeWidth={3} />
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {locality}
                      </span>
                      {isCustom && (
                        <span className="ml-auto text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">
                          New
                        </span>
                      )}
                    </label>
                  );
                })}
            </div>

            {/* ── Footer — Cancel / Confirm ─────────────────────────────── */}
            <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applySelection}
                className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  background: isModified
                    ? 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)'
                    : 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                  boxShadow: isModified
                    ? '0 8px 24px -4px rgba(236,72,153,0.4)'
                    : 'none',
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}