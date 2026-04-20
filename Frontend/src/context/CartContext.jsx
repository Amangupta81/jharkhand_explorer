import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([
    { id: 1, type: 'stay', title: 'Netarhat Eco Stay', price: 2500, date: '2024-10-15' },
    { id: 2, type: 'food', title: 'Authentic Dhuska Platter', price: 300, date: 'Immediate' },
    { id: 3, type: 'shop', title: 'Sohrai Art Canvas', price: 1200, date: 'Delivery' }
  ]);
  const [toast, setToast] = useState(null);

  const toggleCart = () => setIsCartOpen(prev => !prev);
  
  const showToast = (message) => {
    setToast({ message });
    setTimeout(() => setToast(null), 4000);
  };

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price, 0);

  return (
    <CartContext.Provider value={{ isCartOpen, toggleCart, cartItems, setCartItems, cartTotal, toast, showToast }}>
      {children}
    </CartContext.Provider>
  );
};
