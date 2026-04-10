import { useState, useEffect, useContext, useMemo } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CalendarDays, Users, ChevronDown, ChevronRight, Hash } from 'lucide-react';

const AdminHistoryPanel = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDept, setExpandedDept] = useState(null);

  // Filtering States
  const [filterMode, setFilterMode] = useState('Daily'); // 'Daily', 'Monthly', 'Yearly'
  const today = new Date();
  
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split('T')[0]); // YYYY-MM-DD
  const [selectedMonth, setSelectedMonth] = useState(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`); // YYYY-MM
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  useEffect(() => {
    const fetchAllOrders = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setOrders(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch history orders", error);
        setLoading(false);
      }
    };
    fetchAllOrders();
  }, [user.token]);

  // Derived filtered data based on inputs
  const filteredDepartments = useMemo(() => {
    const departmentMap = {};

    let targetDateObj = null;
    let targetYear = null;
    let targetMonth = null; // 0-indexed

    if (filterMode === 'Daily' && selectedDate) {
      targetDateObj = new Date(selectedDate);
    } else if (filterMode === 'Monthly' && selectedMonth) {
      const [y, m] = selectedMonth.split('-');
      targetYear = parseInt(y);
      targetMonth = parseInt(m) - 1;
    } else if (filterMode === 'Yearly' && selectedYear) {
      targetYear = parseInt(selectedYear);
    }

    const validOrders = orders.filter(o => o.paymentStatus === 'Paid' || o.orderStatus === 'Delivered');

    validOrders.forEach(order => {
       const orderDate = new Date(order.createdAt);
       let matchesTimeframe = false;

       if (filterMode === 'Daily' && targetDateObj) {
         matchesTimeframe = orderDate.toDateString() === targetDateObj.toDateString();
       } else if (filterMode === 'Monthly' && targetYear !== null) {
         matchesTimeframe = orderDate.getFullYear() === targetYear && orderDate.getMonth() === targetMonth;
       } else if (filterMode === 'Yearly' && targetYear !== null) {
         matchesTimeframe = orderDate.getFullYear() === targetYear;
       }

       if (matchesTimeframe) {
         const dept = order.userId?.department || 'Unknown';
         if (!departmentMap[dept]) {
            departmentMap[dept] = { totalIncome: 0, orderCount: 0, specificOrders: [] };
         }
         departmentMap[dept].totalIncome += order.totalAmount || 0;
         departmentMap[dept].orderCount += 1;
         departmentMap[dept].specificOrders.push(order);
       }
    });

    return Object.keys(departmentMap).map(key => ({
       name: key,
       ...departmentMap[key]
    })).sort((a, b) => b.totalIncome - a.totalIncome);
  }, [orders, filterMode, selectedDate, selectedMonth, selectedYear]);

  if (loading) return <div className="text-center mt-20 text-gray-500 font-bold animate-pulse">Loading Historical Archives...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <div>
           <h2 className="text-2xl font-black text-gray-800 flex items-center">
             <CalendarDays className="w-6 h-6 mr-3 text-blue-600" />
             Granular Order History
           </h2>
           <p className="text-sm text-gray-500 font-medium mt-1">Filter and view precise departmental purchases based on specific timeframes.</p>
        </div>
        
        <div className="mt-6 sm:mt-0 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 bg-gray-50 p-2 rounded-xl border border-gray-100 items-center justify-end w-full sm:w-auto">
           {/* Timeframe Scope Toggles */}
           <div className="flex space-x-1 bg-white p-1 rounded-lg border border-gray-200 shadow-inner">
             {['Daily', 'Monthly', 'Yearly'].map(mode => (
               <button 
                 key={mode} 
                 onClick={() => { setFilterMode(mode); setExpandedDept(null); }}
                 className={`px-3 py-1.5 text-xs font-black uppercase tracking-widest rounded-md transition ${filterMode === mode ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
               >
                 {mode}
               </button>
             ))}
           </div>

           {/* Dynamic Numeric Inputs depending on Mode */}
           <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-gray-400 uppercase">Select:</span>
              {filterMode === 'Daily' && (
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={(e) => setSelectedDate(e.target.value)} 
                  className="px-3 py-1.5 border border-gray-300 rounded font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              )}
              {filterMode === 'Monthly' && (
                <input 
                  type="month" 
                  value={selectedMonth} 
                  onChange={(e) => setSelectedMonth(e.target.value)} 
                  className="px-3 py-1.5 border border-gray-300 rounded font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              )}
              {filterMode === 'Yearly' && (
                <input 
                  type="number" 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(e.target.value)} 
                  min="2020" max="2100"
                  className="px-3 py-1.5 border border-gray-300 rounded font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm w-24"
                />
              )}
           </div>
        </div>
      </div>

      {/* Accordion List Output */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mt-6">
         <div className="grid grid-cols-12 gap-4 bg-gray-50 p-4 border-b border-gray-200 text-xs font-black text-gray-500 uppercase tracking-widest text-left">
           <div className="col-span-1"></div>
           <div className="col-span-4 lg:col-span-5">Department Name</div>
           <div className="col-span-3 lg:col-span-3 text-center">Total Orders</div>
           <div className="col-span-4 lg:col-span-3 text-right">Revenue Generated</div>
         </div>

         {filteredDepartments.map((dept, idx) => {
            const isExpanded = expandedDept === dept.name;

            return (
            <div key={idx} className="border-b border-gray-100 last:border-0">
              <button 
                onClick={() => setExpandedDept(isExpanded ? null : dept.name)}
                className={`w-full grid grid-cols-12 gap-4 p-5 items-center transition hover:bg-gray-50 text-left ${isExpanded ? 'bg-blue-50/50' : 'bg-white'}`}
              >
                <div className="col-span-1 flex justify-center text-gray-400">
                  {isExpanded ? <ChevronDown className="w-5 h-5 text-blue-600" /> : <ChevronRight className="w-5 h-5" />}
                </div>
                <div className="col-span-4 lg:col-span-5 font-black text-gray-800 sm:text-lg flex items-center">
                  <Users className="w-4 h-4 mr-2 text-blue-500 hidden sm:block" /> {dept.name}
                </div>
                <div className="col-span-3 lg:col-span-3 text-center font-bold text-gray-600">{dept.orderCount}</div>
                <div className="col-span-4 lg:col-span-3 text-right font-black text-green-600 sm:text-lg">₹{dept.totalIncome.toLocaleString()}</div>
              </button>

              {/* Drill-down Historical Block */}
              {isExpanded && (
                <div className="bg-gray-50 p-4 sm:p-6 border-t border-gray-200 inset-shadow-sm">
                  <h4 className="text-[10px] sm:text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center"><Hash className="w-3 h-3 mr-1" /> Orders Placed By {dept.name}</h4>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {dept.specificOrders.slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map(order => (
                       <div key={order._id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-md transition">
                          
                          <div className="mb-3 md:mb-0 max-w-sm w-full">
                            <div className="flex justify-between md:justify-start items-center space-x-2 mb-2 md:mb-1">
                              <span className="font-mono text-xs font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded flex items-center shadow-inner">
                                {order.orderId}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase shadow-sm ${order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {order.orderStatus}
                              </span>
                            </div>
                            <p className="font-black text-gray-800 text-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                              <span>{order.userId?.name}</span>
                              {order.userId?.isDeleted && (
                                <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-200">
                                  ⚠ Deleted Account
                                </span>
                              )}
                              <span className="text-gray-400 font-medium text-xs bg-gray-50 px-2 py-1 rounded">({order.userId?.id} - Yr {order.userId?.year})</span>
                            </p>
                            <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-wider">{new Date(order.createdAt).toLocaleString()}</p>
                          </div>

                          <div className="w-full flex-1 md:px-4 max-w-md my-4 md:my-0">
                             <div className="flex flex-wrap gap-1">
                               {order.items.map((i, id) => (
                                  <span key={id} className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded-md border border-blue-100">
                                    {i.quantity}x {i.menuItem?.name || 'Item'}
                                  </span>
                               ))}
                             </div>
                          </div>

                          <div className="w-full md:w-auto text-right font-black text-green-600 text-2xl shrink-0 border-t md:border-t-0 md:border-l border-gray-100 pt-3 md:pt-0 md:pl-4">
                             ₹{order.totalAmount}
                          </div>
                       </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
         )})}
         
         {filteredDepartments.length === 0 && (
            <div className="p-16 text-center">
               <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><CalendarDays className="w-8 h-8 text-gray-300" /></div>
               <h3 className="text-xl font-bold text-gray-800 mb-1">No Orders Found</h3>
               <p className="text-gray-500 font-medium">There are no completed orders for the selected date range: <span className="text-black font-bold">{filterMode === 'Daily' ? selectedDate : filterMode === 'Monthly' ? selectedMonth : selectedYear}</span>.</p>
            </div>
         )}
      </div>

    </div>
  );
};

export default AdminHistoryPanel;
