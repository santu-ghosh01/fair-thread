import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

function Navbar({ currentUser, setCurrentUser, cartCount, onOpenCart }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('fair_thread_cart'); // Clear cached buyer strings on logout
    toast.success("Logged out successfully. See you soon! 👋");
    navigate('/');
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '15px 40px',
      background: 'white',
      boxShadow: '0 2px 15px rgba(0,0,0,0.05)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif'
    }}>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h2 style={{ margin: 0, color: '#4C6444', fontWeight: 'bold', fontSize: '1.6rem', letterSpacing: '0.5px' }}>
          fair thread
        </h2>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#555', fontWeight: '600', fontSize: '0.95rem' }}>
          Marketplace
        </Link>

        {/* 🔒 SECURITY GUARD: Shopping basket icon rendering is completely hidden for Artisan Profiles */}
        {currentUser?.role !== 'seller' && (
          <button 
            onClick={onOpenCart}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              fontSize: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              padding: '5px'
            }}
            title="Open Cart"
          >
            🛍️
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                background: '#B25E2B',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
              }}>
                {cartCount}
              </span>
            )}
          </button>
        )}

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {currentUser.role === 'seller' && (
              <Link to="/seller/dashboard" style={{ textDecoration: 'none', color: '#4C6444', backgroundColor: '#EAF0EB', padding: '6px 14px', borderRadius: '20px', fontWeight: '600', fontSize: '0.85rem' }}>
                Artisan Panel
              </Link>
            )}

            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#333' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#4C6444', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold', overflow: 'hidden', border: '2px solid #e2e2e2' }}>
                {currentUser.profile_pic ? (
                  <img src={currentUser.profile_pic} alt="nav profile avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '👤'
                )}
              </div>
              <span style={{ fontWeight: '600', fontSize: '0.95rem', textTransform: 'capitalize' }}>
                {currentUser.name?.startsWith('Customer_') ? 'My Profile' : currentUser.name}
              </span>
            </Link>

            <button 
              onClick={handleLogout} 
              style={{ padding: '8px 16px', background: 'transparent', color: '#992222', border: '1px solid #992222', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { e.target.style.background = '#992222'; e.target.style.color = 'white'; }}
              onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#992222'; }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none', background: '#4C6444', color: 'white', padding: '10px 22px', borderRadius: '8px', fontWeight: '600', fontSize: '0.95rem', boxShadow: '0 4px 10px rgba(76,100,68,0.2)' }}>
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;