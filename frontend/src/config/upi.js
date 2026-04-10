// ════════════════════════════════════════════════════════════════════════════
// UPI Payment Configuration
// ════════════════════════════════════════════════════════════════════════════
// ⚠️  IMPORTANT: Replace the UPI_ID below with your REAL UPI ID
//     Examples: 9876543210@ybl, shopname@okaxis, canteen@paytm
// ════════════════════════════════════════════════════════════════════════════

export const UPI_ID = 'canteen@ybl';               // ← Your real UPI ID here
export const UPI_PAYEE_NAME = 'SmartCanteen';       // ← Your business name
export const UPI_MERCHANT_CODE = '';                // Optional: merchant code

// Deep-link schemes for each payment app
export const getPaymentIntent = (method, amount, txnNote) => {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_PAYEE_NAME,
    am: String(amount),
    tn: txnNote,
    cu: 'INR',
  });
  if (UPI_MERCHANT_CODE) params.set('mc', UPI_MERCHANT_CODE);

  const paramString = params.toString();

  const schemes = {
    GPay:    `tez://upi/pay?${paramString}`,
    PhonePe: `phonepe://pay?${paramString}`,
    Paytm:   `paytmmp://pay?${paramString}`,
    UPI:     `upi://pay?${paramString}`,
  };

  return schemes[method] || schemes.UPI;
};

// For QR codes — always use generic upi:// scheme
export const getUPIString = (amount, txnNote) => {
  const params = new URLSearchParams({
    pa: UPI_ID,
    pn: UPI_PAYEE_NAME,
    am: String(amount),
    tn: txnNote,
    cu: 'INR',
  });
  if (UPI_MERCHANT_CODE) params.set('mc', UPI_MERCHANT_CODE);
  return `upi://pay?${params.toString()}`;
};
