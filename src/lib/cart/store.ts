"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Product } from "@/types";

const STORAGE_KEY = "jhumk_cart_v1";

export type CartEntry = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartSnapshot = CartEntry[];

let memoryCart: CartSnapshot = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function readStorage(): CartSnapshot {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartSnapshot;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) =>
        i &&
        typeof i.productId === "string" &&
        typeof i.quantity === "number" &&
        i.quantity > 0
    );
  } catch {
    return [];
  }
}

function writeStorage(cart: CartSnapshot) {
  memoryCart = cart;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }
  emit();
}

function getSnapshot(): CartSnapshot {
  return memoryCart;
}

function getServerSnapshot(): CartSnapshot {
  return [];
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function hydrateFromStorage() {
  memoryCart = readStorage();
  emit();
}

export function addToCart(product: Product, quantity = 1) {
  const qty = Math.max(1, Math.min(20, Math.floor(quantity)));
  const current = typeof window !== "undefined" ? readStorage() : memoryCart;
  const existing = current.find((i) => i.productId === product.id);
  let next: CartSnapshot;
  if (existing) {
    next = current.map((i) =>
      i.productId === product.id
        ? { ...i, quantity: Math.min(20, i.quantity + qty) }
        : i
    );
  } else {
    next = [
      ...current,
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? "",
        quantity: qty,
      },
    ];
  }
  writeStorage(next);
}

export function updateCartQuantity(productId: string, quantity: number) {
  const current = typeof window !== "undefined" ? readStorage() : memoryCart;
  const qty = Math.floor(quantity);
  if (qty < 1) {
    writeStorage(current.filter((i) => i.productId !== productId));
    return;
  }
  writeStorage(
    current.map((i) =>
      i.productId === productId ? { ...i, quantity: Math.min(20, qty) } : i
    )
  );
}

export function removeFromCart(productId: string) {
  const current = typeof window !== "undefined" ? readStorage() : memoryCart;
  writeStorage(current.filter((i) => i.productId !== productId));
}

export function clearCart() {
  writeStorage([]);
}

export function useCart() {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    hydrateFromStorage();
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) hydrateFromStorage();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const add = useCallback((product: Product, quantity?: number) => {
    addToCart(product, quantity);
  }, []);

  return {
    items: cart,
    itemCount,
    subtotal,
    hydrated,
    add,
    updateQuantity: updateCartQuantity,
    remove: removeFromCart,
    clear: clearCart,
  };
}
