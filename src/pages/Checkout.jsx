import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Checkout({ currentUser, cartItems, setCartItems }) {
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState(1); // 1 = Address, 2 = Payment Method Selection
  
  // Payment Type Selector: 'upi' or 'card'
  const [paymentMethod, setPaymentMethod] = useState('upi');

  // Address State Vectors
  const [useProfileAddress, setUseProfileAddress] = useState(false);
  const [manualAddress, setManualAddress] = useState('');

  // 🍏 UPI Mode States
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // 💳 Card Mode States
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  const [processingPayment, setProcessingPayment] = useState(false);

  const totalBillPrice = cartItems.reduce((acc, item) => acc + (item.price || 0), 0);

  // Validate Address Step
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (useProfileAddress) {
      const p = currentUser?.address;
      if (!p?.street && !p?.city && !p?.pinCode) {
        toast.error("Your profile registry doesn't have a saved address. Please write it manually!");
        return;
      }
    } else if (!manualAddress.trim()) {
      toast.error("Please specify a shipping destination address!");
      return;
    }
    setCheckoutStep(2);
  };

  // Simulated UPI ID Validator
  const handleVerifyUPI = () => {
    if (!upiId.includes('@')) {
      toast.error("Please enter a valid UPI ID format (e.g., name@oksbi)");
      return;
    }
    const verifyToast = toast.loading("Verifying handle status...");
    setTimeout(() => {
      setIsUpiVerified(true);
      toast.success("UPI ID Verified Successfully ✓", { id: verifyToast });
    }, 1000);
  };

  // Core Payment Handler System Linking straight back to your Supabase counters
  const handleFinalizeTransaction = async (e) => {
    e.preventDefault();

    if (paymentMethod === 'upi' && !isUpiVerified && !showQR) {
      toast.error("Please verify your UPI ID or use the QR Code scan option first!");
      return;
    }
    if (paymentMethod === 'card' && (cardNumber.length < 16 || cvv.length < 3)) {
      toast.error("Please fill all payment card authorization fields accurately.");
      return;
    }

    setProcessingPayment(true);
    const paymentToastId = toast.loading(
      paymentMethod === 'upi' 
        ? "Waiting for you to approve the request inside your UPI app..." 
        : "Communicating with secure bank server modules..."
    );

    try {
      // Direct pipeline to update metrics tables for your project presentation
      for (const item of cartItems) {
        const { error } = await supabase.rpc('increment_purchase_count', { target_product_id: item.id });
        if (error) throw error;
      }

      toast.success("🎉 Payment Confirmed successfully! Artisan performance counters updated live.", { 
        id: paymentToastId, 
        duration: 5000 
      });
      
      if (typeof setCartItems === 'function') {
        setCartItems([]);
      }
      navigate('/'); 
    } catch (err) {
      console.error(err);
      toast.error("Transaction confirmation dropped.", { id: paymentToastId });
    } finally {
      setProcessingPayment(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', fontFamily: 'inherit' }}>
        <h3>Your shopping cart is empty.</h3>
        <button onClick={() => navigate('/')} style={{ marginTop: '15px', padding: '10px 20px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Return to Marketplace</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1050px', margin: '40px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '30px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif' }}>
      
      {/* LEFT COMPONENT: ADDRESS & PAYMENT METRIC STEPPER CONTAINER */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        
        {/* Step Progression Tracker Top Bar */}
        <div style={{ display: 'flex', gap: '30px', marginBottom: '35px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>
          <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: checkoutStep === 1 ? '#4C6444' : '#94a3b8', borderBottom: checkoutStep === 1 ? '2.5px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-17.5px' }}>1. DELIVERY ADDRESS</span>
          <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: checkoutStep === 2 ? '#4C6444' : '#94a3b8', borderBottom: checkoutStep === 2 ? '2.5px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-17.5px' }}>2. CHOOSE PAYMENT MODE</span>
        </div>

        {/* STEP 1 BLOCK VIEW: DELIVERY DETAILS */}
        {checkoutStep === 1 && (
          <form onSubmit={handleProceedToPayment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.2rem', color: '#1e293b' }}>Select Shipping Destination</h3>
            
            {currentUser?.address?.street ? (
              <label style={{ display: 'flex', alignItems: 'start', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
                <input type="checkbox" checked={useProfileAddress} onChange={(e) => setUseProfileAddress(e.target.checked)} style={{ marginTop: '4px' }} />
                <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: '1.5' }}>
                  <strong style={{ color: '#0f172a' }}>Deliver to Registered Profile Address</strong>
                  <div style={{ marginTop: '4px', color: '#64748b' }}>
                    {currentUser.address.street}, {currentUser.address.city} - {currentUser.address.pinCode} ({currentUser.address.district || 'West Bengal'})
                  </div>
                </div>
              </label>
            ) : (
              <div style={{ fontSize: '0.85rem', color: '#64748b', background: '#fffbeb', padding: '12px 16px', borderRadius: '8px', border: '1px solid #fef3c7' }}>
                💡 Optional details: You can configure a pre-saved default address inside your Profile Dashboard tab.
              </div>
            )}

            {!useProfileAddress && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.85rem', color: '#475569' }}>Full Shipping Street Address</label>
                <textarea required rows="4" value={manualAddress} onChange={(e) => setManualAddress(e.target.value)} placeholder="Type full shipping destination data (Flat/House No, Building name, Locality, Landmark, City, Pincode)..." style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'vertical' }} />
              </div>
            )}

            <button type="submit" style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.95rem', cursor: 'pointer', marginTop: '10px' }}>
              Proceed to Payment Choices ➔
            </button>
          </form>
        )}

        {/* STEP 2 BLOCK VIEW: AUTHENTIC INDIAN CHECKOUT HUB (UPI & CARD MIX) */}
        {checkoutStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>Select Payment Method</h3>
              <button type="button" onClick={() => setCheckoutStep(1)} style={{ background: 'none', border: 'none', color: '#4C6444', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' }}>🪃 Change Address</button>
            </div>

            {/* Split System Option Selectors Stack */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* UPI Option Row */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid', borderColor: paymentMethod === 'upi' ? '#4C6444' : '#e2e8f0', backgroundColor: paymentMethod === 'upi' ? '#f4f6f4' : '#fff', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="payMethod" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} style={{ accentColor: '#4C6444' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    ⚡ UPI <span>(Google Pay / PhonePe / Paytm / BHIM)</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Pay instantly via virtual ID handle or instant scanning.</div>
                </div>
              </label>

              {/* Credit/Debit Card Option Row */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid', borderColor: paymentMethod === 'card' ? '#4C6444' : '#e2e8f0', backgroundColor: paymentMethod === 'card' ? '#f4f6f4' : '#fff', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="payMethod" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ accentColor: '#4C6444' }} />
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#0f172a' }}>💳 Credit / Debit Card</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>All Indian standard Visa, MasterCard, and RuPay routes supported.</div>
                </div>
              </label>
            </div>

            {/* DYNAMIC FORM VIEWS CHANNEL SWITCHING */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
              
              {/* 🍏 UPI TRANSACTION SUB-INTERFACE CHANNEL */}
              {paymentMethod === 'upi' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Mode Selector Option Splitter Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#f8fafc', padding: '4px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <button type="button" onClick={() => setShowQR(false)} style={{ padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', backgroundColor: !showQR ? 'white' : 'transparent', boxShadow: !showQR ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', color: !showQR ? '#334155' : '#64748b' }}>Enter UPI VPA ID</button>
                    <button type="button" onClick={() => setShowQR(true)} style={{ padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', backgroundColor: showQR ? 'white' : 'transparent', boxShadow: showQR ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', color: showQR ? '#334155' : '#64748b' }}>Scan QR Code</button>
                  </div>

                  {!showQR ? (
                    // Type handle subform layout
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Virtual Payment Address (VPA ID)</label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="text" disabled={processingPayment || isUpiVerified} value={upiId} onChange={(e) => setUpiId(e.target.value.trim())} placeholder="e.g., santughosh@okaxis" style={{ flex: 1, padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
                        <button type="button" onClick={handleVerifyUPI} disabled={processingPayment || isUpiVerified} style={{ padding: '11px 20px', backgroundColor: isUpiVerified ? '#10B981' : '#0f172a', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
                          {isUpiVerified ? '✓ Verified' : 'Verify'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Scan code display asset mockup card layout box
                    <div style={{ textAlign: 'center', background: '#fafafa', padding: '20px', borderRadius: '12px', border: '1px solid #eee', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      {/* Generated clean CSS simulated QR container matrix mockup */}
                      <div style={{ width: '140px', height: '140px', backgroundColor: '#333', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', fontSize: '0.8rem', padding: '10px', boxSizing: 'border-box', border: '6px solid white', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                        <div style={{ width: '100%', height: '100%', border: '2px dashed #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>📲</div>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Scan this dynamic sandbox layout barcode with any UPI application code system</span>
                    </div>
                  )}

                  <button onClick={handleFinalizeTransaction} disabled={processingPayment} style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: processingPayment ? 'not-allowed' : 'pointer', marginTop: '10px', boxShadow: '0 2px 10px rgba(76,100,68,0.1)' }}>
                    {processingPayment ? "Validating cloud transaction data structures..." : `Pay Securely via UPI • ₹${totalBillPrice}`}
                  </button>
                </div>
              )}

              {/* 💳 CREDIT/DEBIT CARD TRANSACTION SUB-INTERFACE CHANNEL */}
              {paymentMethod === 'card' && (
                <form onSubmit={handleFinalizeTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Card Number</label>
                    <input type="text" required maxLength="16" disabled={processingPayment} value={cardNumber} onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,''))} placeholder="4000 1234 5678 9010" style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Cardholder Name</label>
                    <input type="text" required disabled={processingPayment} value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Expiry Date (MM/YY)</label>
                      <input type="text" required maxLength="5" disabled={processingPayment} value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="12/29" style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', textAlign: 'center' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>CVV Code</label>
                      <input type="password" required maxLength="3" disabled={processingPayment} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g,''))} placeholder="•••" style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', textAlign: 'center' }} />
                    </div>
                  </div>

                  <button type="submit" disabled={processingPayment} style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: processingPayment ? 'not-allowed' : 'pointer', marginTop: '15px', boxShadow: '0 2px 10px rgba(76,100,68,0.1)' }}>
                    {processingPayment ? "Validating records data arrays..." : `Authorize Payment • ₹${totalBillPrice}`}
                  </button>
                </form>
              )}

            </div>
          </div>
        )}

      </div>

      {/* RIGHT COMPONENT: STANDARDIZED SCANNABLE INVOICE SUMMARY BRIEFCASE CARD */}
      <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e2e8f0', height: 'fit-content', position: 'sticky', top: '100px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <h4 style={{ margin: '0 0 16px 0', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.8rem', fontWeight: '700', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>PRICE DETAILS ({cartItems.length} Items)</h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
          {cartItems.map((item, idx) => (
            <div key={`${item.id}_${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', color: '#475569' }}>
              <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
              <span style={{ color: '#0f172a', fontWeight: '500' }}>₹{item.price}</span>
            </div>
          ))}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', color: '#475569' }}>
            <span>Delivery Charges</span>
            <span style={{ color: '#10B981', fontWeight: '600' }}>FREE</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.1rem', color: '#0f172a' }}>
          <span>Total Amount Pay:</span>
          <span style={{ color: '#4C6444' }}>₹{totalBillPrice}</span>
        </div>
      </div>

    </div>
  );
}

export default Checkout;