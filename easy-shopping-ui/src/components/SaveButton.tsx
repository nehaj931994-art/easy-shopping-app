import { Heart } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { Promotion } from '../data/mockData';

interface SaveButtonProps {
  /** The promotion/deal to save */
  promotion: Promotion;
  /** Optional size override, defaults to "sm" */
  size?: 'sm' | 'md';
  /** Optional CSS class overrides */
  className?: string;
}

/**
 * Global "Save for Later" button — renders a heart icon that toggles
 * the promotion in the global wishlistedItems state.
 *
 * Usage: Drop <SaveButton promotion={promo} /> into any product card
 * across the app to provide a universal wishlist pipeline.
 */
export default function SaveButton({ promotion, size = 'sm', className = '' }: SaveButtonProps) {
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const addToWishlist = useAppStore((s) => s.addToWishlist);
  const removeFromWishlist = useAppStore((s) => s.removeFromWishlist);

  const isSaved = wishlistedItems.some((p) => p.id === promotion.id);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isSaved) {
      removeFromWishlist(promotion.id);
    } else {
      addToWishlist(promotion);
    }
  };

  const sizeClasses = size === 'md' ? 'p-2' : 'p-1.5';
  const iconSize = size === 'md' ? 'w-4.5 h-4.5' : 'w-4 h-4';

  return (
    <button
      onClick={handleToggle}
      className={`
        ${sizeClasses}
        rounded-full
        bg-white/90 shadow-md
        hover:bg-white hover:scale-110
        active:scale-90 transition-all
        ${className}
      `}
      title={isSaved ? 'Remove from Wishlist' : 'Save for Later'}
    >
      <Heart
        className={`${iconSize} transition-colors ${
          isSaved ? 'text-[#db2777]' : 'text-gray-400'
        }`}
        fill={isSaved ? '#db2777' : 'none'}
      />
    </button>
  );
}