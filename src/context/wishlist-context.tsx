"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { WishlistItem } from "@/types";

const STORAGE_KEY = "electronics-store:wishlist";
const UPDATE_EVENT = "wishlist:updated";

// Module-level cache so getSnapshot() returns a stable reference when the underlying
// localStorage value hasn't changed — required by useSyncExternalStore to avoid re-render loops.
let cachedRaw: string | null = null;
let cachedItems: WishlistItem[] = [];

function readWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return [];
  }
  if (raw === cachedRaw) return cachedItems;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedItems = Array.isArray(parsed) ? parsed : [];
  } catch {
    cachedItems = [];
  }
  cachedRaw = raw;
  return cachedItems;
}

function writeWishlist(items: WishlistItem[]) {
  cachedItems = items;
  cachedRaw = JSON.stringify(items);
  try {
    window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  } catch {
    // localStorage unavailable (e.g. private browsing) — this tab's UI still reflects the change.
  }
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(UPDATE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(UPDATE_EVENT, callback);
  };
}

// Must be a single stable reference — a fresh [] on every call breaks useSyncExternalStore's
// referential-equality check and triggers an infinite render loop.
const EMPTY_WISHLIST: WishlistItem[] = [];

function getServerSnapshot(): WishlistItem[] {
  return EMPTY_WISHLIST;
}

type WishlistContextValue = {
  items: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (productId: string) => void;
  count: number;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, readWishlist, getServerSnapshot);

  const isWishlisted = useCallback(
    (productId: string) => items.some((item) => item._id === productId),
    [items]
  );

  const toggleWishlist = useCallback((item: WishlistItem) => {
    const current = readWishlist();
    const exists = current.some((p) => p._id === item._id);
    writeWishlist(exists ? current.filter((p) => p._id !== item._id) : [item, ...current]);
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    writeWishlist(readWishlist().filter((p) => p._id !== productId));
  }, []);

  const value = useMemo(
    () => ({ items, isWishlisted, toggleWishlist, removeFromWishlist, count: items.length }),
    [items, isWishlisted, toggleWishlist, removeFromWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
