import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onOpenCart: () => void;
}

export default function Navbar({ onOpenCart }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cartItems = useStore((state) => state.cart);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-900 p-2"
            >
              <Menu size={24} />
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-bold tracking-tighter text-gray-900 italic">
              AllStyle<span className="text-blue-600">.</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8 items-center font-bold text-[11px] uppercase tracking-[0.2em] text-gray-400">
            <Link to="/" className="hover:text-gray-900 transition-colors">Boutique</Link>
            <Link to="/" className="hover:text-gray-900 transition-colors">Nouveautés</Link>
            <Link to="/" className="hover:text-gray-900 transition-colors">Collections</Link>
            <Link to="/" className="hover:text-gray-900 transition-colors">À Propos</Link>
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-gray-900 transition-colors hidden sm:block">
              <Search size={20} />
            </button>
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-4 font-bold text-[11px] uppercase tracking-[0.2em] text-gray-400">
              <Link to="/" className="block py-2">Boutique</Link>
              <Link to="/" className="block py-2">Nouveautés</Link>
              <Link to="/" className="block py-2">Collections</Link>
              <Link to="/" className="block py-2">À Propos</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
