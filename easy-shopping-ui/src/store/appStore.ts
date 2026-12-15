// =============================================================================
// appStore.ts — Fully Updated Zustand Store (Fixes Race Condition & Tier Sync)
// =============================================================================

import { create } from 'zustand';
import { getCurrentUser, type UserProfile } from '../services/authService';
import { api } from '../services/api';

// Uses localhost in dev and Render in production (overridable via VITE_API_URL)
const rawApiUrl =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  (import.meta.env.DEV
    ? 'http://localhost:3001/api'
    : 'https://easy-shopping-app.onrender.com/api');

const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
const USER_CARDS_STORAGE_KEY = 'easy_shopping_user_cards';

// =============================================================================
// Location State (set by Gatekeeper)
// =============================================================================
export type GeoStep =
  | 'initializing'
  | 'detecting'
  | 'allowed_pune'
  | 'outside'
  | 'denied'
  | 'manual';

export interface LocationState {
  step: GeoStep;
  latitude: number | null;
  longitude: number | null;
  city: string;
  fullAddress: string;
  neighborhood: string | null;
}

// =============================================================================
// User Card Type
// =============================================================================
export interface UserCard {
  card_id: string;
  bank_name: string;
  card_variant: string;
  card_type: 'credit' | 'debit';
  card_network: 'Visa' | 'Mastercard' | 'Rupay' | 'Amex';
  last_four_digits?: string;
}

// =============================================================================
// Intent Filters (set by IntentDetailsScreen between Preferences and Dashboard)
// =============================================================================
export interface IntentFilters {
  categories: string[];
  clothingTypes: string[];
  clothingTypesByCategory: {
    men: string[];
    women: string[];
    kids: string[];
  };
  budget: number | null;
  applied: boolean;
}

// =============================================================================
// Saved Smart Plan Types
// =============================================================================
export interface SavedSmartPlanItem {
  id: string;
  category: string;
  storeName: string;
  storeLocality: string;
  recommendedItem: string;
  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  discountReason: string;
  bankTip: { bankName: string; cardVariant: string; extraDiscount: string };
  styleTip: string;
}

export interface SavedSmartPlanBreakdown {
  category: string;
  allocated: number;
  color: string;
  icon: string;
}

export interface SavedSmartPlan {
  id: string;
  budget: number;
  eventName: string;
  eventIcon: string;
  eventTip: string;
  breakdown: SavedSmartPlanBreakdown[];
  items: SavedSmartPlanItem[];
  grandTotalOriginal: number;
  grandTotalSale: number;
  storeSavings: number;
  bankSavings: number;
  finalPayable: number;
  createdAt: string;
}

// =============================================================================
// Generic data types (compatible with API responses)
// =============================================================================
export interface ApiStore {
  id: string;
  name: string;
  store_type?: string;
  type?: string;
  locality: string;
  category: string;
  tags: string[];
  address: string;
  mall_name?: string;
  floor_number?: string;
  landmark?: string;
  walking_directions?: string;
}

export interface ApiPromotion {
  id: string;
  store_id: string | null;
  brand_name: string;
  tier: string;
  status?: string;
  offer_type: string;
  promotion_type?: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  threshold?: number;
  cap?: number;
  discount_percentage?: number | null;
  discount_flat?: number | null;
  coupon_code?: string;
  bank_name?: string;
  card_variant?: string;
  exclusions?: string[];
  channel: string;
  confidence_score?: number;
  source?: string;
  stores?: ApiStore[];
  brands?: { id: number; name: string }[];
  bank_cards?: { id: number; card_name: string; card_type: string; bank_name: string }[];
  clothing_categories?: { master_category: string; sub_category: string }[];
}

export type StoreUser =
  | UserProfile
  | (Partial<UserProfile> & { id: string; phone?: string; email?: string; name?: string });

export interface AppState {
  stores: ApiStore[];
  onlineStores: ApiStore[];
  promotions: ApiPromotion[];
  brands: { id: number; name: string }[];
  banks: any[];
  bankCards: any[];
  locations: any[];
  clothingCategories: any[];
  loading: boolean;

  fetchStores: (params?: Record<string, string>) => Promise<void>;
  fetchOnlineStores: () => Promise<void>;
  fetchPromotions: (params?: Record<string, string>) => Promise<void>;
  fetchBrands: (params?: Record<string, string>) => Promise<void>;
  fetchBanks: () => Promise<void>;
  fetchLocations: () => Promise<void>;
  fetchClothingCategories: () => Promise<void>;
  fetchAll: () => Promise<void>;

  userCards: UserCard[];
  addCard: (card: UserCard) => void;
  removeCard: (cardId: string) => void;

  savedPlans: SavedSmartPlan[];
  saveSmartPlan: (plan: SavedSmartPlan) => void;
  deleteSmartPlan: (planId: string) => void;

  location: LocationState;
  setLocation: (location: LocationState) => void;
  resetLocation: () => void;

  selectedLocalities: string[];
  setSelectedLocalities: (localities: string[]) => void;
  customLocalities: string[];
  addCustomLocality: (locality: string) => void;
  removeCustomLocality: (locality: string) => void;

  selectedStoreIds: string[];
  selectedOnlineIds: string[];
  selectedBrandIds: string[];
  setSelectedStoreIds: (ids: string[]) => void;
  setSelectedOnlineIds: (ids: string[]) => void;
  setSelectedBrandIds: (ids: string[]) => void;

  intentFilters: IntentFilters;
  setIntentFilters: (filters: IntentFilters) => void;
  clearIntentFilters: () => void;

  activeTab: 'stores' | 'offers' | 'compare' | 'planner' | 'payment';
  setActiveTab: (tab: AppState['activeTab']) => void;

  feedTab: 'home' | 'ongoing' | 'upcoming';
  setFeedTab: (tab: AppState['feedTab']) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  selectedLetter: string;
  setSelectedLetter: (letter: string) => void;

  selectedStoreId: string | null;
  selectedOfferId: string | null;
  setSelectedStoreId: (id: string | null) => void;
  setSelectedOfferId: (id: string | null) => void;

  // =============================================================================
  // User Activity State
  // =============================================================================
  wishlistedItems: ApiPromotion[];
  activeReminders: ApiPromotion[];
  shares: any[];
  wishlistedBrands: string[];

  rawActivity: { wishlists: any[]; reminders: any[]; shares: any[] } | null;
  syncActivity: () => void;

  loadUserActivity: () => Promise<void>;
  addToWishlist: (promotion: ApiPromotion) => void;
  removeFromWishlist: (promotionId: string) => void;
  addReminder: (promotion: ApiPromotion) => void;
  removeReminder: (promotionId: string) => void;
  trackShare: (offerId: string | number, sharedWith?: string) => Promise<void>;
  addToWishlistedBrands: (brandName: string) => void;
  removeFromWishlistedBrands: (brandName: string) => void;

  userPhone: string;
  setUserPhone: (phone: string) => void;

  currentUser: StoreUser | null;
  showRegistrationModal: boolean;
  pendingAction: (() => void) | null;
  setShowRegistrationModal: (show: boolean) => void;
  triggerRegistration: (action: () => void) => void;
  completeRegistration: () => void;
}

function loadInitialCards(): UserCard[] {
  try {
    const raw = localStorage.getItem(USER_CARDS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserCard[]) : [];
  } catch {
    return [];
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  stores: [],
  onlineStores: [],
  promotions: [],
  brands: [],
  banks: [],
  bankCards: [],
  locations: [],
  clothingCategories: [],
  loading: false,

  userCards: loadInitialCards(),
  addCard: (card) => {
    set((state) => {
      const updated = [...state.userCards, card];
      try {
        localStorage.setItem(USER_CARDS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return { userCards: updated };
    });
  },
  removeCard: (cardId) => {
    set((state) => {
      const updated = state.userCards.filter((c) => c.card_id !== cardId);
      try {
        localStorage.setItem(USER_CARDS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return { userCards: updated };
    });
  },

  // =============================================================================
  // Robust Sync Logic (Eliminates Race Conditions)
  // =============================================================================
  rawActivity: null,

  syncActivity: () => {
    const { rawActivity, promotions, wishlistedBrands } = get();
    // Wait until both the user's DB activity AND the global promotions list are loaded
    if (!rawActivity || promotions.length === 0) return;

    // Map database IDs to full UI objects securely
    const userWishlistedOffers = promotions.filter((promo) =>
      rawActivity.wishlists.some((w: any) => String(w.entity_id) === String(promo.id)),
    );
    const userReminders = promotions.filter((promo) =>
      rawActivity.reminders.some((r: any) => String(r.offer_id) === String(promo.id)),
    );

    // Extract the brand names from the saved offers so the Heart Icon lights up
    const restoredBrandNames = Array.from(
      new Set(userWishlistedOffers.map((offer) => offer.brand_name).filter(Boolean)),
    );

    // Merge them securely so we don't overwrite anything the user clicked while loading
    const mergedBrands = Array.from(new Set([...wishlistedBrands, ...restoredBrandNames]));

    set({
      wishlistedItems: userWishlistedOffers,
      wishlistedBrands: mergedBrands,
      activeReminders: userReminders,
      shares: rawActivity.shares,
    });
  },

  fetchStores: async (params) => {
    const res = await api.getStores(params);
    const storeData = Array.isArray(res) ? res : (res as any)?.data || [];
    set({ stores: storeData as ApiStore[] });
  },
  fetchOnlineStores: async () => {
    const res = await api.getStores({ type: 'online' });
    const onlineData = Array.isArray(res) ? res : (res as any)?.data || [];
    set({ onlineStores: onlineData as ApiStore[] });
  },
  fetchPromotions: async (params) => {
    const res = await api.getOffers(params);
    const rawData = Array.isArray(res) ? res : (res as any)?.data || [];

    // Normalize tier so both 'ongoing' and 'current' render in Ongoing Offers
    const promoData = rawData.map((p: any) => ({
      ...p,
      tier:
        p.tier === 'ongoing' || (!p.tier && p.status === 'ongoing')
          ? 'current'
          : p.tier || 'current',
    }));

    set({ promotions: promoData as ApiPromotion[] });

    // Now that promotions are loaded, sync user activity icons
    get().syncActivity();
  },
  fetchBrands: async (params) => {
    const res = await api.getBrands(params);
    const brandData = Array.isArray(res) ? res : (res as any)?.data || [];
    set({ brands: brandData });
  },
  fetchBanks: async () => {
    const res = await api.getBanks();
    const bankList = Array.isArray(res) ? res : (res as any)?.data || [];
    const cards: any[] = [];
    bankList.forEach((bank: any) => {
      (bank.bank_cards || []).forEach((card: any) => {
        cards.push({ ...card, bank_name: bank.name });
      });
    });
    set({ banks: bankList, bankCards: cards });
  },
  fetchLocations: async () => {
    const res = await api.getLocations();
    const locData = Array.isArray(res) ? res : (res as any)?.data || [];
    set({ locations: locData });
  },
  fetchClothingCategories: async () => {
    const res = await api.getClothingCategories();
    const catData = Array.isArray(res) ? res : (res as any)?.data || [];
    set({ clothingCategories: catData });
  },
  fetchAll: async () => {
    set({ loading: true });
    try {
      await Promise.all([
        get().fetchStores(),
        get().fetchPromotions(),
        get().fetchBrands(),
        get().fetchBanks(),
        get().fetchLocations(),
        get().fetchClothingCategories(),
      ]);
    } finally {
      set({ loading: false });
    }
  },

  savedPlans: [],
  saveSmartPlan: (plan) => {
    set((state) => {
      if (state.savedPlans.some((p) => p.id === plan.id)) return state;
      return { savedPlans: [...state.savedPlans, plan] };
    });
  },
  deleteSmartPlan: (planId) => {
    set((state) => ({
      savedPlans: state.savedPlans.filter((p) => p.id !== planId),
    }));
  },

  location: {
    step: 'allowed_pune',
    latitude: 18.5204,
    longitude: 73.8567,
    city: 'Pune',
    fullAddress: 'Pune, Maharashtra',
    neighborhood: 'Pune',
  },
  setLocation: (location) => set({ location }),
  resetLocation: () =>
    set({
      location: {
        step: 'allowed_pune',
        latitude: 18.5204,
        longitude: 73.8567,
        city: 'Pune',
        fullAddress: 'Pune, Maharashtra',
        neighborhood: 'Pune',
      },
    }),

  selectedLocalities: [],
  setSelectedLocalities: (localities) => set({ selectedLocalities: localities }),
  customLocalities: [],
  addCustomLocality: (locality) => {
    set((state) => {
      if (state.customLocalities.includes(locality)) return state;
      return { customLocalities: [...state.customLocalities, locality] };
    });
  },
  removeCustomLocality: (locality) => {
    set((state) => ({
      customLocalities: state.customLocalities.filter((l) => l !== locality),
      selectedLocalities: state.selectedLocalities.filter((l) => l !== locality),
    }));
  },

  selectedStoreIds: [],
  selectedOnlineIds: [],
  selectedBrandIds: [],
  setSelectedStoreIds: (ids) => set({ selectedStoreIds: ids }),
  setSelectedOnlineIds: (ids) => set({ selectedOnlineIds: ids }),
  setSelectedBrandIds: (ids) => set({ selectedBrandIds: ids }),

  intentFilters: {
    categories: [],
    clothingTypes: [],
    clothingTypesByCategory: { men: [], women: [], kids: [] },
    budget: null,
    applied: false,
  },
  setIntentFilters: (filters) => set({ intentFilters: filters }),
  clearIntentFilters: () =>
    set({
      intentFilters: {
        categories: [],
        clothingTypes: [],
        clothingTypesByCategory: { men: [], women: [], kids: [] },
        budget: null,
        applied: false,
      },
    }),

  activeTab: 'stores',
  setActiveTab: (tab) => set({ activeTab: tab }),
  feedTab: 'home',
  setFeedTab: (tab) => set({ feedTab: tab }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  selectedLetter: 'All',
  setSelectedLetter: (letter) => set({ selectedLetter: letter }),

  selectedStoreId: null,
  selectedOfferId: null,
  setSelectedStoreId: (id) => set({ selectedStoreId: id }),
  setSelectedOfferId: (id) => set({ selectedOfferId: id }),

  // =============================================================================
  // DATABASE-DRIVEN USER ACTIVITY LOGIC
  // =============================================================================
  wishlistedItems: [],
  activeReminders: [],
  shares: [],
  wishlistedBrands: [],

  loadUserActivity: async () => {
    const user = get().currentUser;
    if (!user?.id) return;

    try {
      const res = await fetch(`${API_BASE_URL}/user/activity?userId=${user.id}`);
      if (!res.ok) throw new Error('Failed to fetch user activity');
      const data = await res.json();

      set({ rawActivity: data });
      get().syncActivity();
    } catch (error) {
      console.error('Database Sync Error:', error);
    }
  },

  addToWishlist: async (promotion) => {
    // 1. Instant UI update (Offers)
    set((state) => {
      if (state.wishlistedItems.some((p) => String(p.id) === String(promotion.id))) return state;
      return { wishlistedItems: [...state.wishlistedItems, promotion] };
    });

    // 2. Background Database sync
    const user = get().currentUser;
    if (user?.id) {
      try {
        await fetch(`${API_BASE_URL}/wishlist`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, entityType: 'offer', entityId: promotion.id }),
        });
      } catch (err) {
        console.error('Failed to save wishlist to DB', err);
      }
    }
  },

  removeFromWishlist: async (promotionId) => {
    set((state) => ({
      wishlistedItems: state.wishlistedItems.filter((p) => String(p.id) !== String(promotionId)),
    }));

    const user = get().currentUser;
    if (user?.id) {
      try {
        await fetch(`${API_BASE_URL}/user/wishlist/remove`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, entityType: 'offer', entityId: promotionId }),
        });
      } catch (err) {
        console.error('Failed to remove wishlist from DB', err);
      }
    }
  },

  addReminder: async (promotion) => {
    set((state) => {
      if (state.activeReminders.some((p) => String(p.id) === String(promotion.id))) return state;
      return { activeReminders: [...state.activeReminders, promotion] };
    });

    const user = get().currentUser;
    if (user?.id) {
      try {
        await fetch(`${API_BASE_URL}/user/reminders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, offerId: promotion.id, action: 'add' }),
        });
      } catch (err) {
        console.error('Failed to save reminder to DB', err);
      }
    }
  },

  removeReminder: async (promotionId) => {
    set((state) => ({
      activeReminders: state.activeReminders.filter((p) => String(p.id) !== String(promotionId)),
    }));

    const user = get().currentUser;
    if (user?.id) {
      try {
        await fetch(`${API_BASE_URL}/user/reminders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, offerId: promotionId, action: 'remove' }),
        });
      } catch (err) {
        console.error('Failed to remove reminder from DB', err);
      }
    }
  },

  trackShare: async (offerId, sharedWith = 'general') => {
    const user = get().currentUser;
    if (user?.id) {
      try {
        await fetch(`${API_BASE_URL}/user/shares`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, offerId, sharedWith }),
        });
      } catch (err) {
        console.error('Failed to track share in DB', err);
      }
    }
  },

  addToWishlistedBrands: (brandName) => {
    set((state) => {
      if (state.wishlistedBrands.includes(brandName)) return state;
      return { wishlistedBrands: [...state.wishlistedBrands, brandName] };
    });
  },
  removeFromWishlistedBrands: (brandName) => {
    set((state) => ({
      wishlistedBrands: state.wishlistedBrands.filter((b) => b !== brandName),
    }));
  },

  userPhone: '',
  setUserPhone: (phone) => set({ userPhone: phone }),

  currentUser: getCurrentUser(),
  showRegistrationModal: false,
  pendingAction: null,
  setShowRegistrationModal: (show) => set({ showRegistrationModal: show }),

  triggerRegistration: (action) => {
    const user = getCurrentUser();
    if (user) {
      action();
    } else {
      set({ showRegistrationModal: true, pendingAction: action });
    }
  },

  completeRegistration: () => {
    const user = getCurrentUser();
    const action = get().pendingAction;
    set({ currentUser: user, showRegistrationModal: false, pendingAction: null });

    // Automatically trigger a data fetch now that the user is populated
    if (user) {
      get().loadUserActivity();
    }

    if (user && action) action();
  },
}));