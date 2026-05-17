import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  // 📥 Stores whole item structural objects instead of simple counters
  const [cartItems, setCartItems] = useState([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchPhrases = [
    "Search for Baluchari sarees from Bankura...",
    "Search for traditional Clay Pots from Nadia...",
    "Search for unique Chhau Masks from Purulia...",
    "Search for Organic Tea from Darjeeling...",
    "Search for hand-carved Wooden Decor from Kolkata...",
    "Search for Jute Bags from Hooghly..."
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prevIndex) => (prevIndex + 1) % searchPhrases.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const handleAddToCart = (product) => {
    // Appends the full craft dataset object right onto our cart heap array
    setCartItems(prevItems => [...prevItems, product]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowDropdown(false);
  };

  return (
    <Router>
      <div className="container">
        <nav className="navbar" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: '30px', alignItems: 'center', position: 'relative' }}>
          <Link to="/" style={{ textDecoration: 'none' }} onClick={() => setGlobalSearch('')}>
            <h1 className="nav-logo" style={{ margin: 0 }}>Fair Thread</h1>
          </Link>
          
          <div className="header-search-container" style={{ display: 'flex', width: '100%', maxWidth: '700px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f1f2f2', borderRadius: '8px', padding: '2px 15px', border: '1px solid #cccccc', width: '100%' }}>
              <input 
                type="text"
                placeholder={searchPhrases[placeholderIndex]}
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                style={{ flex: 1, padding: '10px 0', fontSize: '0.95rem', border: 'none', outline: 'none', backgroundColor: 'transparent', color: 'var(--text-main)' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {globalSearch && (
                  <button onClick={() => setGlobalSearch('')} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold' }}>×</button>
                )}
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--earth-brown)' }} className="header-search-icon-btn">🔍</button>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '600' }} onClick={() => setGlobalSearch('')}>
              Shop
            </Link>
            
            <Link to="/cart" style={{ textDecoration: 'none', display: 'flex' }}>
              <div className="cart-badge">🛒 Collection ({cartItems.length})</div>
            </Link>

            {currentUser ? (
              <div style={{ position: 'relative' }}>
                <div 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="profile-avatar"
                  style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--leaf-green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', cursor: 'pointer', textTransform: 'uppercase', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                >
                  {currentUser.name.charAt(0)}
                </div>

                {showDropdown && (
                  <div className="profile-dropdown" style={{ position: 'absolute', right: 0, top: '50px', backgroundColor: 'white', border: '1px solid #eee', borderRadius: '12px', width: '200px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', zIndex: 100, padding: '10px 0' }}>
                    <div style={{ padding: '10px 20px', borderBottom: '1px solid #eee', fontWeight: '600', color: '#555' }}>Hi, {currentUser.name}</div>
                    <Link to="/profile" style={{ display: 'block', padding: '10px 20px', textDecoration: 'none', color: '#333' }} onClick={() => setShowDropdown(false)}>⚙️ My Profile</Link>
                    <button onClick={handleLogout} style={{ width: '100%', textAlign: 'left', padding: '10px 20px', background: 'none', border: 'none', color: '#d32f2f', cursor: 'pointer', fontWeight: '600' }}>Bet Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <button className="filter-btn" style={{ margin: 0, padding: '10px 20px', borderRadius: '8px' }}>Sign In</button>
              </Link>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home onAdd={handleAddToCart} searchKeyword={globalSearch} clearSearch={() => setGlobalSearch('')} />} />
          <Route path="/product/:id" element={<ProductDetail onAdd={handleAddToCart} />} />
          <Route path="/cart" element={<Cart currentUser={currentUser} cartItems={cartItems} />} />
          <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
          <Route path="/register" element={<Register setCurrentUser={setCurrentUser} />} />
        </Routes>

        <footer style={{ marginTop: '80px', padding: '40px 0', borderTop: '1px solid #eee', textAlign: 'center', color: '#999' }}>
          <p>© 2026 Fair Thread - Dedicated Regional Artisan Platform</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;