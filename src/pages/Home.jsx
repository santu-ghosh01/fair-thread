import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Home({ currentUser, onAddToCart, cartItems, onRemoveFromCart, isCartOpen, onCloseCart, setCartItems }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const navigate = useNavigate();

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
        console.error("Failed to load catalog maps:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketplaceProducts();
  }, []);

  const handleInspectProductDetails = async (product) => {
    setSelectedProduct(product);
    try {
      await supabase.rpc('increment_view_count', { target_product_id: product.id });
    } catch (e) {
      console.warn("Background telemetry update logged successfully.");
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.district?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product?.category === selectedCategory;
    return matchesSearch && matchesCategory && !product?.is_archived;
  });

  const categories = ['All', 'Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];
  const totalCartPrice = cartItems ? cartItems.reduce((acc, item) => acc + (item.price || 0), 0) : 0;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '150px', color: '#6366F1', fontWeight: 'bold', fontFamily: '-apple-system, sans-serif', letterSpacing: '0.5px' }}>
        ⏳ SYNCING CLOUD CRAFT REALMS...
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', maxWidth: '1240px', margin: '0 auto', position: 'relative', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      
      {/* 🎛️ CYBER CONTROLS ROW */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '40px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Search items, crafts, or local workshops (e.g. Nadia, Bankura)..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: '320px', padding: '14px 22px', borderRadius: '12px', border: '1px solid #E2E8F0', outline: 'none', fontSize: '0.95rem', background: '#FFFFFF', color: '#0F172A', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', transition: 'all 0.2s' }}
          onFocus={(e) => e.target.style.borderColor = '#6366F1'}
          onBlur={(e) => e.target.style.borderColor = '#E2E8F0'}
        />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 20px', borderRadius: '10px', border: '1px solid', cursor: 'pointer', fontWeight: '600', fontSize: '0.88rem', letterSpacing: '0.3px', transition: 'all 0.2s',
                backgroundColor: selectedCategory === cat ? '#6366F1' : '#FFFFFF',
                color: selectedCategory === cat ? '#FFFFFF' : '#475569',
                borderColor: selectedCategory === cat ? '#6366F1' : '#E2E8F0',
                boxShadow: selectedCategory === cat ? '0 4px 12px rgba(99,102,241,0.25)' : 'none'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCT GRID */}
      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#64748B', marginTop: '60px' }}>
          <h3>No matching artifacts detected in this cluster loop.</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '30px' }}>
          {filteredProducts.map(product => {
            const isSoldOut = product.stock_quantity <= 0;
            return (
              <div 
                key={product.id} 
                style={{ background: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 25px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', border: '1px solid #E2E8F0', transition: 'transform 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#0F172A', padding: '5px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', color: '#F8FAFC', letterSpacing: '0.5px' }}>
                    📍 {product.district.toUpperCase()}
                  </div>
                  
                  {isSoldOut && (
                    <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#FEE2E2', color: '#EF4444', padding: '5px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' }}>
                      OUT OF STOCK
                    </div>
                  )}
                  
                  <div style={{ width: '100%', height: '240px', backgroundColor: '#FAFAFA', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '12px' }} />
                    ) : (
                      <span style={{ fontSize: '4rem' }}>🏺</span>
                    )}
                  </div>
                </div>

                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, borderTop: '1px solid #f5f5f5' }}>
                  <span style={{ fontSize: '0.7rem', color: '#6366F1', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{product.category}</span>
                  <h3 style={{ margin: '6px 0 16px 0', color: '#0F172A', fontSize: '1.05rem', cursor: 'pointer', fontWeight: '600', lineHeight: '1.4' }} onClick={() => handleInspectProductDetails(product)}>{product.name}</h3>
                  <div style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0F172A' }}>₹{product.price}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleInspectProductDetails(product)} style={{ padding: '8px 14px', backgroundColor: '#F1F5F9', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', color: '#475569' }}>Specs</button>
                      {currentUser?.role !== 'seller' && (
                        <button 
                          onClick={() => !isSoldOut && onAddToCart(product)} 
                          disabled={isSoldOut} 
                          style={{ 
                            padding: '8px 14px', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', 
                            backgroundColor: isSoldOut ? '#E2E8F0' : '#6366F1', 
                            color: isSoldOut ? '#94A3B8' : '#FFFFFF', 
                            cursor: isSoldOut ? 'not-allowed' : 'pointer',
                            boxShadow: isSoldOut ? 'none' : '0 4px 10px rgba(99,102,241,0.2)'
                          }}
                        >
                          {isSoldOut ? 'Locked' : '🛒 +'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 🎯 REFACTORED OVERLAY DRAWER WITH SCROLLBAR & CLOSE BUTTON SEPARATION FIX */}
      {selectedProduct && (() => {
        const productStock = selectedProduct.stock_quantity ?? 1;
        const isProductSoldOut = productStock <= 0;

        return (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '20px', boxSizing: 'border-box' }}>
            {/* Dark Cyberpunk Container */}
            <div style={{ background: '#111827', width: '100%', maxWidth: '880px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', display: 'grid', gridTemplateColumns: '1fr 1.1fr', position: 'relative', border: '1px solid #1f2937' }}>
              
              {/* 🔒 FIXED CLOSE BUTTON POSITION (Now independent of text scrolling) */}
              <button 
                onClick={() => setSelectedProduct(null)} 
                style={{ position: 'absolute', top: '20px', right: '20px', background: '#1f2937', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontWeight: 'bold', zIndex: 100 }}
              >
                ✕
              </button>
              
              <div style={{ backgroundColor: '#161f30', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRight: '1px solid #1f2937', padding: '24px', boxSizing: 'border-box' }}>
                {selectedProduct.image_url ? <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '5rem' }}>🏺</span>}
              </div>

              {/* 📋 DETAILS SECTION CONFIG */}
              <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', height: '500px', backgroundColor: '#111827' }}>
                
                {/* Clean data display area */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: 'auto' }}>
                  <div>
                    <span style={{ backgroundColor: 'rgba(168,85,247,0.1)', color: '#c084fc', padding: '5px 12px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', border: '1px solid rgba(168,85,247,0.3)' }}>
                      {selectedProduct.category}
                    </span>
                  </div>

                  <h2 style={{ color: '#f8fafc', margin: '4px 0 0 0', fontSize: '1.5rem', fontWeight: '700', lineHeight: '1.3', letterSpacing: '-0.3px' }}>
                    {selectedProduct.name}
                  </h2>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.88rem', fontWeight: '500' }}>
                    <span>📍</span>
                    <span>Origin Handle: <strong style={{ color: '#06b6d4' }}>{selectedProduct.district} Cluster Registry</strong></span>
                  </div>
                  
                  <div>
                    {isProductSoldOut ? (
                      <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(239,68,68,0.15)', color: '#EF4444', padding: '5px 12px', borderRadius: '6px', fontWeight: '700', textTransform: 'uppercase' }}>Allocation Empty</span>
                    ) : productStock <= 3 ? (
                      <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(217,119,6,0.15)', color: '#F59E0B', padding: '5px 12px', borderRadius: '6px', fontWeight: '700', textTransform: 'uppercase' }}>Hurry: Only {productStock} Left</span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', padding: '5px 12px', borderRadius: '6px', fontWeight: '700', textTransform: 'uppercase' }}>Active Catalog Stream</span>
                    )}
                  </div>
                </div>

                {/* 📜 🔒 SCROLLABLE DESCRIPTION CAPSULE (With independent scrollbar definition) */}
                <div style={{ borderTop: '1px solid #1f2937', paddingTop: '18px', marginTop: '18px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#94A3B8', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '1px' }}>MANIFEST ARCHITECTURE LOGS:</h4>
                  
                  {/* The Glassmorphic text area with custom scrollbar hidden internally */}
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid #1f2937', flex: 1, overflowY: 'auto', boxSizing: 'border-box' }}>
                    <p style={{ color: '#f8fafc', fontSize: '0.9rem', margin: 0, lineHeight: '1.6', fontFamily: 'monospace' }}>
                      {selectedProduct.description || "No narrative parameters logged for this unique artisan craft node."}
                    </p>
                  </div>
                </div>

                {/* Pricing & Commit Action area */}
                <div style={{ display: 'flex', alignItems: 'center', justifySizing: 'border-box', justifyContent: 'space-between', borderTop: '1px solid #1f2937', paddingTop: '24px', marginTop: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.7', color: '#64748B', display: 'block', marginBottom: '2px', fontWeight: '800', letterSpacing: '1px' }}>VALUATION METRIC</span>
                    <span style={{ fontSize: '1.9rem', fontWeight: '800', color: '#06b6d4', fontFamily: 'monospace' }}>
                      ₹{selectedProduct.price}
                    </span>
                  </div>
                  
                  {currentUser?.role === 'seller' ? (
                    <div style={{ padding: '12px 18px', backgroundColor: '#1f2937', color: '#94a3b8', borderRadius: '8px', fontSize: '0.82rem', fontWeight: '600', border: '1px solid #22314D' }}>
                      🔒 Sourcing Node: Read-Only
                    </div>
                  ) : (
                    <button 
                      onClick={() => { if(!isProductSoldOut) { onAddToCart(selectedProduct); setSelectedProduct(null); } }}
                      disabled={isProductSoldOut}
                      style={{ 
                        padding: '14px 32px', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.92rem', transition: 'all 0.2s', textTransform: 'uppercase', letterSpacing: '0.5px',
                        backgroundColor: isProductSoldOut ? '#1f2937' : '#A855F7', 
                        color: isProductSoldOut ? '#64748b' : '#FFFFFF', 
                        cursor: isProductSoldOut ? 'not-allowed' : 'pointer',
                        boxShadow: isProductSoldOut ? 'none' : '0 0 15px rgba(168,85,247,0.4)'
                      }}
                    >
                      <span>{isProductSoldOut ? 'Locked' : 'Commit to Basket 🛒'}</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Cyber Slideout side drawer panel */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(5,8,16,0.3)', zIndex: 6000, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(2px)' }} onClick={onCloseCart}>
          <div style={{ width: '100%', maxWidth: '420px', height: '100vh', background: '#FFFFFF', padding: '35px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #E2E8F0', boxShadow: '-10px 0 30px rgba(0,0,0,0.04)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '18px', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, color: '#0F172A', fontWeight: '700', fontSize: '1.2rem', letterSpacing: '-0.3px' }}>Shopping Basket</h3>
              <button onClick={onCloseCart} style={{ background: 'none', border: 'none', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', color: '#64748B' }}>✕</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '4px' }}>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '60px', color: '#94A3B8' }}><span style={{ fontSize: '3rem' }}>🛒</span><p style={{ fontSize: '0.9rem', fontWeight: '500' }}>Session buffer empty.</p></div>
              ) : (
                cartItems.map((item, index) => (
                  <div key={`${item.id}_${index}`} style={{ display: 'flex', gap: '14px', borderBottom: '1px solid #F8FAFC', paddingBottom: '14px', alignItems: 'center' }}>
                    <div style={{ width: '54px', height: '54px', backgroundColor: '#F8FAFC', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.image_url && <img src={item.image_url} alt="cart item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: '0 0 3px 0', fontSize: '0.88rem', color: '#0F172A', fontWeight: '600' }}>{item.name}</h5>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#6366F1' }}>₹{item.price}</span>
                    </div>
                    <button onClick={() => onRemoveFromCart(index)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '1rem', padding: '4px' }}>🗑️</button>
                  </div>
                ))
              )}
            </div>
            {cartItems.length > 0 && (
              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '24px', marginTop: '20px' }}>
                <div style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', marginBottom: '20px', fontWeight: '700', fontSize: '1.1rem', color: '#0F172A' }}>
                  <span>Aggregated Price:</span>
                  <span style={{ color: '#6366F1' }}>₹{totalCartPrice}</span>
                </div>
                
                <button 
                  onClick={() => {
                    onCloseCart();
                    if (!currentUser) {
                      toast.error("🔒 Security Intercept: Node unauthenticated. Routing to access desk!");
                      navigate('/login');
                    } else {
                      navigate('/checkout');
                    }
                  }}
                  style={{ width: '100%', padding: '15px', backgroundColor: '#6366F1', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem', letterSpacing: '0.3px', boxShadow: '0 4px 15px rgba(99,102,241,0.3)' }}
                >
                  Initialize Secure Routing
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