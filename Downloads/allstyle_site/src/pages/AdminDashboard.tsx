import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, deleteDoc, orderBy, Timestamp } from 'firebase/firestore';
import { db, auth, signInWithGoogle } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Product, Order, Expense } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  Package, 
  ShoppingBag, 
  Receipt, 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Save,
  LogIn,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

type Tab = 'overview' | 'stock' | 'orders' | 'expenses';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Form states
  const [showProductForm, setShowProductForm] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({ stock: 0, price: 0, sold: 0 });
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({ amount: 0, category: 'Operationnel' });

  const handleFirestoreError = (error: any, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    if (errInfo.error.includes('permission-denied')) {
        setErrorNotice("Accès refusé : Vous devez être administrateur.");
    }
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      setErrorNotice(null); // Reset error on login state change
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) {
        if (!authLoading) setLoading(false);
        return;
    }

    const qProducts = query(collection(db, 'products'), orderBy('name'));
    const qOrders = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const qExpenses = query(collection(db, 'expenses'), orderBy('date', 'desc'));

    const unsubProducts = onSnapshot(qProducts, (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    }, err => handleFirestoreError(err, OperationType.GET, 'products'));

    const unsubOrders = onSnapshot(qOrders, (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
    }, err => handleFirestoreError(err, OperationType.GET, 'orders'));

    const unsubExpenses = onSnapshot(qExpenses, (snap) => {
      setExpenses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Expense)));
      setLoading(false);
    }, err => handleFirestoreError(err, OperationType.GET, 'expenses'));

    return () => {
      unsubProducts();
      unsubOrders();
      unsubExpenses();
    };
  }, [user, authLoading]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const salesToday = orders
    .filter(o => o.status === 'completed' && o.createdAt?.toDate() >= today)
    .reduce((acc, curr) => acc + curr.total, 0);

  const expensesToday = expenses
    .filter(e => e.date?.toDate() >= today)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalSales = orders
    .filter(o => o.status === 'completed')
    .reduce((acc, curr) => acc + curr.total, 0);

  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalSales - totalExpenses;

  const lowStockProducts = products.filter(p => p.stock < 5);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'products'), {
        ...newProduct,
        updatedAt: Timestamp.now()
      });
      setShowProductForm(false);
      setNewProduct({ stock: 0, price: 0, sold: 0 });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'expenses'), {
        ...newExpense,
        date: Timestamp.now()
      });
      setShowExpenseForm(false);
      setNewExpense({ amount: 0, category: 'Operationnel' });
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
    } catch (err) {
      console.error(err);
    }
  };

  const updateStock = async (id: string, newStock: number) => {
    try {
      await updateDoc(doc(db, 'products', id), { 
          stock: newStock,
          updatedAt: Timestamp.now()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteExpense = async (id: string) => {
    try {
        await deleteDoc(doc(db, 'expenses', id));
    } catch (err) {
        console.error(err);
    }
  };

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-[40px] shadow-xl border border-gray-100 max-w-md w-full text-center"
      >
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <ShieldCheck size={32} />
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">Espace Gestion</h2>
        <p className="text-gray-500 mb-8 text-sm uppercase tracking-widest font-medium">Connectez-vous pour gérer votre boutique</p>
        <button 
          onClick={signInWithGoogle}
          className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold uppercase text-xs flex items-center justify-center space-x-3 hover:bg-gray-800 transition-colors"
        >
          <LogIn size={18} />
          <span>Connexion avec Google</span>
        </button>
      </motion.div>
    </div>
  );

  if (errorNotice) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
       <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-[40px] shadow-xl border border-gray-100 max-w-md w-full text-center"
      >
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">Accès Limité</h2>
        <p className="text-gray-500 mb-8 text-sm uppercase tracking-widest font-medium">{errorNotice}</p>
        <div className="space-y-4">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Connecté en tant que :<br/>{user.email}</p>
            <button 
                onClick={() => auth.signOut()}
                className="w-full bg-rose-500 text-white py-4 rounded-2xl font-bold uppercase text-xs flex items-center justify-center space-x-3 hover:bg-rose-600 transition-colors"
                >
                <LogOut size={18} />
                <span>Se déconnecter</span>
            </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight uppercase text-gray-900 mb-2">Tableau de Bord</h1>
            <p className="text-gray-500 text-sm font-medium uppercase tracking-widest flex items-center">
              Gestion AllStyle <span className="mx-2">•</span> {new Date().toLocaleDateString('fr-FR')}
            </p>
          </div>
          
          <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
            {[
              { id: 'overview', icon: <BarChart3 size={18} />, label: 'Vue d\'ensemble' },
              { id: 'stock', icon: <Package size={18} />, label: 'Stock' },
              { id: 'orders', icon: <ShoppingBag size={18} />, label: 'Commandes' },
              { id: 'expenses', icon: <Receipt size={18} />, label: 'Dépenses' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                  activeTab === tab.id ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Ventes Aujourd\'hui', value: `${salesToday.toLocaleString()} Ar`, icon: <TrendingUp className="text-emerald-500" />, sub: `Cumul: ${totalSales.toLocaleString()} Ar` },
                  { label: 'Dépenses Jour', value: `${expensesToday.toLocaleString()} Ar`, icon: <TrendingDown className="text-rose-500" />, sub: `Cumul: ${totalExpenses.toLocaleString()} Ar` },
                  { label: 'Profit Net', value: `${netProfit.toLocaleString()} Ar`, icon: <DollarSign className={`${netProfit >= 0 ? 'text-blue-500' : 'text-rose-500'}`} />, sub: 'Calcul Automatique' },
                  { label: 'Alerte Stock', value: lowStockProducts.length, icon: <AlertCircle className="text-amber-500" />, sub: 'Articles en baisse' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-gray-50 rounded-2xl">
                        {stat.icon}
                      </div>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold font-mono tracking-tight text-gray-900">{stat.value}</h3>
                    <p className="text-[10px] text-gray-400 mt-2 flex items-center">
                       {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest mb-8">Performance Financière</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'Ventes', value: totalSales, fill: '#3b82f6' },
                                { name: 'Dépenses', value: totalExpenses, fill: '#f43f5e' },
                                { name: 'Profit', value: netProfit, fill: '#10b981' }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <YAxis axisLine={false} tickLine={false} hide />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                 </div>

                 <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest mb-8">Alertes Stock Critique</h3>
                    <div className="space-y-4">
                       {lowStockProducts.length > 0 ? (
                           lowStockProducts.map(p => (
                               <div key={p.id} className="flex items-center justify-between p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                   <div className="flex items-center space-x-3">
                                       <img src={p.image} className="w-10 h-10 rounded-lg object-cover" />
                                       <div>
                                           <p className="text-sm font-bold uppercase tracking-tight">{p.name}</p>
                                           <p className="text-[10px] text-amber-600 font-bold uppercase">Reste : {p.stock || 0}</p>
                                       </div>
                                   </div>
                               </div>
                           ))
                       ) : (
                           <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                               <CheckCircle size={48} className="mb-4 text-emerald-500" />
                               <p className="text-sm uppercase font-bold tracking-widest">Tout est en stock</p>
                           </div>
                       )}
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'stock' && (
            <motion.div
              key="stock"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold tracking-tight uppercase">Gestion du Stock</h2>
                <button 
                   onClick={() => setShowProductForm(true)}
                   className="bg-gray-900 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2"
                >
                  <Plus size={14} />
                  <span>Nouveau Produit</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-gray-400 font-bold">Produit</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-gray-400 font-bold">Catégorie</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-gray-400 font-bold">Prix</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-gray-400 font-bold">Stock</th>
                      <th className="pb-4 text-[10px] uppercase tracking-widest text-gray-400 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.map((product) => (
                      <tr key={product.id} className="group">
                        <td className="py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-12 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={product.image} className="w-full h-full object-cover" />
                            </div>
                            <span className="text-sm font-bold uppercase tracking-tight">{product.name}</span>
                          </div>
                        </td>
                        <td className="py-4 text-xs text-gray-500 uppercase">{product.category}</td>
                        <td className="py-4 font-mono text-sm font-bold">{(product.price || 0).toLocaleString()} Ar</td>
                        <td className="py-4">
                           <div className="flex items-center space-x-2">
                             <button 
                               onClick={() => updateStock(product.id, Math.max(0, (product.stock || 0) - 1))}
                               className="w-6 h-6 border rounded hover:bg-gray-100 transition-colors"
                             >
                               -
                             </button>
                             <span className={`inline-block px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                               (product.stock || 0) <= 0 ? 'bg-rose-100 text-rose-500' : 
                               (product.stock || 0) < 5 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                             }`}>
                               {product.stock || 0}
                             </span>
                             <button 
                               onClick={() => updateStock(product.id, (product.stock || 0) + 1)}
                               className="w-6 h-6 border rounded hover:bg-gray-100 transition-colors"
                             >
                               +
                             </button>
                           </div>
                        </td>
                        <td className="py-4 text-right">
                          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Edit size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
            >
              <h2 className="text-xl font-bold tracking-tight uppercase mb-8">Commandes Clients</h2>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="py-12 text-center text-gray-400">Aucune commande pour le moment.</div>
                ) : (
                  orders.map((order) => (
                    <div key={order.id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div className="flex-1">
                         <div className="flex items-center space-x-3 mb-2">
                             <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">ID: #{order.id?.slice(-6)}</span>
                             <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest ${
                               order.status === 'completed' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                             }`}>
                                {order.status}
                             </span>
                         </div>
                         <p className="text-sm font-bold uppercase tracking-tight mb-1">{order.customerEmail || 'Client Invité'}</p>
                         <p className="text-xs text-gray-500">{order.items.length} articles • {order.paymentMethod}</p>
                      </div>
                      
                      <div className="text-right">
                         <p className="text-xl font-mono font-bold mb-2">{order.total.toLocaleString()} Ar</p>
                         <div className="flex space-x-2">
                            {order.status !== 'completed' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id!, 'completed')}
                                className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                              >
                                <CheckCircle size={16} />
                              </button>
                            )}
                            <button className="p-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-rose-500 hover:text-white transition-colors">
                              <XCircle size={16} />
                            </button>
                         </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'expenses' && (
            <motion.div
              key="expenses"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold tracking-tight uppercase">Journal des Dépenses</h2>
                <button 
                  onClick={() => setShowExpenseForm(true)}
                  className="bg-rose-500 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2 shadow-lg shadow-rose-200"
                >
                  <Plus size={14} />
                  <span>Nouvelle Dépense</span>
                </button>
              </div>

              <div className="space-y-4">
                {expenses.map((expense) => (
                  <div key={expense.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center group">
                    <div className="flex-1">
                      <h4 className="text-sm font-bold uppercase tracking-tight">{expense.description}</h4>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{expense.category}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <p className="text-lg font-mono font-bold text-rose-500">-{expense.amount.toLocaleString()} Ar</p>
                        <button 
                            onClick={() => deleteExpense(expense.id!)}
                            className="p-2 text-gray-300 hover:text-rose-500 transition-colors"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Forms Modals */}
      <AnimatePresence>
        {showProductForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               onClick={() => setShowProductForm(false)}
               className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }}
               className="relative bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl"
             >
               <h2 className="text-xl font-bold uppercase mb-6">Ajouter Produit</h2>
               <form onSubmit={handleAddProduct} className="space-y-4">
                  <input 
                    placeholder="Nom du produit" 
                    className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm"
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  />
                  <input 
                    placeholder="Prix de vente (Ar)" 
                    type="number"
                    className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm font-mono"
                    onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})}
                  />
                  <input 
                    placeholder="Stock Initial" 
                    type="number"
                    className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm font-mono"
                    onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                  />
                  <button type="submit" className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold uppercase text-xs">Enregistrer</button>
               </form>
             </motion.div>
          </div>
        )}

        {showExpenseForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               onClick={() => setShowExpenseForm(false)}
               className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }}
               className="relative bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl"
             >
               <h2 className="text-xl font-bold uppercase mb-6">Ajouter Dépense</h2>
               <form onSubmit={handleAddExpense} className="space-y-4">
                  <input 
                    placeholder="Description" 
                    className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm"
                    onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                  />
                  <input 
                    placeholder="Montant (Ar)" 
                    type="number"
                    className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm font-mono"
                    onChange={e => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                  />
                  <select 
                     className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl text-sm"
                     onChange={e => setNewExpense({...newExpense, category: e.target.value})}
                  >
                    <option>Loyer</option>
                    <option>Électricité</option>
                    <option>Stock</option>
                    <option>Salaire</option>
                    <option>Marketing</option>
                    <option>Autre</option>
                  </select>
                  <button type="submit" className="w-full bg-rose-500 text-white py-4 rounded-xl font-bold uppercase text-xs shadow-lg shadow-rose-200">Enregistrer Dépense</button>
               </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
