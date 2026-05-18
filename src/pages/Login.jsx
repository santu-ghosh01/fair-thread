import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login({ setCurrentUser }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const cleanInput = emailOrPhone.trim();

    // 🔍 1. Run Format Condition Checks
    const isAllNumbers = /^\d+$/.test(cleanInput);
    const hasEmailSymbol = cleanInput.includes('@');

    // 🛑 STRICT HARD GATEWAY: If it's not a 10-digit number AND doesn't have an @, reject it!
    if (!isAllNumbers && !hasEmailSymbol) {
      alert("🛑 Login Failed: Please enter a valid 10-digit phone number or a valid email address containing '@'.");
      return;
    }

    // 🛑 PHONE PARAMETER CHECK: If they tried a phone number but it's not exactly 10 digits
    if (isAllNumbers && cleanInput.length !== 10) {
      alert("🛑 Login Failed: Mobile numbers must be exactly 10 digits long.");
      return;
    }

    // ✅ If it passes the gates above, process authentication smoothly
    if (cleanInput && password.trim()) {
      const isSellerInput = cleanInput.toLowerCase().includes('seller') || cleanInput.toLowerCase().includes('artisan');
      
      const mockUser = {
        name: isAllNumbers ? `Customer_${cleanInput.substring(6)}` : cleanInput.split('@')[0],
        email: isAllNumbers ? `${cleanInput}@fairthread.com` : cleanInput,
        phone: isAllNumbers ? cleanInput : '', 
        role: isSellerInput ? 'seller' : 'buyer',
        district: isSellerInput ? 'Bankura' : 'Kolkata',
        address: { street: '', city: '', pinCode: '', district: 'Kolkata' }
      };
      
      setCurrentUser(mockUser);

      if (mockUser.role === 'seller') {
        alert("🔒 Seller Profile Verified. Accessing Production Panel...");
        navigate('/seller/dashboard');
      } else {
        navigate(-1); // Back to shopping or checkout basket
      }
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '40px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      <h2 style={{ textAlign: 'center', color: 'var(--earth-brown)', marginBottom: '30px' }}>Welcome Back</h2>
      
      <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Email or Mobile Number</label>
          <input 
            type="text" 
            required
            value={emailOrPhone}
            // Protects input lengths dynamically if they start typing a number sequence
            maxLength={/^\d+$/.test(emailOrPhone) ? "10" : "100"}
            onChange={(e) => setEmailOrPhone(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }}
            placeholder="Enter 10-digit phone or email"
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Password</label>
          <input 
            type="password" 
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="add-btn" style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', marginTop: '10px' }}>
          Sign In Safely
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '25px', color: '#666', fontSize: '0.9rem' }}>
        New to Fair Thread? <Link to="/register" style={{ color: 'var(--leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Create an account</Link>
      </p>
    </div>
  );
}

export default Login;