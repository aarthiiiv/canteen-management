import { useState, useEffect, useContext, useMemo } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Sector,
} from 'recharts';
import { TrendingUp, DollarSign, ShoppingBag, Calendar, X } from 'lucide-react';

const PIE_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#06b6d4', '#f97316', '#84cc16',
  '#ec4899', '#14b8a6',
];

// ── Tooltips ─────────────────────────────────────────────────────────────────
const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-xl">
      <p className="text-gray-400 mb-0.5">{label}</p>
      <p className="text-green-400">₹{payload[0].value.toLocaleString('en-IN')}</p>
      <p className="text-blue-300 mt-0.5 text-[10px]">Tap to see item breakdown</p>
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-xl">
      <p className="text-gray-300">{payload[0].name}</p>
      <p className="text-yellow-400">{payload[0].value} orders</p>
      <p className="text-gray-400">{payload[0].payload.percent}%</p>
    </div>
  );
};

const PieLegend = ({ items }) => (
  <div className="flex flex-wrap gap-2 justify-center mt-4 px-1">
    {items.map((item, i) => (
      <div key={i} className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 px-2 py-1 rounded-full">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
        <span className="text-xs text-gray-600 font-medium">{item.name}</span>
      </div>
    ))}
  </div>
);

// ── Custom clickable bar shape — highlights selected bar ──────────────────────
const ClickableBar = (props) => {
  const { x, y, width, height, fill, selectedName, name } = props;
  const isSelected = selectedName === name;
  return (
    <rect
      x={x} y={y} width={width} height={height}
      fill={fill}
      opacity={selectedName && !isSelected ? 0.35 : 1}
      rx={6} ry={6}
      style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
    />
  );
};

// ════════════════════════════════════════════════════════════════════════════
const AdminAnalyticsPanel = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('daily');

  // Which bar is selected — { name, label } e.g. { name: 'Mon', label: 'Mon' }
  const [selectedBar, setSelectedBar] = useState(null);

  // Reset selected bar when tab changes
  const handleTabChange = (key) => { setActiveTab(key); setSelectedBar(null); };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setOrders(data);
      } catch (e) {
        console.error('Analytics fetch failed', e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user.token]);

  // ── Full data crunching ───────────────────────────────────────────────────
  const analytics = useMemo(() => {
    const today        = new Date(); today.setHours(0, 0, 0, 0);
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstOfYear  = new Date(today.getFullYear(), 0, 1);

    const paid = orders.filter(
      o => o.paymentStatus === 'Paid' || o.orderStatus === 'Delivered'
    );

    let dailyIncome = 0, dailyOrders = 0;
    let monthlyIncome = 0, monthlyOrders = 0;
    let yearlyIncome = 0, yearlyOrders = 0;

    // ── Bar buckets with item maps per bar slot ────────────────────────────
    const dayMap   = {};
    const monthMap = {};
    const yearMap  = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      const key = d.toDateString();
      dayMap[key] = {
        key,
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        income: 0,
        items: {},
      };
    }
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      monthMap[key] = {
        key,
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        income: 0,
        items: {},
      };
    }
    for (let i = 4; i >= 0; i--) {
      const yr = today.getFullYear() - i;
      yearMap[yr] = { key: String(yr), label: String(yr), income: 0, items: {} };
    }

    // Summary item maps (for "current period" default pie)
    const dailyItems   = {};
    const monthlyItems = {};
    const yearlyItems  = {};

    paid.forEach(order => {
      const d   = new Date(order.createdAt);
      const amt = order.totalAmount || 0;

      if (d >= firstOfYear)  { yearlyIncome  += amt; yearlyOrders  += 1; }
      if (d >= firstOfMonth) { monthlyIncome += amt; monthlyOrders += 1; }
      if (d >= today)        { dailyIncome   += amt; dailyOrders   += 1; }

      const dKey = d.toDateString();
      const mKey = `${d.getFullYear()}-${d.getMonth()}`;
      const yKey = d.getFullYear();

      if (dayMap[dKey])   dayMap[dKey].income   += amt;
      if (monthMap[mKey]) monthMap[mKey].income += amt;
      if (yearMap[yKey])  yearMap[yKey].income  += amt;

      (order.items || []).forEach(item => {
        const name = item.menuItem?.name || 'Unknown';
        const qty  = item.quantity || 1;

        // Per-bar item accumulation
        if (dayMap[dKey])   dayMap[dKey].items[name]   = (dayMap[dKey].items[name]   || 0) + qty;
        if (monthMap[mKey]) monthMap[mKey].items[name] = (monthMap[mKey].items[name] || 0) + qty;
        if (yearMap[yKey])  yearMap[yKey].items[name]  = (yearMap[yKey].items[name]  || 0) + qty;

        // Summary item maps
        if (d >= today)        dailyItems[name]   = (dailyItems[name]   || 0) + qty;
        if (d >= firstOfMonth) monthlyItems[name] = (monthlyItems[name] || 0) + qty;
        if (d >= firstOfYear)  yearlyItems[name]  = (yearlyItems[name]  || 0) + qty;
      });
    });

    const toBar  = map => Object.values(map).map(v => ({ name: v.label, income: v.income, rawKey: v.key, itemMap: v.items }));
    const toPie  = (itemMap) => {
      const total = Object.values(itemMap).reduce((s, v) => s + v, 0);
      return Object.entries(itemMap)
        .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);
    };

    return {
      daily:   { income: dailyIncome,   orders: dailyOrders,   bar: toBar(dayMap),   defaultPie: toPie(dailyItems)   },
      monthly: { income: monthlyIncome, orders: monthlyOrders, bar: toBar(monthMap), defaultPie: toPie(monthlyItems) },
      yearly:  { income: yearlyIncome,  orders: yearlyOrders,  bar: toBar(yearMap),  defaultPie: toPie(yearlyItems)  },
    };
  }, [orders]);

  const TABS = [
    { key: 'daily',   label: 'Daily',   shortLabel: 'Day',   icon: <DollarSign className="w-4 h-4" />, barLabel: 'Income — last 7 days',   barColor: '#10b981', summaryBg: 'bg-emerald-50', summaryText: 'text-emerald-600', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-800', activeBg: 'bg-emerald-600', periodWord: 'Today' },
    { key: 'monthly', label: 'Monthly', shortLabel: 'Month', icon: <Calendar   className="w-4 h-4" />, barLabel: 'Income — last 6 months', barColor: '#3b82f6', summaryBg: 'bg-blue-50',    summaryText: 'text-blue-600',    badgeBg: 'bg-blue-100',    badgeText: 'text-blue-800',    activeBg: 'bg-blue-600',    periodWord: 'This month' },
    { key: 'yearly',  label: 'Yearly',  shortLabel: 'Year',  icon: <TrendingUp className="w-4 h-4" />, barLabel: 'Income — last 5 years',  barColor: '#8b5cf6', summaryBg: 'bg-violet-50',  summaryText: 'text-violet-600', badgeBg: 'bg-violet-100',  badgeText: 'text-violet-800', activeBg: 'bg-violet-600',  periodWord: 'This year' },
  ];

  const tab  = TABS.find(t => t.key === activeTab);
  const data = analytics[activeTab];
  const avg  = data.orders > 0 ? Math.round(data.income / data.orders) : 0;

  // ── Pie data: use selected bar's items, or fall back to current period ─────
  const activePieData = useMemo(() => {
    if (!selectedBar) return data.defaultPie;
    const barEntry = data.bar.find(b => b.name === selectedBar);
    if (!barEntry || !barEntry.itemMap) return [];
    const total = Object.values(barEntry.itemMap).reduce((s, v) => s + v, 0);
    return Object.entries(barEntry.itemMap)
      .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [selectedBar, data]);

  const pieTitle = selectedBar
    ? `${selectedBar} — item breakdown`
    : `${tab.periodWord} — item breakdown`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-sm text-gray-400 font-semibold">Loading analytics…</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12 max-w-2xl mx-auto">

      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" /> Analytics
        </h2>
        <p className="text-sm text-gray-400 mt-0.5">Tap a period · Tap any bar to see its item breakdown</p>
      </div>

      {/* ── Period tabs ─────────────────────────────────────────────────── */}
      <div className="flex gap-1.5 bg-gray-100 p-1.5 rounded-2xl">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => handleTabChange(t.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-bold text-sm transition-all duration-200 ${
              activeTab === t.key ? `${t.activeBg} text-white shadow-sm` : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
            <span className="sm:hidden">{t.shortLabel}</span>
          </button>
        ))}
      </div>

      {/* ── Summary cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`${tab.summaryBg} rounded-2xl p-4`}>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Income</p>
          <p className={`text-2xl sm:text-3xl font-black ${tab.summaryText} leading-tight break-all`}>
            ₹{data.income.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Orders</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-800 leading-tight">{data.orders}</p>
          <span className={`inline-block mt-1.5 text-[10px] font-black px-2 py-0.5 rounded-full ${tab.badgeBg} ${tab.badgeText} uppercase tracking-wide`}>
            {activeTab === 'daily' ? 'today' : activeTab === 'monthly' ? 'this month' : 'this year'}
          </span>
        </div>
        <div className="col-span-2 bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Avg Order Value</p>
            <p className="text-xl font-black text-gray-800">₹{avg.toLocaleString('en-IN')}</p>
          </div>
          <DollarSign className="w-8 h-8 text-gray-200" />
        </div>
      </div>

      {/* ── Bar chart ───────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 pt-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{tab.barLabel}</p>
          {selectedBar && (
            <button
              onClick={() => setSelectedBar(null)}
              className="flex items-center gap-1 text-[10px] font-black text-gray-400 hover:text-gray-700 bg-gray-100 px-2 py-1 rounded-full transition"
            >
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {data.bar.every(d => d.income === 0) ? (
          <EmptyState icon="bar" message="No income data yet" />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={data.bar}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                barCategoryGap="32%"
                onClick={(e) => {
                  if (e && e.activeLabel) {
                    setSelectedBar(prev => prev === e.activeLabel ? null : e.activeLabel);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: '#f9fafb' }} />
                <Bar
                  dataKey="income"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                  shape={(props) => <ClickableBar {...props} selectedName={selectedBar} fill={tab.barColor} />}
                />
              </BarChart>
            </ResponsiveContainer>
            {!selectedBar && (
              <p className="text-center text-[10px] text-gray-400 font-medium mt-2">
                👆 Tap any bar to see item breakdown for that period
              </p>
            )}
          </>
        )}
      </div>

      {/* ── Pie chart ───────────────────────────────────────────────────── */}
      <div className={`bg-white rounded-2xl border-2 p-4 pt-5 transition-all duration-300 ${
        selectedBar ? 'border-blue-300 shadow-md' : 'border-gray-200'
      }`}>
        <div className="flex items-start justify-between mb-1">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Item sales breakdown</p>
            <p className="text-xs font-bold text-gray-700 mt-0.5 capitalize">{pieTitle}</p>
          </div>
          {selectedBar && (
            <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-1 rounded-full border border-blue-200 flex-shrink-0">
              📊 {selectedBar}
            </span>
          )}
        </div>

        {activePieData.length === 0 ? (
          <EmptyState icon="pie" message="No orders for this period" />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={activePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius="36%"
                  outerRadius="64%"
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {activePieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <PieLegend
              items={activePieData.map((item, i) => ({
                name: `${item.name} (${item.value} · ${item.percent}%)`,
                color: PIE_COLORS[i % PIE_COLORS.length],
              }))}
            />
          </>
        )}
      </div>

    </div>
  );
};

const EmptyState = ({ icon, message }) => (
  <div className="flex flex-col items-center justify-center h-36 text-gray-300 space-y-2">
    {icon === 'bar' ? (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ) : (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>
      </svg>
    )}
    <p className="text-xs font-semibold">{message}</p>
  </div>
);

export default AdminAnalyticsPanel;
