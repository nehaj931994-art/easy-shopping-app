import React from 'react';
import type { OnlineMerchant } from '../data/onlineMerchants';

interface OnlineMerchantCardProps {
  merchant: OnlineMerchant;
  selected: boolean;
  onToggle: (merchantId: string) => void;
}

/** Consistent color from merchant name (same palette as StoreCard). */
function getColorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = [
    '#ec4899', '#f97316', '#8b5cf6', '#06b6d4', '#ef4444',
    '#10b981', '#3b82f6', '#eab308', '#6366f1', '#14b8a6',
  ];
  return palette[Math.abs(hash) % palette.length];
}

const OnlineMerchantCard: React.FC<OnlineMerchantCardProps> = ({
  merchant,
  selected,
  onToggle,
}) => {
  const brandColor = getColorForName(merchant.name);

  return (
    <button
      type="button"
      onClick={() => onToggle(merchant.id)}
      className={`
        relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-200
        ${selected
          ? 'border-fuchsia-400 bg-fuchsia-50 shadow-md shadow-fuchsia-100'
          : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
        }
        active:scale-[0.97]
      `}
    >
      {/* Brand avatar */}
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mb-2"
        style={{ backgroundColor: brandColor }}
      >
        {merchant.name.charAt(0).toUpperCase()}
      </div>

      {/* Name */}
      <p className="text-sm font-semibold text-gray-800 text-center leading-tight">
        {merchant.name}
      </p>
    </button>
  );
};

export default OnlineMerchantCard;