import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Plus, ShoppingBag, CreditCard } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
              <div className="flex items-center space-x-2">
                <ShoppingBag size={24} />
                <h2 className="text-xl font-bold tracking-tight uppercase">Votre Panier</h2>
                <span className="text-xs text-gray-400 font-mono">({cart.length})</span>
              </div>
              <button
                onClick={onClose}
                className="p-2 border border-gray-100 rounded-full hover:bg-gray-50 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                    <ShoppingBag size={32} className="text-gray-300" />
                  </div>
                  <p className="text-gray-500 font-medium lowercase italic">Votre panier est vide.</p>
                  <button
                    onClick={onClose}
                    className="text-sm font-bold uppercase tracking-widest text-blue-600 hover:text-blue-700 underline underline-offset-4"
                  >
                    Continuer vos achats
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex space-x-4">
                    <div className="w-24 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-sm font-bold uppercase tracking-tight leading-tight">
                            {item.name}
                          </h3>
                          <p className="text-sm font-mono font-bold">{item.price.toLocaleString()} Ar</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{item.category}</p>
                      </div>
                      
                      <div className="flex justify-between items-end">
                        <div className="flex items-center space-x-3 border border-gray-100 rounded-full p-1">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-gray-50 rounded-full text-gray-400"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-gray-50 rounded-full text-gray-400"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-[10px] uppercase font-bold text-gray-400 hover:text-red-500 tracking-widest transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 space-y-4 bg-gray-50">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold uppercase tracking-widest text-gray-500">Sous-total</span>
                  <span className="text-xl font-mono font-bold">{total.toLocaleString()} Ar</span>
                </div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest text-center italic">Livraison gratuite sur tout Madagascar</p>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-sm flex items-center justify-center space-x-2 hover:bg-blue-600 transition-colors shadow-2xl"
                >
                  <CreditCard size={18} />
                  <span>Passer à la caisse</span>
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
