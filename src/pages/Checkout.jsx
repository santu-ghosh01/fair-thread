import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Checkout({ currentUser, cartItems, setCartItems }) {
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState(1); // Stepper: 1 = Address, 2 = Payment

  // Address State Vectors
  const [useProfileAddress, setUseProfileAddress] = useState(false);
  const [manualAddress, setManualAddress] = useState('');

  // Fake Payment Card Details States
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  const totalBillPrice = cartItems.reduce((acc, item) => acc + (item.price || 0), 0);

  // Address Stage Progression
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    
    if (useProfileAddress) {
      const p = currentUser?.address;
      if (!p?.street && !p?.city && !p?.pinCode) {
        toast.error("Your profile registry doesn't have a saved address. Please uncheck and write it down!");
        return;
      }
    } else if (!manualAddress.trim()) {
      toast.error("Please specify a shipping destination address!");
      return;
    }
    
    setCheckoutStep(2); // Progress to transaction screen
  };

  // Final Payment Processing Form Submission
  const handleFinalizeTransaction = async (e) => {
    e.preventDefault();
    
    if (cardNumber.length < 16 || cvv.length < 3) {
      toast.error("Please complete the payment card authorization matrices accurately.");
      return;
    }

    setProcessingPayment(true);
    const paymentToastId = toast.loading("Connecting to simulated secure payment clearing network...");

    try {
      // Loop concurrently and increment cloud database purchase tracking arrays
      for (const item of cartItems) {
        const { error } = await supabase.rpc('increment_purchase_count', { target_product_id: item.id });
        if (error) throw error;
      }

      toast.success("💳 Simulated Payment Authorized! Order written to database logs live.", { id: paymentToastId, duration: 5000 });
      
      // Flush client basket structures cleanly
      if (typeof setCartItems === 'function') {
        setCartItems([]);
      }
      
      navigate('/'); // Route back to marketplace landing grid
    } catch (err) {
      console.error(err);
      toast.error("Transaction confirmation timed out.", { id: paymentToastId });
    } finally {
      setProcessingPayment(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', padding: '20px' }}>
        <h3>Your shopping cart session is empty.</h3>
        <button onClick={() => navigate('/')} style={{ marginTop: '15px', padding: '10px 20px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Return to Marketplace</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif' }}>
      
      {/* LEFT COLUMN: ACTIVE WORKFLOW PROGRESSION STEPPER */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid #efefef' }}>
        
        {/* Stepper Status Indicators */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
          <span style={{ fontWeight: 'bold', color: checkoutStep === 1 ? '#4C6444' : '#888', borderBottom: checkoutStep === 1 ? '2px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-16px' }}>1. Shipping Address</span>
          <span style={{ fontWeight: 'bold', color: checkoutStep === 2 ? '#4C6444' : '#888', borderBottom: checkoutStep === 2 ? '2px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-16px' }}>2. Secure Payment</span>
        </div>

        {/* STEP 1 LAYOUT VIEW: SHIPPING ADDRESS */}
        {checkoutStep === 1 && (
          <form onSubmit={handleProceedToPayment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ margin: 0, color: '#333' }}>Where should we deliver your crafts?</h3>
            
            {currentUser?.address?.street ? (
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#F9FAFB', padding: '14px', borderRadius: '8px', border: '1px solid #E5E7EB', cursor: 'pointer' }}>
                <input type="checkbox" checked={useProfileAddress} onChange={(e) => setUseProfileAddress(e.target.checked)} />
                <div style={{ fontSize: '0.9rem', color: '#444' }}>
                  <strong>Use Pre-Saved Profile Address Registry:</strong>
                  <div style={{ marginTop: '4px', color: '#666' }}>
                    {currentUser.address.street}, {currentUser.address.city} - {currentUser.address.pinCode}
                  </div>
                </div>
              </label>
            ) : (
              <div style={{ fontSize: '0.85rem', color: '#666', background: '#FDF8F2', padding: '12px', borderRadius: '8px', border: '1px solid #F3E8DC' }}>
                💡 Tip: You can configure a pre-saved default address inside your <strong>Profile Dashboard Settings</strong> page.
              </div>
            )}

            {!useProfileAddress && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.88rem' }}>Write Destination Shipping Address Manual Parameters</label>
                <textarea required rows="4" value={manualAddress} onChange={(e) => setManualAddress(e.target.value)} placeholder="Enter full address details: House No., Locality, Landmark, City, District, PIN Code..." style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', resize: 'vertical', fontSize: '0.9rem', fontFamily: 'inherit' }} />
              </div>
            )}

            <button type="submit" style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', marginTop: '10px' }}>Proceed to Simulated Payment ➔</button>
          </form>
        )}

        {/* STEP 2 LAYOUT VIEW: FAKE SIMULATED PAYMENT GATEWAY CARD SCREEN */}
        {checkoutStep === 2 && (
          <form onSubmit={handleFinalizeTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#333' }}>Secure Payment Sandbox</h3>
              <button type="button" onClick={() => setCheckoutStep(1)} style={{ background: 'none', border: 'none', color: '#4C6444', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' }}>🪃 Back to Address</button>
            </div>

            {/* Simulated Digital Credit Card Graphic Component Layout Layer */}
            <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '24px', borderRadius: '14px', color: 'white', boxShadow: '0 8px 20px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: '25px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}><span style={{ fontSize: '1.2rem', fontWeight: 'bold', fontStyle: 'italic', color: '#cbd5e1' }}>FAIR THREAD PLATINUM</span><span style={{ fontSize: '1.5rem' }}>💳</span></div>
              <div style={{ fontSize: '1.3rem', letterSpacing: '3px', fontFamily: 'monospace', color: '#f8fafc' }}>{cardNumber ? cardNumber.replace(/(.{4})/g, '$1 ') : '•••• •••• •••• ••••'}</div>
              <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}>
                <div><div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '2px' }}>Cardholder Name</div><div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{cardName || 'SANTU GHOSH'}</div></div>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <div><div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '2px' }}>Expiry</div><div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{expiry || 'MM/YY'}</div></div>
                  <div><div style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '2px' }}>CVV</div><div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{cvv || '•••'}</div></div>
                </div>
              </div>
            </div>

            {/* Sandbox Input Fields Array */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600' }}>Card Number</label>
                <input type="text" required maxLength="16" disabled={processingPayment} value={cardNumber} onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,''))} placeholder="4000 1234 5678 9010" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', fontFamily: 'monospace', fontSize: '1rem' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600' }}>Cardholder Full Name</label>
                <input type="text" required disabled={processingPayment} value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', fontSize: '0.95rem' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600' }}>Expiry Date (MM/YY)</label>
                  <input type="text" required maxLength="5" disabled={processingPayment} value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="11/29" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', fontSize: '0.95rem', textAlign: 'center' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600' }}>CVV Security Code</label>
                  <input type="password" required maxLength="3" disabled={processingPayment} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g,''))} placeholder="123" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', fontSize: '0.95rem', textAlign: 'center' }} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={processingPayment} style={{ width: '100%', padding: '15px', backgroundColor: '#10B981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.05rem', cursor: processingPayment ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(16,185,129,0.2)' }}>
              {processingPayment ? "Processing Sandbox Gateway Sync..." : `Authorize Secure Simulated Payment • ₹${totalBillPrice}`}
            </button>
          </form>
        )}

      </div>

      {/* RIGHT COLUMN: REVENUE & ORDER BASKET BILL SUMMARY BRIEFCASE CARD */}
      <div style={{ background: '#FAF9F6', padding: '30px', borderRadius: '16px', border: '1px solid #E6E2DA', height: 'fit-content' }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#5C4033', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.85rem', fontWeight: '700' }}>Order Basket Summary</h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '220px', overflowY: 'auto', paddingRight: '4px', marginBottom: '20px' }}>
          {cartItems.map((item, idx) => (
            <div key={`${item.id}_${idx}`} style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', color: '#444' }}>
              <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
              <strong style={{ color: '#333' }}>₹{item.price}</strong>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '2px dashed #D6D1C4', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.15rem', color: '#111' }}>
          <span>Total Valuation:</span>
          <span style={{ color: '#4C6444' }}>₹{totalBillPrice}</span>
        </div>
      </div>

    </div>
  );
}

export default Checkout;