// =============================================================================
// offerFilters.ts — Unified Category/Subcategory Catalog & Strict Filtering
// =============================================================================

export const CLOTHING_TYPES_BY_CATEGORY: Record<'Men' | 'Women' | 'Kids', string[]> = {
  Men: [
    'T-Shirts',
    'Casual Shirts',
    'Formal Shirts',
    'Jeans',
    'Trousers',
    'Suits',
    'Blazers',
    'Shorts',
    'Track Pants',
    'Activewear',
    'Kurta Sets',
    'Ethnic Wear',
    'Innerwear',
  ],
  Women: [
    'Tops',
    'T-Shirts',
    'Dresses',
    'Kurtas & Kurtis',
    'Sarees',
    'Jeans',
    'Trousers',
    'Skirts',
    'Leggings & Jeggings',
    'Activewear',
    'Sleepwear',
    'Lingerie',
  ],
  Kids: [
    'Frocks & Dresses',
    'Rompers & Onesies',
    'T-Shirts',
    'Shirts',
    'Jeans',
    'Shorts',
    'Track Pants',
    'Night Suits',
    'Ethnic Wear',
    'Sweaters',
    'Bodysuits',
  ],
};

export const USER_SAVED_CARD_VARIANTS = new Set([
  'Millennia Credit',
  'SimplyCLICK',
  'Amazon Pay',
  'Regalia',
  'Flipkart',
]);

// Excludes textile mills & non-apparel events without blocking "Millennia" cards
export const BLOCKED_REGEX = /\b(mill|mills|manufacturing|industrial|factory|plant|engineering|spinning|weaving|book\s*festival)\b/i;

const WOMEN_STRICT_REGEX = /\b(women|womens|women's|woman|ladies|female|saree|sarees|sari|saris|kurti|kurtis|lehenga|lehengas|gown|gowns|skirt|skirts|legging|leggings|jeggings|blouse|shrug|lingerie|bra|dupatta|salwar|anarkali|palazzo|womenswear)\b/i;
const MEN_STRICT_REGEX = /\b(men|mens|men's|man|male|gents|groom|sherwani|menswear|necktie|boxer|briefs|chinos)\b/i;
const KIDS_STRICT_REGEX = /\b(kid|kids|kid's|kids'|boys|girls|baby|babies|toddler|infant|frock|frocks|romper|rompers|onesie|onesies|bodysuit|bodysuits|junior|child|children|kids\s*wear|kidswear)\b/i;
const UNISEX_EXPLICIT_REGEX = /\b(unisex|entire\s*family|family\s*wear|men\s*,?\s*women\s*(?:&|and)\s*kids|all\s*genders)\b/i;

// Genuine clothing & apparel terms (strictly excludes generic standalone "wear" so footwear/eyewear/watch-wear never falsely match)
const GENUINE_CLOTHING_REGEX = /\b(cloth(?:es|ing)?|apparel|garments?|menswear|womenswear|kidswear|fashion\s*wear|casual\s*wear|formal\s*wear|western\s*wear|t-?shirts?|tees?|polo\s*shirts?|shirts?|jeans|denims?|trousers?|chinos|pants|slacks|suits?|tuxedos?|blazers?|waistcoats?|jackets?|coats?|shorts|bermudas?|capris?|track\s*pants?|joggers?|sweatpants?|activewear|active\s*wear|sportswear|sports\s*wear|athleisure|kurtas?|kurtis?|kurta\s*sets?|ethnic\s*wear|festive\s*wear|traditional\s*wear|sherwanis?|lehengas?|sarees?|saris?|salwar|anarkali|dupatta|palazzo|tops?|tunics?|blouses?|dresses|dress|gowns?|jumpsuits?|skirts?|leggings?|jeggings?|sleepwear|sleep\s*wear|nightwear|night\s*wear|night\s*suits?|pyjamas?|pajamas?|loungewear|innerwear|inner\s*wear|undergarments?|boxers?|briefs?|vests?|lingerie|bras?|frocks?|rompers?|onesies?|dungarees?|sweaters?|cardigans?|pullovers?|hoodies?|winterwear|winter\s*wear|bodysuits?)\b/i;

// Dedicated clothing-only retailers/brands
const PURE_CLOTHING_BRANDS_REGEX = /\b(allen\s*solly|van\s*heusen|louis\s*philippe|peter\s*england|fabindia|biba|w\s*for\s*woman|manyavar|levi'?s|zara|h&m|uniqlo|pantaloons|max\s*fashion|westside|jaihind|pallod|raymond|blackberrys|park\s*avenue|colorplus|arrow|us\s*polo|u\.s\.\s*polo|jack\s*&\s*jones|vero\s*moda|only|aurelia|global\s*desi|and\s*india|pepe\s*jeans|wrangler|lee|spykar|mufti|flying\s*machine|bewakoof|souled\s*store|snitch|rare\s*rabbit)\b/i;

// Footwear-only brands
const FOOTWEAR_ONLY_BRANDS_REGEX = /\b(bata|skechers|crocs|campus\s*shoes|metro\s*shoes|mochi|woodland|relaxo|paragon|khadim)\b/i;

// Non-clothing product categories to strictly exclude
const NON_CLOTHING_ONLY_REGEX = /\b(footwear|shoes?|sneakers?|sandals?|heels?|boots?|slippers?|flip-?flops?|loafers?|floaters?|clogs?|crocs|electronics?|smartphones?|mobiles?|phones?|iphones?|laptops?|tablets?|ipads?|tvs?|televisions?|refrigerators?|fridges?|washing\s*machines?|air\s*conditioners?|microwaves?|appliances?|kitchenware|cookware|home\s*decor|furniture|mattress(?:es)?|bedsheets?|curtains?|headphones?|earbuds?|earphones?|speakers?|smartwatch(?:es)?|watches?|wrist\s*watches?|handbags?|bags?|backpacks?|luggage|suitcases?|trolleys?|wallets?|belts?|accessories|sunglasses?|eyewear|spectacles?|perfumes?|fragrances?|cosmetics?|makeup|skincare|beauty|grooming|jewellery|jewelry|gold|diamond|silver|groceries?|grocery|supermarket|food|dining|restaurants?|cafes?|flights?|hotels?|travel|movies?|tickets?|gaming|consoles?|toys?|books?|stationery|pet\s*supplies|automotive|tyres?|bikes?|cars?)\b/i;

interface SubcategoryDefinition {
  label: string;
  aliases: string[];
  regex: RegExp;
  genderHint?: ('men' | 'women' | 'kids')[];
}

const SUBCATEGORY_CATALOG: SubcategoryDefinition[] = [
  // --- Shared / Cross-Category ---
  {
    label: 'T-Shirts',
    aliases: ['t-shirts', 'tshirts', 'tees', 'polo shirts', 't-shirts & tops', 'tops & tees'],
    regex: /\b(t-?shirts?|tees?|polo\s*shirts?)\b/i,
  },
  {
    label: 'Jeans',
    aliases: ['jeans', 'jeans & jeggings', 'jeans & pants', 'denims', 'denim jeans'],
    regex: /\b(jeans|denims?)\b/i,
  },
  {
    label: 'Trousers',
    aliases: ['trousers', 'chinos', 'formal pants', 'slacks', 'pants'],
    regex: /\b(trousers?|chinos|formal\s*pants|slacks)\b/i,
  },
  {
    label: 'Shorts',
    aliases: ['shorts', 'bermudas', 'capris'],
    regex: /\b(shorts|bermudas?|capris?)\b/i,
  },
  {
    label: 'Track Pants',
    aliases: ['track pants', 'trackpants', 'joggers', 'sweatpants'],
    regex: /\b(track\s*pants?|joggers?|sweatpants?)\b/i,
  },
  {
    label: 'Activewear',
    aliases: ['activewear', 'active wear', 'sportswear', 'sports wear', 'sports apparel', 'gym wear', 'athleisure'],
    regex: /\b(activewear|active\s*wear|sportswear|sports\s*wear|sports\s*apparel|gym\s*wear|athleisure)\b/i,
  },
  {
    label: 'Ethnic Wear',
    aliases: ['ethnic wear', 'ethnic', 'sherwanis', 'festive wear', 'traditional wear', 'lehengas'],
    regex: /\b(ethnic\s*wear|ethnic|sherwanis?|festive\s*wear|traditional\s*wear|lehengas?)\b/i,
  },

  // --- Men Specific ---
  {
    label: 'Casual Shirts',
    aliases: ['casual shirts', 'casual shirt'],
    regex: /\bcasual\s*shirts?\b/i,
    genderHint: ['men'],
  },
  {
    label: 'Formal Shirts',
    aliases: ['formal shirts', 'formal shirt', 'office shirts', 'dress shirts'],
    regex: /\b(formal|office|dress)\s*shirts?\b/i,
    genderHint: ['men'],
  },
  {
    label: 'Suits',
    aliases: ['suits', 'suit', 'tuxedos', 'formal suits'],
    regex: /\b(suits?|tuxedos?)\b/i,
    genderHint: ['men'],
  },
  {
    label: 'Blazers',
    aliases: ['blazers', 'blazer', 'jackets & blazers', 'waistcoats'],
    regex: /\b(blazers?|waistcoats?)\b/i,
    genderHint: ['men'],
  },
  {
    label: 'Kurta Sets',
    aliases: ['kurta sets', 'kurta set', 'kurtas'],
    regex: /\b(kurta\s*sets?|kurtas?)\b/i,
    genderHint: ['men'],
  },
  {
    label: 'Innerwear',
    aliases: ['innerwear', 'inner wear', 'boxers', 'briefs', 'vests', 'undergarments'],
    regex: /\b(innerwear|inner\s*wear|boxers?|briefs?|vests?|undergarments?)\b/i,
    genderHint: ['men'],
  },

  // --- Women Specific ---
  {
    label: 'Tops',
    aliases: ['tops', 'top', 'tunics', 'blouses', 'tops & tees'],
    regex: /\b(tops?|tunics?|blouses?)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Dresses',
    aliases: ['dresses', 'dress', 'gowns', 'jumpsuits'],
    regex: /\b(dresses|dress|gowns?|jumpsuits?)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Kurtas & Kurtis',
    aliases: ['kurtas & kurtis', 'kurtis', 'kurti', 'kurtis & ethnic', 'salwar', 'anarkali'],
    regex: /\b(kurtas?\s*&?\s*kurtis?|kurtis?|salwar|anarkali|dupatta)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Sarees',
    aliases: ['sarees', 'saree', 'saris', 'sari'],
    regex: /\b(sarees?|saris?)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Skirts',
    aliases: ['skirts', 'skirt', 'mini skirts', 'midi skirts'],
    regex: /\b(skirts?|mini\s*skirts?|midi\s*skirts?)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Leggings & Jeggings',
    aliases: ['leggings & jeggings', 'leggings', 'jeggings'],
    regex: /\b(leggings?|jeggings?)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Sleepwear',
    aliases: ['sleepwear', 'sleep wear', 'nightwear', 'pyjamas', 'pajamas', 'loungewear'],
    regex: /\b(sleepwear|sleep\s*wear|nightwear|pyjamas?|pajamas?|loungewear)\b/i,
    genderHint: ['women'],
  },
  {
    label: 'Lingerie',
    aliases: ['lingerie', 'bra', 'bras', 'intimate wear'],
    regex: /\b(lingerie|bras?|intimate\s*wear)\b/i,
    genderHint: ['women'],
  },

  // --- Kids Specific ---
  {
    label: 'Shirts',
    aliases: ['shirts', 'shirt'],
    regex: /(?<![t-])\bshirts?\b/i,
  },
  {
    label: 'Frocks & Dresses',
    aliases: ['frocks & dresses', 'frocks', 'frock'],
    regex: /\bfrocks?\b/i,
    genderHint: ['kids'],
  },
  {
    label: 'Rompers & Onesies',
    aliases: ['rompers & onesies', 'rompers', 'onesies', 'dungarees'],
    regex: /\b(rompers?|onesies?|dungarees?)\b/i,
    genderHint: ['kids'],
  },
  {
    label: 'Night Suits',
    aliases: ['night suits', 'night suit', 'kids nightwear'],
    regex: /\bnight\s*suits?\b/i,
    genderHint: ['kids'],
  },
  {
    label: 'Sweaters',
    aliases: ['sweaters', 'sweater', 'cardigans', 'pullovers', 'hoodies', 'winterwear'],
    regex: /\b(sweaters?|cardigans?|pullovers?|hoodies?|winterwear)\b/i,
  },
  {
    label: 'Bodysuits',
    aliases: ['bodysuits', 'bodysuit', 'baby suits'],
    regex: /\b(bodysuits?|baby\s*suits?)\b/i,
    genderHint: ['kids'],
  },
];

// =============================================================================
// Search Autocomplete Suggestions (Categories, Subcategories, Products & Brands)
// =============================================================================

export interface SearchSuggestionItem {
  id: string;
  label: string;
  subtitle: string;
  type: 'category' | 'subcategory' | 'product' | 'brand';
  masterCategory?: 'Men' | 'Women' | 'Kids';
  subcategory?: string;
  searchTerm: string;
}

const PRODUCT_KEYWORD_ALIASES: {
  label: string;
  masterCategory?: 'Men' | 'Women' | 'Kids';
  subcategory?: string;
  keywords: string[];
}[] = [
  {
    label: 'Dresses',
    masterCategory: 'Women',
    subcategory: 'Dresses',
    keywords: ['dress', 'dresses', 'gown', 'gowns', 'maxi dress', 'midi dress', 'jumpsuit', 'one piece'],
  },
  {
    label: 'Frocks & Dresses',
    masterCategory: 'Kids',
    subcategory: 'Frocks & Dresses',
    keywords: ['dress', 'dresses', 'frock', 'frocks', 'kids dress', 'girls dress'],
  },
  {
    label: 'Kurtas & Kurtis',
    masterCategory: 'Women',
    subcategory: 'Kurtas & Kurtis',
    keywords: ['kurta', 'kurti', 'kurtis', 'anarkali', 'salwar', 'dupatta', 'ethnic'],
  },
  {
    label: 'Kurta Sets',
    masterCategory: 'Men',
    subcategory: 'Kurta Sets',
    keywords: ['kurta', 'kurta set', 'kurtas', 'sherwani', 'ethnic'],
  },
  {
    label: 'T-Shirts',
    masterCategory: 'Men',
    subcategory: 'T-Shirts',
    keywords: ['tshirt', 't-shirt', 't shirt', 'tee', 'tees', 'polo'],
  },
  {
    label: 'Tops',
    masterCategory: 'Women',
    subcategory: 'Tops',
    keywords: ['top', 'tops', 'tunic', 'tunics', 'blouse', 'blouses'],
  },
  {
    label: 'Casual Shirts',
    masterCategory: 'Men',
    subcategory: 'Casual Shirts',
    keywords: ['shirt', 'shirts', 'casual shirt'],
  },
  {
    label: 'Formal Shirts',
    masterCategory: 'Men',
    subcategory: 'Formal Shirts',
    keywords: ['shirt', 'shirts', 'formal shirt', 'office shirt'],
  },
  {
    label: 'Jeans',
    masterCategory: 'Men',
    subcategory: 'Jeans',
    keywords: ['jean', 'jeans', 'denim', 'denims'],
  },
  {
    label: 'Trousers',
    masterCategory: 'Men',
    subcategory: 'Trousers',
    keywords: ['trouser', 'trousers', 'chino', 'chinos', 'formal pants', 'pants'],
  },
  {
    label: 'Sarees',
    masterCategory: 'Women',
    subcategory: 'Sarees',
    keywords: ['saree', 'sarees', 'sari', 'saris'],
  },
  {
    label: 'Activewear',
    masterCategory: 'Men',
    subcategory: 'Activewear',
    keywords: ['activewear', 'sportswear', 'gym wear', 'athleisure', 'joggers', 'track pants'],
  },
  {
    label: 'Sweaters',
    masterCategory: 'Kids',
    subcategory: 'Sweaters',
    keywords: ['sweater', 'sweaters', 'hoodie', 'cardigan', 'winterwear'],
  },
];

export function getClothingAutocompleteSuggestions(
  rawQuery: string,
  liveOffers: any[] = [],
  limit = 8,
): SearchSuggestionItem[] {
  const q = rawQuery.toLowerCase().trim();
  if (!q || isNonClothingSearchQuery(q)) return [];

  const results: SearchSuggestionItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: SearchSuggestionItem) => {
    const key = `${item.type}-${item.masterCategory || 'all'}-${item.label.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push(item);
    }
  };

  // 1. Master Categories (Men, Women, Kids)
  (['Men', 'Women', 'Kids'] as const).forEach((cat) => {
    if (cat.toLowerCase().startsWith(q) || cat.toLowerCase().includes(q)) {
      pushUnique({
        id: `cat-${cat}`,
        label: `${cat}'s Clothing`,
        subtitle: `${cat} · All Categories`,
        type: 'category',
        masterCategory: cat,
        searchTerm: cat,
      });
    }
  });

  // 2. Subcategories across Men, Women, and Kids
  (['Men', 'Women', 'Kids'] as const).forEach((cat) => {
    const subcats = CLOTHING_TYPES_BY_CATEGORY[cat] || [];
    subcats.forEach((subLabel) => {
      const lowerSub = subLabel.toLowerCase();
      if (
        lowerSub.includes(q) ||
        q.split(/\s+/).every((word) => lowerSub.includes(word))
      ) {
        pushUnique({
          id: `sub-${cat}-${subLabel}`,
          label: subLabel,
          subtitle: `${cat} · Subcategory`,
          type: 'subcategory',
          masterCategory: cat,
          subcategory: subLabel,
          searchTerm: subLabel,
        });
      }
    });
  });

  // 3. Product Keywords & Aliases (e.g., "dre" -> "Dresses", "Frocks & Dresses")
  PRODUCT_KEYWORD_ALIASES.forEach((alias, idx) => {
    const matches =
      alias.label.toLowerCase().includes(q) ||
      alias.keywords.some((kw) => kw.startsWith(q) || kw.includes(q));

    if (matches) {
      pushUnique({
        id: `prod-${idx}`,
        label: alias.label,
        subtitle: alias.masterCategory
          ? `${alias.masterCategory} · Product Type`
          : 'Clothing Product',
        type: 'product',
        masterCategory: alias.masterCategory,
        subcategory: alias.subcategory,
        searchTerm: alias.subcategory || alias.label,
      });
    }
  });

  // 4. Matching Live Clothing Brands / Stores (only when query >= 2 chars)
  if (q.length >= 2 && Array.isArray(liveOffers)) {
    liveOffers.forEach((offer: any) => {
      if (!isStrictClothingOffer(offer)) return;
      const brand = String(offer.brand_name || offer.store_name || '').trim();
      if (!brand || isBlocked(brand)) return;
      if (brand.toLowerCase().includes(q)) {
        pushUnique({
          id: `brand-${brand.toLowerCase()}`,
          label: brand,
          subtitle: 'Clothing Brand / Store',
          type: 'brand',
          searchTerm: brand,
        });
      }
    });
  }

  // Prioritize items starting with the typed prefix, then subcategories/products
  return results
    .sort((a, b) => {
      const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      const typeOrder = { category: 0, subcategory: 1, product: 2, brand: 3 };
      return typeOrder[a.type] - typeOrder[b.type];
    })
    .slice(0, limit);
}

/**
 * Returns true if the user's search query is specifically looking for
 * non-clothing items (e.g., "shoes", "sneakers", "electronics", "watches").
 */
export function isNonClothingSearchQuery(query = ''): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  return (
    (NON_CLOTHING_ONLY_REGEX.test(trimmed) || FOOTWEAR_ONLY_BRANDS_REGEX.test(trimmed)) &&
    !GENUINE_CLOTHING_REGEX.test(trimmed)
  );
}

/**
 * Strictly validates that an offer covers ONLY genuine clothing/apparel products
 * and excludes ANY offer mentioning footwear, electronics, appliances,
 * watches, bags, accessories, cosmetics, jewellery, groceries, etc.
 */
export function isStrictClothingOffer(offer: {
  title?: string;
  description?: string;
  brand_name?: string;
  store_name?: string;
  clothing_types?: string[];
  master_categories?: string[];
  sub_category?: string;
  rawCategories?: any[];
}): boolean {
  const title = String(offer.title || '').trim();
  const description = String(offer.description || '').trim();
  const brand = String(offer.brand_name || '').trim();
  const store = String(offer.store_name || '').trim();
  const subCat = String(offer.sub_category || '').trim();

  const text = `${title} ${description} ${subCat}`.trim();
  const entityText = `${brand} ${store}`.trim();

  // 1. Block pure footwear/non-clothing retailers/brands
  if (FOOTWEAR_ONLY_BRANDS_REGEX.test(entityText)) {
    return false;
  }

  // 2. Strictly reject ANY offer that mentions non-clothing items (e.g. shoes, sneakers,
  //    footwear, electronics, watches, bags, accessories, home appliances) anywhere in
  //    title, description, or sub_category — even if mixed with apparel/tracksuits.
  if (NON_CLOTHING_ONLY_REGEX.test(text)) {
    return false;
  }

  const hasExtractedClothingTypes =
    Array.isArray(offer.clothing_types) &&
    offer.clothing_types.some((ct) => GENUINE_CLOTHING_REGEX.test(ct));

  const hasDbClothingCategories =
    Array.isArray(offer.rawCategories) &&
    offer.rawCategories.some(
      (c: any) =>
        GENUINE_CLOTHING_REGEX.test(String(c?.sub_category || '')) ||
        ['men', 'women', 'kids'].includes(String(c?.master_category || '').toLowerCase().trim()),
    );

  const hasExplicitClothingKeyword = GENUINE_CLOTHING_REGEX.test(text);
  const isPureClothingBrand = PURE_CLOTHING_BRANDS_REGEX.test(entityText);

  // 3. Accept if offer text or verified DB categories explicitly cover clothing
  if (hasExtractedClothingTypes || hasExplicitClothingKeyword || hasDbClothingCategories) {
    return true;
  }

  // 4. Accept dedicated clothing-only brands when no non-clothing keywords appear anywhere
  if (isPureClothingBrand) {
    return true;
  }

  return false;
}

/**
 * Extracts ONLY real product subcategories explicitly stated in DB categories,
 * sub_category, offer title, or offer description — never inferred from store/brand name.
 */
export function extractRealProductSubcategories(
  title = '',
  description = '',
  dbCategories: any[] = [],
  subCategory = ''
): string[] {
  const detected = new Set<string>();

  const rawDbValues: string[] = [
    ...(Array.isArray(dbCategories)
      ? dbCategories.map((c: any) => String(c?.sub_category || '').trim())
      : []),
    String(subCategory || '').trim(),
  ].filter(
    (v) =>
      v &&
      v.toLowerCase() !== 'casual wear' &&
      v.toLowerCase() !== 'all apparel'
  );

  for (const rawVal of rawDbValues) {
    const lowerVal = rawVal.toLowerCase();
    const matchedRule = SUBCATEGORY_CATALOG.find(
      (def) =>
        def.label.toLowerCase() === lowerVal ||
        def.aliases.includes(lowerVal) ||
        def.regex.test(rawVal)
    );
    if (matchedRule) {
      detected.add(matchedRule.label);
    }
  }

  for (const def of SUBCATEGORY_CATALOG) {
    if (def.regex.test(title)) {
      detected.add(def.label);
    }
  }

  const titleHasDedicatedGarment = SUBCATEGORY_CATALOG.some((def) => def.regex.test(title));
  if (!titleHasDedicatedGarment || detected.size === 0) {
    for (const def of SUBCATEGORY_CATALOG) {
      if (def.regex.test(description)) {
        detected.add(def.label);
      }
    }
  }

  return Array.from(detected);
}

/**
 * Infers exact master categories ('men' | 'women' | 'kids') strictly from
 * explicit DB categories, offer title/description gender terms, or gender-specific
 * product definitions. Does NOT assume all genders when unspecified.
 */
export function inferMasterCategoriesFromOffer(
  title = '',
  description = '',
  dbCategories: any[] = [],
  subCategory = '',
  realSubcategories: string[] = []
): string[] {
  const fromDb = new Set<string>();
  if (Array.isArray(dbCategories)) {
    for (const c of dbCategories) {
      const mc = String(c?.master_category || '').toLowerCase().trim();
      if (mc === 'men' || mc === 'women' || mc === 'kids') {
        fromDb.add(mc);
      }
    }
  }
  if (fromDb.size > 0) {
    return Array.from(fromDb);
  }

  const primaryText = `${title} ${subCategory}`;
  const titleWomen = WOMEN_STRICT_REGEX.test(primaryText);
  const titleMen = MEN_STRICT_REGEX.test(primaryText);
  const titleKids = KIDS_STRICT_REGEX.test(primaryText);

  if (titleWomen || titleMen || titleKids) {
    const locked: string[] = [];
    if (titleMen) locked.push('men');
    if (titleWomen) locked.push('women');
    if (titleKids) locked.push('kids');
    return locked;
  }

  const descWomen = WOMEN_STRICT_REGEX.test(description);
  const descMen = MEN_STRICT_REGEX.test(description);
  const descKids = KIDS_STRICT_REGEX.test(description);

  if (descWomen || descMen || descKids) {
    const descMatched: string[] = [];
    if (descMen) descMatched.push('men');
    if (descWomen) descMatched.push('women');
    if (descKids) descMatched.push('kids');
    return descMatched;
  }

  const hintSet = new Set<'men' | 'women' | 'kids'>();
  for (const sub of realSubcategories) {
    const def = SUBCATEGORY_CATALOG.find(
      (d) => d.label.toLowerCase() === sub.toLowerCase()
    );
    if (def?.genderHint) {
      def.genderHint.forEach((g) => hintSet.add(g));
    }
  }
  if (hintSet.size > 0) {
    return Array.from(hintSet);
  }

  if (UNISEX_EXPLICIT_REGEX.test(`${title} ${description}`)) {
    return ['men', 'women', 'kids'];
  }

  return [];
}

/**
 * Formats explicit category-prefixed product labels for offer cards
 * (e.g., ["Men's Jeans"], ["Women's Dresses"], ["Kids' T-Shirts"]).
 */
export function formatCategoryProductLabels(
  offer: {
    clothing_types: string[];
    master_categories: string[];
  },
  selectedMasterCategory?: string,
  selectedSubcategories: string[] = []
): string[] {
  const rawTypes = (offer.clothing_types || []).filter(
    (t) => t && t.toLowerCase() !== 'all apparel' && t.toLowerCase() !== 'casual wear'
  );
  if (rawTypes.length === 0) return [];

  const normalizedMaster = (selectedMasterCategory || '').toLowerCase().trim();
  const offerCats = (offer.master_categories || [])
    .map((c) => c.toLowerCase().trim())
    .filter((c): c is 'men' | 'women' | 'kids' => c === 'men' || c === 'women' || c === 'kids');

  const targetCats: ('men' | 'women' | 'kids')[] =
    normalizedMaster === 'men' || normalizedMaster === 'women' || normalizedMaster === 'kids'
      ? offerCats.includes(normalizedMaster)
        ? [normalizedMaster]
        : []
      : offerCats;

  const prefixMap: Record<'men' | 'women' | 'kids', string> = {
    men: "Men's",
    women: "Women's",
    kids: "Kids'",
  };

  const activeSubsLower = new Set(selectedSubcategories.map((s) => s.toLowerCase().trim()));
  const labels: string[] = [];

  if (targetCats.length === 0) {
    return rawTypes;
  }

  for (const cat of targetCats) {
    const catKey = (cat.charAt(0).toUpperCase() + cat.slice(1)) as 'Men' | 'Women' | 'Kids';
    const validCatalogForCat = new Set(
      (CLOTHING_TYPES_BY_CATEGORY[catKey] || []).map((x) => x.toLowerCase())
    );

    for (const rt of rawTypes) {
      const normRt = rt.toLowerCase().trim();
      let displayType = rt;
      if (cat === 'men' && normRt === 'shirts') {
        if (activeSubsLower.has('formal shirts')) displayType = 'Formal Shirts';
        else if (activeSubsLower.has('casual shirts')) displayType = 'Casual Shirts';
      }
      if (cat === 'women' && normRt === 'kurta sets') {
        displayType = 'Kurtas & Kurtis';
      }

      const normDisplay = displayType.toLowerCase().trim();
      if (!validCatalogForCat.has(normDisplay)) continue;
      if (activeSubsLower.size > 0 && !activeSubsLower.has(normDisplay)) continue;

      const label = `${prefixMap[cat]} ${displayType}`;
      if (!labels.includes(label)) {
        labels.push(label);
      }
    }
  }

  return labels;
}

/**
 * Strictly checks whether an offer matches BOTH the selected master category
 * (Men / Women / Kids) and at least one selected subcategory filter.
 */
export function matchesSelectedSubcategories(
  offer: {
    title: string;
    description: string;
    clothing_types: string[];
    master_categories?: string[];
  },
  selectedSubcategories: string[],
  selectedMasterCategory?: string
): boolean {
  if (!selectedSubcategories || selectedSubcategories.length === 0) return true;

  const normalizedMaster = (selectedMasterCategory || '').toLowerCase().trim();
  const offerCategories = Array.isArray(offer.master_categories)
    ? offer.master_categories.map((c) => c.toLowerCase().trim())
    : inferMasterCategoriesFromOffer(offer.title, offer.description, [], '', offer.clothing_types);

  if (normalizedMaster === 'men' || normalizedMaster === 'women' || normalizedMaster === 'kids') {
    if (!offerCategories.includes(normalizedMaster)) {
      return false;
    }

    const text = `${offer.title} ${offer.description}`;
    const hasMen = MEN_STRICT_REGEX.test(text);
    const hasWomen = WOMEN_STRICT_REGEX.test(text);
    const hasKids = KIDS_STRICT_REGEX.test(text);

    if (normalizedMaster === 'men' && !hasMen && (hasWomen || hasKids)) {
      return false;
    }
    if (normalizedMaster === 'women' && !hasWomen && (hasMen || hasKids)) {
      return false;
    }
    if (normalizedMaster === 'kids' && !hasKids && (hasMen || hasWomen)) {
      return false;
    }

    const categoryKey = (normalizedMaster.charAt(0).toUpperCase() + normalizedMaster.slice(1)) as
      | 'Men'
      | 'Women'
      | 'Kids';
    const allowedForCategory = new Set(
      (CLOTHING_TYPES_BY_CATEGORY[categoryKey] || []).map((s) => s.toLowerCase())
    );
    const validSelected = selectedSubcategories.filter((s) =>
      allowedForCategory.has(s.toLowerCase().trim())
    );
    if (validSelected.length === 0) {
      return false;
    }
  } else if (offerCategories.length === 0) {
    return false;
  }

  const realTypes = (offer.clothing_types || []).filter(
    (t) => t && t.toLowerCase() !== 'all apparel' && t.toLowerCase() !== 'casual wear'
  );

  if (realTypes.length === 0) {
    return false;
  }

  return selectedSubcategories.some((selected) => {
    const target = selected.toLowerCase().trim();
    const targetDef = SUBCATEGORY_CATALOG.find(
      (d) => d.label.toLowerCase() === target || d.aliases.includes(target)
    );

    return realTypes.some((rt) => {
      const normRt = rt.toLowerCase().trim();
      if (normRt === target) return true;

      if ((target === 'casual shirts' || target === 'formal shirts') && normRt === 'shirts') {
        return true;
      }
      if (target === 'kurtas & kurtis' && normRt === 'kurta sets') {
        return true;
      }

      if (targetDef) {
        return (
          targetDef.label.toLowerCase() === normRt ||
          targetDef.aliases.includes(normRt) ||
          targetDef.regex.test(rt)
        );
      }
      return false;
    });
  });
}

export function isUserCard(cardType = '', extraText = ''): boolean {
  const combined = `${cardType} ${extraText}`.toLowerCase();
  if (!combined.trim()) return false;
  return Array.from(USER_SAVED_CARD_VARIANTS).some((v) => combined.includes(v.toLowerCase()));
}

export function isBlocked(name = ''): boolean {
  if (!name) return false;
  return BLOCKED_REGEX.test(name);
}

export function matchesFulfillmentChannel(
  channel = '',
  fulfillment: 'offline' | 'online' | 'brands' | 'banks'
): boolean {
  if (fulfillment === 'online') return channel === 'online' || channel === 'both';
  if (fulfillment === 'offline') return channel === 'offline' || channel === 'both';
  return true;
}