import React, { useState } from 'react';

function SellerPortal() {
  // 1. Core State Controllers
  const [view, setView] = useState('login'); // 'login', 'register', 'verify'
  const [loginMethod, setLoginMethod] = useState('password'); // 'password', 'otp'
  
  // Registration Form States
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Nadia');
  const [password, setPassword] = useState('');
  const [sellerPic, setSellerPic] = useState(null);

  // Verification State
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');

  // WB Districts List for accurate sourcing layout mapping
  const wbDistricts = [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ];

  // Image Upload handler simulation
  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setSellerPic(URL.createObjectURL(e.target.files[0]));
    }
  };

  // Submit Registration & trigger verification codes simulation
  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (phone.length !== 10) {
      alert("Validation Error: Mobile number must be exactly 10 digits.");
      return;
    }
    // Advance to dual verification portal step
    setView('verify');
  };

  const handleVerificationSubmit = (e) => {
    e.preventDefault();
    if (emailOtp === '1234' && phoneOtp === '5678') {
      alert("🎉 Account Verified Successfully! One-number restriction locked database row.");
      setView('login');
    } else {
      alert("❌ Invalid Verification Tokens. Hint: Enter 1234 for Email and 5678 for Phone.");
    }
  };

  return (
    <div style={{ maxWidth: '550px', margin: '40px auto', padding: '30px', background: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      
      {/* Portal Branding Header */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <span style={{ fontSize: '3rem' }}>🧑‍🌾</span>
        <h2 style={{ color: 'var(--earth-brown)', margin: '5px 0' }}>Artisan Seller Hub</h2>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>Grow your traditional craft heritage business across West Bengal</p>
      </div>

      {/* VIEW A: SELLER LOGIN */}
      {view === 'login' && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', background: '#f5f5f5', padding: '5px', borderRadius: '10px' }}>
            <button onClick={() => setLoginMethod('password')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: loginMethod === 'password' ? '#fff' : 'transparent', boxShadow: loginMethod === 'password' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>Password Login</button>
            <button onClick={() => setLoginMethod('otp')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: loginMethod === 'otp' ? '#fff' : 'transparent', boxShadow: loginMethod === 'otp' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>OTP Login</button>
          </div>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem' }}>Registered Mobile Number</label>
              <input type="tel" required maxLength="10" placeholder="Enter 10-digit phone number" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>

            {loginMethod === 'password' ? (
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem' }}>Secret Password</label>
                <input type="password" required placeholder="••••••••" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem' }}>Enter Mobile OTP</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="text" maxLength="4" placeholder="4-digit OTP" style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ccc', textAlign: 'center', letterSpacing: '4px' }} />
                  <button type="button" onClick={() => alert("OTP Token Dispatched to Mobile!")} style={{ padding: '0 15px', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: '8px', cursor: 'pointer' }}>Send OTP</button>
                </div>
              </div>
            )}

            <button type="button" onClick={() => alert("Logging into Dashboard Engine...")} className="add-btn" style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', width: '100%' }}>Secure Access Dashboard →</button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem' }}>New Artisan? <button onClick={() => setView('register')} style={{ background: 'none', border: 'none', color: 'var(--leaf-green)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>Register Your Shop</button></p>
        </div>
      )}

      {/* VIEW B: SELLER REGISTRATION FORM */}
      {view === 'register' && (
        <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #eee', paddingBottom: '5px', color: 'var(--text-main)' }}>Create Seller Account</h3>
          
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', background: '#fafafa', padding: '15px', borderRadius: '12px' }}>
            <div style={{ width: '65px', height: '65px', borderRadius: '50%', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyCenter: 'center', overflow: 'hidden', border: '2px solid var(--leaf-green)' }}>
              {sellerPic ? <img src={sellerPic} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '1.8rem' }}>📷</span>}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '600', fontSize: '0.85rem' }}>Artisan Profile Picture</label>
              <input type="file" accept="image/*" required onChange={handleImageChange} style={{ fontSize: '0.8rem' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Number (Unique Key)</label>
              <input type="tel" required maxLength="10" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g,''))} placeholder="10-digit number" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="artisan@example.com" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Regional Workshop Location (District)</label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff' }}>
              {wbDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Create Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc' }} />
          </div>

          <button type="submit" className="add-btn" style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', width: '100%', marginTop: '10px' }}>Send Verification Gate Codes →</button>
          <p style={{ textAlign: 'center', margin: '5px 0 0 0', fontSize: '0.9rem' }}>Already registered? <button type="button" onClick={() => setView('login')} style={{ background: 'none', border: 'none', color: 'var(--leaf-green)', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>Sign In</button></p>
        </form>
      )}

      {/* VIEW C: MANDATORY DUAL VERIFICATION OVERLAY SCREEN */}
      {view === 'verify' && (
        <form onSubmit={handleVerificationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ background: '#fff8e1', padding: '15px', borderRadius: '12px', borderLeft: '4px solid #ffb300' }}>
            <h4 style={{ margin: '0 0 4px 0', color: '#b78103' }}>Verification Mandatory</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#666' }}>We sent separate authentication keys to maximize platform safety.</p>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem' }}>Enter Email Verification Code</label>
            <input type="text" required value={emailOtp} onChange={(e) => setEmailOtp(e.target.value)} placeholder="Enter code sent to email (1234)" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', textAlign: 'center', letterSpacing: '2px' }} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem' }}>Enter Mobile SMS OTP</label>
            <input type="text" required value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} placeholder="Enter SMS text code (5678)" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', textAlign: 'center', letterSpacing: '2px' }} />
          </div>

          <button type="submit" className="add-btn" style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', width: '100%', backgroundColor: 'var(--leaf-green)' }}>Verify & Complete Registration ✓</button>
        </form>
      )}

    </div>
  );
}

export default SellerPortal;