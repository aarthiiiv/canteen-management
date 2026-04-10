import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import MenuItem from '../components/MenuItem';
import Cart from '../components/Cart';
import { StudentDrawer } from '../components/SideDrawer';
import { Search, ShoppingBag, Menu } from 'lucide-react';

const CATEGORY_ICONS = { 'All':'🍽️','Rice':'🍚','Noodles':'🍜','Biryani':'🍛','Snacks':'🥪','Drinks':'🥤','Juice':'🧃','Meals':'🍱','Desserts':'🍮','Breakfast':'🥞','Bread':'🫓','Curry':'🍲','Coffee':'☕','Tea':'🫖','Salad':'🥗','Pizza':'🍕','Burger':'🍔','Sandwich':'🥙','South Indian':'🫓','General':'🍽️','Beverages':'🥤' };
const getIcon = (cat='') => { const k = Object.keys(CATEGORY_ICONS).find(k => cat.toLowerCase().includes(k.toLowerCase())); return CATEGORY_ICONS[k||'All']; };

const StudentDashboard = () => {
  const { user, logout }      = useContext(AuthContext);
  const { cart, totalAmount } = useContext(CartContext);
  const navigate              = useNavigate();
  const location              = useLocation();

  const [drawerOpen, setDrawerOpen]         = React.useState(false);
  const [restoredBanner, setRestoredBanner] = React.useState(location.state?.accountRestored || false);
  const [menuItems, setMenuItems]           = useState([]);
  const [search, setSearch]                 = useState('');
  const [filter, setFilter]                 = useState('All');

  useEffect(() => {
    const fetch = async () => {
      try { const { data } = await axios.get('http://localhost:5000/api/menu'); setMenuItems(data); }
      catch(e) { console.error(e); }
    };
    fetch();
    const t = setInterval(fetch, 5000);
    return () => clearInterval(t);
  }, []);

  const categories = ['All', ...new Set(menuItems.map(i => i.category))];
  const filtered   = menuItems.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'All' || i.category === filter)
  );
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor:'var(--bk-bg)' }}>

      {/* ── Side Drawer ─────────────────────────────────────────────── */}
      <StudentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        logout={logout}
      />

      {/* ── Header ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b" style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)' }}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">

          {/* Hamburger */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-xl transition flex-shrink-0"
            style={{ color:'var(--bk-text2)' }}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base font-bold" style={{ backgroundColor:'var(--bk-yellow)' }}>🛒</div>
            <span className="font-black text-base" style={{ color:'var(--bk-text)' }}>SmartCanteen</span>
          </div>

          {/* Search bar — expands in middle on larger screens */}
          <div className="flex-1 hidden sm:block max-w-xs">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color:'var(--bk-text3)' }} />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm font-medium outline-none"
                style={{ backgroundColor:'var(--bk-surface2)', borderColor:'var(--bk-border)', color:'var(--bk-text)' }}
              />
            </div>
          </div>

          {/* Cart icon — top right on mobile */}
          {cartCount > 0 && (
            <button
              onClick={() => navigate('/checkout')}
              className="ml-auto relative p-2 rounded-xl"
              style={{ backgroundColor:'#E8F5E9' }}
            >
              <ShoppingBag className="w-5 h-5" style={{ color:'var(--bk-green)' }} />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 flex-1 w-full pb-28 lg:pb-6">

        {/* Restore banner */}
        {restoredBanner && (
          <div className="mb-4 rounded-xl px-4 py-3 flex items-center justify-between" style={{ backgroundColor:'#E8F5E9', border:'1px solid #A5D6A7' }}>
            <div className="flex items-center gap-2">
              <span className="text-lg">🎉</span>
              <p className="text-sm font-bold text-green-800">Welcome back! Your account has been restored.</p>
            </div>
            <button onClick={() => setRestoredBanner(false)} className="text-green-600 font-black text-xl leading-none">×</button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-5">

          {/* ── Menu area ─────────────────────────────────────────── */}
          <div className="flex-1">

            {/* Mobile search */}
            <div className="relative mb-3 sm:hidden">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color:'var(--bk-text3)' }} />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search for dishes..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium outline-none"
                style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)', color:'var(--bk-text)' }}
              />
            </div>

            {/* Category chips */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-4">
              {categories.map(c => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-black whitespace-nowrap flex-shrink-0 transition-all"
                  style={{
                    backgroundColor: filter === c ? 'var(--bk-yellow)' : 'var(--bk-surface)',
                    color:           filter === c ? '#1C1C1C'           : 'var(--bk-text2)',
                    border:          `1px solid ${filter === c ? 'var(--bk-yellow)' : 'var(--bk-border)'}`,
                  }}
                >
                  {getIcon(c)} {c}
                </button>
              ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {filtered.map(item => <MenuItem key={item._id} item={item} />)}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-16 rounded-2xl border mt-2"
                style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)' }}>
                <p className="text-4xl mb-2">🔍</p>
                <p className="font-bold text-sm" style={{ color:'var(--bk-text2)' }}>No items found</p>
              </div>
            )}
          </div>

          {/* Desktop Cart */}
          <div className="hidden lg:block w-80 xl:w-96 sticky top-20 self-start">
            <Cart />
          </div>
        </div>
      </main>

      {/* ── Mobile cart bar ──────────────────────────────────────────── */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-3 border-t"
          style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)' }}>
          <div className="flex items-center justify-between max-w-lg mx-auto">
            <div className="flex items-center gap-3">
              <div className="relative p-2 rounded-xl" style={{ backgroundColor:'#E8F5E9' }}>
                <ShoppingBag className="w-5 h-5" style={{ color:'var(--bk-green)' }} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold" style={{ color:'var(--bk-text3)' }}>TOTAL</p>
                <p className="text-lg font-black" style={{ color:'var(--bk-text)' }}>₹{totalAmount}</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="px-6 py-3 rounded-xl font-black text-white text-sm active:scale-95 transition-all"
              style={{ backgroundColor:'var(--bk-green)' }}
            >
              Checkout →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;