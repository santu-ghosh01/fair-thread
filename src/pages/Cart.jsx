import React from 'react';
import { useNavigate } from 'react-router-dom';

function Cart({ currentUser }) {
  const navigate = useNavigate();

  // Mock checkout action handler
  const handleCheckout = () => {
    if (!currentUser) {
      // 🛑 Intercept: User is a guest! Forward to login without clearing state
      alert("Please log in or register to complete your order. Your collection is saved!");
      navigate('/login');
    } else {
      // ✅ Authorized: Move directly to step 2 (Place Order / Shipping)
      alert(`Proceeding to checkout for ${currentUser.name}...`);
      // We will map this route next!
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px', animation: 'fadeIn 0.3s ease' }}>
      <h2 style={{ color: 'var(--earth-brown)', marginBottom: '20px', borderBottom: '2px solid #f1f2f2', paddingBottom: '10px' }}>
        Your Collection Basket
      </h2>

      {/* For your presentation layout placeholder */}
      <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 4px 20px var(--shadow)', marginBottom: '30px', textAlign: 'center' }}>
        <p style={{ color: '#666', fontSize: '1.1rem' }}>
          {currentUser ? `Logged in as: ${currentUser.email}` : "Browsing as Guest Customer"}
        </p>
        <span style={{ fontSize: '4rem' }}>🛒</span>
        <h4 style={{ marginTop: '15px' }}>Review your selected regional artisan crafts before payment.</h4>
      </div>

      {/* Checkout Action Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          onClick={handleCheckout}
          className="add-btn" 
          style={{ 
            padding: '16px 40px', 
            borderRadius: '50px', 
            fontSize: '1.05rem', 
            fontWeight: '600',
            boxShadow: '0 4px 15px rgba(45, 90, 39, 0.2)' 
          }}
        >
          Proceed to Order Form →
        </button>
      </div>
    </div>
  );
}

export default Cart;