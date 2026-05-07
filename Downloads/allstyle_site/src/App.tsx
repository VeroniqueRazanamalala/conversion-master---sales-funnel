/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import HomePage from './pages/HomePage';
import CheckoutPage from './pages/CheckoutPage';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Navbar onOpenCart={() => setIsCartOpen(true)} />
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>

        <footer className="bg-white py-12 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="text-2xl font-bold tracking-tighter text-gray-900 italic">
                AllStyle<span className="text-blue-600">.</span>
              </div>
              <div className="flex space-x-8 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                <a href="#" className="hover:text-gray-900 transition-colors">Instagram</a>
                <Link to="/admin" className="hover:text-gray-900 transition-colors">Gestion</Link>
                <a href="#" className="hover:text-gray-900 transition-colors">Pinterest</a>
              </div>
              <p className="text-[10px] uppercase font-medium tracking-widest text-gray-400">
                © 2024 AllStyle Global. All Rights Reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

