import { motion } from 'motion/react';
import { Plus, Heart } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const addToCart = useStore((state) => state.addToCart);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-4 rounded-xl">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        
        {/* Hover Actions */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
          <button 
            onClick={() => addToCart(product)}
            className="p-3 bg-white rounded-full text-gray-900 shadow-xl hover:bg-gray-900 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-300"
          >
            <Plus size={20} />
          </button>
          <button className="p-3 bg-white rounded-full text-gray-900 shadow-xl hover:bg-red-500 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-300 delay-75">
            <Heart size={20} />
          </button>
        </div>
        
        {product.featured && (
          <span className="absolute top-4 left-4 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-900 rounded-full">
            Featured
          </span>
        )}
      </div>

      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{product.category}</p>
          <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
            {product.name}
          </h3>
        </div>
        <p className="text-base font-mono font-bold text-gray-900">{product.price.toLocaleString()} Ar</p>
      </div>
    </motion.div>
  );
}
