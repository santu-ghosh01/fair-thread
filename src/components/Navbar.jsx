import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

function Navbar({ currentUser, setCurrentUser, cartCount, onOpenCart }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fair_thread_cart');
    toast.success("Logged out successfully. See you soon! 👋");
    navigate('/');
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '18px 40px',
      background: '#0B0F19', 
      borderBottom: '1px solid #1F2937', 
      
      /* ⚡ FIXED POSITIONING UPDATE: Solves the absolute overlay layering bug completely */
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      boxSizing: 'border-box',
      zIndex: 10000, // Forces the header to float safely on top of all absolute layout grids
      
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      
      {/* 🚀 LOGO TYPOGRAPHY */}
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h2 style={{ 
          margin: 0, 
          color: '#F8FAFC', 
          fontWeight: '800', 
          fontSize: '1.45rem', 
          letterSpacing: '1.5px', 
          textTransform: 'lowercase',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          fair<span style={{ color: '#06B6D4', fontWeight: '400' }}>thread</span>
          <span style={{ fontSize: '0.55rem', backgroundColor: 'rgba(6,182,212,0.15)', color: '#06B6D4', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.5px', marginLeft: '4px', border: '1px solid rgba(6,182,212,0.2)' }}>V2.0</span>
        </h2>
      </Link>

      {/* NAVIGATION CONTROLS LINKS */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#94A3B8', fontWeight: '700', fontSize: '0.88rem', letterSpacing: '0.8px', textTransform: 'uppercase', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.target.style.color = '#F8FAFC'}
          onMouseLeave={(e) => e.target.style.color = '#94A3B8'}
        >
          Marketplace
        </Link>

        {currentUser?.role !== 'seller' && (
          <button 
            onClick={onOpenCart}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              position: 'relative', 
              fontSize: '1.3rem', 
              display: 'flex', 
              alignItems: 'center', 
              padding: '6px',
              transition: 'transform 0.2s'
            }}
            title="Open Cart"
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            🛍️
            {cartCount > 0 && (
              <span style={{ 
                position: 'absolute', 
                top: '-2px', 
                right: '-2px', 
                background: '#A855F7', 
                color: 'white', 
                fontSize: '0.7rem', 
                fontWeight: '800', 
                borderRadius: '50%', 
                width: '18px', 
                height: '18px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                boxShadow: '0 0 10px rgba(168,85,247,0.5)' 
              }}>
                {cartCount}
              </span>
            )}
          </button>
        )}

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {currentUser.role !== 'seller' && (
              <Link to="/my-orders" style={{ textDecoration: 'none', color: '#94A3B8', fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.5px', textTransform: 'uppercase' }}
                onMouseEnter={(e) => e.target.style.color = '#06B6D4'}
                onMouseLeave={(e) => e.target.style.color = '#94A3B8'}
              >
                📋 Orders
              </Link>
            )}

            {currentUser.role === 'seller' && (
              <Link to="/seller/dashboard" style={{ textDecoration: 'none', color: '#FFFFFF', backgroundColor: '#A855F7', padding: '7px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '0.82rem', letterSpacing: '0.5px', textTransform: 'uppercase', boxShadow: '0 0 12px rgba(168,85,247,0.3)' }}>
                Artisan Panel
              </Link>
            )}

            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#F8FAFC' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', backgroundColor: '#1F2937', color: '#06B6D4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: '800', overflow: 'hidden', border: '1px solid #22314D' }}>
                {currentUser.profile_pic ? (
                  <img src={currentUser.profile_pic} alt="profile avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '👤'
                )}
              </div>
              <span style={{ fontWeight: '600', fontSize: '0.9rem', textTransform: 'capitalize', color: '#CBD5E1' }}>
                {currentUser.name}
              </span>
            </Link>

            <button 
              onClick={handleLogout} 
              style={{ padding: '7px 14px', background: 'transparent', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem', letterSpacing: '0.5px', textTransform: 'uppercase', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { e.target.style.background = '#EF4444'; e.target.style.color = 'white'; }}
              onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#EF4444'; }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none', background: '#A855F7', color: 'white', padding: '9px 20px', borderRadius: '8px', fontWeight: '700', fontSize: '0.88rem', letterSpacing: '0.5px', textTransform: 'uppercase', boxShadow: '0 0 12px rgba(168,85,247,0.35)', transition: 'all 0.2s' }}
            onMouseEnter={(e) => e.target.style.background = '#9333EA'}
            onMouseLeave={(e) => e.target.style.background = '#A855F7'}
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;