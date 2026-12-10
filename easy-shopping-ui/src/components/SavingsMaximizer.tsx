import { TrendingUp, BadgePercent, ShoppingBag, CreditCard } from 'lucide-react';

// =============================================================================
// UTILITY: Format INR
// =============================================================================

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// =============================================================================
// SavingsMaximizer Component
// =============================================================================

export default function SavingsMaximizer({
  grandTotalOriginal,
  grandTotalSale,
  storeSavings,
  bankSavings,
  finalPayable,
  eventName,
}: {
  grandTotalOriginal: number;
  grandTotalSale: number;
  storeSavings: number;
  bankSavings: number;
  finalPayable: number;
  eventName: string;
}) {
  const totalSavings = storeSavings + bankSavings;
  const savingsPct =
    grandTotalOriginal > 0 ? Math.round((totalSavings / grandTotalOriginal) * 100) : 0;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 flex items-center gap-1.5 mb-4">
        <TrendingUp size={16} className="text-green-600" />
        Savings Maximizer
      </h3>

      {/* Waterfall Summary: Original → Store Savings → Bank Savings → Final Payable */}
      <div className="space-y-3 mb-4">
        {/* Original Total */}
        <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold">
              Original MRP Total
            </p>
            <p className="text-base font-extrabold text-gray-400 line-through">
              {formatINR(grandTotalOriginal)}
            </p>
          </div>
        </div>

        {/* Arrow + Store Discount */}
        <div className="flex items-center gap-2 pl-4">
          <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <BadgePercent size={10} className="text-green-700" />
          </div>
          <div className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-green-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-green-700">Store Discounts</span>
              <span className="text-sm font-extrabold text-green-600">
                − {formatINR(storeSavings)}
              </span>
            </div>
          </div>
        </div>

        {/* Arrow + Store Sale Price */}
        <div className="flex items-center gap-2 pl-4">
          <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
            <ShoppingBag size={10} className="text-amber-700" />
          </div>
          <div className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-amber-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-700">After Store Discounts</span>
              <span className="text-sm font-extrabold text-amber-700">
                {formatINR(grandTotalSale)}
              </span>
            </div>
          </div>
        </div>

        {/* Arrow + Bank Savings */}
        <div className="flex items-center gap-2 pl-4">
          <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
            <CreditCard size={10} className="text-purple-700" />
          </div>
          <div className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-purple-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-purple-700">Bank Card Offers</span>
              <span className="text-sm font-extrabold text-purple-600">
                − {formatINR(bankSavings)}
              </span>
            </div>
          </div>
        </div>

        {/* Final Payable */}
        <div className="bg-green-600 rounded-xl p-4 text-white text-center shadow-md">
          <p className="text-xs font-medium opacity-90">Final Amount You Pay</p>
          <p className="text-3xl font-extrabold mt-1">{formatINR(finalPayable)}</p>
          <p className="text-xs font-medium mt-1.5 opacity-80">
            Save {formatINR(totalSavings)} ({savingsPct}% off) on {eventName}
          </p>
        </div>
      </div>

      <p className="text-[10px] text-gray-400 text-center leading-relaxed">
        Stack store discounts + bank card offers to maximize your savings. Actual savings may vary
        based on final cart value and card eligibility.
      </p>
    </div>
  );
}