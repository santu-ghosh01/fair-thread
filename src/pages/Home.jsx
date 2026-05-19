import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Home({ onAddToCart, cartItems, onRemoveFromCart, isCartOpen, onCloseCart, setCartItems }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // 📥 Fetch live database products from your Supabase tables on page mount
  useEffect(() => {
    const fetchMarketplaceProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setProducts(data || []);
      } catch (error) {
        console.error("Failed to load cloud catalog:", error);
        toast.error("Unable to load latest artisan marketplace items.");
      } finally {
        setLoading(false);
      }
    };

    fetchMarketplaceProducts();
  }, []);

  // 👁️ INCREMENT VIEW COUNT: Increments database metrics when a card or details panel is opened
  const handleInspectProductDetails = async (product) => {
    setSelectedProduct(product);
    
    try {
      // Fires an update request calling your RPC function
      const { error } = await supabase.rpc('increment_view_count', { target_product_id: product.id });
      if (error) throw error;
    } catch (e) {
      console.warn("Background view telemetry logged natively.");
    }
  };

  // 🛍️ LIVE CHECKOUT METRICS ENGINE: Updates purchase data arrays for every item in basket
  const handleCheckoutSubmitPipeline = async () => {
    if (cartItems.length === 0) return;

    const checkoutToastId = toast.loading("Processing order transactions securely...");
    try {
      // Loop through every single item in the cart array and run the transaction routine
      for (const item of cartItems) {
        const { error } = await supabase.rpc('increment_purchase_count', { target_product_id: item.id });
        if (error) throw error;
      }
      
      toast.success("🎉 Order processed successfully! Artisan metrics updated live.", { id: checkoutToastId });
      
      // Safely empty the cart state using the clean setter handler prop passing down from App.jsx
      if (typeof setCartItems === 'function') {
        setCartItems([]);
      } else {
        cartItems.length = 0; // Fallback mutation array safety
      }
      
      onCloseCart();
    } catch (err) {
      console.error("Transaction exception captured:", err);
      toast.error("Checkout transaction sync dropped.", { id: checkoutToastId });
    }
  };

  // 🔍 Safe filtering system using optional chaining (?.) to prevent crashes
  const filteredProducts = products.filter(product => {
    const matchesSearch = product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.district?.toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesCategory = selectedCategory === 'All' || product?.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];
  const totalCartPrice = cartItems ? cartItems.reduce((acc, item) => acc + (item.price || 0), 0) : 0;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', color: '#5C4033', fontWeight: 'bold' }}>
        ⏳ Loading authentic West Bengal artisan products...
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
      
      {/* Search and Category Filters Panel */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Search products, crafts, or districts (e.g. Nadia, Bankura)..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: '300px', padding: '12px 20px', borderRadius: '30px', border: '1px solid #ddd', outline: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}
        />
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 20px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600',
                backgroundColor: selectedCategory === cat ? '#4C6444' : '#fff',
                color: selectedCategory === cat ? 'white' : '#555',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Marketplace Product Grid Display */}
      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#888', marginTop: '60px' }}>
          <h3>No products listed in this category yet.</h3>
          <p>Artisan uploads will populate this cloud grid automatically.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
          {filteredProducts.map(product => (
            <div 
              key={product.id} 
              style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {/* Product Sourced Region Tag Container */}
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '15px', left: '15px', backgroundColor: 'rgba(255,255,255,0.95)', padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', color: '#4C6444', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', zIndex: 2 }}>
                  📍 {product.district} Sourced
                </div>
                
                <div style={{ width: '100%', height: '220px', backgroundColor: '#F5EFE6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '4rem' }}>
                      {product.category === 'Saree' ? '🧵' : product.category === 'Clay Art' ? '🏺' : '🎁'}
                    </span>
                  )}
                </div>
              </div>

              {/* Product Metadata Context Box */}
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{product.category}</span>
                <h3 style={{ margin: '5px 0 10px 0', color: '#333', fontSize: '1.1rem', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>{product.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4C6444' }}>₹{product.price}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => handleInspectProductDetails(product)}
                      style={{ padding: '6px 12px', backgroundColor: '#f0f0f0', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer' }}
                    >
                      Details
                    </button>
                    <button 
                      onClick={() => onAddToCart(product)}
                      style={{ padding: '6px 12px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      🛒 +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🖼️ HIGH-END EXPANDED PRODUCT DETAILS OVERLAY DRAWER MODAL */}
      {selectedProduct && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000 }}>
          <div style={{ background: 'white', width: '90%', maxWidth: '800px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative' }}>
            
            <button onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '20px', right: '20px', background: '#fff', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '1.2rem', cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justify: 'center', fontWeight: 'bold', zIndex: 10 }}>✕</button>
            
            <div style={{ backgroundColor: '#F5EFE6', height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {selectedProduct.image_url ? (
                <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '6rem' }}>🏺</span>
              )}
            </div>

            <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', justify: 'space-between', height: '450px', boxSizing: 'border-box' }}>
              <div>
                <span style={{ backgroundColor: '#EAF0EB', color: '#4C6444', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>{selectedProduct.category}</span>
                <h2 style={{ color: '#333', margin: '15px 0 10px 0', fontSize: '1.6rem', lineHeight: '1.2' }}>{selectedProduct.name}</h2>
                <p style={{ color: '#4C6444', fontWeight: '600', margin: '0 0 20px 0', fontSize: '0.9rem' }}>📍 Workshop Sourced: {selectedProduct.district} District</p>
                
                <div style={{ maxHeight: '160px', overflowY: 'auto', paddingRight: '5px' }}>
                  <h4 style={{ margin: '0 0 6px 0', color: '#5C4033' }}>Artisan Narrative:</h4>
                  <p style={{ color: '#666', fontSize: '0.9rem', margin: 0, lineHeight: '1.5' }}>
                    {selectedProduct.description || "This exquisite creation was hand-formed by specialized artisans utilizing generational regional craft heritage techniques."}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between', borderTop: '1px solid #f0f0f0', paddingTop: '20px' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#888', display: 'block' }}>Valuation Rate</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#4C6444' }}>₹{selectedProduct.price}</span>
                </div>
                <button 
                  onClick={() => { onAddToCart(selectedProduct); setSelectedProduct(null); }}
                  style={{ padding: '14px 28px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 15px rgba(76,100,68,0.3)' }}
                >
                  Add to Cart 🛍️
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 🛒 SIDEBAR DRAWER OVERLAY PANEL FOR CUSTOMER CART MANAGEMENT */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 6000, display: 'flex', justifyContent: 'flex-end' }} onClick={onCloseCart}>
          <div style={{ width: '100%', maxWidth: '400px', height: '100vh', background: 'white', boxShadow: '-5px 0 25px rgba(0,0,0,0.15)', padding: '30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', borderBottom: '2px solid #f5f5f5', paddingBottom: '15px', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#5C4033' }}>Your Shopping Basket</h3>
              <button onClick={onCloseCart} style={{ background: 'none', border: 'none', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Cart Items List Container */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '40px', color: '#aaa' }}>
                  <span style={{ fontSize: '3rem' }}>🛒</span>
                  <p>Your cart is empty right now.</p>
                </div>
              ) : (
                cartItems.map((item, index) => (
                  <div key={`${item.id}_${index}`} style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #f9f9f9', paddingBottom: '12px', alignItems: 'center' }}>
                    <div style={{ width: '50px', height: '50px', backgroundColor: '#F5EFE6', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                      {item.image_url && <img src={item.image_url} alt="cart item snapshot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: '0 0 4px 0', fontSize: '0.9rem', color: '#333' }}>{item.name}</h5>
                      <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#4C6444' }}>₹{item.price}</span>
                    </div>
                    <button onClick={() => onRemoveFromCart(index)} style={{ background: 'none', border: 'none', color: '#cc3333', cursor: 'pointer', fontSize: '0.9rem' }} title="Remove Item">🗑️</button>
                  </div>
                ))
              )}
            </div>

            {/* Checkout Pricing Card Footer Layout */}
            {cartItems.length > 0 && (
              <div style={{ borderTop: '2px solid #f5f5f5', paddingTop: '20px', marginTop: '20px' }}>
                <div style={{ display: 'flex', justify: 'space-between', marginBottom: '15px', fontWeight: 'bold', fontSize: '1.1rem' }}>
                  <span>Total Bill:</span>
                  <span style={{ color: '#4C6444' }}>₹{totalCartPrice}</span>
                </div>
                
                {/* Clean, error-proof button component linking back to functional extraction handler */}
                <button 
                  onClick={handleCheckoutSubmitPipeline}
                  style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem', boxShadow: '0 4px 12px rgba(76,100,68,0.2)' }}
                >
                  Proceed to Secure Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default Home;