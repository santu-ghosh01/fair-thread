import React from 'react';
import { useNavigate } from 'react-router-dom';

function Cart({ currentUser, cartItems = [] }) {
  const navigate = useNavigate();

  // Calculate the total basket amount dynamically
  const totalAmount = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your basket is empty! Add some artisan crafts before checking out.");
      return;
    }
    
    // 🛑 SECURITY GATE A: Intercept if the logged-in account is a Seller
    if (currentUser && currentUser.role === 'seller') {
      alert("🛑 Access Denied: Artisan accounts are restricted to workshop management and cannot place customer orders.");
      return;
    }

    // 🛑 SECURITY GATE B: Intercept if browsing as a Guest
    if (!currentUser) {
      alert("Please log in or register as a Customer to complete your order. Your basket items are saved safely!");
      navigate('/login');
    } else {
      // ✅ Proceed smoothly to Place Order flow for standard customers
      alert(`Proceeding to checkout for customer: ${currentUser.name}. Total: ₹${totalAmount}`);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px', animation: 'fadeIn 0.3s ease' }}>
      <h2 style={{ color: 'var(--earth-brown)', marginBottom: '20px', borderBottom: '2px solid #f1f2f2', paddingBottom: '10px' }}>
        Your Collection Basket
      </h2>

      {/* Account Status Indicator */}
      <div style={{ marginBottom: '20px' }}>
        {currentUser ? (
          currentUser.role === 'seller' ? (
            <div style={{ padding: '12px 20px', background: '#ffebee', color: '#c62828', borderRadius: '8px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🛑 Logged in as Artisan Workshop Account ({currentUser.email}). Order Placement Disabled.
            </div>
          ) : (
            <div style={{ color: '#666', fontSize: '0.95rem' }}>
              👤 Customer Account: <b>{currentUser.email}</b>
            </div>
          )
        ) : (
          <div style={{ color: '#666', fontSize: '0.95rem' }}>
            🍃 Browsing securely as a **Guest Customer**.
          </div>
        )}
      </div>

      {/* Dynamic Item Rendering Content Box */}
      <div style={{ background: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 20px var(--shadow)', marginBottom: '30px' }}>
        {cartItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <span style={{ fontSize: '4rem' }}>🛒</span>
            <h4 style={{ marginTop: '15px', color: '#555' }}>Your basket is currently empty.</h4>
            <p style={{ color: '#888', fontSize: '0.9rem' }}>Go back to the homepage to explore regional West Bengal crafts!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {cartItems.map((item, index) => (
              <div 
                key={index} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '15px 20px', 
                  borderBottom: index !== cartItems.length - 1 ? '1px solid #f1f2f2' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '2rem' }}>
                    {item.category === 'Pottery' ? '🏺' : item.category === 'Clothing' ? '🧵' : item.category === 'Home Decor' ? '🖼️' : '🌱'}
                  </span>
                  <div>
                    <h4 style={{ margin: 0, color: 'var(--text-main)' }}>{item.name}</h4>
                    <small style={{ color: '#888' }}>Origin: {item.district} District</small>
                  </div>
                </div>
                <span style={{ fontWeight: '600', color: 'var(--earth-brown)' }}>₹{item.price}</span>
              </div>
            ))}

            {/* Price Calculations Total Summary Row */}
            <div style={{ display: 'flex', justifyBetween: 'space-between', justifyContent: 'space-between', marginTop: '20px', paddingTop: '20px', borderTop: '2px dashed #f1f2f2', fontWeight: 'bold', fontSize: '1.2rem' }}>
              <span>Total Basket Value:</span>
              <span style={{ color: 'var(--leaf-green)' }}>₹{totalAmount}</span>
            </div>
          </div>
        )}
      </div>

      {/* Checkout Action Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          onClick={handleCheckout}
          className="add-btn" 
          disabled={currentUser?.role === 'seller'} // Disables the button completely if it's a seller
          style={{ 
            padding: '16px 40px', 
            borderRadius: '50px', 
            fontSize: '1.05rem', 
            fontWeight: '600',
            backgroundColor: currentUser?.role === 'seller' ? '#ccc' : 'var(--leaf-green)',
            cursor: currentUser?.role === 'seller' ? 'not-allowed' : 'pointer',
            boxShadow: currentUser?.role === 'seller' ? 'none' : '0 4px 15px rgba(45, 90, 39, 0.2)' 
          }}
        >
          {currentUser?.role === 'seller' ? "Ordering Blocked for Sellers" : "Proceed to Order Form →"}
        </button>
      </div>
    </div>
  );
}

export default Cart;