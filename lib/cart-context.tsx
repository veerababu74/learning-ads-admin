"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getProductById } from "./data";
import type { CartItem } from "./types";

const STORAGE_KEY = "chocolate-cart";
const GIFT_WRAP_INR = 199;

const SEEDED_CART: CartItem[] = [
  { productId: "p3", quantity: 1, flavor: "Strawberry" },
  { productId: "p2", quantity: 1, flavor: "Coffee" },
];

type CartState = {
  items: CartItem[];
  giftWrap: boolean;
};

const DEFAULT_STATE: CartState = {
  items: SEEDED_CART,
  giftWrap: false,
};

let memoryState: CartState = DEFAULT_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readStorage(): CartState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CartState>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : DEFAULT_STATE.items,
      giftWrap: Boolean(parsed.giftWrap),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  memoryState = readStorage();
}

function writeState(next: CartState) {
  memoryState = next;
  hydrated = true;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function hydrateFromStorage() {
  ensureHydrated();
  emit();
}

function getSnapshot() {
  return memoryState;
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

type CartContextValue = CartState & {
  itemCount: number;
  subtotal: number;
  total: number;
  addItem: (productId: string, flavor?: string, quantity?: number) => void;
  setQuantity: (productId: string, flavor: string, quantity: number) => void;
  removeItem: (productId: string, flavor: string) => void;
  setGiftWrap: (value: boolean) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function lineKey(productId: string, flavor: string) {
  return `${productId}::${flavor}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    hydrateFromStorage();
  }, []);

  const addItem = useCallback((productId: string, flavor = "Classic", quantity = 1) => {
    ensureHydrated();
    const existing = memoryState.items.find(
      (item) => lineKey(item.productId, item.flavor) === lineKey(productId, flavor),
    );
    const items = existing
      ? memoryState.items.map((item) =>
          lineKey(item.productId, item.flavor) === lineKey(productId, flavor)
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      : [...memoryState.items, { productId, flavor, quantity }];
    writeState({ ...memoryState, items });
  }, []);

  const setQuantity = useCallback((productId: string, flavor: string, quantity: number) => {
    ensureHydrated();
    writeState({
      ...memoryState,
      items: memoryState.items
        .map((item) =>
          lineKey(item.productId, item.flavor) === lineKey(productId, flavor)
            ? { ...item, quantity }
            : item,
        )
        .filter((item) => item.quantity > 0),
    });
  }, []);

  const removeItem = useCallback((productId: string, flavor: string) => {
    ensureHydrated();
    writeState({
      ...memoryState,
      items: memoryState.items.filter(
        (item) => lineKey(item.productId, item.flavor) !== lineKey(productId, flavor),
      ),
    });
  }, []);

  const setGiftWrap = useCallback((giftWrap: boolean) => {
    ensureHydrated();
    writeState({ ...memoryState, giftWrap });
  }, []);

  const clearCart = useCallback(() => {
    ensureHydrated();
    writeState({ ...memoryState, items: [], giftWrap: false });
  }, []);

  const subtotal = useMemo(
    () =>
      state.items.reduce((sum, item) => {
        const product = getProductById(item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      ...state,
      itemCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      total: subtotal + (state.giftWrap ? GIFT_WRAP_INR : 0),
      addItem,
      setQuantity,
      removeItem,
      setGiftWrap,
      clearCart,
    }),
    [state, subtotal, addItem, setQuantity, removeItem, setGiftWrap, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}

export { GIFT_WRAP_INR };
