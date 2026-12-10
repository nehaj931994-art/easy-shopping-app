// =============================================================================
// AuthService — Service-based architecture for user registration & persistence
//
// Currently persists to localStorage. To swap to a real backend (Firebase,
// Node/Postgres, etc.), replace the body of each exported function with the
// corresponding API call — the function signatures and return types stay the
// same, so zero changes are needed in UI components.
// =============================================================================

const STORAGE_KEY = 'easyshopping_user_profile';

export interface UserProfile {
  id: string;
  fullName: string;
  whatsappNumber: string; // e.g., "+919876543210"
  address: string;
  createdAt: string; // ISO timestamp
}

export interface UserDataPayload {
  fullName: string;
  whatsappNumber: string;
  address: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function generateUserId(): string {
  return `usr_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Register a new user.
 * Returns the created UserProfile. Throws if any validation fails.
 */
export async function register(payload: UserDataPayload): Promise<UserProfile> {
  // Basic validation
  if (!payload.fullName.trim()) {
    throw new Error('Full name is required.');
  }
  if (!payload.whatsappNumber.trim()) {
    throw new Error('WhatsApp number is required.');
  }
  if (!payload.address.trim()) {
    throw new Error('Address is required.');
  }

  // WhatsApp number regex validation (Indian + international formats)
  const cleaned = payload.whatsappNumber.replace(/[\s\-()]/g, '');
  // Must be: optional +, then country code (1-3 digits), then 6-14 digits.
  // This covers +919876543210, 919876543210, 09876543210, +14155552671, etc.
  const phoneRegex = /^(\+?\d{1,3})?[6-9]\d{6,14}$/;
  if (!phoneRegex.test(cleaned)) {
    throw new Error('Please enter a valid phone number (e.g., +919876543210).');
  }

  // Normalise to E.164-ish format (starts with +, no spaces)
  let normalised = cleaned;
  if (!normalised.startsWith('+')) {
    // Prepend +91 for Indian numbers starting with 91 or just 10 digits
    if (normalised.startsWith('91') && normalised.length === 12) {
      normalised = '+' + normalised;
    } else if (normalised.length === 10 && normalised.startsWith('6')) {
      normalised = '+91' + normalised;
    } else {
      normalised = '+' + normalised;
    }
  }

  const profile: UserProfile = {
    id: generateUserId(),
    fullName: payload.fullName.trim(),
    whatsappNumber: normalised,
    address: payload.address.trim(),
    createdAt: new Date().toISOString(),
  };

  persist(profile);
  return profile;
}

/**
 * Retrieve the currently persisted user profile, or null if none exists.
 */
export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: UserProfile = JSON.parse(raw);
    // Basic integrity check
    if (!parsed.id || !parsed.fullName || !parsed.whatsappNumber) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Check whether a user is registered.
 */
export function isUserRegistered(): boolean {
  return getCurrentUser() !== null;
}

/**
 * Remove the persisted profile (logout).
 */
export function logout(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// ── Internal ─────────────────────────────────────────────────────────────────

function persist(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

// =============================================================================
// Future migration guide:
//
// To switch to a Firebase backend, for example:
//
//   import { doc, setDoc, getDoc } from 'firebase/firestore';
//
//   export async function register(payload: UserDataPayload): Promise<UserProfile> {
//     const profile: UserProfile = { ... };
//     await setDoc(doc(db, 'users', profile.id), profile);
//     return profile;
//   }
//
//   export function getCurrentUser(): UserProfile | null {
//     // Use Firestore onAuthStateChanged + getDoc instead
//   }
//
// The UI components call these functions — they don't know or care about the
// storage backend. That's the point of the service layer.
// =============================================================================