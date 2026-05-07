import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('name'));
    const unsub = onSnapshot(q, (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const featuredProducts = products.filter(p => p.featured);
  const allProducts = products;

  if (loading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center bg-white">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="bg-white">
      <Hero />
      
      {/* Featured Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-xl">
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-6xl font-bold tracking-tighter text-gray-900 mb-6 uppercase leading-none"
            >
              Sélection <br /><span className="text-blue-600">Premium</span>
            </motion.h2>
            <p className="text-gray-500 text-xl font-light leading-relaxed">
              Découvrez nos coups de cœur de la saison, là où les silhouettes intemporelles rencontrent l'artisanat moderne.
            </p>
          </div>
          <button className="text-[11px] font-bold uppercase tracking-[0.3em] text-gray-900 border-b-2 border-gray-900 pb-2 hover:text-blue-600 hover:border-blue-600 transition-all">
            Voir Toute la Collection
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-20">
          {featuredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      {/* Brand Ethos */}
      <section className="py-32 bg-gray-950 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 pointer-events-none">
           <div className="h-full border-l border-white/20 ml-12" />
           <div className="h-full border-l border-white/20 ml-24" />
           <div className="h-full border-l border-white/20 ml-36" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="max-w-4xl mx-auto"
            >
                <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-blue-500 mb-8 block">Notre Engagement</span>
                <h2 className="text-5xl md:text-8xl font-bold tracking-tighter mb-10 leading-[0.8]">
                    L'Élégance avec <br /> <span className="italic font-serif font-light text-gray-400">conscience.</span>
                </h2>
                <p className="text-xl text-gray-400 font-light leading-relaxed mb-16 max-w-2xl mx-auto">
                    Nous croyons que le style ne doit pas se faire au détriment de l'environnement. Nos matériaux sont sourcés de manière éthique pour durer toute une vie.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 border-t border-white/10 pt-16">
                    {[
                        { label: 'Éthique', value: '100%' },
                        { label: 'Matériaux', value: 'Organique' },
                        { label: 'Packaging', value: 'Recyclé' },
                        { label: 'Livraison', value: 'Neutre' },
                    ].map((item, i) => (
                        <div key={i} className="flex flex-col">
                            <span className="text-3xl font-mono font-bold text-white mb-2">{item.value}</span>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">{item.label}</span>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
      </section>

      {/* Full Catalog */}
      <section className="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8">
            <h2 className="text-4xl font-bold tracking-tight uppercase">Le Catalogue</h2>
            <div className="flex space-x-8 text-[11px] uppercase font-bold tracking-[0.2em] text-gray-400">
                <span className="text-gray-900 border-b-2 border-gray-900 pb-1 cursor-pointer">Tout</span>
                <span className="hover:text-gray-900 transition-colors cursor-pointer">Accessoires</span>
                <span className="hover:text-gray-900 transition-colors cursor-pointer">Vêtements</span>
                <span className="hover:text-gray-900 transition-colors cursor-pointer">Chaussures</span>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {allProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 border-t border-gray-100 bg-[#F9F9F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="text-center lg:text-left">
                        <h3 className="text-3xl font-bold tracking-tight uppercase mb-4">Rejoignez le cercle</h3>
                        <p className="text-gray-500 text-lg">Accès anticipé aux sorties et offres exclusives.</p>
                    </div>
                    <form className="flex w-full max-w-lg shadow-2xl shadow-gray-200 rounded-2xl overflow-hidden">
                        <input
                            type="email"
                            placeholder="votre@email.com"
                            className="flex-1 bg-white px-8 py-5 text-sm outline-none"
                        />
                        <button className="bg-gray-900 text-white px-10 py-5 text-sm font-bold uppercase tracking-widest hover:bg-blue-600 transition-colors">
                            S'inscrire
                        </button>
                    </form>
                </div>
          </div>
      </section>
    </div>
  );
}
