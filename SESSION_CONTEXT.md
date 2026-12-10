# Session Context — Easy Shopping App

> **Purpose:** This file serves as persistent "memory" for AI-assisted development sessions.  
> Load this file at the start of any new session (on any machine) to understand the full project context, what was built, design decisions, and next steps.  
> **Last Updated:** 12 July 2026 | **Commit:** 08cddf9 (latest on master)

---

## 1. Project Overview

**Easy Shopping App** — A React + TypeScript + Vite web application that helps users in Pune discover upcoming apparel sales, bank discounts, and deals across physical stores and online platforms. The app uses a guided onboarding flow (Welcome → Preferences → Intent Filters → Dashboard Feed) and a dashboard with desktop sidebar navigation.

**Repository:** `https://github.com/RiyuNaira/easy-shopping-app`  
**Local Path:** `easy-shopping-app-repo/easy-shopping-ui/`  
**Branch:** `master` (up to date with origin)

---

## 2. Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | React | 19.x |
| Language | TypeScript | 5.x |
| Build Tool | Vite | 6.4.3 |
| CSS | Tailwind CSS | 4.x |
| Icons | Lucide React | latest |
| State Management | Zustand | latest |
| Routing | React Router DOM | latest |
| Font | Inter (Google Fonts) | — |

**Dev server command:**
```bash
cd easy-shopping-app-repo/easy-shopping-ui && npm run dev
```
Runs at: `http://localhost:5173/`

---

## 3. Architecture & App Flow

### 3.1 Onboarding Flow (App.tsx — state machine)

```
Screen 1: WelcomeScreen    →  "Start Shopping"
Screen 2: PreferenceScreen →  User picks channel (In-Store/Online Hub), location, stores/platforms
Screen 3: IntentDetailsScreen →  Category, Clothing Type, Budget slider
Screen 4: DashboardLayout   →  Full feed with sidebar navigation
```

- Step state managed in `App.tsx` via `useState<AppStep>`
- `handleChangeLocation` in DashboardLayout resets back to PreferenceScreen (Screen 2)
- Selected store IDs, online platform IDs, and channel preference passed down as props

### 3.2 Dashboard Layout (DashboardLayout.tsx)

**Desktop (lg+)**: Fixed 250px vertical sidebar (left) + minimal top bar + main content area
**Mobile (<lg)**: Minimal top bar + horizontal scrollable tab row + main content + bottom nav bar (top 5 items)

- 8 nav items: Home, Ongoing, Upcoming, Annual Sale, Top Brands, My Cards, Smart Plan, Wishlist
- Sidebar: sticky positioning, `h-[calc(100vh-61px)]`, neighborhood footer with "Change location"
- Top bar: brand logo (gradient tag icon + "easyshopping"), centered search bar, location pill, gradient "Explore All Pune" CTA, heart/wishlist icon with badge count
- Bottom nav (mobile only): 5 items, `lg:hidden`, fixed at bottom with spacer div
- Main content: `max-w-[1200px] mx-auto` with `<Outlet />` for nested routes

### 3.3 Routing

All feed pages are nested under a single `<Route element={<DashboardLayout .../>}>` layout route:

| Path | Component | Page |
|------|-----------|------|
| `/feed` | `HomePage` | Home feed |
| `/feed/ongoing` | `OngoingPage` | Ongoing sales |
| `/feed/upcoming` | `UpcomingPage` | Upcoming sales (countdown badges) |
| `/feed/annual` | `AnnualSalePage` | Annual sale timeline (grouped by month) |
| `/feed/brands` | `TopBrandsPage` | Brand discovery |
| `/feed/cards` | `MyCardsPage` | Saved payment cards & bank offers |
| `/feed/wishlist` | `WishlistPage` | Saved/wishlisted items |
| `/feed/all-pune` | `AllPuneOffersPage` | All Pune offers |
| `/feed/concierge` | `EventConcierge` | Event planner |
| `/feed/smart-plan` | `SmartPlan` | AI shopping plan |
| `/feed/discovery` | `DiscoveryFeed` | Discovery feed |
| `*` | `Navigate to /feed` | Fallback |

---

## 4. Design System

### 4.1 Brand Colors
- **Primary gradient:** `linear-gradient(135deg, #ec4899 0%, #f97316 100%)` (pink → orange)
- **Accent:** `#db2777` (magenta, used for active states, buttons, badges)
- **Backgrounds:** `bg-white` (cards), `bg-gray-50` (page), `bg-pink-50` / `bg-fuchsia-50` (active nav)
- **Hero card gradient:** warm peach/pink (`from-pink-100 via-rose-50 to-amber-50`)

### 4.2 Typography
- **Font:** Inter (400, 500, 600, 700, 800, 900 weights)
- **Brand text:** `font-bold tracking-tight` — "easyshopping" (lowercase)
- **Headlines:** `font-extrabold` with gradient text on welcome screen
- **Body:** `text-sm` to `text-base`, `text-gray-600` for secondary

### 4.3 Spacing & Layout
- **Max-width patterns:**
  - WelcomeScreen: `max-w-[1140px]`
  - PreferenceScreen: `max-w-[1140px]`
  - IntentDetailsScreen: `max-w-[880px]`
  - Main content area: `max-w-[1200px]`
- **CSS Grid for cards:** `grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))` (stores), `repeat(auto-fill, minmax(160px, 1fr))` (brands)
- **Feed cards:** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`

### 4.4 UI Patterns
- **Buttons:** Gradient pink→orange CTA buttons with `hover:scale-[1.03]` and shadow
- **Cards:** White bg, `rounded-2xl`, subtle `shadow-sm`, `border border-gray-100`
- **Active nav items:** Gradient bg + border + colored icon + dot indicator
- **Pill tags:** `rounded-full`, colored bg variants
- **SegmentedControl:** Pill-shaped toggle with purple (`#6b21a8`) highlight

### 4.5 Responsive Strategy
- Mobile-first with Tailwind breakpoints: `sm:` (640px), `lg:` (1024px)
- dvh units for viewport: `min-h-[100dvh]`
- `scrollbar-hide` utility for horizontal scroll areas
- Bottom nav: mobile only (`lg:hidden`), fixed position
- Sidebar: desktop only (`hidden lg:flex`)

### 4.6 Animations (index.css)
- `fade-in`: 0.3s opacity
- `scale-in`: 0.25s scale + opacity
- `slide-up`: 0.3s translateY + opacity

---

## 5. Key Files Summary

### Modified in This Session (committed at 08cddf9)

| File | Lines | Description |
|------|-------|-------------|
| `src/App.tsx` | 122 | App flow state machine, route definitions, removed InMallLocator import |
| `src/components/WelcomeScreen.tsx` | ~250 | Complete redesign: hero illustration, feature pills, social proof, gradient CTA |
| `src/components/PreferenceScreen.tsx` | ~350 | Redesigned: SegmentedControl, LocationSelect, StoreCard grid, multi-select |
| `src/components/IntentDetailsScreen.tsx` | ~250 | Centered container (880px), compact controls, budget slider |
| `src/components/DashboardLayout.tsx` | 270 | Desktop sidebar + minimal header + responsive mobile bottom nav |
| `src/index.css` | 114 | Inter font, responsive utilities, animations, dvh viewport |
| `src/pages/HomePage.tsx` | — | Adaptive 1→2→3 column grid |
| `src/pages/OngoingPage.tsx` | — | Adaptive grid |
| `src/pages/UpcomingPage.tsx` | — | Adaptive grid with countdown badges |
| `src/pages/AnnualSalePage.tsx` | — | Timeline grouped by month with sub-grids |
| `src/pages/TopBrandsPage.tsx` | — | Auto-fill compact brand grid (`minmax(160px, 1fr)`) |
| `src/pages/MyCardsPage.tsx` | — | Flex-row card wallet, matrix table, campaign grid |

### Unmodified Core Files

| File | Lines | Description |
|------|-------|-------------|
| `src/data/mockData.ts` | 1660 | All mock data — 8 datasets (stores, promotions, online options, malls, bank rules, user cards, memberships, missions) |
| `src/store/appStore.ts` | 342 | Zustand store — location state, intent filters, wishlist, reminders, all data accessors |
| `tailwind.config.js` | — | Tailwind configuration |
| `vite.config.ts` | — | Vite configuration |
| `package.json` | — | Dependencies and scripts |

---

## 6. Data Layer (mockData.ts)

All data is mock/local — **no database or API**.

**Datasets:**
1. `mockStores` — Physical stores in Pune malls
2. `mockMalls` — Shopping malls (Phoenix Marketcity, etc.)
3. `mockPromotions` — Active/upcoming/annual sale promotions
4. `mockBankRules` — Bank discount rules (HDFC, ICICI, SBI, etc.)
5. `mockUserCards` — User's saved credit/debit cards
6. `mockMissions` — Shopping missions/challenges
7. `mockOnlineOptions` — Online shopping platforms (Myntra, Ajio, etc.)
8. `mockMemberships` — Loyalty program memberships

**Helper functions:** `getActivePromotions()`, `filterApparelStores()`, `matchBankRulesToUserCards()`

---

## 7. State Management (Zustand — appStore.ts)

**Location State:**
- `location` — `{ step, latitude, longitude, city, fullAddress, neighborhood }`
- `setLocation()`, `resetLocation()`

**Preferences:**
- `preferredStoreIds`, `preferredOnlineIds`, `channelPreference`

**Intent Filters:**
```typescript
type IntentFilters = {
  category: string | null;
  clothingTypes: string[];
  budget: [number, number];
};
```

**User Actions:**
- `wishlistedItems` — Array of item IDs
- `activeReminders` — Array of reminder objects
- `addToWishlist()`, `removeFromWishlist()`, `addReminder()`, `removeReminder()`

**Data Accessors:** All mock data exposed via computed getters

---

## 8. Setup Instructions (New Machine)

```bash
# 1. Clone the repo
git clone https://github.com/RiyuNaira/easy-shopping-app.git
cd easy-shopping-app/easy-shopping-ui

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
# App runs at http://localhost:5173/

# 4. Type check (optional)
npx tsc --noEmit
```

**Prerequisites:** Node.js ≥18, npm ≥9

---

## 9. Environment Setup Notes (Windows)

- **Git:** Installed at `C:\Program Files\Git\cmd\git.exe` — added to user PATH
- **Node.js:** v24.18.0, installed via winget at `C:\Program Files\nodejs` — added to user PATH
- **npm cache:** At user's home directory
- **Shell:** Use `cmd.exe` or restart terminal for PATH changes to take effect
- **PowerShell execution policy** may block npm — use cmd.exe if needed

---

## 10. Known Issues & Quirks

- `InMallLocator` component was removed from App.tsx (the pink-bordered card at top of feed)
- CSS `@import` for Google Fonts must be **before** `@tailwind` directives
- All feed pages need `pb-20` for mobile bottom nav spacing (handled by spacer div in DashboardLayout)
- No authentication or user accounts — all state is local/in-memory
- No responsive images — all graphics are CSS/SVG-built

---

## 11. Next Steps / Future Ideas

- [ ] Implement actual search functionality (currently just clears on X)
- [ ] Add real geolocation instead of hardcoded Pune
- [ ] Create detail pages for individual promotions
- [ ] Add filtering/sorting to feed pages
- [ ] Implement Smart Plan page logic
- [ ] Add notification/reminder system
- [ ] Connect to a backend API
- [ ] Add unit/integration tests
- [ ] PWA support (service worker, offline mode)

---

## 12. Git Commit History

```
08cddf9 (HEAD -> master, origin/master) feat: Dashboard layout with desktop sidebar, responsive improvements, adaptive grids
```

All 12 modified files are included in this single commit.

---

*To resume work, clone the repo, install deps, run `npm run dev`, and use this file as your starting context.*