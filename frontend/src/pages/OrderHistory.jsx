import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';

const OrderHistory = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();



  useEffect(() => {
    const fetchOrders = async (isBackground = false) => {
      try {
        if (!isBackground) setLoading(true);
        const { data } = await axios.get('http://localhost:5000/api/orders/myorders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setOrders(data);
        if (!isBackground) setLoading(false);
      } catch (error) {
        console.error("Failed to fetch orders", error);
        if (!isBackground) setLoading(false);
      }
    };
    
    fetchOrders(); // Initial fetch
    const interval = setInterval(() => fetchOrders(true), 5000); // 5s live polling
    return () => clearInterval(interval);
  }, [user.token]);


  if (loading) return <div className="text-center mt-20 text-xl font-bold">Loading Your Slips...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-10 px-4 items-center mb-10">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 print:p-0 print:border-none print:shadow-none print:bg-transparent">
        
        <div className="flex items-center space-x-4 mb-8 print:hidden">
          <button onClick={() => navigate('/dashboard')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
             <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Your Pickup Slips & History</h2>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-medium">You have no orders yet. Go to the menu to order some food!</div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => {
              const isPaidAndWaiting = order.orderStatus === 'Preparing' || order.orderStatus === 'Pending';
              
              if (isPaidAndWaiting) {
                return (
                  <div key={order._id} className="border-2 border-blue-200 bg-blue-50 rounded-xl p-6 mb-6 shadow-sm overflow-hidden relative">
                    {/* Glowing progress bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-100"><div className="h-full bg-blue-500 w-1/2 animate-pulse shadow-[0_0_8px_#3b82f6]"></div></div>

                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-blue-900 text-lg mb-1">{order.orderId}</h3>
                        <p className="text-xs font-bold text-blue-600/70 uppercase tracking-wider">{new Date(order.createdAt).toLocaleTimeString()}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="font-bold text-green-600 text-xl">₹{order.totalAmount}</span>
                        <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 tracking-widest rounded-md uppercase shadow-sm animate-bounce">Cooking / Ready</span>
                      </div>
                    </div>

                    <div className="bg-white/60 p-4 rounded-lg border border-blue-100">
                      <ul className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="text-sm font-bold text-blue-900 flex justify-between">
                            <span>{item.quantity}x {item.menuItem?.name || 'Unknown Item'}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              }

              // RENDER STANDARD HISTORY ITEM
              return (
              <div key={order._id} className="border border-gray-200 bg-white rounded-xl p-6 hover:shadow-md transition print:hidden opacity-75">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-gray-400 line-through text-lg mb-1">{order.orderId}</h3>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="font-bold text-green-600/70 text-xl">₹{order.totalAmount}</span>
                    <span className="bg-gray-100 text-gray-500 text-[10px] font-black px-2 py-1 tracking-widest rounded-md uppercase border border-gray-200">Served & Cleared</span>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg mb-4 border border-gray-100">
                  <ul className="space-y-1.5">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="text-sm font-bold text-gray-500 flex justify-between">
                        <span>{item.quantity}x {item.menuItem?.name || 'Unknown Item'}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            )})}
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderHistory;
