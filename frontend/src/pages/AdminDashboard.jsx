import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, Printer, Menu as MenuIcon } from 'lucide-react';
import { AdminDrawer } from '../components/SideDrawer';
import AdminMenuManager from '../components/AdminMenuManager';
import AdminAnalyticsPanel from '../components/AdminAnalyticsPanel';
import AdminHistoryPanel from '../components/AdminHistoryPanel';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders]                 = useState([]);
  const [loading, setLoading]               = useState(true);
  const [adminSection, setAdminSection]     = useState('Orders');
  const [drawerOpen, setDrawerOpen]         = useState(false);
  const [printingId, setPrintingId]         = useState(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState(null);

  const fetchOrders = async (bg = false) => {
    try {
      if (!bg && orders.length === 0) setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setOrders(data);
      if (!bg) setLoading(false);
    } catch (e) {
      console.error(e);
      if (!bg) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const t = setInterval(() => fetchOrders(true), 5000);
    return () => clearInterval(t);
  }, [user.token]);

  const handlePrintAndClear = (orderId) => {
    setPrintingId(orderId);
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        axios.put(`http://localhost:5000/api/orders/${orderId}/status`,
          { orderStatus: 'Delivered' },
          { headers: { Authorization: `Bearer ${user.token}` } }
        ).then(() => { setPrintingId(null); fetchOrders(true); })
         .catch(() => setPrintingId(null));
      }, 500);
    }, 150);
  };

  // ── Derived data ──────────────────────────────────────────────────────────
  const todayStr  = new Date().toDateString();
  const liveOrders = orders.filter(o => o.orderStatus === 'Preparing' && o.paymentStatus === 'Paid');
  const liveCount  = liveOrders.length;

  // Department counts for today (paid)
  const dailyDeptCounts = orders
    .filter(o => new Date(o.createdAt).toDateString() === todayStr && o.paymentStatus === 'Paid')
    .reduce((acc, o) => {
      const d = o.userId?.department || 'Unknown';
      acc[d] = (acc[d] || 0) + 1;
      return acc;
    }, {});

  // ── Item counts across ALL live orders ────────────────────────────────────
  const liveItemCounts = liveOrders.reduce((acc, order) => {
    (order.items || []).forEach(item => {
      const name = item.menuItem?.name || 'Unknown';
      acc[name] = (acc[name] || 0) + (item.quantity || 1);
    });
    return acc;
  }, {});
  const liveItemEntries = Object.entries(liveItemCounts).sort((a, b) => b[1] - a[1]);

  const todaysDeptOrders = selectedDeptFilter
    ? orders.filter(o =>
        new Date(o.createdAt).toDateString() === todayStr &&
        o.paymentStatus === 'Paid' &&
        (o.userId?.department || 'Unknown') === selectedDeptFilter
      )
    : [];

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--bk-bg)' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-yellow-200 border-t-yellow-500 rounded-full animate-spin" />
        <p className="font-bold text-sm" style={{ color: 'var(--bk-text2)' }}>Loading Admin Panel…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col print:bg-white" style={{ backgroundColor: 'var(--bk-bg)' }}>

      {/* ── Side Drawer ─────────────────────────────────────────────── */}
      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={user}
        logout={logout}
        activeSection={adminSection}
        setSection={setAdminSection}
      />

      {/* ── Header ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 print:hidden border-b"
        style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">

          {/* Hamburger with live badge */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-xl flex-shrink-0 relative"
            style={{ color: 'var(--bk-text2)' }}
          >
            <MenuIcon className="w-5 h-5" />
            {liveCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </button>

          {/* Logo + section name */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
              style={{ backgroundColor: 'var(--bk-yellow)' }}>🍽️</div>
            <div>
              <p className="font-black text-sm leading-tight" style={{ color: 'var(--bk-text)' }}>
                Canteen Admin
              </p>
              <p className="text-[10px] font-medium" style={{ color: 'var(--bk-text3)' }}>
                {adminSection}
                {liveCount > 0 && adminSection !== 'Orders' && (
                  <span className="ml-1.5 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                    {liveCount} live
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Section pills */}
          <div className="flex gap-1.5 ml-auto overflow-x-auto scrollbar-hide">
            {['Orders', 'History', 'Menu', 'Analytics'].map(s => (
              <button
                key={s}
                onClick={() => setAdminSection(s)}
                className="relative px-3 py-1.5 rounded-xl font-black text-xs whitespace-nowrap flex-shrink-0 transition-all"
                style={{
                  backgroundColor: adminSection === s ? 'var(--bk-yellow)' : 'var(--bk-surface2)',
                  color:           adminSection === s ? '#1C1C1C'           : 'var(--bk-text2)',
                }}
              >
                {s}
                {s === 'Orders' && liveCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {liveCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── Main content ────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto py-5 px-4 sm:px-6 w-full print:p-0 print:m-0 print:max-w-none">

        {adminSection === 'Menu'      && <AdminMenuManager />}
        {adminSection === 'Analytics' && <AdminAnalyticsPanel />}
        {adminSection === 'History'   && <AdminHistoryPanel />}

        {adminSection === 'Orders' && (
          <div className="animate-fade-in print:animate-none space-y-5">

            {/* ── Top summary bar ────────────────────────────────────── */}
            <div className="print:hidden space-y-3">

              {/* Title row */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black" style={{ color: 'var(--bk-text)' }}>
                    Live Orders
                    {liveCount > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-full">
                        {liveCount}
                      </span>
                    )}
                  </h2>
                  <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--bk-text3)' }}>
                    Auto-refreshes every 5 seconds
                  </p>
                </div>
              </div>

              {/* ── Item count summary ─────────────────────────────────── */}
              {liveItemEntries.length > 0 && (
                <div className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
                  <p className="text-[10px] font-black uppercase tracking-widest mb-3"
                    style={{ color: 'var(--bk-text3)' }}>
                    Items to prepare right now
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {liveItemEntries.map(([name, qty]) => (
                      <div
                        key={name}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl border"
                        style={{ backgroundColor: 'var(--bk-surface2)', borderColor: 'var(--bk-border)' }}
                      >
                        <span className="text-sm font-bold" style={{ color: 'var(--bk-text)' }}>{name}</span>
                        <span
                          className="text-xs font-black px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: '#0C831F' }}
                        >
                          ×{qty}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Department count pills ─────────────────────────────── */}
              {Object.keys(dailyDeptCounts).length > 0 && (
                <div className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
                  <p className="text-[10px] font-black uppercase tracking-widest mb-3"
                    style={{ color: 'var(--bk-text3)' }}>
                    Today's orders by department
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(dailyDeptCounts).map(([dept, count]) => (
                      <button
                        key={dept}
                        onClick={() => setSelectedDeptFilter(dept)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-all active:scale-95"
                        style={{ backgroundColor: 'var(--bk-surface2)', borderColor: 'var(--bk-border)' }}
                      >
                        <span className="text-sm font-bold" style={{ color: 'var(--bk-text)' }}>{dept}</span>
                        <span className="text-xs font-black px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--bk-yellow)', color: '#1C1C1C' }}>
                          {count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Order slips grid ───────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-1 print:gap-0 print:block">
              {liveOrders
                .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                .map(order => {
                  if (printingId && printingId !== order.orderId) return null;
                  return (
                    <div key={order._id}
                      className="rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition print:shadow-none print:border-none print:rounded-none print:mb-0"
                      style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}
                    >
                      {/* Black header strip */}
                      <div className="bg-black px-4 py-3 flex items-center justify-between">
                        <div>
                          <p className="text-white font-black text-xs tracking-[0.2em] uppercase">SmartCanteen</p>
                          <p className="text-gray-400 text-[10px]">Campus Dining</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[#F8CB46] font-black text-xs font-mono tracking-widest">{order.orderId}</p>
                          <p className="text-gray-400 text-[10px]">
                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>

                      {/* Pickup slip label */}
                      <div className="px-4 py-2.5 border-b border-dashed"
                        style={{ borderColor: 'var(--bk-border)' }}>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--bk-text3)' }}>Pickup Slip</span>
                          <span className="text-[10px] font-black" style={{ color: 'var(--bk-text3)' }}>
                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                          </span>
                        </div>
                      </div>

                      {/* Customer info */}
                      <div className="px-4 py-3 space-y-1.5 border-b border-dashed" style={{ borderColor: 'var(--bk-border)' }}>
                        {order.userId?.role === 'staff' ? (<>
                          <SlipRow label="Name" value={
                            <span className="flex items-center gap-1.5">
                              <span className="font-black text-sm" style={{ color: 'var(--bk-text)' }}>{order.userId?.name}</span>
                              {order.userId?.isDeleted && <span className="bg-red-100 text-red-600 text-[9px] font-black px-1.5 py-0.5 rounded-full">DELETED</span>}
                            </span>
                          } />
                          <SlipRow label="ID"   value={<span className="font-mono text-xs" style={{ color: 'var(--bk-text2)' }}>{order.userId?.id}</span>} />
                          <SlipRow label="Dept" value={<span className="text-xs font-bold" style={{ color: 'var(--bk-text2)' }}>{order.userId?.department} · {order.userId?.designation}</span>} />
                        </>) : (<>
                          <SlipRow label="Name" value={
                            <span className="flex items-center gap-1.5">
                              <span className="font-black text-sm" style={{ color: 'var(--bk-text)' }}>{order.userId?.name}</span>
                              {order.userId?.isDeleted && <span className="bg-red-100 text-red-600 text-[9px] font-black px-1.5 py-0.5 rounded-full">DELETED</span>}
                            </span>
                          } />
                          <SlipRow label="ID"   value={<span className="font-mono text-xs" style={{ color: 'var(--bk-text2)' }}>{order.userId?.id}</span>} />
                          <SlipRow label="Dept" value={<span className="text-xs font-bold" style={{ color: 'var(--bk-text2)' }}>{order.userId?.department} · Yr {order.userId?.year} · {order.userId?.section}</span>} />
                        </>)}
                        <SlipRow label="Time" value={
                          <span className="text-xs font-bold" style={{ color: 'var(--bk-text2)' }}>
                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        } />
                      </div>

                      {/* Items */}
                      <div className="px-4 py-3">
                        <p className="text-[10px] font-black uppercase tracking-widest mb-2" style={{ color: 'var(--bk-text3)' }}>Items</p>
                        <div className="space-y-1.5 mb-3">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center py-1.5 border-b border-dotted last:border-0"
                              style={{ borderColor: 'var(--bk-border)' }}>
                              <span className="text-sm font-bold" style={{ color: 'var(--bk-text)' }}>
                                {item.menuItem?.name || 'Item'}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-bold" style={{ color: 'var(--bk-text3)' }}>×{item.quantity}</span>
                                <span className="text-sm font-black" style={{ color: 'var(--bk-text)' }}>
                                  ₹{(item.priceAtTime || 0) * item.quantity}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t-2 border-black dark:border-white">
                          <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--bk-text2)' }}>Total Paid</span>
                          <span className="text-xl font-black" style={{ color: 'var(--bk-text)' }}>₹{order.totalAmount}</span>
                        </div>
                      </div>

                      {/* Print button */}
                      <div className="print:hidden px-4 pb-4 pt-1">
                        <p className="text-[10px] text-center mb-2 font-medium" style={{ color: 'var(--bk-text3)' }}>
                          Connect Bluetooth thermal printer before tapping
                        </p>
                        <button
                          onClick={() => handlePrintAndClear(order.orderId)}
                          className="w-full font-black text-base py-3.5 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all text-white"
                          style={{ backgroundColor: '#0C831F' }}
                        >
                          <Printer className="w-5 h-5" /> Print Sticker & Done
                        </button>
                      </div>
                    </div>
                  );
                })}

              {liveCount === 0 && (
                <div className="col-span-full rounded-2xl border-2 border-dashed p-14 flex flex-col items-center text-center print:hidden"
                  style={{ borderColor: 'var(--bk-border)', backgroundColor: 'var(--bk-surface)' }}>
                  <Package className="w-10 h-10 mb-3" style={{ color: 'var(--bk-text3)' }} />
                  <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--bk-text)' }}>Queue is empty!</h3>
                  <p className="text-sm" style={{ color: 'var(--bk-text3)' }}>All caught up. Waiting for the next order…</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Department drill-down modal ──────────────────────────── */}
        {selectedDeptFilter && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-end sm:items-center justify-center p-4 sm:pb-4 pb-0">
            <div className="w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border animate-fade-in"
              style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}>
              <div className="px-5 py-4 flex justify-between items-center border-b flex-shrink-0"
                style={{ backgroundColor: '#1C1C1C', borderColor: '#333' }}>
                <div>
                  <h2 className="text-xl font-black text-white">{selectedDeptFilter}</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Today's orders</p>
                </div>
                <button
                  onClick={() => setSelectedDeptFilter(null)}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl transition text-sm"
                >
                  Close
                </button>
              </div>

              <div className="p-4 overflow-y-auto flex-1 space-y-3">
                {todaysDeptOrders.length === 0 ? (
                  <p className="text-center py-10 font-bold" style={{ color: 'var(--bk-text3)' }}>No orders found.</p>
                ) : (
                  todaysDeptOrders.map(o => (
                    <div key={o._id} className="rounded-xl border p-4 flex flex-col sm:flex-row justify-between sm:items-center"
                      style={{ backgroundColor: 'var(--bk-surface2)', borderColor: 'var(--bk-border)' }}>
                      <div>
                        <p className="font-black text-sm mb-0.5" style={{ color: 'var(--bk-text)' }}>{o.orderId}</p>
                        <p className="text-sm font-bold" style={{ color: 'var(--bk-text2)' }}>
                          {o.userId?.name}
                          <span className="ml-2 text-xs font-mono" style={{ color: 'var(--bk-text3)' }}>{o.userId?.id}</span>
                        </p>
                        <p className={`text-[10px] font-black uppercase tracking-widest mt-1.5 ${o.orderStatus === 'Delivered' ? 'text-green-500' : 'text-blue-500'}`}>
                          {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {o.orderStatus}
                        </p>
                      </div>
                      <div className="mt-3 sm:mt-0 sm:text-right">
                        <p className="font-black text-lg text-green-500 mb-1">₹{o.totalAmount}</p>
                        {o.items.map((i, idx) => (
                          <p key={idx} className="text-xs font-bold" style={{ color: 'var(--bk-text3)' }}>
                            {i.quantity}× {i.menuItem?.name}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// ── Small helper for slip rows ─────────────────────────────────────────────
const SlipRow = ({ label, value }) => (
  <div className="flex justify-between items-center">
    <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--bk-text3)' }}>{label}</span>
    {value}
  </div>
);

export default AdminDashboard;