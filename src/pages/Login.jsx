import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient'; // 👈 Connects to your live cloud database engine

function Login({ setCurrentUser }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleanInput = emailOrPhone.trim();

    // 🔍 1. Identify input patterns
    const isAllNumbers = /^\d+$/.test(cleanInput);
    const hasEmailSymbol = cleanInput.includes('@');

    // 🛑 STRICT FRONTEND GATEWAYS
    if (!isAllNumbers && !hasEmailSymbol) {
      alert("🛑 Login Failed: Please enter a valid 10-digit phone number or an email address containing '@'.");
      return;
    }

    if (isAllNumbers && cleanInput.length !== 10) {
      alert("🛑 Login Failed: Mobile numbers must be exactly 10 digits long.");
      return;
    }

    setLoading(true);

    try {
      // 🎯 2. Query your live Supabase cloud database
      // This checks BOTH the email and phone columns in a single, efficient query path!
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .or(`phone.eq.${cleanInput},email.eq.${cleanInput}`)
        .maybeSingle();

      if (error) throw error;

      if (!user) {
        alert("🛑 Login Failed: No account matching those credentials exists. Please sign up first!");
        setLoading(false);
        return;
      }

      // 🔐 3. Password Verification Check
      if (user.password !== password) {
        alert("❌ Invalid Credentials: The password you entered is incorrect. Please try again.");
        setLoading(false);
        return;
      }

      // ✅ 4. Set global session state with the real cloud database row data
      setCurrentUser(user);

      // 🎯 5. Dynamic Role-Based Routing Gate
      if (user.role === 'seller') {
        alert(`🔒 Artisan Profile Verified for ${user.name}. Opening Production Panel...`);
        navigate('/seller/dashboard');
      } else {
        alert(`👋 Welcome back, ${user.name}!`);
        navigate(-1); // Seamlessly drops standard buyers back to their shopping grid view
      }

    } catch (error) {
      console.error("Authentication Error:", error);
      alert(`🛑 Connection Timeout: ${error.message}`);
    } finally {
      setLoading(false);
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
            disabled={loading}
            value={emailOrPhone}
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
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="add-btn" disabled={loading} style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', marginTop: '10px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
          {loading ? "Authenticating via Cloud..." : "Sign In Safely"}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '25px', color: '#666', fontSize: '0.9rem' }}>
        New to Fair Thread? <Link to="/register" style={{ color: 'var(--leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Create an account</Link>
      </p>
    </div>
  );
}

export default Login;