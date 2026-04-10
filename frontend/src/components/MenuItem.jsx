import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

const CATEGORY_ICONS = {
  'rice':'🍚','noodles':'🍜','biryani':'🍛','snacks':'🥪','drinks':'🥤',
  'juice':'🧃','meals':'🍱','desserts':'🍮','breakfast':'🥞','bread':'🫓',
  'curry':'🍲','coffee':'☕','tea':'🫖','salad':'🥗','pizza':'🍕',
  'burger':'🍔','sandwich':'🥙','soup':'🥣','ice cream':'🍦',
  'south indian':'🫓','beverages':'🥤','general':'🍽️','default':'🍽️',
};
const getIcon = (cat='') => {
  const key = Object.keys(CATEGORY_ICONS).find(k => cat.toLowerCase().includes(k));
  return CATEGORY_ICONS[key || 'default'];
};

const MenuItem = ({ item }) => {
  const { cart, addToCart, updateQuantity } = useContext(CartContext);
  const cartItem = cart.find(i => i._id === item._id);
  const icon     = getIcon(item.category);

  return (
    <div
      className="flex flex-col rounded-2xl overflow-hidden border animate-fade-in"
      style={{ backgroundColor: 'var(--bk-surface)', borderColor: 'var(--bk-border)' }}
    >
      {/* Icon area */}
      <div
        className="flex items-center justify-center py-6 text-5xl relative"
        style={{ backgroundColor: 'var(--bk-surface2)' }}
      >
        {icon}
        {item.isSpecial && (
          <span className="absolute top-2 right-2 bg-[#F8CB46] text-[#1C1C1C] text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wide">
            Special
          </span>
        )}
        {!item.availability && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor:'rgba(0,0,0,0.45)' }}>
            <span className="text-white text-xs font-black px-3 py-1 rounded-full border border-white/40 tracking-wider">SOLD OUT</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color:'var(--bk-text3)' }}>
          {item.category}
        </p>
        <p className="text-sm font-bold leading-tight mb-2" style={{ color:'var(--bk-text)' }}>
          {item.name}
        </p>
        <p className="text-base font-black mb-3" style={{ color:'var(--bk-text)' }}>
          ₹{item.price}
        </p>

        {item.availability ? (
          cartItem ? (
            <div className="bk-qty-ctrl flex items-center justify-between px-1">
              <button onClick={() => updateQuantity(item._id, cartItem.quantity - 1)}
                className="w-8 h-9 flex items-center justify-center text-white font-black text-lg hover:opacity-80 transition">−</button>
              <span className="text-white font-black text-base">{cartItem.quantity}</span>
              <button onClick={() => updateQuantity(item._id, cartItem.quantity + 1)}
                className="w-8 h-9 flex items-center justify-center text-white font-black text-lg hover:opacity-80 transition">+</button>
            </div>
          ) : (
            <button onClick={() => addToCart(item)} className="bk-add-btn w-full py-2 text-sm font-black tracking-wide">
              ADD
            </button>
          )
        ) : (
          <button disabled className="w-full py-2 text-sm font-bold rounded-lg cursor-not-allowed"
            style={{ background:'var(--bk-surface2)', color:'var(--bk-text3)' }}>
            Unavailable
          </button>
        )}
      </div>
    </div>
  );
};

export default MenuItem;