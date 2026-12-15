import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WishlistProvider } from './contexts/WishlistContext';
import WelcomeScreen from './components/WelcomeScreen';
import PreferenceScreen from './components/PreferenceScreen';
import IntentDetailsScreen from './components/IntentDetailsScreen';
import ResultsFeed from './components/ResultsFeed';
import DashboardLayout from './components/DashboardLayout';
import HomePage from './pages/HomePage';
import OngoingPage from './pages/OngoingPage';
import UpcomingPage from './pages/UpcomingPage';
import AnnualSalePage from './pages/AnnualSalePage';
import TopBrandsPage from './pages/TopBrandsPage';
import MyCardsPage from './pages/MyCardsPage';
import WishlistPage from './pages/WishlistPage';
import AllPuneOffersPage from './pages/AllPuneOffersPage';
import EventConcierge from './pages/EventConcierge';
import SmartPlan from './pages/SmartPlan';
import DiscoveryFeed from './components/DiscoveryFeed';
import RegistrationModal from './components/RegistrationModal';
import AuthModal from './components/AuthModal';
import WhatsAppButton from './components/WhatsAppButton';
import { useAppStore, type IntentFilters } from './store/appStore';

type AppStep = 'welcome' | 'preferences' | 'intent' | 'feed';

const rawApiUrl =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  (import.meta.env.DEV
    ? 'http://localhost:3001/api'
    : 'https://easy-shopping-app.onrender.com/api');

const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

function App() {
  const [step, setStep] = useState<AppStep>('welcome');
  const resetLocation = useAppStore((s) => s.resetLocation);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Automatically open AuthModal if user arrived via a password reset email link
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('reset_token')) {
      setIsAuthModalOpen(true);
    }
  }, []);

  const [preferredStoreIds, setPreferredStoreIds] = useState<string[] | null>(null);
  const [preferredOnlineIds, setPreferredOnlineIds] = useState<string[] | null>(null);
  const [channelPreference] = useState<'in-store' | 'online' | 'brands' | null>(null);

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch {
      return { success: false, error: 'Server connection failed' };
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch {
      return { success: false, error: 'Server connection failed' };
    }
  };

  const handleForgotPassword = async (email: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        return { success: true, message: data.message };
      } else {
        return { success: false, error: data.error };
      }
    } catch {
      return { success: false, error: 'Server connection failed' };
    }
  };

  const handleResetPassword = async (token: string, newPassword: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await response.json();
      if (response.ok) {
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch {
      return { success: false, error: 'Server connection failed' };
    }
  };

  const handleStartShopping = useCallback(() => {
    setStep('preferences');
  }, []);

  const handlePreferencesContinue = useCallback(
    (storeIds: string[], onlineIds: string[]) => {
      const appState = useAppStore.getState();
      appState.setSelectedStoreIds(storeIds);
      appState.setSelectedOnlineIds(onlineIds);

      setPreferredStoreIds(storeIds);
      setPreferredOnlineIds(onlineIds);

      setStep('intent');
    },
    [],
  );

  const handleIntentApply = useCallback(
    (_filters: IntentFilters) => {
      setStep('feed');
    },
    [],
  );

  const handleIntentSkip = useCallback(() => {
    setStep('feed');
  }, []);

  const handlePreferencesSkip = useCallback(() => {
    setStep('intent');
  }, []);

  const handleIntentBack = useCallback(() => {
    setStep('preferences');
  }, []);

  const handleGoToWelcome = useCallback(() => {
    setStep('welcome');
  }, []);

  const handleChangeLocation = useCallback(() => {
    resetLocation();
    setStep('preferences');
  }, [resetLocation]);

  return (
    <AuthProvider>
      <WishlistProvider>
        {/* Global Floating WhatsApp Button */}
        <WhatsAppButton />

        {step === 'welcome' && (
          <>
            <WelcomeScreen onStartShopping={handleStartShopping} />
            <RegistrationModal />
          </>
        )}

        {step === 'preferences' && (
          <>
            <PreferenceScreen onContinue={handlePreferencesContinue} onSkip={handlePreferencesSkip} onGoToWelcome={handleGoToWelcome} />
            <RegistrationModal />
          </>
        )}

        {step === 'intent' && (
          <>
            <IntentDetailsScreen
              onApply={handleIntentApply}
              onSkip={handleIntentSkip}
              onBack={handleIntentBack}
              onGoToWelcome={handleGoToWelcome}
            />
            <RegistrationModal />
          </>
        )}

        {step === 'feed' && (
          <>
            <Routes>
              <Route
                element={
                  <DashboardLayout
                    onChangeLocation={handleChangeLocation}
                    preferredStoreIds={preferredStoreIds}
                    preferredOnlineIds={preferredOnlineIds}
                    channelPreference={channelPreference}
                    onGoToWelcome={handleGoToWelcome}
                  />
                }
              >
                <Route path="/feed" element={<HomePage />} />
                <Route path="/feed/ongoing" element={<OngoingPage />} />
                <Route path="/feed/upcoming" element={<UpcomingPage />} />
                <Route path="/feed/annual" element={<AnnualSalePage />} />
                <Route path="/feed/brands" element={<TopBrandsPage />} />
                <Route path="/feed/cards" element={<MyCardsPage />} />
                <Route path="/feed/wishlist" element={<WishlistPage />} />
                <Route path="/feed/all-pune" element={<AllPuneOffersPage />} />
                <Route path="/feed/concierge" element={<EventConcierge />} />
                <Route path="/feed/smart-plan" element={<SmartPlan />} />
                <Route path="/feed/discovery" element={<DiscoveryFeed preferredStoreIds={preferredStoreIds} onChangeLocation={handleChangeLocation} />} />
                <Route path="/feed/results" element={<ResultsFeed />} />
                <Route path="*" element={<Navigate to="/feed" replace />} />
              </Route>
            </Routes>
            <RegistrationModal />
          </>
        )}

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onForgotPassword={handleForgotPassword}
          onResetPassword={handleResetPassword}
        />
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;