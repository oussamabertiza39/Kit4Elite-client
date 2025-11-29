import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from local storage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const generateCartId = () => '_' + Math.random().toString(36).substr(2, 9);

  const addToCart = (product, options = {}) => {
    setCartItems((prev) => {
      const newItem = {
        ...product,
        cartId: generateCartId(),
        qty: 1,
        selectedSize: options.size || 'M',
        customization: options.customization || { hasPrinting: false, name: '', number: '' }
      };
      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const updateCartItem = (cartId, updates) => {
    setCartItems(prev => prev.map(item => 
      item.cartId === cartId ? { ...item, ...updates } : item
    ));
  };

  const removeFromCart = (cartId) => {
    setCartItems(prev => prev.filter(item => item.cartId !== cartId));
  };

  // --- NEW FUNCTION: Clear Cart ---
  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  // --- NEW FUNCTION: Get Total (Matches Checkout.jsx expectation) ---
  const getCartTotal = () => {
    return cartItems.reduce((acc, item) => {
      let price = item.price || 0;
      // Add customization cost if applicable
      if (item.customization?.hasPrinting) price += 15; 
      return acc + (price * (item.qty || 1));
    }, 0);
  };

  return (
    <CartContext.Provider value={{ 
      cart: cartItems, // Alias 'cartItems' to 'cart' for Checkout.jsx
      cartItems,       // Keep original name for other files
      addToCart, 
      updateCartItem, 
      removeFromCart, 
      clearCart,       // Exported now
      getCartTotal,    // Exported as a function now
      isCartOpen, 
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);