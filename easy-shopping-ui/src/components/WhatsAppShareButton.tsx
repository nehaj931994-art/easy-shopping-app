import { useMemo } from 'react';
import { MessageCircle } from 'lucide-react';
import type { Promotion } from '../data/mockData';

interface WhatsAppShareButtonProps {
  promotion: Promotion;
  size?: 'sm' | 'md';
  className?: string;
}

/** Base URL for deal deep-links shared via WhatsApp */
const DEAL_BASE_URL = 'https://easyshopping.app/deals';

/**
 * WhatsApp Share Button — direct one-tap deep link to native WhatsApp.
 *
 * On mobile this hands off to the native WhatsApp app. On desktop it opens
 * WhatsApp Web. No intermediate modal — tap and send.
 *
 * Uses the official `https://wa.me/?text=` protocol with a fully
 * URL-encoded, dynamically-generated message containing the deal summary.
 */
export default function WhatsAppShareButton({
  promotion,
  size = 'sm',
  className = '',
}: WhatsAppShareButtonProps) {

  // ── Build the share text dynamically from promotion data ──────────────
  const shareText = useMemo(() => {
    const parts: string[] = [];

    parts.push(`🛍️ *${promotion.brand_name}* — ${promotion.title}`);

    // Discount
    const discount: string[] = [];
    if (promotion.discount_percentage) discount.push(`${promotion.discount_percentage}% Off`);
    if (promotion.discount_flat) discount.push(`₹${promotion.discount_flat} Off`);
    if (discount.length > 0) parts.push(`💰 ${discount.join(' | ')}`);

    // Date range
    const fmt = (d: string) =>
      new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    parts.push(`📅 ${fmt(promotion.start_date)} → ${fmt(promotion.end_date)}`);

    // Description
    if (promotion.description) parts.push(`📝 ${promotion.description}`);

    // Deal URL
    parts.push(`🔗 ${DEAL_BASE_URL}/${promotion.id}`);

    parts.push('👉 Shared via Easy Shopping App');

    return parts.join('\n');
  }, [promotion]);

  // ── URL-encode the message for the wa.me deep link ────────────────────
  const waLink = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    [shareText],
  );

  const sizeClasses = size === 'md' ? 'p-2' : 'p-1.5';
  const iconSize = size === 'md' ? 'w-4.5 h-4.5' : 'w-4 h-4';

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`
        ${sizeClasses}
        rounded-full
        bg-green-50 shadow-md border border-green-200
        hover:bg-green-100 hover:scale-110
        active:scale-90 transition-all
        inline-flex items-center justify-center
        ${className}
      `}
      title="Share on WhatsApp"
      aria-label="Share this deal on WhatsApp"
    >
      <MessageCircle className={`${iconSize} text-green-600`} />
    </a>
  );
}
