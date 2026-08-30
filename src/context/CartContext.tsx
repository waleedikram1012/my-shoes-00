"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";

export interface CartItem {
  id: string; // unique cart item id (e.g. prodId-variantId-size-color)
  productId: string;
  productName: string;
  slug: string;
  brandName?: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  variantId?: string | null;
  size: string;
  color: string;
  quantity: number;
  maxStock: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountAmount: number;
  maxDiscountAmount?: number | null;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  subtotal: number;
  shippingFee: number;
  appliedCoupon: AppliedCoupon | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  discountAmount: number;
  totalPrice: number;
  cartCount: number;
  lastAddedItem: CartItem | null;
  isAddedModalOpen: boolean;
  closeAddedModal: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);
  const [isAddedModalOpen, setIsAddedModalOpen] = useState<boolean>(false);

  const closeAddedModal = () => setIsAddedModalOpen(false);

  // Sync from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("sole_cart");
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedCoupon = localStorage.getItem("sole_coupon");
      if (savedCoupon) setAppliedCoupon(JSON.parse(savedCoupon));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("sole_cart", JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem("sole_coupon", JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem("sole_coupon");
      }
    } catch (e) {
      console.error(e);
    }
  }, [appliedCoupon]);

  const addToCart = (newItem: Omit<CartItem, "id">) => {
    if (newItem.quantity > newItem.maxStock) {
      toast.error(`Only ${newItem.maxStock} left in stock!`);
      return;
    }

    // Ensure distinct variant separation by product, size, and color
    const itemKey = `${newItem.productId}-${newItem.variantId || "var"}-${newItem.size}-${newItem.color}`;
    setCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.id === itemKey);
      if (existingIndex > -1) {
        const existing = prev[existingIndex];
        const newQty = existing.quantity + newItem.quantity;
        if (newQty > newItem.maxStock) {
          toast.error(`Cannot add more. Max stock available is ${newItem.maxStock}.`);
          return prev;
        }
        const updated = [...prev];
        updated[existingIndex] = { ...existing, quantity: newQty };
        return updated;
      }
      return [...prev, { ...newItem, id: itemKey }];
    });

    setLastAddedItem({ ...newItem, id: itemKey });
    setIsAddedModalOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    toast.success("Item removed from cart");
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            if (newQty > item.maxStock) {
              toast.error(`Stock limit reached (${item.maxStock})`);
              return item;
            }
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingFee = subtotal > 0 ? (subtotal >= 25000 ? 0 : 250) : 0;

  let discountAmount = 0;
  if (appliedCoupon && subtotal > 0) {
    if (appliedCoupon.discountType === "PERCENTAGE") {
      let calc = (subtotal * appliedCoupon.discountAmount) / 100;
      if (appliedCoupon.maxDiscountAmount && calc > appliedCoupon.maxDiscountAmount) {
        calc = appliedCoupon.maxDiscountAmount;
      }
      discountAmount = calc;
    } else {
      discountAmount = Math.min(subtotal, appliedCoupon.discountAmount);
    }
  }

  const totalPrice = Math.max(0, subtotal + shippingFee - discountAmount);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const applyCoupon = async (code: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, orderAmount: subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid coupon");
        return false;
      }
      setAppliedCoupon({
        code: data.coupon.code,
        discountType: data.coupon.discountType,
        discountAmount: data.coupon.discountAmount,
        maxDiscountAmount: data.coupon.maxDiscountAmount,
      });
      toast.success(`Coupon '${data.coupon.code}' applied!`);
      return true;
    } catch (err) {
      toast.error("Failed to apply coupon");
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.success("Coupon removed");
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        shippingFee,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        discountAmount,
        totalPrice,
        cartCount,
        lastAddedItem,
        isAddedModalOpen,
        closeAddedModal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
