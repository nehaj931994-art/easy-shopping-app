import { useCallback, useState, useEffect, useMemo, useRef } from 'react';
import { Outlet, useNavigate, useLocation as useRouteLocation } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { useAuth } from '../contexts/AuthContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import LocationSelector from './LocationSelector';
import FilterModal, { type FilterModalMode } from './FilterModal';
import { mockStores, mockPromotions } from '../data/mockData';
import { mockOffers } from '../data/mockOffers';
import {
  Search, X, Home, Zap, Calendar, Building2, CreditCard, TrendingUp, Heart, Sparkles, Tag, Store, Shirt, Bell, LogOut,
} from 'lucide-react';

// =============================================================================
// Blocked keywords constraint (Jaihind Mill, etc.)
// =============================================================================
const BLOCKED_KEYWORDS = [
  'mill', 'manufactur', 'industrial', 'factory', 'plant',
  'engineering', 'textile mill', 'spinning', 'weaving',
];

function isBlocked(name: string): boolean {
  const lower = name.toLowerCase();
  return BLOCKED_KEYWORDS.some((kw) => lower.includes(kw));
}

// =============================================================================
// Navigation items
// =============================================================================
const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: Home, path: '/feed' },
  { key: 'ongoing', label: 'Ongoing', icon: Zap, path: '/feed/ongoing' },
  { key: 'upcoming', label: 'Upcoming', icon: TrendingUp, path: '/feed/upcoming' },
  { key: 'annual', label: 'Annual Sale', icon: Calendar, path: '/feed/annual' },
  { key: 'brands', label: 'Top Brands', icon: Building2, path: '/feed/brands' },
  { key: 'cards', label: 'My Cards', icon: CreditCard, path: '/feed/cards' },
  { key: 'smart-plan', label: 'Smart Plan', icon: Sparkles, path: '/feed/smart-plan' },
  { key: 'wishlist', label: 'Wishlist', icon: Heart, path: '/feed/wishlist' },
] as const;

interface DashboardLayoutProps {
  onChangeLocation: () => void;
  preferredStoreIds: string[] | null;
  preferredOnlineIds: string[] | null;
  channelPreference: 'in-store' | 'online' | 'brands' | null;
  onGoToWelcome: () => void;
}

export default function DashboardLayout({ onGoToWelcome }: DashboardLayoutProps) {
  const globalSearchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const setFeedTab = useAppStore((s) => s.setFeedTab);

  const { user, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const [searchInput, setSearchInput] = useState(globalSearchQuery);
  const [showDropdown, setShowDropdown] = useState(false);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const selectedStoreIds = useAppStore((s) => s.selectedStoreIds);
  const intentFilters = useAppStore((s) => s.intentFilters);
  const navigate = useNavigate();
  const currentPath = useRouteLocation().pathname;
  const wishlistedItems = useAppStore((s) => s.wishlistedItems);
  const activeReminders = useAppStore((s) => s.activeReminders);

  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filterModalMode, setFilterModalMode] = useState<FilterModalMode>('stores');

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync global/local search
  useEffect(() => {
    setSearchInput(globalSearchQuery);
  }, [globalSearchQuery]);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
  }, [debouncedSearch, setSearchQuery]);

  // Derive Tab Scope
  useEffect(() => {
    if (currentPath === '/feed') setFeedTab('home');
    else if (currentPath.startsWith('/feed/ongoing')) setFeedTab('ongoing');
    else if (currentPath.startsWith('/feed/upcoming')) setFeedTab('upcoming');
  }, [currentPath, setFeedTab]);

  const activeTabScope = currentPath.startsWith('/feed/ongoing') ? 'ongoing' 
                      : currentPath.startsWith('/feed/upcoming') ? 'upcoming' 
                      : 'home';

  // ── Tab-Aware Autocomplete Logic ─────────────────────────────────────────
  const suggestions = useMemo(() => {
    const q = searchInput.toLowerCase().trim();
    if (q.length < 2) return [];

    const allData = [...mockPromotions, ...mockOffers];
    const now = new Date();

    let scopedData = allData.filter(p => !isBlocked(p.brand_name));

    // Filter search pool based on the active tab
    if (activeTabScope === 'ongoing') {
      scopedData = scopedData.filter(p => p.tier === 'current' && new Date(p.end_date) >= now);
    } else if (activeTabScope === 'upcoming') {
      scopedData = scopedData.filter(p => p.tier === 'upcoming');
    } else {
      scopedData = scopedData.filter(p => new Date(p.end_date) >= now); // Home
    }

    const matches = new Set<string>();

    scopedData.forEach(p => {
      if (p.brand_name.toLowerCase().includes(q)) matches.add(p.brand_name);
      
      if (p.store_id) {
        const store = mockStores.find(s => s.id === p.store_id);
        if (store && !isBlocked(store.name)) {
          if (store.name.toLowerCase().includes(q)) matches.add(store.name);
          if (store.category.toLowerCase().includes(q)) matches.add(store.category);
          store.tags.forEach(t => {
            if (t.toLowerCase().includes(q)) matches.add(t);
          });
        }
      }
    });

    return Array.from(matches).slice(0, 6); // Max 6 suggestions
  }, [searchInput, activeTabScope]);

  const handleSelectSuggestion = (suggestion: string) => {
    setSearchInput(suggestion);
    setSearchQuery(suggestion);
    setShowDropdown(false);
  };

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setShowDropdown(false);
  }, [searchInput, setSearchQuery]);

  const selectedStoreCount = selectedStoreIds.length;
  const selectedClothingCount = intentFilters.categories.length + intentFilters.clothingTypes.length;

  const isActive = (path: string) => {
    if (path === '/feed') return currentPath === '/feed';
    return currentPath.startsWith(path);
  };

  const renderNavItem = (item: typeof NAV_ITEMS[number], variant: 'sidebar' | 'bottom') => {
    const active = isActive(item.path);
    const Icon = item.icon;

    if (variant === 'sidebar') {
      return (
        <button
          key={item.key}
          onClick={() => navigate(item.path)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            active
              ? 'bg-gradient-to-r from-pink-50 to-fuchsia-50 text-[#db2777] shadow-sm border border-pink-100'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Icon className={`w-5 h-5 ${active ? 'text-[#db2777]' : 'text-gray-400'}`} strokeWidth={active ? 2.5 : 1.5} />
          <span>{item.label}</span>
          {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#db2777]" />}
        </button>
      );
    }

    return (
      <button
        key={item.key}
        onClick={() => navigate(item.path)}
        className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
          active ? 'text-[#db2777]' : 'text-gray-400 hover:text-gray-600'
        }`}
      >
        <Icon className="w-5 h-5" fill={active ? '#db2777' : 'none'} strokeWidth={active ? 2.5 : 1.5} />
        <span className="text-[10px] font-medium leading-tight">{item.label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 px-4 py-2.5 lg:px-6">
          <button onClick={onGoToWelcome} className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)' }}>
              <Tag className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="hidden sm:inline text-sm font-bold text-gray-900 tracking-tight">
              easyshopping
            </span>
          </button>

          {/* ── Search Bar with Autocomplete Dropdown ────────────────────── */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                placeholder={`Search ${activeTabScope === 'home' ? 'all deals' : activeTabScope}...`}
                className="w-full pl-9 pr-10 py-2 rounded-lg bg-gray-100 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#db2777]/30 focus:bg-white border border-transparent focus:border-pink-200 transition-all"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => { setSearchInput(''); setSearchQuery(''); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}

              {/* Autocomplete Dropdown UI */}
              {showDropdown && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden z-[100]">
                  <ul className="py-1.5">
                    {suggestions.map((s, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault(); 
                            handleSelectSuggestion(s);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-700 transition-colors flex items-center gap-2"
                        >
                          <Search className="w-3.5 h-3.5 opacity-50" />
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {showDropdown && searchInput.length > 1 && suggestions.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 shadow-xl rounded-xl p-4 text-center z-[100]">
                  <p className="text-sm text-gray-500">No results found in {activeTabScope}.</p>
                </div>
              )}
            </div>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { setFilterModalMode('stores'); setIsFilterModalOpen(true); }}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-violet-100 hover:text-violet-700 transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Stores</span>
              {selectedStoreCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-[10px] font-bold text-violet-900 flex items-center justify-center shadow-sm">
                  {selectedStoreCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => { setFilterModalMode('types'); setIsFilterModalOpen(true); }}
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-emerald-100 hover:text-emerald-700 transition-colors"
            >
              <Shirt className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Types</span>
              {selectedClothingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-[10px] font-bold text-violet-900 flex items-center justify-center shadow-sm">
                  {selectedClothingCount}
                </span>
              )}
            </button>

            <LocationSelector />

            <button
              type="button"
              className="relative p-2 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
              title="Active Reminders"
            >
              <Bell className="w-5 h-5" strokeWidth={2} />
              {activeReminders.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 flex items-center justify-center text-[10px] font-bold bg-amber-500 text-white rounded-full shadow-sm">
                  {activeReminders.length > 9 ? '9+' : activeReminders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => navigate('/feed/wishlist')}
              className="relative p-2 rounded-lg text-gray-500 hover:text-[#db2777] hover:bg-pink-50 transition-colors"
            >
              <Heart className="w-5 h-5" fill={wishlistedItems.length > 0 ? '#db2777' : 'none'} strokeWidth={2} />
              {wishlistedItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 flex items-center justify-center text-[10px] font-bold bg-[#db2777] text-white rounded-full shadow-sm">
                  {wishlistedItems.length > 9 ? '9+' : wishlistedItems.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="lg:hidden overflow-x-auto scrollbar-hide border-t border-gray-100 bg-white">
          <div className="flex gap-1 px-3 py-2">
            {NAV_ITEMS.slice(0, 7).map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => navigate(item.path)}
                  className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    active ? 'bg-[#db2777] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        <aside className="hidden lg:flex lg:flex-col w-[250px] shrink-0 bg-white border-r border-gray-200 overflow-y-auto sticky top-[61px] h-[calc(100vh-61px)]">
          <div className="p-4 pt-5">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3 px-1">
              Navigation
            </p>
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => renderNavItem(item, 'sidebar'))}
            </nav>
          </div>
          <div className="mt-auto p-4 border-t border-gray-100 relative" ref={userDropdownRef}>
            <div 
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-100 cursor-pointer hover:shadow-sm transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">Hi, {user?.name || 'Swapnil'}</p>
                <p className="text-[10px] text-gray-500 truncate">{user?.email || 'Welcome back'}</p>
              </div>
            </div>

            {userDropdownOpen && (
              <div className="absolute bottom-full left-4 right-4 mb-2 bg-white border border-gray-100 rounded-xl shadow-xl py-1.5 z-50">
                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-16 px-1">
          {NAV_ITEMS.slice(0, 5).map((item) => renderNavItem(item, 'bottom'))}
        </div>
      </nav>
      <div className="lg:hidden h-16 flex-shrink-0" />

      <FilterModal isOpen={isFilterModalOpen} onClose={() => setIsFilterModalOpen(false)} mode={filterModalMode} />
    </div>
  );
}