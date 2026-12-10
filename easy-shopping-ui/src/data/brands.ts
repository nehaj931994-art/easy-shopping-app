// =============================================================================
// BRAND DIRECTORY DATA — Clothing Brands (Single-brand only)
//
// STRICT RULES:
//  - Only single-brand clothing manufacturers (NOT multi-brand retail stores).
//  - No Shoppers Stop, Westside, Lifestyle, Jaihind Retail, Pallod, or Swamini
//    in the simplified card grid. Jaihind Retail IS included separately.
// =============================================================================

export interface BrandLocation {
  area: string;
  address: string;
  mallName?: string;
  mallLocation?: string; // e.g. "Ground Floor, Next to Main Atrium"
}

export interface BrandEntry {
  id: string;
  name: string;
  color: string;
  locations: BrandLocation[];
  storeIds: string[]; // maps to mockStores for offer lookup
}

export const BRANDS: BrandEntry[] = [
  {
    id: 'brand-calvinklein',
    name: 'Calvin Klein',
    color: '#111827',
    storeIds: ['store-011'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 12, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'First Floor, Near Lifestyle',
      },
    ],
  },
  {
    id: 'brand-tommyhilfiger',
    name: 'Tommy Hilfiger',
    color: '#1e40af',
    storeIds: ['store-012'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 18, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'First Floor, Opposite Zara',
      },
    ],
  },
  {
    id: 'brand-levis',
    name: "Levi's",
    color: '#dc2626',
    storeIds: ['store-013'],
    locations: [
      {
        area: 'FC Road',
        address: '1023/A, Deccan Gymkhana, FC Road, Pune 411004',
      },
    ],
  },
  {
    id: 'brand-nike',
    name: 'Nike',
    color: '#111827',
    storeIds: ['store-014'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 25, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'Ground Floor, Near Main Atrium',
      },
    ],
  },
  {
    id: 'brand-adidas',
    name: 'Adidas',
    color: '#000000',
    storeIds: ['store-015'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 30, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'Ground Floor, Sports Zone',
      },
    ],
  },
  {
    id: 'brand-puma',
    name: 'Puma',
    color: '#1e3a5f',
    storeIds: ['store-016'],
    locations: [
      {
        area: 'Camp',
        address: '45 MG Road, Camp Area, Pune 411001',
      },
    ],
  },
  {
    id: 'brand-americaneagle',
    name: 'American Eagle',
    color: '#2563eb',
    storeIds: ['store-017'],
    locations: [
      {
        area: 'Camp',
        address: '12 East Street, Camp, Pune 411001',
      },
    ],
  },
  {
    id: 'brand-mango',
    name: 'Mango',
    color: '#db2777',
    storeIds: ['store-018'],
    locations: [
      {
        area: 'Kharadi',
        address: 'Shop 5, World Trade Center, Kharadi, Pune 411014',
      },
    ],
  },
  {
    id: 'brand-superdry',
    name: 'Superdry',
    color: '#ca8a04',
    storeIds: ['store-019'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 40, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'Second Floor, Premium Wing',
      },
    ],
  },
  {
    id: 'brand-lacoste',
    name: 'Lacoste',
    color: '#059669',
    storeIds: ['store-020'],
    locations: [
      {
        area: 'Baner',
        address: 'High Street, Baner, Pune 411045',
      },
    ],
  },
  {
    id: 'brand-hugoboss',
    name: 'Hugo Boss',
    color: '#374151',
    storeIds: ['store-021'],
    locations: [
      {
        area: 'Viman Nagar',
        address: 'Shop 8, Phoenix Marketcity, Viman Nagar, Pune 411014',
        mallName: 'Phoenix Marketcity',
        mallLocation: 'First Floor, Luxury Wing',
      },
    ],
  },
  {
    id: 'brand-armanexchange',
    name: 'Armani Exchange',
    color: '#6b7280',
    storeIds: ['store-022'],
    locations: [
      {
        area: 'Kharadi',
        address: 'Shop 15, EON IT Park Complex, Kharadi, Pune 411014',
      },
    ],
  },
  {
    id: 'brand-jaihindretail',
    name: 'Jaihind Retail',
    color: '#b45309',
    storeIds: ['store-010'],
    locations: [
      {
        area: 'Kharadi',
        address: '78, Kharadi Bypass Road, Near EON Free Zone, Kharadi, Pune 411014',
      },
    ],
  },
];

// =============================================================================
// Helpers
// =============================================================================
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getBrandById(id: string): BrandEntry | undefined {
  return BRANDS.find((b) => b.id === id);
}

export function getBrandByName(name: string): BrandEntry | undefined {
  return BRANDS.find((b) => b.name.toLowerCase() === name.toLowerCase());
}