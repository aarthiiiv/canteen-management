import { useState, useContext, useEffect, useRef } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import { ArrowLeft, CheckCircle, QrCode } from 'lucide-react';

// ── Payment method definitions with SVG brand icons ──────────────────────────
const PAYMENT_METHODS = [
  {
    id: 'GPay',
    label: 'Google Pay',
    sublabel: 'UPI',
    color: 'from-white to-gray-50',
    border: 'border-gray-200',
    activeBorder: 'border-blue-500',
    activeBg: 'bg-blue-50',
    icon: (
      <svg viewBox="0 0 48 48" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
        <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 29.9 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/>
        <path fill="#34A853" d="M6.3 14.7l7 5.1C15.2 16 19.3 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 16.3 2 9.7 7.4 6.3 14.7z"/>
        <path fill="#FBBC05" d="M24 46c5.5 0 10.5-1.9 14.4-5.1l-6.7-5.5C29.5 37 26.9 38 24 38c-5.8 0-10.6-3.9-12.3-9.2l-7 5.4C8.1 41.5 15.5 46 24 46z"/>
        <path fill="#EA4335" d="M44.5 20H24v8.5h11.8c-.8 2.4-2.4 4.5-4.4 5.9l6.7 5.5C42.1 36.2 45 30.6 45 24c0-1.3-.2-2.7-.5-4z"/>
      </svg>
    ),
  },
  {
    id: 'PhonePe',
    label: 'PhonePe',
    sublabel: 'UPI',
    color: 'from-purple-50 to-white',
    border: 'border-gray-200',
    activeBorder: 'border-purple-500',
    activeBg: 'bg-purple-50',
    icon: (
      <svg viewBox="0 0 48 48" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#5F259F"/>
        <path fill="white" d="M33.5 14.5h-7.8l-9.2 9.2v3.5h5.2v6.3c0 .6.5 1 1 1h1.8c.6 0 1-.5 1-1V27.2h4c3.9 0 7-3.1 7-7v-.7c0-2.8-2.3-5-5-5zm1.5 5.7c0 2.2-1.8 4-4 4h-4v-6.2h4.8c1.8 0 3.2 1.4 3.2 3.2v-1z"/>
      </svg>
    ),
  },
  {
    id: 'Paytm',
    label: 'Paytm',
    sublabel: 'Wallet / UPI',
    color: 'from-blue-50 to-white',
    border: 'border-gray-200',
    activeBorder: 'border-sky-500',
    activeBg: 'bg-sky-50',
    icon: (
      <svg viewBox="0 0 48 48" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="10" fill="#00BAF2"/>
        <path fill="white" d="M10 18h5v12h-5zm8 0h5v5h5v-5h5v12h-5v-5h-5v5h-5z"/>
      </svg>
    ),
  },
  {
    id: 'UPI',
    label: 'Other UPI',
    sublabel: 'BHIM / any app',
    color: 'from-orange-50 to-white',
    border: 'border-gray-200',
    activeBorder: 'border-orange-500',
    activeBg: 'bg-orange-50',
    icon: (
      <svg viewBox="0 0 48 48" width="36" height="36" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="10" fill="#F26522"/>
        <path fill="white" d="M14 13h6l4 14 4-14h6L27 35h-6L14 13z"/>
        <path fill="#7AC143" d="M30 13h6l-7 11 7 11h-6l-7-11z"/>
      </svg>
    ),
  },
  {
    id: 'QR',
    label: 'Scan QR',
    sublabel: 'Any scanner',
    color: 'from-gray-50 to-white',
    border: 'border-gray-200',
    activeBorder: 'border-gray-700',
    activeBg: 'bg-gray-100',
    icon: <QrCode className="w-9 h-9 text-gray-700" />,
  },
];

// ════════════════════════════════════════════════════════════════════════════
const Checkout = () => {
  const location = useLocation();
  const { cart, totalAmount: cartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orderId, setOrderId] = useState(location.state?.existingOrderId || null);
  const [totalAmount] = useState(location.state?.existingTotal || cartTotal);
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('GPay');
  const [paid, setPaid] = useState(false);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const orderCreatedRef = useRef(false);

  useEffect(() => {
    if (location.state?.existingOrderId) return;
    if (cart.length === 0 && !orderId) { navigate('/dashboard'); return; }
    if (orderCreatedRef.current || orderId) return;
    orderCreatedRef.current = true;

    const createOrder = async () => {
      try {
        setLoading(true);
        const { data } = await axios.post('http://localhost:5000/api/orders', {
          items: cart.map(i => ({ menuItem: i._id, quantity: i.quantity, priceAtTime: i.price })),
          totalAmount,
        }, { headers: { Authorization: `Bearer ${user.token}` } });
        setOrderId(data.orderId);
        clearCart();
      } catch (e) {
        console.error('Order creation failed', e);
        orderCreatedRef.current = false;
      } finally {
        setLoading(false);
      }
    };
    createOrder();
  }, [cart, navigate, orderId, totalAmount, user.token, clearCart, location.state]);

  const handlePaymentSubmit = async () => {
    if (selectedMethod === 'QR') {
      // QR flow: user scanned and paid manually — just confirm
      await confirmPayment('QR_SCAN');
      return;
    }

    setPaymentLoading(true);

    // ── Real UPI deep links ────────────────────────────────────────────────
    // IMPORTANT: replace canteen@upi with your actual UPI ID before going live
    const UPI_ID  = 'canteen@upi';
    const UPI_NAME = 'SmartCanteen';
    const note    = encodeURIComponent(`${orderId}`);
    const amount  = totalAmount;

    // Universal UPI string (works with BHIM + any app)
    const upiBase = `upi://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&tn=${note}&cu=INR`;

    // App-specific deep links — open the app directly if installed
    const deepLinks = {
      GPay:    `gpay://upi/pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&tn=${note}&cu=INR`,
      PhonePe: `phonepe://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&tn=${note}&cu=INR`,
      Paytm:   `paytmmp://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&tn=${note}&cu=INR`,
      UPI:     upiBase,
    };

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    if (isMobile) {
      // On mobile: open the payment app
      window.location.href = deepLinks[selectedMethod] || upiBase;
      // After returning from the payment app, user lands back here
      // Give them a "I've paid" confirm button (handled via paid state + confirm flow)
      setPaymentLoading(false);
      setAwaitingConfirm(true);
    } else {
      // On desktop: just confirm directly (demo/testing mode)
      await confirmPayment(`DESKTOP_TEST_${selectedMethod}`);
    }
  };

  const confirmPayment = async (txnId) => {
    try {
      setPaymentLoading(true);
      await axios.post(`http://localhost:5000/api/orders/${orderId}/pay`, {
        transactionId: txnId || `PAID_${selectedMethod}`,
        deliveryLocation: 'Self Pickup',
      }, { headers: { Authorization: `Bearer ${user.token}` } });
      setPaid(true);
      setPaymentLoading(false);
      setTimeout(() => navigate('/history', { state: { message: 'Order placed successfully!' } }), 1800);
    } catch (e) {
      console.error(e);
      setPaymentLoading(false);
    }
  };

  const selected = PAYMENT_METHODS.find(m => m.id === selectedMethod);
  const upiString = `upi://pay?pa=canteen@upi&pn=SmartCanteen&am=${totalAmount}&tn=${orderId}_${user.id}`;

  if (loading || !orderId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 space-y-3">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-gray-500 font-semibold">Generating your order…</p>
      </div>
    );
  }

  if (paid) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 space-y-4 px-6">
        <CheckCircle className="w-20 h-20 text-green-500" />
        <h2 className="text-2xl font-black text-green-700">Payment Successful!</h2>
        <p className="text-gray-500 font-medium text-center">Your order has been placed. Redirecting…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor:"var(--bk-bg)" }}>

      {/* ── Sticky header ─────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 px-4 py-4 flex items-center gap-3 border-b" style={{ backgroundColor:"var(--bk-surface)", borderColor:"var(--bk-border)" }}>
        <button onClick={() => navigate('/dashboard')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition">
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <div>
          <h2 className="text-lg font-black text-gray-900 leading-tight">Complete Payment</h2>
          <p className="text-xs text-gray-400 font-medium">Order #{orderId}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-gray-400 font-medium">Total</p>
          <p className="text-xl font-black text-green-600">₹{totalAmount}</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 max-w-lg mx-auto w-full">

        {/* ── Choose payment method ──────────────────────────────────── */}
        <div>
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
            Choose payment method
          </p>

          <div className="space-y-2.5">
            {PAYMENT_METHODS.map(method => {
              const isActive = selectedMethod === method.id;
              return (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-150 bg-gradient-to-r ${method.color} ${
                    isActive
                      ? `${method.activeBorder} ${method.activeBg} shadow-sm scale-[1.01]`
                      : `${method.border} hover:border-gray-300`
                  }`}
                >
                  {/* App icon */}
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0 border border-gray-100">
                    {method.icon}
                  </div>

                  {/* Labels */}
                  <div className="text-left flex-1">
                    <p className="font-black text-gray-900 text-base leading-tight">{method.label}</p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">{method.sublabel}</p>
                  </div>

                  {/* Radio indicator */}
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    isActive ? `${method.activeBorder} bg-white` : 'border-gray-300'
                  }`}>
                    {isActive && (
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        method.id === 'GPay'    ? 'bg-blue-500'   :
                        method.id === 'PhonePe' ? 'bg-purple-500' :
                        method.id === 'Paytm'   ? 'bg-sky-500'    :
                        method.id === 'UPI'     ? 'bg-orange-500' : 'bg-gray-700'
                      }`} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── QR Code panel (only for QR method) ────────────────────── */}
        {selectedMethod === 'QR' && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col items-center space-y-3">
            <p className="text-sm font-bold text-gray-600">Scan with any UPI app</p>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <QRCodeSVG value={upiString} size={180} />
            </div>
            <p className="text-xs text-gray-400 font-medium text-center">
              Open GPay / PhonePe / Paytm → Scan QR
            </p>
          </div>
        )}

        {/* ── Order summary ──────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Order summary</p>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-bold text-gray-800 text-sm">Order ID</p>
              <p className="text-xs text-gray-400 mt-0.5 font-mono">{orderId}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 font-medium">Paying via</p>
              <p className="font-black text-gray-800 text-sm">{selected?.label}</p>
            </div>
          </div>
        </div>

        {/* ── Pay / Confirm buttons ──────────────────────────────────────── */}
        {awaitingConfirm ? (
          <div className="space-y-3">
            <div className="rounded-2xl p-4 text-center" style={{ backgroundColor: 'var(--bk-surface)', border: '1px solid var(--bk-border)' }}>
              <p className="font-black text-sm" style={{ color: 'var(--bk-text)' }}>Paid on {selected?.label}?</p>
              <p className="text-xs mt-1" style={{ color: 'var(--bk-text3)' }}>Tap confirm once your payment is complete</p>
            </div>
            <button
              onClick={() => confirmPayment(`${selectedMethod}_CONFIRMED`)}
              disabled={paymentLoading}
              className="w-full py-4 rounded-2xl font-black text-lg text-white flex items-center justify-center gap-2 active:scale-95 transition-all"
              style={{ backgroundColor: '#0C831F' }}
            >
              {paymentLoading ? (
                <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Confirming…</>
              ) : (
                <> Yes, I have paid ✓</>
              )}
            </button>
            <button
              onClick={() => setAwaitingConfirm(false)}
              className="w-full py-3 rounded-2xl font-bold text-sm border"
              style={{ color: 'var(--bk-text2)', borderColor: 'var(--bk-border)' }}
            >
              Go back
            </button>
          </div>
        ) : (
          <button
            onClick={handlePaymentSubmit}
            disabled={paymentLoading}
            className="w-full py-5 rounded-2xl font-black text-lg text-white shadow-lg transition-all duration-200 flex items-center justify-center gap-2 active:scale-95"
            style={{
              backgroundColor:
                selectedMethod === 'GPay'    ? '#1a73e8' :
                selectedMethod === 'PhonePe' ? '#5F259F' :
                selectedMethod === 'Paytm'   ? '#00BAF2' :
                selectedMethod === 'UPI'     ? '#F26522' : '#1C1C1C'
            }}
          >
            {paymentLoading ? (
              <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Opening {selected?.label}…</>
            ) : selectedMethod === 'QR' ? (
              <span>I've paid via QR — Confirm</span>
            ) : (
              <span>Pay ₹{totalAmount} via {selected?.label}</span>
            )}
          </button>
        )}

        <p className="text-center text-xs font-medium pb-4" style={{ color: 'var(--bk-text3)' }}>
          🔒 Secured via UPI · Replace canteen@upi with your actual UPI ID
        </p>

      </div>
    </div>
  );
};

export default Checkout;
