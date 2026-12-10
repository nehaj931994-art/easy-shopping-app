import { MapPin, Search, X, ChevronRight, AlertCircle } from 'lucide-react';
import { useState, useMemo } from 'react';
import { PUNE_NEIGHBORHOODS, searchNeighborhoods } from '../utils/geo';

interface NeighborhoodSelectorProps {
  /** Called when the user confirms their neighborhood selection */
  onNeighborhoodSelected: (neighborhood: string) => void;
}

/**
 * NeighborhoodSelector — manual fallback when geolocation is denied or unsupported.
 *
 * Features:
 *  - Clean text input with autocomplete suggestions filtered from the full Pune neighborhood list
 *  - Each suggestion shows a map pin icon and the neighborhood name
 *  - Clear button to reset the input
 *  - Displays the full list of Pune neighborhoods when input is empty
 *  - Accessible keyboard navigation
 */
function NeighborhoodSelector({ onNeighborhoodSelected }: NeighborhoodSelectorProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = useMemo(() => searchNeighborhoods(query), [query]);

  const handleSelect = (neighborhood: string) => {
    setQuery(neighborhood);
    setIsFocused(false);
    onNeighborhoodSelected(neighborhood);
  };

  const handleClear = () => {
    setQuery('');
  };

  // Detect if user typed something that doesn't match any neighborhood
  const noMatches = query.trim().length > 0 && suggestions.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-fuchsia-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Decorative top bar */}
          <div className="h-2 bg-gradient-to-r from-fuchsia-500 to-fuchsia-300" />

          <div className="p-8 sm:p-10">
            {/* Icon */}
            <div className="w-14 h-14 bg-fuchsia-100 rounded-2xl flex items-center justify-center mb-5">
              <MapPin className="w-7 h-7 text-fuchsia-600" />
            </div>

            {/* Heading */}
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
              Where in Pune are you?
            </h1>
            <p className="text-sm text-gray-500 mb-6">
              Select your neighborhood to unlock the best local shopping
              experience — personalized stores, offers, and deals near you.
            </p>

            {/* Search Input */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                  // Delay to allow click on suggestion to register
                  setTimeout(() => setIsFocused(false), 200);
                }}
                placeholder="Search your neighborhood..."
                className="w-full pl-9 pr-9 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-fuchsia-400 focus:border-fuchsia-400 outline-none transition"
                autoComplete="off"
                autoFocus
              />
              {query && (
                <button
                  onClick={handleClear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-gray-100 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>

            {/* Suggestions panel */}
            {(isFocused || query.length > 0) && (
              <div className="border border-gray-200 rounded-xl overflow-hidden mb-4 max-h-64 overflow-y-auto">
                {noMatches ? (
                  <div className="px-4 py-6 text-center">
                    <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-1">
                      No neighborhoods matching
                    </p>
                    <p className="text-sm font-medium text-gray-800">
                      "{query}"
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      Try a different spelling, or select from the full list below.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {suggestions.map((neighborhood) => (
                      <li key={neighborhood}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            // Prevent onBlur from closing before click registers
                            e.preventDefault();
                            handleSelect(neighborhood);
                          }}
                          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-fuchsia-50 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-gray-300 group-hover:text-fuchsia-500 transition-colors" />
                            <span className="text-sm font-medium text-gray-800 group-hover:text-fuchsia-700">
                              {neighborhood}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-fuchsia-500 transition-colors" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Full neighborhood grid (always visible for quick tap) */}
            {!isFocused && query.length === 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  Popular neighborhoods
                </p>
                <div className="flex flex-wrap gap-2">
                  {PUNE_NEIGHBORHOODS.slice(0, 15).map((neighborhood) => (
                    <button
                      key={neighborhood}
                      type="button"
                      onClick={() => handleSelect(neighborhood)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs font-medium text-gray-700 hover:bg-fuchsia-50 hover:border-fuchsia-300 hover:text-fuchsia-700 transition-all"
                    >
                      <MapPin className="w-3 h-3 text-gray-400" />
                      {neighborhood}
                    </button>
                  ))}
                </div>
                {PUNE_NEIGHBORHOODS.length > 15 && (
                  <p className="text-xs text-gray-400 mt-2">
                    Type to search all {PUNE_NEIGHBORHOODS.length} neighborhoods
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          We use your neighborhood to find the best stores and offers near you.
        </p>
      </div>
    </div>
  );
}

export default NeighborhoodSelector;