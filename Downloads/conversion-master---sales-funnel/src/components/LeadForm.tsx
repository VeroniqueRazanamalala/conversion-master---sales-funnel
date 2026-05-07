import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Loader2, Lock } from 'lucide-react';

interface LeadFormProps {
  onSuccess: () => void;
}

export default function LeadForm({ onSuccess }: LeadFormProps) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          firstName,
          lastName: '' // Sending empty string for lastName to satisfy API if needed
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Une erreur est survenue');
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-10 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-gray-100 max-w-md w-full relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600" />
      
      <div className="mb-8">
        <h3 className="text-3xl font-black text-gray-900 mb-3 tracking-tight uppercase italic">Accès Gratuit</h3>
        <p className="text-gray-500 font-medium leading-relaxed">
          Entrez vos informations ci-dessous pour recevoir le guide <span className="text-blue-600 font-bold">PDF imméditament</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="firstName" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">
            Prénom
          </label>
          <input
            id="firstName"
            type="text"
            required
            className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-all font-medium text-gray-900"
            placeholder="Ex: Jean"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="block text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">
            Adresse E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-blue-600 focus:bg-white outline-none transition-all font-medium text-gray-900"
            placeholder="jean@exemple.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            className="text-red-600 text-sm bg-red-50 p-4 rounded-xl font-medium border border-red-100"
          >
            {error}
          </motion.div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_12px_24px_-8px_rgba(37,99,235,0.4)] hover:shadow-[0_16px_32px_-8px_rgba(37,99,235,0.5)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-70 disabled:translate-y-0"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <>
              RECEVOIR MON GUIDE <ArrowRight className="w-6 h-6" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 flex items-center justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
        <div className="flex items-center gap-1.5 grayscale opacity-70">
          <Lock className="w-3 h-3" /> Chiffré SSL
        </div>
        <div className="flex items-center gap-1.5 grayscale opacity-70">
          <CheckCircle2 className="w-3 h-3" /> Anti-Spam
        </div>
      </div>

      <p className="mt-6 text-[9px] text-gray-400 text-center leading-relaxed">
        En cliquant sur le bouton, vous acceptez de recevoir nos e-mails marketing. <br/>Vous pouvez vous désinscrire à tout moment.
      </p>
    </motion.div>
  );
}

