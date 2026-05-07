import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Target, BarChart3, Star, Check, HelpCircle, ChevronDown, ShieldCheck, Users, Trophy } from 'lucide-react';
import LeadForm from './components/LeadForm';
import ThankYou from './components/ThankYou';

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 py-6">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left group"
      >
        <span className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{question}</span>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pt-4 text-gray-600 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [success, setSuccess] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (success) {
    return <ThankYou />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-gray-100 py-4 shadow-sm' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-2xl tracking-tighter">
            <Zap className="text-blue-600 fill-blue-600 w-8 h-8" />
            <span>FUNNEL<span className="text-blue-600">PRO</span></span>
          </div>
          <div className="hidden md:flex items-center gap-10 text-[13px] font-bold uppercase tracking-widest text-gray-500">
            <a href="#benefits" className="hover:text-blue-600 transition-colors">Bénéfices</a>
            <a href="#faq" className="hover:text-blue-600 transition-colors">F.A.Q</a>
            <button 
              onClick={() => document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-gray-900 text-white px-8 py-3 rounded-full hover:bg-blue-600 transition-all active:scale-95"
            >
              Accès Gratuit
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Abstract background decorations */}
        <div className="absolute top-0 right-0 -z-10 opacity-20">
          <div className="w-[800px] h-[800px] bg-gradient-to-br from-blue-200 to-purple-100 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="flex items-center gap-2 mb-8">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Offre Limitée • 100% Stratégique</span>
              </div>
              
              <h1 className="text-6xl lg:text-[84px] font-black leading-[0.95] text-gray-900 mb-10 tracking-tighter">
                Arrêtez de <span className="text-blue-600">Vendre</span>. <br />Commencez à <span className="underline decoration-blue-200 underline-offset-8">Convertir</span>.
              </h1>
              
              <p className="text-xl text-gray-500 max-w-xl leading-relaxed mb-12 font-medium">
                Notre système de "Micro-Conversion" génère des leads qualifiés en 48h, sans publicité payante. Téléchargez la blueprint et recevez vos premiers e-mails dès demain.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-8">
                <div className="flex -space-x-4">
                  {[1,2,3,4,5].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?u=${i + 20}`} className="w-12 h-12 rounded-full border-4 border-white shadow-sm" alt="face" />
                  ))}
                  <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold border-4 border-white shadow-sm">+2k</div>
                </div>
                <div className="text-sm font-bold text-gray-800">
                  Rejoint par 2,490+ entrepreneurs cette semaine
                </div>
              </div>
            </motion.div>
          </div>

          <div id="lead-form" className="lg:col-span-5 relative">
            <LeadForm onSuccess={() => setSuccess(true)} />
            <div className="absolute -top-6 -right-6 bg-yellow-400 text-black px-6 py-2 rounded-2xl font-black text-sm shadow-xl border-4 border-white">
              SÉCURISÉ BREVO
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Bar */}
      <div className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-8 font-mono">Ils nous font confiance</p>
          <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
            <span className="text-2xl font-black tracking-tighter">APPLE</span>
            <span className="text-2xl font-black tracking-tighter">STRIPE</span>
            <span className="text-2xl font-black tracking-tighter">NIKE</span>
            <span className="text-2xl font-black tracking-tighter">NOTION</span>
            <span className="text-2xl font-black tracking-tighter">AIRBNB</span>
          </div>
        </div>
      </div>

      {/* Benefits Bento Section */}
      <section id="benefits" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6 tracking-tight">Plus qu'un simple guide. <br/>Une <span className="text-blue-600">méthode complète</span>.</h2>
            <p className="text-lg text-gray-500 font-medium">Nous avons condensé 10 ans de marketing dans 24 pages d'actions concrètes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black mb-4 uppercase">Structure Infaillible</h3>
                <p className="text-gray-500 leading-relaxed font-medium">Copiez-collez les structures de pages qui convertissent à plus de 45% sur le trafic froid.</p>
              </div>
              <div className="flex-1 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-100">
                      <div className="w-8 h-8 rounded bg-green-50 text-green-600 flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                      <div className="h-2 w-24 bg-gray-100 rounded-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="bg-blue-600 p-10 rounded-[2.5rem] text-white flex flex-col justify-between">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black mb-4 uppercase">Communauté</h3>
                <p className="text-blue-100 leading-relaxed font-medium">Accès à notre groupe privé Facebook avec 12,000 membres actifs.</p>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-black mb-4 uppercase">Target Mastery</h3>
                <p className="text-gray-500 leading-relaxed font-medium">Comment trouver votre niche rentable en moins de 15 minutes.</p>
              </div>
            </div>

            <div className="md:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-6">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black mb-4 uppercase">Résultats Prouvés</h3>
                <p className="text-gray-500 leading-relaxed font-medium">Plus de 1.2M€ générés pour nos clients grâce à cette méthode précise.</p>
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-black text-gray-900">+312%</span>
                  <span className="text-green-500 font-bold text-sm">ROI MOYEN</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: '85%' }}
                    className="h-full bg-blue-600"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black tracking-tight uppercase">Questions Fréquentes</h2>
          </div>
          
          <div className="space-y-2">
            <FAQItem 
              question="Est-ce vraiment gratuit ?" 
              answer="Oui, le guide est 100% gratuit. Notre but est de vous montrer la valeur que nous apportons pour que vous envisagiez peut-être nos services d'accompagnement à l'avenir." 
            />
            <FAQItem 
              question="Ai-je besoin de connaissances techniques ?" 
              answer="Pas du tout. Nous utilisons des outils accessibles comme Brevo qui ne nécessitent aucun code. Tout est expliqué étape par étape." 
            />
            <FAQItem 
              question="Combien de temps avant de voir des résultats ?" 
              answer="Certains de nos membres ont généré leurs premiers leads en moins de 48h après avoir appliqué la stratégie de la Blueprint." 
            />
            <FAQItem 
              question="Comment mes données sont-elles utilisées ?" 
              answer="Vos données sont stockées de manière sécurisée via Brevo. Nous ne vendons jamais vos informations et vous pouvez vous désinscrire à tout moment en un clic." 
            />
          </div>
        </div>
      </section>

      {/* Call to Action Final */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="bg-gray-900 rounded-[3rem] p-12 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.4),transparent)] -z-0" />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              className="relative z-10"
            >
              <h2 className="text-4xl lg:text-6xl font-black mb-8 leading-tight">Il est temps de passer à <br/>l'étape supérieure.</h2>
              <button 
                onClick={() => document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-5 rounded-2xl font-black text-xl transition-all shadow-2xl hover:-translate-y-1 active:scale-95 flex items-center gap-4 mx-auto"
              >
                TÉLÉCHARGER LE GUIDE <Zap className="w-6 h-6 fill-current" />
              </button>
              <p className="mt-8 text-gray-400 font-medium">Rejoignez 2,490+ entrepreneurs aujourd'hui.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="flex items-center gap-2 font-black text-2xl tracking-tighter">
              <Zap className="text-blue-600 fill-blue-600 w-8 h-8" />
              <span>FUNNELPRO</span>
            </div>
            <div className="flex gap-12 prose prose-sm">
              <div className="flex flex-col gap-4">
                <span className="font-black text-gray-900 uppercase text-xs tracking-widest">Produit</span>
                <a href="#benefits" className="text-gray-500 hover:text-blue-600 no-underline transition-colors uppercase font-bold text-[10px]">Blog</a>
                <a href="#faq" className="text-gray-500 hover:text-blue-600 no-underline transition-colors uppercase font-bold text-[10px]">Templates</a>
              </div>
              <div className="flex flex-col gap-4">
                <span className="font-black text-gray-900 uppercase text-xs tracking-widest">Légal</span>
                <a href="#" className="text-gray-500 hover:text-blue-600 no-underline transition-colors uppercase font-bold text-[10px]">Privacy</a>
                <a href="#" className="text-gray-500 hover:text-blue-600 no-underline transition-colors uppercase font-bold text-[10px]">Terms</a>
              </div>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
            <p>© 2024 Conversion Master Inc. Powered by Brevo.</p>
            <div className="flex gap-4">
              <div className="w-1 h-1 rounded-full bg-gray-200" />
              <span>Fait avec amour à Paris</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Sticky CTA Mobile */}
      <AnimatePresence>
        {scrolled && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden w-[90%]"
          >
            <button 
              onClick={() => document.getElementById('lead-form')?.scrollIntoView({ behavior: 'smooth' })}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-2xl flex items-center justify-center gap-3"
            >
              ACCÈS INSTANTANÉ <Zap className="w-5 h-5 fill-current" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


