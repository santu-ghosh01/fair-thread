import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Checkout({ currentUser, cartItems, setCartItems }) {
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState(1); 
  const [paymentMethod, setPaymentMethod] = useState('upi');

  // Address Input States
  const [useProfileAddress, setUseProfileAddress] = useState(false);
  const [manualAddress, setManualAddress] = useState('');

  // UPI Mode States
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Card Mode States
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      toast.error("Access Denied: Please log in to synchronize secure session parameters!");
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const totalBillPrice = cartItems ? cartItems.reduce((acc, item) => acc + (item.price || 0), 0) : 0;

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (useProfileAddress) {
      const p = currentUser?.address;
      if (!p?.street && !p?.city && !p?.pinCode) {
        toast.error("Your profile registry doesn't have a saved address. Please specify it manually!");
        return;
      }
    } else if (!manualAddress.trim()) {
      toast.error("Please provide a destination delivery address!");
      return;
    }
    setCheckoutStep(2);
  };

  const handleVerifyUPI = () => {
    if (!upiId.includes('@')) {
      toast.error("Please enter a valid UPI format handle (e.g. user@okaxis)");
      return;
    }
    const verifyToast = toast.loading("Checking secure handle availability...");
    setTimeout(() => {
      setIsUpiVerified(true);
      toast.success("UPI ID Handle Verified ✓", { id: verifyToast });
    }, 1000);
  };

  const handleFinalizeTransaction = async (e) => {
    e.preventDefault();

    if (paymentMethod === 'upi' && !showQR && !isUpiVerified) {
      toast.error("Please verify your UPI ID handle before proceeding!");
      return;
    }
    if (paymentMethod === 'card' && (cardNumber.length < 16 || cvv.length < 3)) {
      toast.error("Please fill your banking card authentication inputs accurately.");
      return;
    }

    setProcessingPayment(true);
    const paymentToastId = toast.loading("Processing secure sandbox transaction clearance...");

    let finalShippingDestination = "";
    if (useProfileAddress) {
      const p = currentUser?.address;
      finalShippingDestination = `${p?.street || ''}, ${p?.city || ''} - ${p?.pinCode || ''}`;
    } else {
      finalShippingDestination = manualAddress.trim();
    }

    try {
      // Core loop: Write rows to your orders database history tables and sync indicators
      for (const item of cartItems) {
        await supabase.rpc('increment_purchase_count', { target_product_id: item.id });

        const { error: orderError } = await supabase
          .from('orders')
          .insert([
            {
              user_id: currentUser?.id, 
              buyer_name: currentUser?.name || 'Anonymous Client',
              product_id: item.id,
              product_name: item.name,
              price: item.price,
              image_url: item.image_url,
              shipping_address: finalShippingDestination
            }
          ]);
        
        if (orderError) throw orderError;
      }

      toast.success("🎉 Payment Authorized! Order processed and written to logs.", { id: paymentToastId, duration: 5000 });
      
      if (typeof setCartItems === 'function') {
        setCartItems([]);
      }
      navigate('/my-orders'); // Redirect straight to history page timeline
    } catch (err) {
      console.error(err);
      toast.error("Transaction confirmation timed out: " + err.message, { id: paymentToastId });
    } finally {
      setProcessingPayment(false);
    }
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', padding: '20px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <h3>Your shopping catalog session is empty.</h3>
        <button onClick={() => navigate('/')} style={{ marginTop: '15px', padding: '10px 20px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Return to Home</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1050px', margin: '40px auto', padding: '0 20px', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '30px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif' }}>
      
      {/* LEFT COLUMN: STEPS HUB */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        
        <div style={{ display: 'flex', gap: '30px', marginBottom: '35px', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>
          <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: checkoutStep === 1 ? '#4C6444' : '#94a3b8', borderBottom: checkoutStep === 1 ? '2.5px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-17.5px' }}>1. DELIVERY LOCATION</span>
          <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: checkoutStep === 2 ? '#4C6444' : '#94a3b8', borderBottom: checkoutStep === 2 ? '2.5px solid #4C6444' : 'none', paddingBottom: '15px', marginBottom: '-17.5px' }}>2. PAYMENT SELECTOR</span>
        </div>

        {/* STEP 1: LOGISTICS SPECIFICATION */}
        {checkoutStep === 1 && (
          <form onSubmit={handleProceedToPayment} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.2rem', color: '#1e293b' }}>Select Shipping Destination</h3>
            
            {currentUser?.address?.street ? (
              <label style={{ display: 'flex', alignItems: 'start', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' }}>
                <input type="checkbox" checked={useProfileAddress} onChange={(e) => setUseProfileAddress(e.target.checked)} style={{ marginTop: '4px' }} />
                <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: '1.5' }}>
                  <strong>Use Saved Profile Registry Address</strong>
                  <div style={{ marginTop: '4px', color: '#64748b' }}>
                    {currentUser.address.street}, {currentUser.address.city} - {currentUser.address.pinCode} ({currentUser.address.district || 'West Bengal'})
                  </div>
                </div>
              </label>
            ) : (
              <div style={{ fontSize: '0.85rem', color: '#64748b', background: '#fffbeb', padding: '12px 16px', borderRadius: '8px', border: '1px solid #fef3c7' }}>
                💡 Tip: You can save a default address on your account Profile page to skip manual typing.
              </div>
            )}

            {!useProfileAddress && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.85rem', color: '#475569' }}>Destination Street Address</label>
                <textarea required rows="4" value={manualAddress} onChange={(e) => setManualAddress(e.target.value)} placeholder="Type down your complete target location address info (Building, House No, Landmark, Locality, PIN Code)..." style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'vertical' }} />
              </div>
            )}

            <button type="submit" style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.95rem', cursor: 'pointer', marginTop: '10px' }}>
              Proceed to Payment Options ➔
            </button>
          </form>
        )}

        {/* STEP 2: PAYMENT METHOD CONFIGURATION */}
        {checkoutStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>Select Payment Method</h3>
              <button type="button" onClick={() => setCheckoutStep(1)} style={{ background: 'none', border: 'none', color: '#4C6444', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' }}>🪃 Modify Address</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid', borderColor: paymentMethod === 'upi' ? '#4C6444' : '#e2e8f0', backgroundColor: paymentMethod === 'upi' ? '#f4f6f4' : '#fff', borderRadius: '8px', cursor: 'pointer' }}>
                <input type="radio" name="payMethod" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} style={{ accentColor: '#4C6444' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    ⚡ UPI <span>(GPay / PhonePe / Paytm / BHIM)</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Authorize instant orders via custom virtual addresses or direct barcode scans.</div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid', borderColor: paymentMethod === 'card' ? '#4C6444' : '#e2e8f0', backgroundColor: paymentMethod === 'card' ? '#f4f6f4' : '#fff', borderRadius: '8px', cursor: 'pointer' }}>
                <input type="radio" name="payMethod" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ accentColor: '#4C6444' }} />
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#0f172a' }}>💳 Credit / Debit Card</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Visa, MasterCard, and secure local RuPay cards accepted.</div>
                </div>
              </label>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
              
              {/* UPI SUBFORM */}
              {paymentMethod === 'upi' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#f8fafc', padding: '4px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <button type="button" onClick={() => setShowQR(false)} style={{ padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', backgroundColor: !showQR ? 'white' : 'transparent', boxShadow: !showQR ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', color: !showQR ? '#334155' : '#64748b' }}>Enter UPI VPA ID</button>
                    <button type="button" onClick={() => setShowQR(true)} style={{ padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', backgroundColor: showQR ? 'white' : 'transparent', boxShadow: showQR ? '0 1px 3px rgba(0,0,0,0.05)' : 'none', color: showQR ? '#334155' : '#64748b' }}>Scan QR Code</button>
                  </div>

                  {!showQR ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Virtual Payment Address (VPA ID Handle)</label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="text" disabled={processingPayment || isUpiVerified} value={upiId} onChange={(e) => setUpiId(e.target.value.trim())} placeholder="e.g., santughosh@okaxis" style={{ flex: 1, padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
                        <button type="button" onClick={handleVerifyUPI} disabled={processingPayment || isUpiVerified} style={{ padding: '11px 20px', backgroundColor: isUpiVerified ? '#10B981' : '#0f172a', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
                          {isUpiVerified ? '✓ Verified' : 'Verify'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', background: '#fafafa', padding: '20px', borderRadius: '12px', border: '1px solid #eee', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '130px', height: '130px', backgroundColor: '#333', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', border: '6px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', fontSize: '2rem' }}>
                        📲
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500' }}>Scan the dynamic sandbox transaction matrix layout using any active smartphone UPI scanner</span>
                    </div>
                  )}

                  <button onClick={handleFinalizeTransaction} disabled={processingPayment} style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: processingPayment ? 'not-allowed' : 'pointer', marginTop: '10px' }}>
                    {processingPayment ? "Synchronizing core secure bank assets..." : `Pay Securely via UPI • ₹${totalBillPrice}`}
                  </button>
                </div>
              )}

              {/* CARD SUBFORM */}
              {paymentMethod === 'card' && (
                <form onSubmit={handleFinalizeTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Card Number</label>
                    <input type="text" required maxLength="16" disabled={processingPayment} value={cardNumber} onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,''))} placeholder="4000 1234 5678 9010" style={{ width: '100%', padding: '11px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: '600', color: '#475569' }}>Cardholder Full Name</label>
                    <input type="text" required disabled={processingPayment} value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem' }} />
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

                  <button type="submit" disabled={processingPayment} style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: processingPayment ? 'not-allowed' : 'pointer', marginTop: '15px' }}>
                    {processingPayment ? "Decrypting gateway variables..." : `Authorize Payment • ₹${totalBillPrice}`}
                  </button>
                </form>
              )}

            </div>
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: INVOICE BREAKDOWN */}
      <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e2e8f0', height: 'fit-content', position: 'sticky', top: '100px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <h4 style={{ margin: '0 0 16px 0', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.8rem', fontWeight: '700', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>PRICE DETAILS ({cartItems ? cartItems.length : 0} Items)</h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
          {cartItems && cartItems.map((item, idx) => (
            <div key={`${item.id}_${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', color: '#475569' }}>
              <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
              <span style={{ color: '#0f172a', fontWeight: '500' }}>₹{item.price}</span>
            </div>
          ))}
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', color: '#475569' }}>
            <span>Logistics Delivery Fee</span>
            <span style={{ color: '#10B981', fontWeight: '600' }}>FREE</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.1rem', color: '#0f172a' }}>
          <span>Total Order Price:</span>
          <span style={{ color: '#4C6444' }}>₹{totalBillPrice}</span>
        </div>
      </div>

    </div>
  );
}

export default Checkout;