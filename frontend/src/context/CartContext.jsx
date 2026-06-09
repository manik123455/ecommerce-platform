import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const fetchCart = async () => {
    try {
      const res = await api.get("/cart");
      setCartItems(res.data);
    } catch (error) {
      setCartItems([]);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    await api.post("/cart", {
      product_id: productId,
      quantity,
    });

    await fetchCart();
  };

  return (
    <CartContext.Provider value={{ cartItems, fetchCart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);