import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, BedDouble, Utensils, Palmtree, CreditCard } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const UnifiedCart = () => {
  const { isCartOpen, toggleCart, cartItems, cartTotal } = useCart();

  const getIconForType = (type) => {
    switch (type) {
      case 'stay': return <BedDouble size={20} className="text-blue-500" />;
      case 'food': return <Utensils size={20} className="text-orange-500" />;
      case 'shop': return <ShoppingBag size={20} className="text-emerald-500" />;
      default: return <Palmtree size={20} className="text-emerald-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700">
                  <ShoppingBag size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Your Trip Cart</h2>
              </div>
              <button
                onClick={toggleCart}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">
                  <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
                  <p>Your cart is empty.</p>
                  <p className="text-sm">Start exploring the dashboard to add items!</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-gray-50 border border-gray-100 rounded-2xl hover:bg-white hover:shadow-md transition-all">
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm shrink-0">
                      {getIconForType(item.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{item.title}</h4>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{item.type} • {item.date}</p>
                      <div className="mt-2 text-emerald-600 font-bold">₹{item.price.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 font-medium">Total Cost</span>
                <span className="text-2xl font-bold text-gray-900">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl py-4 font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]">
                <CreditCard size={20} />
                Checkout & Confirm Trip
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UnifiedCart;
