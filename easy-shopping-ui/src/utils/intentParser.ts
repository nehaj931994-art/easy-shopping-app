// =============================================================================
// Intent Parser — Natural Language Query to Structured Search Params
// Converts free-text search input into structured filters for store/offer search
// =============================================================================

export interface ParsedIntent {
  /** Original raw query string */
  raw: string;

  /** Detected brand names (e.g., "Nike", "Shoppers Stop") */
  brands: string[];

  /** Detected product category (e.g., "shirts", "jeans", "ethnic") */
  category?: string;

  /** Detected budget constraints */
  budget?: {
    min?: number;
    max?: number;
  };

  /** Detected location / locality preference */
  location?: string;

  /** Detected gender preference */
  gender?: 'menswear' | 'womenswear' | 'kids';

  /** Detected occasion (e.g., "wedding", "party", "office") */
  occasion?: string;

  /** Detected channel preference */
  channel?: 'in-store' | 'online';

  /** Detected keywords not fitting other categories */
  keywords: string[];

  /** Whether the query was successfully parsed into structured data */
  confidence: 'high' | 'medium' | 'low';
}

// ── Known Brand Names (lowercase for matching) ──────────────────────────
const KNOWN_BRANDS: string[] = [
  'shoppers stop',
  'jaihind',
  'jaihind retail',
  'lifestyle',
  'swamini',
  'westside',
  "levi's",
  'levis',
  'pallod',
  'swamini sarees',
  'calvin klein',
  'ck',
  'tommy hilfiger',
  'tommy',
  'nike',
  'adidas',
  'puma',
  'american eagle',
  'mango',
  'superdry',
  'lacoste',
  'hugo boss',
  'armani exchange',
  'armani',
  'zara',
  'h&m',
  'hm',
  'uniqlo',
  'marks & spencer',
  'marks and spencer',
];

// ── Category Keywords (lowercase) ───────────────────────────────────────
const CATEGORY_MAP: Record<string, string> = {
  shirt: 'Shirts',
  shirts: 'Shirts',
  tshirt: 'T-Shirts',
  't-shirt': 'T-Shirts',
  't shirt': 'T-Shirts',
  jeans: 'Jeans & Denim',
  denim: 'Jeans & Denim',
  pant: 'Trousers & Pants',
  pants: 'Trousers & Pants',
  trouser: 'Trousers & Pants',
  trousers: 'Trousers & Pants',
  kurta: 'Ethnic Wear',
  kurti: 'Ethnic Wear',
  saree: 'Sarees',
  sarees: 'Sarees',
  ethnic: 'Ethnic Wear',
  traditional: 'Ethnic Wear',
  sherwani: 'Ethnic Wear',
  dress: 'Dresses',
  dresses: 'Dresses',
  jacket: 'Jackets & Outerwear',
  jackets: 'Jackets & Outerwear',
  hoodie: 'Jackets & Outerwear',
  hoodies: 'Jackets & Outerwear',
  blazer: 'Formal Wear',
  blazers: 'Formal Wear',
  suit: 'Formal Wear',
  suits: 'Formal Wear',
  formal: 'Formal Wear',
  shoe: 'Footwear',
  shoes: 'Footwear',
  footwear: 'Footwear',
  sneaker: 'Footwear',
  sneakers: 'Footwear',
  sportswear: 'Sportswear',
  activewear: 'Sportswear',
  athleisure: 'Athleisure',
  underwear: 'Innerwear',
  innerwear: 'Innerwear',
  accessory: 'Accessories',
  accessories: 'Accessories',
  polo: 'Polo Shirts',
  casual: 'Casual Wear',
};

// ── Occasion Keywords (lowercase) ────────────────────────────────────────
const OCCASION_MAP: Record<string, string> = {
  wedding: 'Wedding',
  marriage: 'Wedding',
  party: 'Party',
  birthday: 'Birthday',
  office: 'Office',
  work: 'Office',
  festival: 'Festival',
  diwali: 'Diwali',
  pooja: 'Pooja',
  date: 'Date Night',
  interview: 'Interview',
  gym: 'Gym & Fitness',
  workout: 'Gym & Fitness',
  travel: 'Travel',
  vacation: 'Vacation',
  beach: 'Beach',
};

// ── Location / Locality Keywords (lowercase) ─────────────────────────────
const LOCATION_KEYWORDS: string[] = [
  'viman nagar',
  'kharadi',
  'baner',
  'camp',
  'fc road',
  'laxmi road',
  'hinjewadi',
  'wakad',
  'kothrud',
  'aundh',
  'kalyani nagar',
  'hadapsar',
  'pimple saudagar',
  'pimple nilakh',
  'magarpatta',
  'phoenix',
  'phoenix marketcity',
  'amanora',
  'amanora mall',
  'highstreet',
  'highstreet mall',
];

// ── Gender Keywords ──────────────────────────────────────────────────────
const GENDER_PATTERNS: Array<{ pattern: RegExp; gender: 'menswear' | 'womenswear' | 'kids' }> = [
  { pattern: /\b(men|mens|men's|menswear|male|gents|gentlemen|boy|boys)\b/i, gender: 'menswear' },
  { pattern: /\b(women|womens|women's|womenswear|female|lady|ladies|girl|girls)\b/i, gender: 'womenswear' },
  { pattern: /\b(kid|kids|child|children|children's|toddler|baby|infant)\b/i, gender: 'kids' },
];

// ── Budget Patterns ──────────────────────────────────────────────────────
const BUDGET_UNDER_REGEX = /\bunder\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_BELOW_REGEX = /\bbelow\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_UPTO_REGEX = /\bup\s*to\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_MAX_REGEX = /\bmax\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_RANGE_REGEX = /\b(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\s*(?:-|to)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_ABOVE_REGEX = /\b(?:above|over|more than|starting from)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;
const BUDGET_AROUND_REGEX = /\b(?:around|about|approx(?:imately)?)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\b/i;

// ── Channel Keywords ─────────────────────────────────────────────────────
const IN_STORE_KEYWORDS = /\b(in[\s-]?store|offline|shop|mall|physical|nearby|near me|around me|close by|local|pune)\b/i;
const ONLINE_KEYWORDS = /\b(online|website|app|delivery|ship|amazon|flipkart|myntra|ajio)\b/i;

// ── Price Extraction Helper ──────────────────────────────────────────────
function extractNumber(raw: string): number {
  return parseInt(raw.replace(/,/g, ''), 10);
}

// ── Main Parse Function ──────────────────────────────────────────────────
export function parseIntent(query: string): ParsedIntent {
  const raw = query.trim();
  const lower = raw.toLowerCase();

  const result: ParsedIntent = {
    raw,
    brands: [],
    keywords: [],
    confidence: 'low',
  };

  if (!raw) return result;

  let matchCount = 0;

  // 1. Detect Brands (longer brand names first to avoid partial matches)
  const sortedBrands = [...KNOWN_BRANDS].sort((a, b) => b.length - a.length);
  for (const brand of sortedBrands) {
    if (lower.includes(brand)) {
      // Normalize brand name for display
      const displayName = brand
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      if (!result.brands.includes(displayName)) {
        result.brands.push(displayName);
        matchCount++;
      }
    }
  }

  // 2. Detect Location
  const sortedLocations = [...LOCATION_KEYWORDS].sort((a, b) => b.length - a.length);
  for (const loc of sortedLocations) {
    if (lower.includes(loc)) {
      result.location = loc
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      matchCount++;
      break; // Take the first (longest) match
    }
  }

  // 3. Detect Channel
  if (IN_STORE_KEYWORDS.test(lower)) {
    result.channel = 'in-store';
    matchCount++;
  }
  if (ONLINE_KEYWORDS.test(lower)) {
    // If both in-store and online are mentioned, last one detected wins
    // but we keep both possibilities; channel becomes optional for mixed queries
    if (result.channel === 'in-store') {
      delete result.channel; // Mixed — let user decide
      matchCount--;
    } else {
      result.channel = 'online';
      matchCount++;
    }
  }

  // 4. Detect Gender
  for (const { pattern, gender } of GENDER_PATTERNS) {
    if (pattern.test(lower)) {
      result.gender = gender;
      matchCount++;
      break; // First match wins
    }
  }

  // 5. Detect Budget
  let budgetMatch: RegExpExecArray | null;

  if ((budgetMatch = BUDGET_RANGE_REGEX.exec(raw)) !== null) {
    result.budget = {
      min: extractNumber(budgetMatch[1]),
      max: extractNumber(budgetMatch[2]),
    };
    matchCount++;
  } else if ((budgetMatch = BUDGET_UNDER_REGEX.exec(raw)) !== null) {
    result.budget = { max: extractNumber(budgetMatch[1]) };
    matchCount++;
  } else if ((budgetMatch = BUDGET_BELOW_REGEX.exec(raw)) !== null) {
    result.budget = { max: extractNumber(budgetMatch[1]) };
    matchCount++;
  } else if ((budgetMatch = BUDGET_UPTO_REGEX.exec(raw)) !== null) {
    result.budget = { max: extractNumber(budgetMatch[1]) };
    matchCount++;
  } else if ((budgetMatch = BUDGET_MAX_REGEX.exec(raw)) !== null) {
    result.budget = { max: extractNumber(budgetMatch[1]) };
    matchCount++;
  } else if ((budgetMatch = BUDGET_ABOVE_REGEX.exec(raw)) !== null) {
    result.budget = { min: extractNumber(budgetMatch[1]) };
    matchCount++;
  } else if ((budgetMatch = BUDGET_AROUND_REGEX.exec(raw)) !== null) {
    const val = extractNumber(budgetMatch[1]);
    result.budget = { min: Math.round(val * 0.8), max: Math.round(val * 1.2) };
    matchCount++;
  }

  // 6. Detect Category
  for (const [keyword, category] of Object.entries(CATEGORY_MAP)) {
    // Match whole word boundaries to avoid partial matches (e.g. "dress" in "address")
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(raw)) {
      result.category = category;
      matchCount++;
      break;
    }
  }

  // 7. Detect Occasion
  for (const [keyword, occasion] of Object.entries(OCCASION_MAP)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(raw)) {
      result.occasion = occasion;
      matchCount++;
      break;
    }
  }

  // 8. Extract remaining keywords (words not matched by any structured field)
  const structuredTerms = new Set<string>();
  result.brands.forEach((b) => structuredTerms.add(b.toLowerCase()));
  if (result.location) structuredTerms.add(result.location.toLowerCase());
  if (result.category) structuredTerms.add(result.category.toLowerCase());
  if (result.occasion) structuredTerms.add(result.occasion.toLowerCase());

  const words = lower.split(/[\s,]+/);
  const stopWords = new Set([
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'want', 'need', 'looking',
    'for', 'find', 'search', 'show', 'get', 'buy', 'purchase', 'a', 'an',
    'the', 'in', 'at', 'on', 'to', 'from', 'with', 'and', 'or', 'is', 'are',
    'be', 'of', 'it', 'that', 'this', 'can', 'could', 'would', 'should',
    'please', 'help', 'some', 'any', 'all', 'good', 'best', 'cheap',
    'discount', 'offer', 'sale', 'deals', 'price', 'priced', 'range',
    'under', 'below', 'above', 'over', 'max', 'minimum', 'min',
    'around', 'about', 'approximately', 'by', 'like', 'just',
  ]);

  for (const word of words) {
    const w = word.trim();
    if (w && !stopWords.has(w) && !structuredTerms.has(w) && w.length > 1) {
      result.keywords.push(w);
    }
  }

  // 9. Determine confidence level
  if (matchCount >= 3) {
    result.confidence = 'high';
  } else if (matchCount >= 1) {
    result.confidence = 'medium';
  } else {
    result.confidence = 'low';
  }

  return result;
}

// ── Helper: Get human-readable summary of parsed intent ──────────────────
export function summarizeIntent(intent: ParsedIntent): string {
  const parts: string[] = [];

  if (intent.brands.length > 0) {
    parts.push(`Brands: ${intent.brands.join(', ')}`);
  }
  if (intent.category) {
    parts.push(`Category: ${intent.category}`);
  }
  if (intent.gender) {
    parts.push(`For: ${intent.gender}`);
  }
  if (intent.budget) {
    if (intent.budget.min && intent.budget.max) {
      parts.push(`Budget: ₹${intent.budget.min.toLocaleString()} — ₹${intent.budget.max.toLocaleString()}`);
    } else if (intent.budget.max) {
      parts.push(`Budget: Up to ₹${intent.budget.max.toLocaleString()}`);
    } else if (intent.budget.min) {
      parts.push(`Budget: Above ₹${intent.budget.min.toLocaleString()}`);
    }
  }
  if (intent.location) {
    parts.push(`Near: ${intent.location}`);
  }
  if (intent.channel) {
    parts.push(`Channel: ${intent.channel === 'in-store' ? 'In-Store' : 'Online'}`);
  }
  if (intent.occasion) {
    parts.push(`Occasion: ${intent.occasion}`);
  }

  return parts.length > 0 ? parts.join(' | ') : intent.raw;
}