import { motion } from 'motion/react';
import { CheckCircle2, Download, Mail, ArrowLeft, Zap } from 'lucide-react';

export default function ThankYou() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="max-w-3xl w-full bg-white rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] p-12 md:p-20 text-center border border-gray-100 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        
        <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-10 rotate-3">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        
        <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 tracking-tighter uppercase italic">
          C'est en route !
        </h1>
        <p className="text-xl text-gray-500 mb-16 font-medium leading-relaxed max-w-lg mx-auto">
          Merci pour votre confiance. Votre Blueprint arrive dans votre boîte mail d'ici <span className="text-blue-600 font-bold underline decoration-blue-100">60 secondes</span>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 text-left">
          <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 group hover:bg-blue-50 transition-colors duration-500">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-black text-gray-900 mb-3 uppercase tracking-tight">1. Vérifiez vos mails</h3>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">Pensez à regarder dans les dossiers <span className="font-bold text-gray-700">"Promotions"</span> ou <span className="font-bold text-gray-700">"Spam"</span> si vous ne voyez rien d'ici 5 min.</p>
          </div>
          <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 group hover:bg-purple-50 transition-colors duration-500">
            <div className="w-12 h-12 bg-purple-600 text-white rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="font-black text-gray-900 mb-3 uppercase tracking-tight">2. Accès Direct</h3>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">Cliquez sur le lien de confirmation dans l'e-mail pour débloquer le téléchargement <span className="font-bold text-gray-700">instantané</span>.</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          <button 
            onClick={() => window.location.href = '/'}
            className="flex items-center gap-2 text-gray-400 font-black text-xs uppercase tracking-widest hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Retour à l'accueil
          </button>
          
          <div className="flex items-center gap-2 font-black text-sm tracking-tighter opacity-20">
            <Zap className="text-blue-600 fill-blue-600 w-4 h-4" />
            <span>FUNNELPRO</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

