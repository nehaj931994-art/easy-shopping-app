import { X } from 'lucide-react';

export interface FilterPill {
  label: string;
  clearAction: () => void;
}

interface ActiveFiltersBarProps {
  pills: FilterPill[];
  onClearAll: () => void;
  /** 'emerald' for Ongoing, 'amber' for Upcoming */
  colorScheme?: 'emerald' | 'amber';
}

const colorMap: Record<
  'emerald' | 'amber',
  { chipBg: string; chipText: string; chipBorder: string; hoverBg: string }
> = {
  emerald: {
    chipBg: 'bg-emerald-100',
    chipText: 'text-emerald-700',
    chipBorder: 'border-emerald-200',
    hoverBg: 'hover:bg-emerald-200',
  },
  amber: {
    chipBg: 'bg-amber-100',
    chipText: 'text-amber-700',
    chipBorder: 'border-amber-200',
    hoverBg: 'hover:bg-amber-200',
  },
};

export default function ActiveFiltersBar({
  pills,
  onClearAll,
  colorScheme = 'emerald',
}: ActiveFiltersBarProps) {
  if (pills.length === 0) return null;

  const colors = colorMap[colorScheme];

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-3">
      <span className="text-[10px] text-gray-400 font-medium mr-1">Active Filters:</span>

      {pills.map((pill) => (
        <span
          key={pill.label}
          className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${colors.chipBg} ${colors.chipText} ${colors.chipBorder}`}
        >
          {pill.label}
          <button
            type="button"
            onClick={pill.clearAction}
            className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors ${colors.hoverBg}`}
            title="Remove filter"
            aria-label={`Remove filter: ${pill.label}`}
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="text-[10px] text-gray-400 hover:text-red-500 font-medium ml-1 transition-colors"
      >
        Clear all
      </button>
    </div>
  );
}