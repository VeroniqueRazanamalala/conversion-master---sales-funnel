import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

const SLIDES = [
  {
    id: 1,
    title: 'Redéfinir le\nStyle Moderne.',
    subtitle: 'Printemps Été 2024',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68624d5517?auto=format&fit=crop&q=80&w=2000',
    color: 'text-blue-600'
  },
  {
    id: 2,
    title: 'L\'Art de la\nSimplicité.',
    subtitle: 'Collection Minimaliste',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=2000',
    color: 'text-emerald-600'
  },
  {
    id: 3,
    title: 'Qualité Sans\nCompromis.',
    subtitle: 'Savoir-faire Artisanal',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=2000',
    color: 'text-amber-600'
  }
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % SLIDES.length);
  const prev = () => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <section className="relative h-[90vh] flex items-center justify-center overflow-hidden bg-[#F9F9F7]">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 z-0"
        >
          <img
            src={SLIDES[current].image}
            alt="Fashion Lifestyle"
            className="w-full h-full object-cover opacity-80"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-white/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.8 }}
            >
              <p className={`text-sm font-semibold uppercase tracking-widest ${SLIDES[current].color} mb-4`}>
                {SLIDES[current].subtitle}
              </p>
              <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-gray-900 leading-[0.9] mb-8 whitespace-pre-line">
                {SLIDES[current].title}
              </h1>
            </motion.div>
          </AnimatePresence>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6"
          >
            <button className="bg-gray-900 text-white px-8 py-4 text-sm font-bold uppercase tracking-widest flex items-center justify-center group hover:bg-blue-600 transition-colors shadow-xl">
              Découvrir la Boutique
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="border-2 border-gray-900 text-gray-900 px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-gray-900 hover:text-white transition-all">
              Notre Vision
            </button>
          </motion.div>
        </div>
      </div>

      {/* Slider Controls */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-6 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20">
        <button onClick={prev} className="text-gray-900 hover:text-blue-600 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div className="flex space-x-3">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 transition-all rounded-full ${current === i ? 'w-8 bg-blue-600' : 'w-2 bg-gray-300'}`}
            />
          ))}
        </div>
        <button onClick={next} className="text-gray-900 hover:text-blue-600 transition-colors">
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Decorative vertical text */}
      <div className="absolute right-8 bottom-24 hidden lg:block overflow-hidden">
        <motion.p
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="writing-vertical-rl text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400 transform rotate-180"
        >
          Excellence Curatée & Design Intemporel — AllStyle 2024
        </motion.p>
      </div>
    </section>
  );
}
