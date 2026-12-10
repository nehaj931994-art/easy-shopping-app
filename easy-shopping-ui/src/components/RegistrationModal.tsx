import { useState, useCallback } from 'react';
import { X, User, Phone, MapPin, Sparkles, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { register } from '../services/authService';

// =============================================================================
// RegistrationModal — Global registration prompt
//
// Shown whenever a user attempts a "gated" action (share, remind, etc.)
// without being registered. Registration persists to localStorage via
// AuthService. Once registered, the deferred action is automatically executed.
// =============================================================================

export default function RegistrationModal() {
  const showRegistrationModal = useAppStore((s) => s.showRegistrationModal);
  const setShowRegistrationModal = useAppStore((s) => s.setShowRegistrationModal);
  const completeRegistration = useAppStore((s) => s.completeRegistration);

  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = useCallback(() => {
    setShowRegistrationModal(false);
    setError('');
  }, [setShowRegistrationModal]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!whatsapp.trim()) {
        setError('Please enter your WhatsApp number.');
        return;
      }
      if (!address.trim()) {
        setError('Please enter your delivery address.');
        return;
      }

      setSubmitting(true);
      try {
        await register({
          fullName: fullName.trim(),
          whatsappNumber: whatsapp.trim(),
          address: address.trim(),
        });
        completeRegistration();
        // Reset form for next time
        setFullName('');
        setWhatsapp('');
        setAddress('');
      } catch (err: any) {
        setError(err.message ?? 'Registration failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
    },
    [fullName, whatsapp, address, completeRegistration],
  );

  if (!showRegistrationModal) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-4 relative">
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-3 top-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            title="Close"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Almost there!</h2>
              <p className="text-xs text-emerald-100">
                Register to share deals & set reminders
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Sharma"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50
                           focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400
                           placeholder:text-gray-400 transition-colors"
              />
            </div>
          </div>

          {/* WhatsApp Number */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50
                           focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400
                           placeholder:text-gray-400 transition-colors"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Delivery Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., Flat 302, Ganga Apts, Baner, Pune 411045"
                rows={2}
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50
                           focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400
                           placeholder:text-gray-400 transition-colors resize-none"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-xs text-red-700">
              <X className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl
                       bg-gradient-to-r from-emerald-500 to-teal-600
                       text-white text-sm font-bold shadow-md
                       hover:from-emerald-600 hover:to-teal-700
                       hover:shadow-lg active:scale-[0.98] transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Registering...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Register & Continue
              </>
            )}
          </button>

          {/* Skip */}
          <button
            type="button"
            onClick={handleClose}
            className="w-full text-center text-xs text-gray-400 hover:text-gray-600 transition-colors py-1"
          >
            Not now
          </button>

          {/* Privacy note */}
          <p className="text-[10px] text-gray-400 text-center">
            Your information is only used to personalize deals and send reminders.
            We never share it with third parties.
          </p>
        </form>
      </div>
    </div>
  );
}