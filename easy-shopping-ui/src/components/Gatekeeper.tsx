import { useState, useEffect, useCallback } from 'react';
import { Loader2, MapPin, AlertTriangle } from 'lucide-react';
import {
  isInPuneRegion,
  reverseGeocode,
} from '../utils/geo';
import { useAppStore } from '../store/appStore';
import WaitlistScreen from './WaitlistScreen';
import NeighborhoodSelector from './NeighborhoodSelector';

// =============================================================================
// Types
// =============================================================================

export type GeoStep =
  | 'initializing'  // First load — no decision yet
  | 'detecting'     // Actively pinging browser geolocation
  | 'allowed_pune'  // In Pune ✅ — show main app
  | 'outside'       // Outside Pune — show waitlist
  | 'denied'        // User declined or error — show manual selector
  | 'manual';       // User chose a neighborhood from the selector

export interface GeoState {
  step: GeoStep;
  latitude: number | null;
  longitude: number | null;
  city: string;
  fullAddress: string;
  neighborhood: string | null;
}

interface GatekeeperProps {
  /**
   * Callback fired when location is successfully validated
   * (either via browser geolocation or manual neighborhood selection).
   * App.tsx uses this to toggle from Gatekeeper → DiscoveryFeed.
   */
  onLocationVerified: () => void;
}

// =============================================================================
// Gatekeeper Component
// =============================================================================

/**
 * Gatekeeper — the geospatial authentication layer for Easy Shopping Assistant.
 *
 * Flow:
 *  1. Attempts HTML5 Browser Geolocation API.
 *  2. If coordinates fall inside Pune region → fire onLocationVerified callback.
 *  3. If coordinates fall outside Pune → show WaitlistScreen.
 *  4. If user denies or browser unsupported → show NeighborhoodSelector.
 *  5. Once user selects a neighborhood → fire onLocationVerified callback.
 */
function Gatekeeper({ onLocationVerified }: GatekeeperProps) {
  const setLocation = useAppStore((s) => s.setLocation);

  const [geo, setGeo] = useState<GeoState>({
    step: 'initializing',
    latitude: null,
    longitude: null,
    city: '',
    fullAddress: '',
    neighborhood: null,
  });

  // Sync validated geo into the global zustand store AND fire callback
  useEffect(() => {
    if (geo.step === 'allowed_pune' || geo.step === 'manual') {
      setLocation({
        step: geo.step,
        latitude: geo.latitude,
        longitude: geo.longitude,
        city: geo.city,
        fullAddress: geo.fullAddress,
        neighborhood: geo.neighborhood,
      });
      onLocationVerified();
    }
  }, [geo, setLocation, onLocationVerified]);

  // ===========================================================================
  // Geolocation detection
  // ===========================================================================
  const detectLocation = useCallback(() => {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
      setGeo((prev) => ({ ...prev, step: 'denied' }));
      return;
    }

    setGeo((prev) => ({ ...prev, step: 'detecting' }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Immediately check if in Pune bounds
        const inPune = isInPuneRegion(latitude, longitude);

        if (inPune) {
          // Reverse geocode to get a friendly locality name
          const { locality, fullAddress } = await reverseGeocode(latitude, longitude);
          setGeo({
            step: 'allowed_pune',
            latitude,
            longitude,
            city: 'Pune',
            fullAddress,
            neighborhood: locality,
          });
        } else {
          // Outside Pune — get the actual city name for the waitlist
          const { locality, fullAddress } = await reverseGeocode(latitude, longitude);
          setGeo({
            step: 'outside',
            latitude,
            longitude,
            city: locality,
            fullAddress,
            neighborhood: null,
          });
        }
      },
      (error) => {
        console.warn('Geolocation denied or error:', error.message);
        setGeo((prev) => ({ ...prev, step: 'denied' }));
      },
      {
        enableHighAccuracy: false, // City-level is fine, no GPS precision needed
        timeout: 10000, // 10s
        maximumAge: 300000, // 5 min cache
      },
    );
  }, []);

  // ===========================================================================
  // Manual neighborhood selection handler
  // ===========================================================================
  const handleManualNeighborhood = useCallback((neighborhood: string) => {
    setGeo({
      step: 'manual',
      latitude: null,
      longitude: null,
      city: 'Pune',
      fullAddress: `${neighborhood}, Pune`,
      neighborhood,
    });
  }, []);

  // ===========================================================================
  // Back to selector from waitlist
  // ===========================================================================
  const handleBackToSelector = useCallback(() => {
    setGeo((prev) => ({ ...prev, step: 'denied' }));
  }, []);

  // ===========================================================================
  // Retry geolocation
  // ===========================================================================
  const handleRetry = useCallback(() => {
    detectLocation();
  }, [detectLocation]);

  // ===========================================================================
  // Render: Idle / Welcome — user must click to initiate geolocation
  // ===========================================================================
  if (geo.step === 'initializing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-fuchsia-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
          {/* Logo / Icon */}
          <div className="w-20 h-20 bg-fuchsia-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <MapPin className="w-10 h-10 text-fuchsia-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Easy Shopping Assistant
          </h2>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            Discover the best apparel deals, offers, and stores near you in Pune.
          </p>

          {/* Detect My Location Button */}
          <button
            onClick={detectLocation}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-semibold rounded-xl transition-colors shadow-md shadow-fuchsia-200 mb-3"
          >
            <MapPin className="w-5 h-5" />
            Detect My Location
          </button>

          <p className="text-xs text-gray-400">
            Your location is only used to find nearby stores and will not be stored.
          </p>

          {/* Skip to manual selector */}
          <button
            onClick={() => setGeo((prev) => ({ ...prev, step: 'denied' }))}
            className="mt-5 text-xs text-fuchsia-600 hover:text-fuchsia-700 underline underline-offset-2"
          >
            Enter my location manually
          </button>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // Render: Actively detecting geolocation (after user clicked the button)
  // ===========================================================================
  if (geo.step === 'detecting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-fuchsia-50 flex items-center justify-center px-4">
        <div className="text-center">
          {/* Logo / Icon */}
          <div className="w-20 h-20 bg-fuchsia-100 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-pulse">
            <MapPin className="w-10 h-10 text-fuchsia-600" />
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Detecting Your Location
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Finding the best shopping near you...
          </p>

          <Loader2 className="w-8 h-8 text-fuchsia-500 animate-spin mx-auto" />

          {/* Pulsing dots */}
          <div className="flex items-center justify-center gap-1.5 mt-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // Render: Outside Pune — Waitlist
  // ===========================================================================
  if (geo.step === 'outside') {
    return (
      <WaitlistScreen
        detectedCity={geo.city || 'your area'}
        onBackToSelector={handleBackToSelector}
      />
    );
  }

  // ===========================================================================
  // Render: Denied or error — Show neighborhood selector + retry option
  // ===========================================================================
  if (geo.step === 'denied') {
    return (
      <>
        {/* Subtle retry banner */}
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-50 border-b border-amber-200">
          <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>
                Location access was declined. You can still select your
                neighborhood manually.
              </span>
            </div>
            <button
              onClick={handleRetry}
              className="text-sm font-medium text-fuchsia-600 hover:text-fuchsia-700 underline underline-offset-2 whitespace-nowrap ml-4"
            >
              Retry
            </button>
          </div>
        </div>

        <NeighborhoodSelector onNeighborhoodSelected={handleManualNeighborhood} />
      </>
    );
  }

  // Fallback — show loading spinner (should never reach here since
  // allowed_pune and manual trigger onLocationVerified and App unmounts us)
  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-50 via-white to-fuchsia-50 flex items-center justify-center px-4">
      <Loader2 className="w-8 h-8 text-fuchsia-500 animate-spin mx-auto" />
    </div>
  );
}

export default Gatekeeper;