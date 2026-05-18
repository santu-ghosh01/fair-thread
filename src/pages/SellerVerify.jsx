import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SellerVerify() {
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const navigate = useNavigate();

  const handleVerify = (e) => {
    e.preventDefault();
    if (emailOtp === '1234' && phoneOtp === '5678') {
      alert("🎉 Verification successful! Your phone number is now registered as your unique account ID.");
      navigate('/seller/dashboard');
    } else {
      alert("Verification failed. Try entering 1234 for Email and 5678 for Phone.");
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '60px auto', padding: '35px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      <h3 style={{ color: 'var(--earth-brown)', marginBottom: '15px' }}>🔒 Artisan Dual Verification Gate</h3>
      <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '20px' }}>To prevent duplicate profiles, enter the codes sent to your email and phone.</p>
      
      <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Verification Code</label>
          <input type="text" required placeholder="Hint: 1234" value={emailOtp} onChange={e => setEmailOtp(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', textAlign: 'center' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Text SMS OTP</label>
          <input type="text" required placeholder="Hint: 5678" value={phoneOtp} onChange={e => setPhoneOtp(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', textAlign: 'center' }} />
        </div>
        <button type="submit" className="add-btn" style={{ padding: '14px', borderRadius: '8px' }}>Verify and Open Dashboard</button>
      </form>
    </div>
  );
}

export default SellerVerify;