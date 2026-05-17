import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login({ setCurrentUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    
    // Academic Mock Authentication
    if (email.trim() && password.trim()) {
      const mockUser = {
        name: email.split('@')[0], // Uses the email prefix as a default name
        email: email,
        profilePic: null,
        address: ''
      };
      
      setCurrentUser(mockUser);
      navigate(-1); // Automatically goes back to their previous page (like Cart or Home)
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '40px', background: 'white', borderRadius: '24px', boxShadow: '0 10px 40px var(--shadow)' }}>
      <h2 style={{ textAlign: 'center', color: 'var(--earth-brown)', marginBottom: '30px' }}>Welcome Back</h2>
      
      <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Email Address</label>
          <input 
            type="email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }}
            placeholder="enter your email"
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
          Sign In
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '25px', color: '#666', fontSize: '0.9rem' }}>
        New to Fair Thread? <Link to="/register" style={{ color: 'var(--leaf-green)', fontWeight: 'bold', textDecoration: 'none' }}>Create an account</Link>
      </p>
    </div>
  );
}

export default Login;