import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { supabase } from '../supabaseClient';

function Register({ setCurrentUser }) {
  const [role, setRole] = useState('buyer');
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
    
    if (phone.length !== 10) {
      toast.error("Validation Error: Mobile number must be exactly 10 digits!");
      return;
    }

    setLoading(true);

    try {
      // 🔍 Structural check looking up existing entries via index maps
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('phone')
        .eq('phone', phone)
        .maybeSingle();

      if (existingUser) {
        toast.error("Registration Failed: This mobile number is already in use.");
        setLoading(false);
        return;
      }

      // 📤 Write profile metadata down to your cloud user rows configuration
      const { data, error: insertError } = await supabase
        .from('users')
        .insert([
          {
            name: fullName,
            email: email || null,
            phone: phone,
            password: password,
            role: role,
            district: role === 'seller' ? district : null
          }
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      setCurrentUser(data);
      toast.success(`Welcome to Fair Thread, ${fullName}! 🎉`);

      if (role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }

    } catch (error) {
      console.error("Supabase user ingestion failure:", error);
      toast.error(`Connection Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '35px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}>
      <h2 style={{ textAlign: 'center', color: '#5C4033', marginBottom: '20px' }}>Join Fair Thread</h2>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', background: '#f5f5f5', padding: '4px', borderRadius: '10px' }}>
        <button type="button" disabled={loading} onClick={() => setRole('buyer')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'buyer' ? '#fff' : 'transparent', boxShadow: role === 'buyer' ? '0 2px 5px rgba(0,0,0,0.05)' : 'none' }}>Customer Account</button>
        <button type="button" disabled={loading} onClick={() => setRole('seller')} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', backgroundColor: role === 'seller' ? '#fff' : 'transparent', boxShadow: role === 'seller' ? '0 2px 5px rgba(0,0,0,0.05)' : 'none' }}>Artisan / Seller</button>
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

        <button type="submit" disabled={loading} style={{ padding: '13px', borderRadius: '8px', fontSize: '1rem', marginTop: '5px', cursor: loading ? 'not-allowed' : 'pointer', background: '#4C6444', color: 'white', border: 'none', fontWeight: 'bold' }}>
          {loading ? "Writing Registry Credentials..." : `Create ${role === 'buyer' ? 'Customer' : 'Artisan'} Account`}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: '#666', fontSize: '0.9rem' }}>
        Already registered? <Link to="/login" style={{ color: '#4C6444', fontWeight: 'bold', textDecoration: 'none' }}>Sign In</Link>
      </p>
    </div>
  );
}

export default Register;