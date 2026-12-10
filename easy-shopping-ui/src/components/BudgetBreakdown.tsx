import { CircleDollarSign } from 'lucide-react';
import type { PlanBreakdownItem } from '../pages/SmartPlan';

// =============================================================================
// UTILITY: Format INR
// =============================================================================

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// BudgetBreakdown Component
// =============================================================================

export default function BudgetBreakdown({
  breakdown,
  grandTotal,
}: {
  breakdown: PlanBreakdownItem[];
  grandTotal: number;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
        <CircleDollarSign size={16} className="text-[#db2777]" />
        Budget Allocation
      </h3>
      {breakdown.map((b) => {
        const pct = grandTotal > 0 ? Math.round((b.allocated / grandTotal) * 100) : 0;
        return (
          <div key={b.category}>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="flex items-center gap-1">
                <span className="text-base">{b.icon}</span>
                <span className="text-gray-700">{b.category}</span>
              </span>
              <span className="text-gray-900">
                {formatINR(b.allocated)}{' '}
                <span className="text-gray-400 font-normal">({pct}%)</span>
              </span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${Math.max(pct, 4)}%`, backgroundColor: b.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}