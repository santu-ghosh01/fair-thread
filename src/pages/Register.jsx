import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register({ setCurrentUser }) {
  const [role, setRole] = useState('buyer'); // 'buyer' or 'seller'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Nadia');
  const [password, setPassword] = useState('');
  const [sellerPic, setSellerPic] = useState(null);

  const navigate = useNavigate();

  const wbDistricts = [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ];

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setSellerPic(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    
    const newUser = {
      name: fullName,
      email: email,
      phone: phone,
      role: role, // 'buyer' or 'seller'
      district: role === 'seller' ? district : null,
      profilePic: sellerPic
    };

    setCurrentUser(newUser);

    // 🎯 Dynamic Role-Based Routing
    if (role === 'seller') {
      alert(`🎉 Artisan Account Created! Moving to the Verification Gateway...`);
      navigate('/seller/verify'); // Redirects seller to their specialized verification gate
    } else {
      alert(`👋 Welcome to Fair Thread, ${fullName}!`);
      navigate('/'); // Redirects standard buyer back to the marketplace shop
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '35px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      <h2 style={{ textAlign: 'center', color: 'var(--earth-brown)', marginBottom: '20px' }}>Join Fair Thread</h2>
      
      {/* Dynamic Selector Switch */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', background: '#f5f5f5', padding: '4px', borderRadius: '10px' }}>
        <button type="button" onClick={() => setRole('buyer')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'buyer' ? '#fff' : 'transparent', boxShadow: role === 'buyer' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>Customer Account</button>
        <button type="button" onClick={() => setRole('seller')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'seller' ? '#fff' : 'transparent', boxShadow: role === 'seller' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>Artisan / Seller</button>
      </div>

      <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Dynamic Image Upload Field for Sellers Only */}
        {role === 'seller' && (
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', background: '#fafafa', padding: '12px', borderRadius: '12px', border: '1px dashed #ccc' }}>
            <div style={{ width: '55px', height: '55px', borderRadius: '50%', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {sellerPic ? <img src={sellerPic} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span>📷</span>}
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: '600', fontSize: '0.8rem' }}>Workshop Owner Photo</label>
              <input type="file" accept="image/*" required onChange={handleImageChange} style={{ fontSize: '0.8rem' }} />
            </div>
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Full Name</label>
          <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Number</label>
            <input type="tel" required maxLength="10" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g,''))} placeholder="10-digit number" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
          </div>
        </div>

        {/* Dynamic District Selection Field for Sellers Only */}
        {role === 'seller' && (
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Regional Workshop Location (District)</label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
              {wbDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Create Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
        </div>

        <button type="submit" className="add-btn" style={{ padding: '13px', borderRadius: '8px', fontSize: '1rem', marginTop: '5px' }}>
          Create {role === 'buyer' ? 'Customer' : 'Artisan'} Account
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: '#666', fontSize: '0.9rem' }}>
        Already registered? <Link to="/login" style={{ color: 'var(--leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Sign In</Link>
      </p>
    </div>
  );
}

export default Register;