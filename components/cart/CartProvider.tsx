"use client";

import React, { createContext, useContext, useEffect, useReducer, useCallback } from "react";
import type { CartItem, CartState } from "@/types";

// ─────────────────────────────────────────────
// Actions
// ─────────────────────────────────────────────
type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QTY"; payload: { id: string; quantity: number } }
  | { type: "CLEAR" }
  | { type: "HYDRATE"; payload: CartItem[] };

// ─────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.id === action.payload.id);
      const items = existing
        ? state.items.map((i) =>
            i.id === action.payload.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...state.items, action.payload];
      return computeTotals({ ...state, items });
    }
    case "REMOVE_ITEM": {
      const items = state.items.filter((i) => i.id !== action.payload);
      return computeTotals({ ...state, items });
    }
    case "UPDATE_QTY": {
      const items =
        action.payload.quantity <= 0
          ? state.items.filter((i) => i.id !== action.payload.id)
          : state.items.map((i) =>
              i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i
            );
      return computeTotals({ ...state, items });
    }
    case "CLEAR":
      return { items: [], total: 0, itemCount: 0 };
    case "HYDRATE":
      return computeTotals({ ...state, items: action.payload });
    default:
      return state;
  }
}

function computeTotals(state: CartState): CartState {
  const total = state.items.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 0), 0);
  const itemCount = state.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  return { ...state, total, itemCount };
}

// ─────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────
interface CartContextValue extends CartState {
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, quantity: number) => void;
  clearCart: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "arko_cart";
const initialState: CartState = { items: [], total: 0, itemCount: 0 };

// ─────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isOpen, setIsOpen] = React.useState(false);

  // Hidratación desde localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const items = JSON.parse(saved) as CartItem[];
        dispatch({ type: "HYDRATE", payload: items });
      }
    } catch {
      // localStorage no disponible o datos corruptos — ignorar
    }
  }, []);

  // Persistencia en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // localStorage lleno o no disponible — ignorar
    }
  }, [state.items]);

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: "ADD_ITEM", payload: item });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((id: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: id });
  }, []);

  const updateQty = useCallback((id: string, quantity: number) => {
    dispatch({ type: "UPDATE_QTY", payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const openCart = useCallback(() => {
    console.log("[CartProvider] Opening cart...");
    setIsOpen(true);
  }, []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  return (
    <CartContext.Provider
      value={{ ...state, addItem, removeItem, updateQty, clearCart, isOpen, openCart, closeCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ─────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart debe usarse dentro de <CartProvider>");
  }
  return ctx;
}
