import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, MapPin, Tag } from 'lucide-react';
import { useAppStore, type ApiStore } from '../store/appStore';
import AlphabetFilter from './AlphabetFilter';
import StoreCard from './StoreCard';
import OnlineMerchantCard from './OnlineMerchantCard';
import SelectedStoreChip from './SelectedStoreChip';
import LocationSelector from './LocationSelector';

type TabChannel = 'in-store' | 'brands' | 'online';

interface Props {
  onContinue: (selectedStoreIds: string[], selectedOnlineIds: string[], channel: TabChannel) => void;
  onSkip: () => void;
  onGoToWelcome: () => void;
}

function getColorForStore(name: string): string {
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

const PreferenceScreen: React.FC<Props> = ({ onContinue, onSkip, onGoToWelcome }) => {
  const [channel, setChannel] = useState<TabChannel>('in-store');
  const [selectedStoreIds, setSelectedStoreIds] = useState<Set<string>>(new Set());
  const [selectedOnlineIds, setSelectedOnlineIds] = useState<Set<string>>(new Set());
  const [selectedBrandIds, setSelectedBrandIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState('All');
  const [selectedLocalities] = useState<string[]>(['Pune']);

  // ── API data ────────────────────────────────────────────────────────────
  const stores = useAppStore((s) => s.stores);
  const brands = useAppStore((s) => s.brands);
  const onlineStores = useAppStore((s) => s.onlineStores);
  const fetchStores = useAppStore((s) => s.fetchStores);
  const fetchBrands = useAppStore((s) => s.fetchBrands);
  const fetchOnlineStores = useAppStore((s) => s.fetchOnlineStores);

  useEffect(() => {
    fetchStores().catch((err) => console.error('Failed to load stores:', err));
    fetchBrands().catch((err) => console.error('Failed to load brands:', err));
    fetchOnlineStores().catch((err) => console.error('Failed to load online stores:', err));
  }, [fetchStores, fetchBrands, fetchOnlineStores]);

  const hasSubLocalities = selectedLocalities.some((l) => l !== 'Pune');

  const toggleStore = (storeId: string) => {
    setSelectedStoreIds((prev) => {
      const next = new Set(prev);
      if (next.has(storeId)) next.delete(storeId);
      else next.add(storeId);
      return next;
    });
  };

  const toggleOnline = (merchantId: string) => {
    setSelectedOnlineIds((prev) => {
      const next = new Set(prev);
      if (next.has(merchantId)) next.delete(merchantId);
      else next.add(merchantId);
      return next;
    });
  };

  const toggleBrand = (brandId: string) => {
    setSelectedBrandIds((prev) => {
      const next = new Set(prev);
      if (next.has(brandId)) next.delete(brandId);
      else next.add(brandId);
      return next;
    });
  };

  const removeSelected = (id: string) => {
    setSelectedStoreIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    setSelectedOnlineIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    setSelectedBrandIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
  };

  const totalStoreSelected = selectedStoreIds.size + selectedBrandIds.size;
  const totalSelected = totalStoreSelected + selectedOnlineIds.size;

  const offlineUniqueCount = useMemo(() => {
    let filtered = (stores || []).filter((s: any) => 
      s.store_type === 'offline' || s.store_type === 'Clothing Outlet' || s.store_type === 'Department Store' || s.store_type === 'Ethnic Wear'
    );
    if (hasSubLocalities) {
      filtered = filtered.filter((s) => selectedLocalities.includes(s.locality));
    }
    const seen = new Set<string>();
    return filtered.filter((s) => {
      if (seen.has(s.name)) return false;
      seen.add(s.name);
      return true;
    }).length;
  }, [hasSubLocalities, selectedLocalities, stores]);

  const brandsCount = brands?.length ?? 0;
  const uniqueOnlineStores = useMemo(() => {
    const seen = new Set<string>();
    return (onlineStores || [])
      .filter((s: any) => {
        const isOnline = s.store_type === 'online' || s.channel === 'online' || !s.store_type;
        if (!isOnline) return false;
        if (seen.has(s.name)) return false;
        seen.add(s.name);
        return true;
      })
      .map((s) => ({ id: String(s.id), name: s.name }));
  }, [onlineStores]);
  const onlineCount = uniqueOnlineStores.length;

  const filteredItems = useMemo(() => {
    if (channel === 'in-store') {
      let filtered = (stores || []).filter(
        (s: any) => (s.store_type === 'offline' || s.store_type === 'Clothing Outlet' || s.store_type === 'Department Store' || s.store_type === 'Ethnic Wear') && 
        !selectedStoreIds.has(String(s.id)) && !selectedBrandIds.has(String(s.id)),
      );
      if (hasSubLocalities) {
        filtered = filtered.filter((s: any) => selectedLocalities.includes(s.locality || ''));
      }
      if (selectedLetter !== 'All') {
        filtered = filtered.filter((s: any) => s.name.charAt(0).toUpperCase() === selectedLetter);
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter((s: any) => s.name.toLowerCase().includes(q) || (s.locality || '').toLowerCase().includes(q));
      }
      const seen = new Set<string>();
      filtered = filtered.filter((s: any) => {
        if (seen.has(s.name)) return false;
        seen.add(s.name);
        return true;
      });
      return filtered.sort((a: any, b: any) => a.name.localeCompare(b.name));
    } else if (channel === 'brands') {
      let filteredBrands = (brands || []).filter(
        (b: any) => !selectedBrandIds.has(String(b.id)) && !selectedStoreIds.has(String(b.id)),
      );
      if (selectedLetter !== 'All') {
        filteredBrands = filteredBrands.filter((b: any) => b.name.charAt(0).toUpperCase() === selectedLetter);
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filteredBrands = filteredBrands.filter((b: any) => b.name.toLowerCase().includes(q));
      }
      return filteredBrands.sort((a: any, b: any) => a.name.localeCompare(b.name));
    } else {
      let merchants = uniqueOnlineStores.filter((m) => !selectedOnlineIds.has(m.id));
      if (selectedLetter !== 'All') {
        merchants = merchants.filter((m) => m.name.charAt(0).toUpperCase() === selectedLetter);
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        merchants = merchants.filter((m) => m.name.toLowerCase().includes(q));
      }
      return merchants.sort((a, b) => a.name.localeCompare(b.name));
    }
  }, [channel, selectedStoreIds, selectedBrandIds, selectedOnlineIds, hasSubLocalities, selectedLocalities, selectedLetter, searchQuery, stores, brands, uniqueOnlineStores]);

  const selectedChips = useMemo(() => {
    const chips: { id: string; name: string; locality?: string; channel: 'in-store' | 'online'; color: string }[] = [];
    for (const id of selectedStoreIds) {
      const store = (stores || []).find((s: ApiStore) => String(s.id) === id);
      if (store) chips.push({ id: String(store.id), name: store.name, locality: store.locality, channel: 'in-store', color: getColorForStore(store.name) });
    }
    for (const id of selectedBrandIds) {
      const brand: any = (brands || []).find((b: any) => String(b.id) === id);
      if (brand) chips.push({ id: String(brand.id), name: brand.name, channel: 'in-store', color: getColorForStore(brand.name) });
    }
    for (const id of selectedOnlineIds) {
      const merchant = uniqueOnlineStores.find((m) => m.id === id);
      if (merchant) chips.push({ id: merchant.id, name: merchant.name, channel: 'online', color: getColorForStore(merchant.name) });
    }
    return chips;
  }, [selectedStoreIds, selectedBrandIds, selectedOnlineIds, stores, brands, uniqueOnlineStores]);

  const isFormValid = totalSelected > 0;

  const handleContinue = () => {
    if (!isFormValid) return;
    onContinue([...selectedStoreIds, ...selectedBrandIds], [...selectedOnlineIds], channel);
  };

  const searchPlaceholder = channel === 'in-store' ? 'Search offline stores in Pune...' : channel === 'brands' ? 'Search brands...' : 'Search online platforms & apps...';
  const sectionSubtitle = totalSelected === 0 ? 'Search and tap a card to select it' : `${totalSelected} selected`;
  const gridLabel = (() => {
    if (searchQuery) return `Search Results — ${channel === 'in-store' ? 'Offline Stores' : channel === 'brands' ? 'Brands' : 'Online Stores'}`;
    if (selectedLetter !== 'All') return `Stores starting with "${selectedLetter}"`;
    if (channel === 'in-store') return `Offline Stores in Pune`;
    if (channel === 'brands') return `Brands in Pune`;
    return `Online Platforms`;
  })();

  return (
    <div className="min-h-screen bg-white flex flex-col overflow-x-hidden">
      <div className="w-full max-w-[1140px] mx-auto flex flex-col flex-1 px-4 sm:px-6 md:px-8">
        <div className="flex items-center justify-between pt-4 pb-2 sm:pt-6 sm:pb-4">
          <button type="button" onClick={onGoToWelcome} className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)' }}>
              <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-base sm:text-lg font-bold text-gray-900 tracking-tight">easyshopping</span>
          </button>
          <LocationSelector />
        </div>

        <div className="flex items-center justify-end gap-3 pb-2">
          {totalSelected > 0 ? <span className="text-sm font-medium text-gray-300">Skip for now</span> : <button type="button" onClick={onSkip} className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors">Skip for now</button>}
          <button type="button" disabled={!isFormValid} onClick={handleContinue} className={'px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ' + (isFormValid ? 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 text-white shadow-md shadow-pink-200/50 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer' : 'bg-gray-200 text-gray-400 cursor-not-allowed')}>Next</button>
        </div>

        {channel === 'in-store' && hasSubLocalities && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 sm:pt-4 pb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              <MapPin className="w-3 h-3" />Filtering: {selectedLocalities.filter((l) => l !== 'Pune').join(', ')}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1 pt-1 pb-2 bg-gray-100 rounded-xl p-1 w-full">
          {([{ key: 'in-store' as TabChannel, label: 'Offline Stores', count: offlineUniqueCount }, { key: 'brands' as TabChannel, label: 'Brands', count: brandsCount }, { key: 'online' as TabChannel, label: 'Online Stores', count: onlineCount }] as const).map((tab) => (
            <button key={tab.key} type="button" onClick={() => setChannel(tab.key)} className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all duration-200 ${channel === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{tab.label} ({tab.count})</button>
          ))}
        </div>

        <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-1">Select Preferred Stores</h2>
        <p className="text-xs sm:text-sm text-gray-400 mb-4">{sectionSubtitle}</p>

        <div className="relative mb-3 max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={searchPlaceholder} className="w-full h-10 pl-9 pr-9 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-300 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-100" />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"><X className="w-3 h-3" /></button>}
        </div>

        <AlphabetFilter selectedLetter={selectedLetter} onSelect={setSelectedLetter} />

        {selectedChips.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{channel === 'brands' ? 'Selected Brands' : 'Selected Stores'}</p>
            <div className="flex flex-wrap items-center gap-2">
              {selectedChips.map((chip) => <SelectedStoreChip key={chip.id} id={chip.id} name={chip.name} locality={chip.locality} channel={chip.channel} logoColor={chip.color} onRemove={removeSelected} />)}
              <button type="button" onClick={() => { if (channel === 'online') { setSelectedOnlineIds(new Set()); } else if (channel === 'brands') { setSelectedBrandIds(new Set()); setSelectedStoreIds(new Set()); } else { setSelectedStoreIds(new Set()); } }} className="text-xs text-pink-600 hover:underline shrink-0">Clear All</button>
            </div>
          </div>
        )}

        {filteredItems.length > 0 && (
          <>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{gridLabel}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 flex-1 content-start">
              {filteredItems.map((item: any) => {
                if (channel === 'in-store') {
                  const store = item as ApiStore;
                  const storeProps = {
                    id: String(store.id),
                    name: store.name,
                    type: 'standalone' as const,
                    locality: store.locality || 'Pune',
                    category: store.category || 'Apparel & Clothing',
                    tags: store.tags || [],
                    address: store.address || '',
                    hours_status: 'unknown' as const,
                    verification_status: 'verified' as const,
                    last_verified_at: new Date().toISOString(),
                  };
                  return <StoreCard key={store.id} store={storeProps as any} selected={false} onToggle={toggleStore} showLocality={false} />;
                } else if (channel === 'brands') {
                  const brand = item as any;
                  const brandStore = {
                    id: String(brand.id),
                    name: brand.name,
                    type: 'standalone' as const,
                    locality: 'Pune',
                    category: 'Apparel & Clothing',
                    tags: [] as string[],
                    address: '',
                    hours_status: 'unknown' as const,
                    verification_status: 'unverified' as const,
                    last_verified_at: new Date().toISOString(),
                  };
                  return <StoreCard key={brand.id} store={brandStore as any} selected={false} onToggle={toggleBrand} showLocality={false} />;
                } else {
                  const merchant = item as { id: string; name: string };
                  return <OnlineMerchantCard key={merchant.id} merchant={merchant} selected={false} onToggle={toggleOnline} />;
                }
              })}
            </div>
          </>
        )}

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Search className="w-10 h-10 text-gray-300 mb-3" />
            <p className="text-sm text-gray-400 font-medium">
              {selectedLetter !== 'All' && !searchQuery
                ? `No ${channel === 'in-store' ? 'stores' : channel === 'brands' ? 'brands' : 'platforms'} found starting with "${selectedLetter}"${channel === 'in-store' && hasSubLocalities ? ' in this area' : ''}.`
                : searchQuery ? `No ${channel === 'in-store' ? 'offline stores' : channel === 'brands' ? 'brands' : 'online platforms'} match your search`
                : channel === 'in-store' && hasSubLocalities ? 'No stores found in the selected localities'
                : `All ${channel === 'in-store' ? 'offline stores' : channel === 'brands' ? 'brands' : 'online platforms'} have been selected!`}
            </p>
            {(searchQuery || selectedLetter !== 'All') && <button type="button" onClick={() => { setSearchQuery(''); setSelectedLetter('All'); }} className="mt-2 text-xs text-fuchsia-500 hover:text-fuchsia-600 font-semibold transition-colors">Clear filters</button>}
            {channel === 'in-store' && hasSubLocalities && !searchQuery && selectedLetter === 'All' && <p className="mt-1.5 text-xs text-gray-400">Try selecting different localities or switch to Brands or Online.</p>}
          </div>
        )}

        {totalSelected > 0 && <p className="text-xs sm:text-sm text-fuchsia-600 font-medium mt-2 text-center">{totalSelected} selection{totalSelected > 1 ? 's' : ''} across stores & online</p>}

        <div className="flex items-center justify-center gap-4 pt-6 pb-8">
          {totalSelected > 0 ? <span className="text-sm font-medium text-gray-300">Skip for now</span> : <button type="button" onClick={onSkip} className="text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors">Skip for now</button>}
          <button type="button" disabled={!isFormValid} onClick={handleContinue} className={'px-8 py-3 rounded-2xl text-base font-bold transition-all duration-300 ' + (isFormValid ? 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 text-white shadow-xl shadow-pink-300/50 hover:shadow-2xl hover:shadow-pink-400/50 hover:-translate-y-0.5 active:scale-[0.98] active:shadow-lg cursor-pointer' : 'bg-gray-200 text-gray-400 cursor-not-allowed')}>Next</button>
        </div>
      </div>
    </div>
  );
};

export default PreferenceScreen;