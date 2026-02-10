import { createContext, useContext, useState, ReactNode } from "react";
import type { PromoProduct } from "@/data/promoProducts";

export type CartItem = {
  product: PromoProduct;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  addItem: (product: PromoProduct) => boolean; // returns true if newly added, false if already exists
  removeItem: (slug: string) => void;
  updateQuantity: (slug: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: string;
  hasItem: (slug: string) => boolean;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const hasItem = (slug: string) => items.some((item) => item.product.slug === slug);

  const addItem = (product: PromoProduct): boolean => {
    const exists = items.some((item) => item.product.slug === product.slug);
    
    if (exists) {
      return false; // already existed, don't add again
    }
    
    setItems((prev) => [...prev, { product, quantity: 1 }]);
    return true; // newly added
  };

  const removeItem = (slug: string) => {
    setItems((prev) => prev.filter((item) => item.product.slug !== slug));
  };

  const updateQuantity = (slug: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(slug);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.slug === slug ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items
    .reduce((sum, item) => {
      const price = parseFloat(
        item.product.newPrice
          .replace("R$", "")
          .replace(".", "")
          .replace(",", ".")
          .trim()
      );
      return sum + (isNaN(price) ? 0 : price * item.quantity);
    }, 0)
    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        hasItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
