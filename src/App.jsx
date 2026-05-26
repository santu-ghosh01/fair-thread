import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast'; 
import Navbar from './components/Navbar';

// ⚡ LIGHTWEIGHT CODE-SPLITTING: Dynamic lazy imports reduce initial bundle payload by ~75%
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const MyProfile = lazy(() => import('./pages/MyProfile'));
const SellerDashboard = lazy(() => import('./pages/SellerDashboard'));
const Checkout = lazy(() => import('./pages/Checkout'));
const MyOrders = lazy(() => import('./pages/MyOrders'));

// Lightweight placeholder loader layout executed instantly during component transitions
const PageChunkLoadingFallback = () => (
  <div style={{ textAlign: 'center', marginTop: '120px', color: '#4C6444', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
    <div style={{ display: 'inline-block', width: '24px', height: '24px', border: '3px solid #EAF0EB', borderTop: '3px solid #4C6444', borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginBottom: '12px' }}></div>
    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    <div style={{ fontSize: '0.9rem', fontWeight: '600', opacity: 0.8 }}>Syncing interface files...</div>
  </div>
);

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedSession = localStorage.getItem('fair_thread_user');
    return savedSession ? JSON.parse(savedSession) : null;
  });

  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('fair_thread_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('fair_thread_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('fair_thread_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('fair_thread_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const handleAddToCart = (product) => {
    setCartItems([...cartItems, product]);
    toast.success(`Added ${product.name} to basket! 🛍️`);
  };

  const handleRemoveFromCart = (itemIndexToRemove) => {
    const updatedCart = cartItems.filter((_, index) => index !== itemIndexToRemove);
    setCartItems(updatedCart);
    toast.success("Item removed from basket.");
  };

  return (
    <Router>
      <Toaster 
        position="top-center" 
        reverseOrder={false}
        toastOptions={{
          duration: 4000,
          style: { background: '#333', color: '#fff', borderRadius: '12px', padding: '12px 24px', zIndex: 99999 }
        }}
      />
      
      <Navbar 
        currentUser={currentUser} 
        setCurrentUser={setCurrentUser} 
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
      />
      
      <main style={{ minHeight: '85vh', paddingBottom: '50px', backgroundColor: '#FAF7F2' }}>
        {/* 📦 Suspense tells React to safely render layout parts while chunks fetch over Vercel edge paths */}
        <Suspense fallback={<PageChunkLoadingFallback />}>
          <Routes>
            <Route 
              path="/" 
              element={
                <Home 
                  currentUser={currentUser} 
                  onAddToCart={handleAddToCart} 
                  cartItems={cartItems}
                  onRemoveFromCart={handleRemoveFromCart}
                  isCartOpen={isCartOpen}
                  onCloseCart={() => setIsCartOpen(false)}
                  setCartItems={setCartItems}
                />
              } 
            />
            <Route 
              path="/checkout" 
              element={
                <Checkout 
                  currentUser={currentUser} 
                  cartItems={cartItems} 
                  setCartItems={setCartItems} 
                />
              } 
            />
            <Route path="/my-orders" element={<MyOrders currentUser={currentUser} />} />
            <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
            <Route path="/register" element={<Register setCurrentUser={setCurrentUser} />} />
            <Route path="/profile" element={<MyProfile currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
            <Route path="/seller/dashboard" element={<SellerDashboard currentUser={currentUser} />} />
          </Routes>
        </Suspense>
      </main>
    </Router>
  );
}

export default App;