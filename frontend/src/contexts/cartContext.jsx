import { createContext, useContext, useEffect, useState } from "react";
import API from "../api/axios";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const res = await API.get("/cart/getCart");
      setCart(res.data);
    } catch (err) {
      console.error("Failed to fetch cart", err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      await API.post("/cart/add", { productId, quantity });
      fetchCart();
    } catch (err) {
      console.error("Failed to add to cart", err);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      await API.put("/cart/update", { productId, quantity });
      fetchCart();
    } catch (err) {
      console.error("Failed to update quantity", err);
    }
  };

  const removeItem = async (productId) => {
    try {
      await API.put("/cart/remove", { productId });
      fetchCart();
    } catch (err) {
      console.error("Failed to remove item", err);
    }
  };

  const clearCart = async () => {
    try {
      await API.delete("/cart/clear");
      fetchCart();
    } catch (err) {
      console.error("Failed to clear cart", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
