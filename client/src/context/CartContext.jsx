import { createContext, useContext, useState, useEffect } from "react";

// Create context
const CartContext = createContext();
export const useCart = () => useContext(CartContext);

// Provider
export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    // Persist cart in localStorage
    const stored = localStorage.getItem("cart");
    return stored ? JSON.parse(stored) : [];
  });

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // ✅ Add product to cart
  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(p => p._id === product._id);
      if (exists) {
        return prev.map(p =>
          p._id === product._id ? { ...p, qty: p.qty + 1 } : p
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  // ✅ Update quantity of a product
  const setQuantity = (id, qty) => {
    setCart(prev =>
      prev.map(item =>
        item._id === id ? { ...item, qty: Number(qty) } : item
      )
    );
  };

  // ✅ Remove product from cart
  const removeFromCart = (id) => {
    setCart(prev => prev.filter(p => p._id !== id));
  };

  // ✅ Clear the entire cart
  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, setQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}