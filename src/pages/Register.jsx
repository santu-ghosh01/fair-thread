import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient'; // 👈 Import our cloud connection bridge

function Register({ setCurrentUser }) {
  const [role, setRole] = useState('buyer'); // 'buyer' or 'seller'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Nadia');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const wbDistricts = [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ];

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    // 🛑 Hard Validation Gate: Check 10-Digit Mobile Metric
    if (phone.length !== 10) {
      alert("Validation Error: Mobile number must be exactly 10 digits.");
      return;
    }

    setLoading(true);

    try {
      // 🔍 Step 1: Check if the phone number already exists (Enforces one number = one account)
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('phone')
        .eq('phone', phone)
        .maybeSingle();

      if (existingUser) {
        alert("🛑 Registration Failed: This mobile number is already registered to another account.");
        setLoading(false);
        return;
      }

      // 📤 Step 2: Push new user row payload to your cloud database table
      const { data, error: insertError } = await supabase
        .from('users')
        .insert([
          {
            name: fullName,
            email: email || null,
            phone: phone,
            password: password, // Note: In a production build, this would be encrypted
            role: role,
            district: role === 'seller' ? district : null
          }
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      // Log the newly registered account into the local React session state
      setCurrentUser(data);

      // 🎯 Step 3: Dynamic Routing depending on Account Role
      if (role === 'seller') {
        alert(`🎉 Artisan Account Registered for ${fullName}! Moving to Verification Gateway...`);
        navigate('/seller/verify');
      } else {
        alert(`👋 Welcome to Fair Thread, ${fullName}!`);
        navigate('/');
      }

    } catch (error) {
      console.error("Supabase Error:", error);
      alert(`🛑 Connection Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '35px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      <h2 style={{ textAlign: 'center', color: 'var(--earth-brown)', marginBottom: '20px' }}>Join Fair Thread</h2>
      
      {/* Dynamic Selector Switch */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', background: '#f5f5f5', padding: '4px', borderRadius: '10px' }}>
        <button type="button" disabled={loading} onClick={() => setRole('buyer')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'buyer' ? '#fff' : 'transparent', boxShadow: role === 'buyer' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>Customer Account</button>
        <button type="button" disabled={loading} onClick={() => setRole('seller')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'seller' ? '#fff' : 'transparent', boxShadow: role === 'seller' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none' }}>Artisan / Seller</button>
      </div>

      <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Full Name</label>
          <input type="text" required disabled={loading} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Number</label>
            <input type="tel" required maxLength="10" disabled={loading} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g,''))} placeholder="10-digit number" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Address</label>
            <input type="email" required disabled={loading} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
          </div>
        </div>

        {/* Dynamic District Selection Field for Sellers Only */}
        {role === 'seller' && (
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Regional Workshop Location (District)</label>
            <select disabled={loading} value={district} onChange={(e) => setDistrict(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
              {wbDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Create Password</label>
          <input type="password" required disabled={loading} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
        </div>

        <button type="submit" className="add-btn" disabled={loading} style={{ padding: '13px', borderRadius: '8px', fontSize: '1rem', marginTop: '5px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
          {loading ? "Syncing to Cloud SQL..." : `Create ${role === 'buyer' ? 'Customer' : 'Artisan'} Account`}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: '#666', fontSize: '0.9rem' }}>
        Already registered? <Link to="/login" style={{ color: 'var(--leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Sign In</Link>
      </p>
    </div>
  );
}

export default Register;