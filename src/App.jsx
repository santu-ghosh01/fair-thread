import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerVerify from './pages/SellerVerify';
import SellerDashboard from './pages/SellerDashboard';
import MyProfile from './pages/MyProfile';

function App() {
  // 📥 Global Basket State (Stores full product objects)
  const [cartItems, setCartItems] = useState([]);
  
  // 🔍 Global Header Search Query State
  const [globalSearch, setGlobalSearch] = useState('');
  
  // 🔄 Automated Ticker Placeholder States
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  
  // 🔐 Authentication Engine: null = Guest, object = Logged in Session (buyer/seller)
  const [currentUser, setCurrentUser] = useState(null);
  
  // 🛠️ Navigation UI Dropdown State
  const [showDropdown, setShowDropdown] = useState(false);

  // 📦 CENTRAL MASTER INVENTORY DATASET (Shared across Storefront & Seller panels)
  const [productsDataset, setProductsDataset] = useState([
    { id: 1, name: "Handmade Clay Pot", price: 450, category: "Pottery", district: "Nadia" },
    { id: 2, name: "Cotton Handloom Saree", price: 1200, category: "Clothing", district: "Nadia" },
    { id: 3, name: "Wooden Wall Hanging", price: 800, category: "Home Decor", district: "Kolkata" },
    { id: 4, name: "Bamboo Basket", price: 300, category: "Eco-friendly", district: "Nadia" },
    { id: 5, name: "Bankura Terracotta Horse", price: 650, category: "Pottery", district: "Bankura" },
    { id: 6, name: "Jute Tote Bag", price: 380, category: "Eco-friendly", district: "Hooghly" },
    { id: 7, name: "Darjeeling Organic Tea Blend", price: 499, category: "Eco-friendly", district: "Darjeeling" },
    { id: 8, name: "Traditional Chhau Mask", price: 950, category: "Home Decor", district: "Purulia" },
    { id: 9, name: "Baluchari Silk Saree", price: 4500, category: "Clothing", district: "Bankura" }
  ]);

  // Array of rotating search suggestions highlighting different districts
  const searchPhrases = [
    "Search for Baluchari sarees from Bankura...",
    "Search for traditional Clay Pots from Nadia...",
    "Search for unique Chhau Masks from Purulia...",
    "Search for Organic Tea from Darjeeling...",
    "Search for hand-carved Wooden Decor from Kolkata...",
    "Search for Jute Bags from Hooghly..."
  ];

  // Infinite looping timer logic for search input placeholder ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prevIndex) => (prevIndex + 1) % searchPhrases.length);
    }, 3000); // Swaps phrase text every 3 seconds
    return () => clearInterval(timer); // Clean up background loop to prevent memory leak crashes
  }, []);

  // Handler: Appends selected craft dataset object into our cart array heap
  const handleAddToCart = (product) => {
    setCartItems(prevItems => [...prevItems, product]);
  };

  // Handler: Injects newly listed crafts from the artisan dashboard straight into the main store
  const handleAddNewProduct = (newProduct) => {
    setProductsDataset(prevProducts => [newProduct, ...prevProducts]);
  };

  // Handler: Safely purges profile parameters on logout
  const handleLogout = () => {
    setCurrentUser(null);
    setShowDropdown(false);
  };

  return (
    <Router>
      <div className="container">
        
        {/* Amazon-Style Fixed Header Navbar Area */}
        <nav className="navbar" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: '30px', alignItems: 'center', position: 'relative' }}>
          
          {/* Brand Identity / Logo */}
          <Link to="/" style={{ textDecoration: 'none' }} onClick={() => setGlobalSearch('')}>
            <h1 className="nav-logo" style={{ margin: 0 }}>Fair Thread</h1>
          </Link>
          
          {/* Centralized Search Box Element */}
          <div className="header-search-container" style={{ display: 'flex', width: '100%', maxWidth: '700px', margin: '0 auto' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#f1f2f2',
              borderRadius: '8px',
              padding: '2px 15px',
              border: '1px solid #cccccc',
              width: '100%'
            }}>
              <input 
                type="text"
                placeholder={searchPhrases[placeholderIndex]}
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  fontSize: '0.95rem',
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--text-main)'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {globalSearch && (
                  <button onClick={() => setGlobalSearch('')} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold' }}>×</button>
                )}
                <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--earth-brown)' }} className="header-search-icon-btn">🔍</button>
              </div>
            </div>
          </div>
          
          {/* Actions panel & Dynamic Identity Management Section */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '600' }} onClick={() => setGlobalSearch('')}>
              Shop
            </Link>
            
            {/* Collection / Shopping Cart Pill Badge */}
            <Link to="/cart" style={{ textDecoration: 'none', display: 'flex' }}>
              <div className="cart-badge">
                🛒 Collection ({cartItems.length})
              </div>
            </Link>

            {/* DYNAMIC PROFILE MATRIX GATING */}
            {currentUser ? (
              <div style={{ position: 'relative' }}>
                
                {/* Round Avatar Initial Wrapper Button */}
                <div 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="profile-avatar"
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: currentUser.role === 'seller' ? 'var(--earth-brown)' : 'var(--leaf-green)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                  }}
                >
                  {currentUser.name.charAt(0)}
                </div>

                {/* Account Context Secondary Action Dropdown */}
                {showDropdown && (
                  <div className="profile-dropdown" style={{
                    position: 'absolute',
                    right: 0,
                    top: '50px',
                    backgroundColor: 'white',
                    border: '1px solid #eee',
                    borderRadius: '12px',
                    width: '220px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    zIndex: 100,
                    padding: '10px 0'
                  }}>
                    <div style={{ padding: '10px 20px', borderBottom: '1px solid #eee', fontWeight: '600', color: '#555', fontSize: '0.9rem' }}>
                      Role: {currentUser.role === 'seller' ? '🧑‍🌾 Artisan' : '👤 Customer'}<br/>
                      <span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: '#888' }}>{currentUser.name}</span>
                    </div>

                    {/* Role-Sensitive Routing Paths inside the User Dropdown */}
                    {currentUser.role === 'seller' ? (
                      <Link to="/seller/dashboard" style={{ display: 'block', padding: '10px 20px', textDecoration: 'none', color: '#333' }} onClick={() => setShowDropdown(false)}>
                        📊 My Workshop Panel
                      </Link>
                    ) : (
                      <Link to="/profile" style={{ display: 'block', padding: '10px 20px', textDecoration: 'none', color: '#333' }} onClick={() => setShowDropdown(false)}>
                        ⚙️ Update Profile
                      </Link>
                    )}
                    
                    <button 
                      onClick={handleLogout}
                      style={{ width: '100%', textAlign: 'left', padding: '10px 20px', background: 'none', border: 'none', color: '#d32f2f', cursor: 'pointer', fontWeight: '600', borderTop: '1px solid #f5f5f5', marginTop: '5px' }}
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Logged Out Context State Fallback Button
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <button className="filter-btn" style={{ margin: 0, padding: '10px 20px', borderRadius: '8px' }}>
                  Sign In
                </button>
              </Link>
            )}
          </div>
        </nav>

        {/* Core App View Architecture Router Mapping Panels */}
        <Routes>
          {/* Main Marketplace Store View (Recovers central shared state values) */}
          <Route path="/" element={<Home onAdd={handleAddToCart} productsDataset={productsDataset} searchKeyword={globalSearch} clearSearch={() => setGlobalSearch('')} />} />
          <Route path="/product/:id" element={<ProductDetail onAdd={handleAddToCart} />} />
          <Route path="/cart" element={<Cart currentUser={currentUser} cartItems={cartItems} />} />
          
          {/* Merged Dual-Role Authentication Gateways */}
          <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
          <Route path="/register" element={<Register setCurrentUser={setCurrentUser} />} />
          
          {/* Seller / Artisan Secured Pipeline Extensions */}
          <Route path="/seller/verify" element={<SellerVerify />} />
          <Route path="/seller/dashboard" element={<SellerDashboard onAddNewProduct={handleAddNewProduct} currentUser={currentUser} />} />
          <Route path="/profile" element={<MyProfile currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
        </Routes>

        <footer style={{ marginTop: '80px', padding: '40px 0', borderTop: '1px solid #eee', textAlign: 'center', color: '#999' }}>
          <p>© 2026 Fair Thread - Dedicated Regional Artisan Platform</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;