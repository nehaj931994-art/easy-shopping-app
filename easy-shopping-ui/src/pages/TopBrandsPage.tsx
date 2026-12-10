import { useEffect, useState, useMemo } from 'react';
import { Building2, Shield } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { BrandCard, BrandDetailsView } from '../components/BrandCard';
import type { BrandEntry } from '../data/brands';

export default function TopBrandsPage() {
  const [selectedBrand, setSelectedBrand] = useState<BrandEntry | null>(null);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const brands = useAppStore((s) => s.brands);
  const fetchBrands = useAppStore((s) => s.fetchBrands);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  // Map API brands to BrandEntry format for BrandCard compatibility
  const brandEntries: BrandEntry[] = useMemo(() =>
    brands.map((b: any) => ({
      id: String(b.id),
      name: b.name,
      color: '#db2777',
      locations: [],
      storeIds: [],
    })), [brands]);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return brandEntries;
    return brandEntries.filter((b) => b.name.toLowerCase().includes(q));
  }, [searchQuery, brandEntries]);

  if (selectedBrand) {
    return (
      <BrandDetailsView
        brand={selectedBrand}
        onBack={() => setSelectedBrand(null)}
      />
    );
  }

  const totalBrands = brandEntries.length;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-2 mb-1 mt-2">
        <Building2 className="w-5 h-5 text-[#db2777]" />
        <h2 className="text-lg font-bold text-gray-900">Top Brands</h2>
      </div>

      <p className="text-xs text-gray-500 mb-5">
        Explore clothing brands across Pune
        {searchQuery && (
          <span className="ml-1 text-fuchsia-600 font-semibold">
            · {filteredBrands.length} of {totalBrands}
          </span>
        )}
      </p>

      {filteredBrands.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filteredBrands.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              onClick={() => setSelectedBrand(brand)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <Building2 className="w-12 h-12 text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-medium">
            No brands match "{searchQuery}"
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Try searching by brand name or location
          </p>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <Shield className="w-3 h-3" />
          <span>Clothing brands only · Verified Pune region data</span>
        </div>
      </div>
    </div>
  );
}