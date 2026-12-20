import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("si_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("si_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, qty = 1) => {
    if (product.quantity <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        const newQty = Math.min(existing.cartQty + qty, product.quantity);
        if (newQty === existing.cartQty) {
          toast.error(`Maximum available stock (${product.quantity}) reached.`);
          return prev;
        }
        toast.success(`Updated "${product.name}" quantity in cart.`);
        return prev.map((i) => (i._id === product._id ? { ...i, cartQty: newQty } : i));
      }
      toast.success(`Added "${product.name}" to cart.`);
      return [...prev, { ...product, cartQty: Math.min(qty, product.quantity) }];
    });
  };

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item._id !== productId) return item;
          const next = item.cartQty + delta;
          if (next > item.quantity) {
            toast.error(`Only ${item.quantity} unit(s) available in stock.`);
            return item;
          }
          return { ...item, cartQty: next };
        })
        .filter((item) => item.cartQty > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i._id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.cartQty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.cartQty, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQty, removeFromCart, clearCart, cartCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
