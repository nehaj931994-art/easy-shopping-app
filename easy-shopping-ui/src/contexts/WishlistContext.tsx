//import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistCount: number;
  savedOfferIds: Set<number>;
  toggleWishlist: (offerId: number) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [savedOfferIds, setSavedOfferIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);

  // Refresh wishlist when user changes or auth state changes
  useEffect(() => {
    if (isAuthenticated && user) {
      refreshWishlist();
    } else {
      setWishlistCount(0);
      setSavedOfferIds(new Set());
    }
  }, [user, isAuthenticated]);

  const refreshWishlist = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/wishlist/${user.id}`);
      const data = await response.json();

      if (response.ok && data.data) {
        const count = data.count || 0;
        setWishlistCount(count);
        
        // Extract offer IDs from wishlist items
        const offerIds = new Set<number>();
        data.data.forEach((item: any) => {
          if (item.entity_id) {
            offerIds.add(item.entity_id);
          }
        });
        setSavedOfferIds(offerIds);
      }
    } catch (err: any) {
      console.error('Failed to refresh wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleWishlist = async (offerId: number) => {
    if (!user) return;

    setLoading(true);
    try {
    //  const isSaved = savedOfferIds.has(offerId);
      
      const response = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id,
          offerId: offerId
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.action === 'added') {
          setWishlistCount(wishlistCount + 1);
          setSavedOfferIds(prev => new Set(prev).add(offerId));
        } else if (data.action === 'removed') {
          setWishlistCount(wishlistCount - 1);
          setSavedOfferIds(prev => {
            const next = new Set(prev);
            next.delete(offerId);
            return next;
          });
        }
      }
    } catch (err: any) {
      console.error('Failed to toggle wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  const value: WishlistContextType = {
    wishlistCount,
    savedOfferIds,
    toggleWishlist,
    refreshWishlist,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}

export default WishlistContext;