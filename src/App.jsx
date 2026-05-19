import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast'; 
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MyProfile from './pages/MyProfile';
import SellerDashboard from './pages/SellerDashboard';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders'; // 📥 Added Import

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
          
          {/* 📋 Registered Order History Timeline Route */}
          <Route path="/my-orders" element={<MyOrders currentUser={currentUser} />} />

          <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
          <Route path="/register" element={<Register setCurrentUser={setCurrentUser} />} />
          <Route path="/profile" element={<MyProfile currentUser={currentUser} setCurrentUser={setCurrentUser} />} />
          <Route path="/seller/dashboard" element={<SellerDashboard currentUser={currentUser} />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;