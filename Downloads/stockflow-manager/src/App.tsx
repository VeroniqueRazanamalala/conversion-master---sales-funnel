import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Receipt, 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  LogOut,
  ChevronRight,
  Menu,
  X,
  PlusCircle,
  History,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, login, logout, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { dbService } from './services/db';
import { Product, Sale, Expense, Purchase } from './types';
import { format } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  Cell
} from 'recharts';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
        : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, trend, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm card-hover">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [p, s, e, pur] = await Promise.all([
        dbService.getProducts(),
        dbService.getSales(),
        dbService.getExpenses(),
        dbService.getPurchases()
      ]);
      setProducts(p as Product[]);
      setSales(s as Sale[]);
      setExpenses(e as Expense[]);
      setPurchases(pur as Purchase[]);
    } catch (err) {
      console.error("Failed to load initial data", err);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-slate-100"
        >
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
            <Package className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">StockFlow</h1>
          <p className="text-slate-500 mb-8">Gérez votre stock, vos ventes et vos dépenses en un seul endroit.</p>
          <button 
            onClick={login}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 group shadow-lg"
          >
            Se connecter avec Google
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    );
  }

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-white border-r border-slate-100 flex flex-col relative z-20"
      >
        <div className="p-6 mb-8 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Package className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            StockFlow
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Tableau de bord" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={Package} 
            label="Inventaire" 
            active={activeTab === 'inventory'} 
            onClick={() => setActiveTab('inventory')} 
          />
          <SidebarItem 
            icon={ShoppingCart} 
            label="Ventes" 
            active={activeTab === 'sales'} 
            onClick={() => setActiveTab('sales')} 
          />
          <SidebarItem 
            icon={ArrowUpCircle} 
            label="Achats" 
            active={activeTab === 'purchases'} 
            onClick={() => setActiveTab('purchases')} 
          />
          <SidebarItem 
            icon={Receipt} 
            label="Dépenses" 
            active={activeTab === 'expenses'} 
            onClick={() => setActiveTab('expenses')} 
          />
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-50 rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <img src={user.photoURL || ''} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="Avatar" />
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate tracking-tight ">{user.displayName}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 text-red-600 font-semibold hover:bg-red-50 rounded-lg transition-colors text-sm"
            >
              <LogOut size={16} />
              Déconnexion
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-y-auto">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-bottom border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {activeTab === 'dashboard' ? 'Tableau de bord' : activeTab}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="bg-slate-100 border-none rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 w-64 outline-none transition-all"
              />
            </div>
            <button className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100">
              <Plus size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 pb-12 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <DashboardView 
                key="dashboard"
                products={products} 
                sales={sales} 
                expenses={expenses}
              />
            )}
            {activeTab === 'inventory' && (
              <InventoryView 
                key="inventory"
                products={products} 
                onRefresh={loadData}
              />
            )}
            {activeTab === 'sales' && (
              <SalesView 
                key="sales"
                sales={sales} 
                products={products}
                onRefresh={loadData}
              />
            )}
             {activeTab === 'purchases' && (
              <PurchasesView 
                key="purchases"
                purchases={purchases} 
                products={products}
                onRefresh={loadData}
              />
            )}
            {activeTab === 'expenses' && (
              <ExpensesView 
                key="expenses"
                expenses={expenses} 
                onRefresh={loadData}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- Views ---

function DashboardView({ products, sales, expenses }: { products: Product[], sales: Sale[], expenses: Expense[] }) {
  const totalSales = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalStockItems = products.reduce((acc, curr) => acc + curr.stockQuantity, 0);
  const totalStockValue = products.reduce((acc, curr) => acc + (curr.stockQuantity * curr.costPrice), 0);
  const lowStock = products.filter(p => p.stockQuantity <= p.minStockLevel).length;
  
  const chartData = [
    { name: 'Ventes', value: totalSales, color: '#2563eb' },
    { name: 'Dépenses', value: totalExpenses, color: '#f43f5e' },
  ];

  const recentTransactions = [...sales.map(s => ({ ...s, type: 'Vente' })), ...expenses.map(e => ({ ...e, type: 'Dépense', totalAmount: e.amount }))]
    .sort((a, b) => (b.date?.seconds || 0) - (a.date?.seconds || 0))
    .slice(0, 5);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Chiffre d'Affaires" 
          value={`${totalSales.toLocaleString()} Ar`} 
          color="bg-blue-600"
          icon={TrendingUp}
        />
        <StatCard 
          title="Valeur du Stock" 
          value={`${totalStockValue.toLocaleString()} Ar`} 
          color="bg-indigo-500"
          icon={Package}
        />
        <StatCard 
          title="Profit Net" 
          value={`${(totalSales - totalExpenses).toLocaleString()} Ar`} 
          color="bg-emerald-500"
          icon={Wallet}
        />
        <StatCard 
          title="Articles en Stock" 
          value={totalStockItems} 
          color="bg-slate-700"
          icon={ShoppingCart}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-amber-500 p-3 rounded-xl text-white">
                <AlertCircle size={24} />
              </div>
              <div>
                <p className="text-amber-800 font-bold text-lg">{lowStock} Produits en rupture</p>
                <p className="text-amber-600 text-sm italic">Pensez à renouveler votre stock bientôt.</p>
              </div>
            </div>
            <button onClick={() => {}} className="bg-white text-amber-600 px-4 py-2 rounded-lg font-bold text-sm border border-amber-200">Voir tout</button>
         </div>
         <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-500 p-3 rounded-xl text-white">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-emerald-800 font-bold text-lg">Ratio Ventes/Achats</p>
                <p className="text-emerald-600 text-sm italic">Vos ventes couvrent {(totalSales / (totalExpenses || 1)).toFixed(1)}x vos frais.</p>
              </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales vs Expenses Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-slate-800">Aperçu de la Performance</h3>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <RechartsTooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <h3 className="text-lg font-bold mb-6 text-slate-800">Transactions Récentes</h3>
          <div className="space-y-4">
            {recentTransactions.map((tx: any, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className="flex gap-3 items-center min-w-0">
                  <div className={`p-2 rounded-lg ${tx.type === 'Vente' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'} shrink-0`}>
                    {tx.type === 'Vente' ? <ShoppingCart size={18} /> : <Receipt size={18} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{tx.type === 'Vente' ? `Commande #${tx.id.slice(0, 4)}` : tx.category}</p>
                    <p className="text-xs text-slate-500">{tx.date ? format(tx.date.toDate(), 'dd MMM, HH:mm') : 'À l\'instant'}</p>
                  </div>
                </div>
                <p className={`text-sm font-bold ${tx.type === 'Vente' ? 'text-blue-600' : 'text-rose-600'} shrink-0 ml-2`}>
                  {tx.type === 'Vente' ? '+' : '-'}{tx.totalAmount.toLocaleString()}
                </p>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <div className="text-center py-8">
                <History className="mx-auto text-slate-300 mb-2" size={40} />
                <p className="text-slate-500 text-sm">Aucune activité récente</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InventoryView({ products, onRefresh }: { products: Product[], onRefresh: () => void }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', category: '', unitPrice: '', costPrice: '', stockQuantity: '', minStockLevel: '' });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbService.addProduct({
        ...formData,
        unitPrice: Number(formData.unitPrice),
        costPrice: Number(formData.costPrice),
        stockQuantity: Number(formData.stockQuantity),
        minStockLevel: Number(formData.minStockLevel || 5)
      });
      setShowAddModal(false);
      setFormData({ name: '', category: '', unitPrice: '', costPrice: '', stockQuantity: '', minStockLevel: '' });
      onRefresh();
    } catch (err) {
      alert("Erreur lors de l'ajout du produit");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Supprimer ce produit ?")) {
      await dbService.deleteProduct(id);
      onRefresh();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Catalogue de Produits</h1>
          <p className="text-slate-500">Gérez vos articles et niveaux de stock.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
        >
          <PlusCircle size={20} />
          Nouveau Produit
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Produit</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Catégorie</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">P. Unit.</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                         {product.name[0].toUpperCase()}
                      </div>
                      <p className="font-bold text-slate-900">{product.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{product.category || 'N/A'}</td>
                  <td className="px-6 py-4 font-mono font-medium text-slate-900">{product.unitPrice.toLocaleString()} Ar</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                         product.stockQuantity <= product.minStockLevel ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                       }`}>
                         {product.stockQuantity}
                       </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    Aucun produit trouvé. Ajoutez-en un pour commencer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Simplistic for brief code */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bold mb-6">Ajouter un Produit</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Nom du produit</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Prix de Vente</label>
                  <input required type="number" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Coût d'Achat</label>
                  <input required type="number" value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Stock Initial</label>
                  <input required type="number" value={formData.stockQuantity} onChange={e => setFormData({...formData, stockQuantity: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Seuil Alerte</label>
                  <input type="number" value={formData.minStockLevel} onChange={e => setFormData({...formData, minStockLevel: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Annuler</button>
                <button type="submit" className="flex-1 py-3 font-bold bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Sauvegarder</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function SalesView({ sales, products, onRefresh }: { sales: Sale[], products: Product[], onRefresh: () => void }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('1');

  const handleSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    const total = product.unitPrice * Number(quantity);
    
    try {
      await dbService.addSale({
        items: [{ productId: product.id, productName: product.name, quantity: Number(quantity), price: product.unitPrice }],
        totalAmount: total,
        paymentMethod: 'Cash'
      });
      // Update stock
      await dbService.updateProduct(product.id, { stockQuantity: product.stockQuantity - Number(quantity) });
      
      setShowAddModal(false);
      onRefresh();
    } catch (err) {
      alert("Erreur lors de la vente");
    }
  };

  return (
     <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
       <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ventes & Transactions</h1>
          <p className="text-slate-500">Historique des commandes et nouvelles ventes.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
        >
          <ShoppingCart size={20} />
          Nouvelle Vente
        </button>
      </div>

       <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Montant</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Paiement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {sale.date ? format(sale.date.toDate(), 'dd/MM/yyyy HH:mm') : 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{sale.items[0]?.productName || 'Produit'}</p>
                    <p className="text-xs text-slate-500">Qté: {sale.items[0]?.quantity}</p>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-blue-600">{sale.totalAmount.toLocaleString()} Ar</td>
                  <td className="px-6 py-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">{sale.paymentMethod}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
         <motion.div 
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl"
         >
           <h3 className="text-2xl font-bold mb-6">Enregistrer une Vente</h3>
           <form onSubmit={handleSale} className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Choisir un produit</label>
               <select 
                 required 
                 value={selectedProduct} 
                 onChange={e => setSelectedProduct(e.target.value)}
                 className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
               >
                 <option value="">Sélectionner...</option>
                 {products.map(p => (
                   <option key={p.id} value={p.id}>{p.name} ({p.stockQuantity} dispos)</option>
                 ))}
               </select>
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Quantité</label>
               <input 
                 required 
                 type="number" 
                 min="1"
                 value={quantity} 
                 onChange={e => setQuantity(e.target.value)} 
                 className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" 
               />
             </div>
             <div className="flex gap-4 pt-4">
               <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Annuler</button>
               <button type="submit" className="flex-1 py-3 font-bold bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Vendre</button>
             </div>
           </form>
         </motion.div>
       </div>
      )}
    </motion.div>
  );
}

function PurchasesView({ purchases, products, onRefresh }: { purchases: Purchase[], products: Product[], onRefresh: () => void }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState('');

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    try {
      await dbService.addPurchase({
        productId: product.id,
        productName: product.name,
        quantity: Number(quantity),
        cost: Number(cost),
        supplier: 'Général'
      });
      // Increment stock
      await dbService.updateProduct(product.id, { stockQuantity: product.stockQuantity + Number(quantity) });
      
      setShowAddModal(false);
      onRefresh();
    } catch (err) {
      alert("Erreur lors de l'achat");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
       <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Approvisionnement</h1>
          <p className="text-slate-500">Gérez vos achats de marchandises.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
        >
          <ArrowUpCircle size={20} />
          Nouvel Achat
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Qté</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Coût</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {purchases.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-600 font-mono">
                    {purchase.date ? format(purchase.date.toDate(), 'dd/MM/yyyy') : 'N/A'}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">{purchase.productName}</td>
                  <td className="px-6 py-4 text-slate-600">{purchase.quantity}</td>
                  <td className="px-6 py-4 font-mono font-bold text-rose-600">{purchase.cost.toLocaleString()} Ar</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

       {showAddModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
         <motion.div 
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl"
         >
           <h3 className="text-2xl font-bold mb-6">Enregistrer un Achat</h3>
           <form onSubmit={handlePurchase} className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Produit</label>
               <select required value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
                 <option value="">Sélectionner...</option>
                 {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
               </select>
             </div>
             <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Quantité</label>
                <input required type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Coût Total</label>
                <input required type="number" value={cost} onChange={e => setCost(e.target.value)} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
             </div>
             <div className="flex gap-4 pt-4">
               <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Annuler</button>
               <button type="submit" className="flex-1 py-3 font-bold bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors">Ajouter</button>
             </div>
           </form>
         </motion.div>
       </div>
      )}
    </motion.div>
  );
}

function ExpensesView({ expenses, onRefresh }: { expenses: Expense[], onRefresh: () => void }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ category: '', amount: '', description: '' });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbService.addExpense({
        ...formData,
        amount: Number(formData.amount)
      });
      setShowAddModal(false);
      setFormData({ category: '', amount: '', description: '' });
      onRefresh();
    } catch (err) {
      alert("Erreur lors de l'ajout de la dépense");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
       <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dépenses Opérationnelles</h1>
          <p className="text-slate-500">Suivez vos coûts de fonctionnement quotidiennes.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-rose-600 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all"
        >
          <Plus size={20} />
          Nouvelle Dépense
        </button>
      </div>

       <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50">
            <tr className="border-bottom border-slate-100">
               <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Date</th>
               <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Catégorie</th>
               <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Détails</th>
               <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Montant</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {expenses.map(exp => (
              <tr key={exp.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-500">{exp.date ? format(exp.date.toDate(), 'dd/MM/yyyy') : 'N/A'}</td>
                <td className="px-6 py-4"><span className="bg-rose-50 text-rose-600 px-2 py-1 rounded-lg text-xs font-bold">{exp.category}</span></td>
                <td className="px-6 py-4 text-sm text-slate-700">{exp.description}</td>
                <td className="px-6 py-4 font-mono font-bold text-rose-600">{exp.amount.toLocaleString()} Ar</td>
              </tr>
            ))}
          </tbody>
        </table>
       </div>

       {showAddModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
         <motion.div 
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl"
         >
           <h3 className="text-2xl font-bold mb-6">Ajouter une Dépense</h3>
           <form onSubmit={handleAdd} className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Catégorie</label>
               <input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="ex: Loyer, Electricité..." className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500" />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Montant</label>
               <input required type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500" />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-1">Description (Optionnel)</label>
               <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500 min-h-[100px]" />
             </div>
             <div className="flex gap-4 pt-4">
               <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Annuler</button>
               <button type="submit" className="flex-1 py-3 font-bold bg-rose-600 text-white rounded-xl shadow-lg shadow-rose-100 hover:bg-rose-700 transition-colors">Enregistrer</button>
             </div>
           </form>
         </motion.div>
       </div>
      )}
    </motion.div>
  );
}
