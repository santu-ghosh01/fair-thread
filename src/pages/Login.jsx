import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { supabase } from '../supabaseClient';

function Login({ setCurrentUser }) {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleanInput = emailOrPhone.trim();

    const isAllNumbers = /^\d+$/.test(cleanInput);
    const hasEmailSymbol = cleanInput.includes('@');

    if (!isAllNumbers && !hasEmailSymbol) {
      toast.error("Please enter a valid 10-digit phone number or an email address.");
      return;
    }

    if (isAllNumbers && cleanInput.length !== 10) {
      toast.error("Mobile numbers must be exactly 10 digits long.");
      return;
    }

    setLoading(true);

    try {
      // Lookup both profile tracks inside a combined single query statement block
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .or(`phone.eq.${cleanInput},email.eq.${cleanInput}`)
        .maybeSingle();

      if (error) throw error;

      if (!user) {
        toast.error("Account not found. Please register a profile first.");
        setLoading(false);
        return;
      }

      if (user.password !== password) {
        toast.error("Incorrect password! Please try again.");
        setLoading(false);
        return;
      }

      setCurrentUser(user);
      toast.success(`Welcome back, ${user.name}! 👋`);

      if (user.role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }

    } catch (error) {
      console.error("Database connection lookup dropped:", error);
      toast.error(`Connection Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '40px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)' }}>
      <h2 style={{ textAlign: 'center', color: '#5C4033', marginBottom: '30px' }}>Welcome Back</h2>
      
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

        <button type="submit" disabled={loading} style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', marginTop: '10px', cursor: loading ? 'not-allowed' : 'pointer', background: '#4C6444', color: 'white', border: 'none', fontWeight: 'bold' }}>
          {loading ? "Authenticating Session..." : "Sign In Safely"}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '25px', color: '#666', fontSize: '0.9rem' }}>
        New to Fair Thread? <Link to="/register" style={{ color: '#4C6444', fontWeight: 'bold', textDecoration: 'none' }}>Create an account</Link>
      </p>
    </div>
  );
}

export default Login;