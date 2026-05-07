import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { CreditCard, Lock, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { collection, addDoc, Timestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function CheckoutPage() {
  const { cart, clearCart } = useStore();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'om' | 'mvola'>('card');
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = 15000;
  const grandTotal = total + shipping;

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      // Save order to Firestore and update stock
      const orderData = {
        itemsCount: cart.length,
        items: cart.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price })),
        total: grandTotal,
        customerEmail: "veroniquerazanamalala57@gmail.com", // Example for the user
        paymentMethod: paymentMethod === 'card' ? 'Carte Bancaire' : paymentMethod === 'om' ? 'Orange Money' : 'M-Vola',
        status: 'completed', // auto-complete for simple flow
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'orders'), orderData);

      // Update stock for each item
      for (const item of cart) {
        const productRef = doc(db, 'products', item.id);
        await updateDoc(productRef, {
            stock: increment(-item.quantity),
            sold: increment(item.quantity)
        });
      }

      // Simulate payment delay
      setTimeout(() => {
        setIsProcessing(false);
        setIsSuccess(true);
        clearCart();
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2563eb', '#f97316', '#ffff00']
        });
      }, 1500);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-50 text-green-500 rounded-full mb-8 shadow-xl shadow-green-100">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-4xl font-bold tracking-tight uppercase mb-4">Commande Confirmée !</h1>
          <p className="text-gray-500 mb-10 max-w-sm mx-auto text-lg">
            Merci pour votre confiance. Votre commande est en cours de préparation.
          </p>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-2xl"
          >
            <span>Retour à la boutique</span>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-12">
          <Link to="/" className="text-gray-900 hover:text-blue-600 flex items-center text-[10px] font-bold uppercase tracking-[0.3em] transition-all">
            <ChevronLeft size={16} className="mr-2" />
            Retour Boutique
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Form */}
          <div className="space-y-10">
            <div className="bg-white p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100">
              <h2 className="text-2xl font-bold tracking-tight uppercase mb-10 flex items-center">
                Moyen de Paiement
              </h2>
              
              <div className="grid grid-cols-3 gap-4 mb-10">
                  {[
                      { id: 'card', label: 'Carte', icon: <CreditCard size={20} /> },
                      { id: 'om', label: 'O. Money', color: 'bg-orange-500' },
                      { id: 'mvola', label: 'M-Vola', color: 'bg-yellow-400' }
                  ].map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${
                            paymentMethod === method.id 
                            ? 'border-blue-600 bg-blue-50/30' 
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        {method.id === 'card' ? method.icon : <div className={`w-8 h-8 rounded-full ${method.color}`} />}
                        <span className="text-[10px] font-bold uppercase tracking-widest">{method.label}</span>
                      </button>
                  ))}
              </div>

              <form onSubmit={handlePayment} className="space-y-8">
                 {paymentMethod === 'card' ? (
                     <>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400">Numéro de Carte</label>
                            <input
                                required
                                className="w-full bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-mono"
                                placeholder="4242 4242 4242 4242"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400">Expiration</label>
                                <input
                                    required
                                    className="w-full bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-mono"
                                    placeholder="MM / YY"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400">CVC</label>
                                <input
                                    required
                                    className="w-full bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-mono"
                                    placeholder="123"
                                />
                            </div>
                        </div>
                     </>
                 ) : (
                    <div className="space-y-4">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400">Numéro de téléphone lié au compte</label>
                        <div className="flex space-x-4">
                            <div className="bg-gray-100 px-5 py-4 rounded-2xl text-sm font-bold flex items-center">+261</div>
                            <input
                                required
                                type="tel"
                                className="flex-1 bg-gray-50 border border-gray-100 px-5 py-4 rounded-2xl outline-none focus:border-blue-600 focus:bg-white transition-all text-sm font-mono"
                                placeholder="3X XX XXX XX"
                            />
                        </div>
                        <p className="text-[10px] text-gray-400 italic">Vous recevrez une notification de confirmation sur votre mobile.</p>
                    </div>
                 )}

                 <div className="pt-6">
                    <button
                        type="submit"
                        disabled={isProcessing || cart.length === 0}
                        className="w-full bg-gray-900 text-white py-5 rounded-2xl font-bold uppercase tracking-[0.2em] text-sm shadow-2xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 active:scale-[0.98]"
                    >
                        {isProcessing ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Lock size={18} />
                                <span>Payer {grandTotal.toLocaleString()} Ar</span>
                            </>
                        )}
                    </button>
                 </div>
              </form>
            </div>
            
            <div className="flex flex-col items-center space-y-4 opacity-50">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] flex items-center">
                    <Lock size={14} className="mr-2" />
                    Paiement Sécurisé & Chiffré
                </p>
                <div className="flex space-x-6">
                    <div className="h-6 w-10 bg-gray-200 rounded animate-pulse" />
                    <div className="h-6 w-10 bg-gray-200 rounded animate-pulse" />
                    <div className="h-6 w-10 bg-gray-200 rounded animate-pulse" />
                </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-32 h-fit">
            <div className="bg-gray-950 text-white p-10 rounded-3xl shadow-2xl relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-600/20 rounded-full blur-3xl" />
              <div className="absolute top-1/2 -left-12 w-24 h-24 bg-blue-600/10 rounded-full blur-2xl" />

              <h2 className="text-xl font-bold tracking-[0.2em] uppercase mb-10 border-b border-white/10 pb-6">Récapitulatif</h2>
              
              <div className="space-y-8 mb-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center group">
                    <div className="flex items-center space-x-5">
                      <div className="w-16 h-20 bg-white/5 rounded-xl overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold uppercase tracking-tight mb-1">{item.name}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Quantité : {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-bold">{(item.price * item.quantity).toLocaleString()} Ar</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-10 border-t border-white/10">
                <div className="flex justify-between items-center text-gray-400">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Sous-total</span>
                   <span className="font-mono text-white">{total.toLocaleString()} Ar</span>
                </div>
                <div className="flex justify-between items-center text-gray-400">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Frais de port</span>
                  <span className="font-mono text-white">{shipping.toLocaleString()} Ar</span>
                </div>
                <div className="flex justify-between items-center pt-8 mt-4 border-t border-white/20">
                  <span className="text-sm font-bold uppercase tracking-[0.3em]">Total</span>
                  <span className="text-2xl font-mono font-bold text-blue-500">{grandTotal.toLocaleString()} Ar</span>
                </div>
              </div>

              <div className="mt-10 p-4 rounded-2xl bg-white/5 border border-white/10">
                  <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                      L'expédition se fera sous 24h ouvrées par colis express dès réception de votre paiement.
                  </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
