import { useState } from 'react';
import type { Store, Mall } from '../data/mockData';
import {
  MapPin,
  Navigation,
  ChevronDown,
  ChevronUp,
  Building2,
  ArrowRight,
  Store as StoreIcon,
} from 'lucide-react';

// =============================================================================
// InMallLocator — Indoor navigation card for stores inside large malls
//
// Displays:
//  - Mall name and floor number with color-coded badge
//  - Walking directions from main entrance (collapsible)
//  - Nearby landmark reference
//  - Mall directory shortcut button
// =============================================================================

interface InMallLocatorProps {
  store: Store;
  mall?: Mall;
  /** Optional compact mode for sidebar/card views (default: false) */
  compact?: boolean;
  className?: string;
}

export default function InMallLocator({
  store,
  mall,
  compact = false,
  className = '',
}: InMallLocatorProps) {
  const [showDirections, setShowDirections] = useState(false);

  // Only render if store has inMallDetails
  if (!store.inMallDetails) return null;

  const { mallName, floorNumber, landmark, walkingDirections } =
    store.inMallDetails;

  // Floor badge color based on floor
  const floorColors: Record<string, { bg: string; text: string; dot: string }> =
    {
      UG: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
      'Upper Ground': {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        dot: 'bg-blue-500',
      },
      LG: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500' },
      'Lower Ground': {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        dot: 'bg-indigo-500',
      },
      G: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
      Ground: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        dot: 'bg-emerald-500',
      },
    };

  const getFloorStyle = (floor: string) => {
    // Extract the short code (UG, LG, G, 1, 2, etc.)
    for (const [key, value] of Object.entries(floorColors)) {
      if (floor.includes(key)) return value;
    }
    return { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-400' };
  };

  const floorStyle = getFloorStyle(floorNumber);

  if (compact) {
    // Compact card version for use inside brand detail cards
    return (
      <div
        className={`mt-3 rounded-xl bg-gradient-to-r from-blue-50/60 to-indigo-50/60 border border-blue-100/60 p-3 ${className}`}
      >
        {/* Mall name + floor pill */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-xs font-semibold text-gray-700">
              {mallName}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${floorStyle.bg} ${floorStyle.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${floorStyle.dot}`} />
            {floorNumber}
          </span>
        </div>

        {/* Landmark */}
        <div className="flex items-start gap-1.5 text-[10px] text-gray-500 mb-2">
          <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0 mt-0.5" />
          <span>{landmark}</span>
        </div>

        {/* Collapsible directions */}
        <button
          onClick={() => setShowDirections(!showDirections)}
          className="flex items-center gap-1 text-[10px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          <Navigation className="w-3 h-3" />
          <span>Walking directions</span>
          {showDirections ? (
            <ChevronUp className="w-3 h-3" />
          ) : (
            <ChevronDown className="w-3 h-3" />
          )}
        </button>

        {showDirections && (
          <p className="mt-2 text-[10px] text-gray-600 leading-relaxed pl-1 border-l-2 border-blue-200 ml-1">
            {walkingDirections}
          </p>
        )}
      </div>
    );
  }

  // Full-size card version
  return (
    <div
      className={`rounded-2xl bg-white border border-blue-100 shadow-sm overflow-hidden ${className}`}
    >
      {/* Header — Mall name */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-gray-900 truncate">
              {mallName}
            </h4>
            <p className="text-[11px] text-gray-500">
              {store.name} · Indoor Navigation
            </p>
          </div>
        </div>

        {/* Floor badge + Landmark row */}
        <div className="flex items-center gap-3 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${floorStyle.bg} ${floorStyle.text}`}
          >
            <span className={`w-2 h-2 rounded-full ${floorStyle.dot}`} />
            Floor: {floorNumber}
          </span>
        </div>

        {/* Landmark */}
        <div className="flex items-start gap-2 text-xs text-gray-600 mb-3">
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
          <span>
            <span className="font-medium text-gray-700">Nearby landmark:</span>{' '}
            {landmark}
          </span>
        </div>
      </div>

      {/* Walking Directions (collapsible) */}
      <div className="border-t border-blue-50 px-4 py-3">
        <button
          onClick={() => setShowDirections(!showDirections)}
          className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors w-full"
        >
          <Navigation className="w-4 h-4" />
          <span>Walking Directions from Main Entrance</span>
          <span className="ml-auto">
            {showDirections ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showDirections && (
          <div className="mt-3 pl-6 border-l-2 border-blue-200">
            <p className="text-xs text-gray-600 leading-relaxed">
              {walkingDirections}
            </p>
          </div>
        )}
      </div>

      {/* Mall Directory Button */}
      {mall && (
        <div className="border-t border-gray-50 px-4 py-3 bg-gray-50/50">
          <button
            onClick={() => {
              // Open a mall directory modal or page — for now we emit a console log
              // In a fuller implementation, this could open a modal with the mall's store list
              console.log(
                `[Mall Directory] Opening directory for ${mall.name}`,
                mall,
              );
            }}
            className="flex items-center justify-between w-full text-xs font-medium text-gray-700 hover:text-blue-600 transition-colors"
          >
            <span className="flex items-center gap-2">
              <StoreIcon className="w-4 h-4 text-gray-400" />
              View Mall Directory
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {mall.directory_status === 'current' && (
            <p className="text-[10px] text-emerald-600 mt-1 ml-6 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Directory verified {new Date(mall.last_verified_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </p>
          )}
          {mall.parking_notes && (
            <p className="text-[10px] text-gray-400 mt-1 ml-6">
              🅿️ {mall.parking_notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}