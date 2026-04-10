import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, totalAmount } = useContext(CartContext);
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)' }}>
        <ShoppingCart className="mx-auto h-10 w-10 mb-3" style={{ color:'var(--bk-text3)' }} />
        <p className="font-bold text-sm" style={{ color:'var(--bk-text2)' }}>Your cart is empty</p>
        <p className="text-xs mt-1" style={{ color:'var(--bk-text3)' }}>Add items to get started</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border flex flex-col" style={{ backgroundColor:'var(--bk-surface)', borderColor:'var(--bk-border)' }}>
      {/* Header */}
      <div className="px-4 py-3 border-b" style={{ borderColor:'var(--bk-border)' }}>
        <h2 className="font-black text-base" style={{ color:'var(--bk-text)' }}>Your Order</h2>
        <p className="text-xs mt-0.5" style={{ color:'var(--bk-text3)' }}>{cart.length} item{cart.length > 1 ? 's' : ''}</p>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[50vh]">
        {cart.map(item => (
          <div key={item._id} className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate" style={{ color:'var(--bk-text)' }}>{item.name}</p>
              <p className="text-xs" style={{ color:'var(--bk-text3)' }}>₹{item.price} each</p>
            </div>
            {/* Qty control */}
            <div className="bk-qty-ctrl flex items-center gap-1 px-1">
              <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center text-white font-black">−</button>
              <span className="text-white font-black text-sm w-4 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center text-white font-black">+</button>
            </div>
            <p className="text-sm font-black w-14 text-right" style={{ color:'var(--bk-text)' }}>₹{item.price * item.quantity}</p>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t space-y-3" style={{ borderColor:'var(--bk-border)' }}>
        <div className="flex justify-between items-center">
          <span className="font-bold text-sm" style={{ color:'var(--bk-text2)' }}>Total</span>
          <span className="font-black text-lg" style={{ color:'var(--bk-text)' }}>₹{totalAmount}</span>
        </div>
        <button
          onClick={() => navigate('/checkout')}
          className="w-full py-3 rounded-xl font-black text-white text-sm transition-opacity hover:opacity-90 active:scale-95"
          style={{ backgroundColor:'var(--bk-green)' }}
        >
          Proceed to Checkout →
        </button>
      </div>
    </div>
  );
};

export default Cart;