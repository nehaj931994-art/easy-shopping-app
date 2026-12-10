import { MapPin, Mail, ArrowLeft, ShoppingBag, PartyPopper } from 'lucide-react';
import { useState } from 'react';

interface WaitlistScreenProps {
  /** The detected city/region name (e.g. "Mumbai") */
  detectedCity: string;
  /** Callback when the user wants to go back to the neighborhood selector */
  onBackToSelector: () => void;
}

/**
 * WaitlistScreen — displayed when a user's geolocation falls outside the Pune region.
 *
 * This is a beautifully styled, localized waitlist that:
 *  - Informs the user that Easy Shopping is currently Pune-only
 *  - Shows the city they were detected in
 *  - Collects their email for launch notifications
 *  - Offers a back button to try manual neighborhood selection
 */
function WaitlistScreen({ detectedCity, onBackToSelector }: WaitlistScreenProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // In production: POST to your waitlist API
    console.log('Waitlist signup:', email, 'from', detectedCity);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-amber-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Decorative top bar */}
          <div className="h-2 bg-gradient-to-r from-fuchsia-500 via-purple-500 to-amber-500" />

          <div className="p-8 sm:p-10">
            {/* Icon */}
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-amber-500" />
            </div>

            {/* Heading */}
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              We're Not in{' '}
              <span className="text-fuchsia-600">{detectedCity}</span>... Yet!
            </h1>

            <p className="text-gray-600 leading-relaxed mb-6">
              <span className="font-semibold text-gray-800">Easy Shopping Assistant</span> is
              currently live exclusively in{' '}
              <span className="font-semibold text-fuchsia-600">Pune</span>. We're
              working hard to bring the best shopping intelligence to{' '}
              <span className="font-semibold">{detectedCity}</span> soon.
            </p>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {[
                {
                  icon: ShoppingBag,
                  label: 'Local store discovery',
                },
                {
                  icon: PartyPopper,
                  label: 'Real-time offers & promos',
                },
                {
                  icon: MapPin,
                  label: 'Mall & parking guides',
                },
                {
                  icon: Mail,
                  label: 'Launch day priority access',
                },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2"
                >
                  <Icon className="w-4 h-4 text-fuchsia-500 flex-shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* Email form or success state */}
            {submitted ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
                <PartyPopper className="w-10 h-10 text-green-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-green-800 mb-1">
                  You're on the list!
                </h3>
                <p className="text-sm text-green-700">
                  We'll notify you at <strong>{email}</strong> when Easy Shopping
                  launches in {detectedCity}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="waitlist-email"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Get notified when we launch in {detectedCity}
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="waitlist-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        required
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-fuchsia-400 focus:border-fuchsia-400 outline-none transition"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-fuchsia-600 text-white text-sm font-semibold rounded-xl hover:bg-fuchsia-700 transition-colors whitespace-nowrap"
                    >
                      Notify Me
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-gray-400">
                  In Pune? Try a different option
                </span>
              </div>
            </div>

            {/* Back to manual selector */}
            <button
              onClick={onBackToSelector}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              I'm in Pune — select my neighborhood manually
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Currently serving Pune, Maharashtra. Expanding to more cities soon.
        </p>
      </div>
    </div>
  );
}

export default WaitlistScreen;