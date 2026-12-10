import { useState, useCallback } from 'react';
import { Bell, BellRing, MessageCircle, X } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { Promotion } from '../data/mockData';
import { scheduleOfferReminder } from '../utils/scheduleOfferReminder';

interface ReminderButtonProps {
  /** The upcoming promotion to set a reminder for */
  promotion: Promotion;
  /** Optional size override, defaults to "sm" */
  size?: 'sm' | 'md';
  /** Optional CSS class overrides */
  className?: string;
  /** Optional callback when reminder is set */
  onReminderSet?: (promotion: Promotion) => void;
}

/**
 * Global "Remind Me" button — designed specifically for upcoming sales.
 *
 * Shows a bell icon; when tapped it adds the sale event to the global
 * activeReminders state and mocks a push-notification schedule via
 * scheduleOfferReminder().
 *
 * If the user hasn't set their WhatsApp number yet, a phone input modal
 * appears first so we can send reminder notifications to their phone.
 *
 * Usage: Drop <ReminderButton promotion={promo} /> into any upcoming
 * offer card across the app (Global Search, All Pune Offers, Top Brands).
 */
export default function ReminderButton({
  promotion,
  size = 'sm',
  className = '',
  onReminderSet,
}: ReminderButtonProps) {
  const activeReminders = useAppStore((s) => s.activeReminders);
  const addReminder = useAppStore((s) => s.addReminder);
  const removeReminder = useAppStore((s) => s.removeReminder);
  const userPhone = useAppStore((s) => s.userPhone);
  const setUserPhone = useAppStore((s) => s.setUserPhone);

  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');

  const isReminded = activeReminders.some((p) => p.id === promotion.id);

  const executeReminder = useCallback(() => {
    addReminder(promotion);
    // Mock: schedule a push notification for the offer start date
    scheduleOfferReminder(new Date(promotion.start_date), {
      id: promotion.id,
      title: promotion.title,
      brand: promotion.brand_name,
      discount: promotion.discount_percentage
        ? `${promotion.discount_percentage}% Off`
        : promotion.discount_flat
          ? `₹${promotion.discount_flat} Off`
          : 'Special Offer',
    });
    onReminderSet?.(promotion);
  }, [promotion, addReminder, onReminderSet]);

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (isReminded) {
      // Cancel existing reminder
      removeReminder(promotion.id);
      return;
    }

    // If user hasn't set their WhatsApp number, show phone modal first
    if (!userPhone) {
      setPhoneInput('');
      setShowPhoneModal(true);
      return;
    }

    // Phone already set — set reminder directly
    executeReminder();
  }, [isReminded, userPhone, promotion.id, removeReminder, executeReminder]);

  const handleSavePhone = useCallback(() => {
    // Basic India mobile validation: 10 digits
    const cleaned = phoneInput.replace(/[\s\-()]/g, '');
    if (/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
      setUserPhone(cleaned.startsWith('+91') ? cleaned : `+91${cleaned.slice(-10)}`);
      setShowPhoneModal(false);
      // Now set the reminder
      executeReminder();
    }
  }, [phoneInput, setUserPhone, executeReminder]);

  const sizeClasses = size === 'md' ? 'p-2' : 'p-1.5';
  const iconSize = size === 'md' ? 'w-4.5 h-4.5' : 'w-4 h-4';

  return (
    <>
      <button
        onClick={handleToggle}
        className={`
          ${sizeClasses}
          rounded-full
          bg-amber-50 shadow-md border border-amber-200
          hover:bg-amber-100 hover:scale-110
          active:scale-90 transition-all
          ${isReminded ? 'ring-2 ring-amber-400 ring-offset-1' : ''}
          ${className}
        `}
        title={isReminded ? 'Cancel Reminder' : 'Remind Me When Live'}
      >
        {isReminded ? (
          <BellRing className={`${iconSize} text-amber-500`} />
        ) : (
          <Bell className={`${iconSize} text-amber-400`} />
        )}
      </button>

      {/* ── WhatsApp Phone Input Modal ──────────────────────────────────── */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowPhoneModal(false)}
          />

          {/* Modal Card */}
          <div className="relative w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 animate-slide-up sm:animate-scale-in z-10">
            {/* Handle bar */}
            <div className="flex justify-center mb-3 sm:hidden">
              <div className="w-10 h-1 rounded-full bg-gray-300" />
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={() => setShowPhoneModal(false)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">Get Reminder on WhatsApp</h3>
                <p className="text-xs text-gray-500">
                  We'll send you a message when "{promotion.title}" goes live
                </p>
              </div>
            </div>

            {/* Phone Input */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-gray-600 mb-1 block">
                Your WhatsApp Number
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-400 bg-gray-100 px-2 py-2.5 rounded-xl">
                  +91
                </span>
                <input
                  type="tel"
                  placeholder="98765 43210"
                  value={phoneInput.replace('+91', '')}
                  onChange={(e) =>
                    setPhoneInput(
                      '+91' +
                        e.target.value
                          .replace(/^\+91/, '')
                          .replace(/\D/g, '')
                          .slice(0, 10),
                    )
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleSavePhone()}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5">
                Enter your 10-digit mobile number to receive WhatsApp reminders
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowPhoneModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePhone}
                disabled={!/^(\+91)?[6-9]\d{9}$/.test(phoneInput.replace(/[\s\-()]/g, ''))}
                className="flex-1 py-2.5 rounded-xl bg-green-600 text-sm font-bold text-white hover:bg-green-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}