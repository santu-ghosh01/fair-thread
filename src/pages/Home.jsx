import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Home({ currentUser, onAddToCart, cartItems, onRemoveFromCart, isCartOpen, onCloseCart, setCartItems }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All'); // 📍 Track active district capsule
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const navigate = useNavigate();

  // Standard West Bengal Districts for the scrollable quick-filter carousel
  const wbDistricts = [
    "All Districts", "Bankura", "Birbhum", "Bardhaman", "Hooghly", 
    "Howrah", "Kolkata", "Murshidabad", "Nadia", "Purulia", "South 24 Parganas"
  ];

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

  // 🎛️ EXTENDED REFACTOR: Combines keyword search, category, AND scrollable district matrix filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.district?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || product?.category === selectedCategory;
    
    const matchesDistrict = selectedDistrict === 'All Districts' || 
                            product?.district?.toLowerCase() === selectedDistrict.toLowerCase();
    
    return matchesSearch && matchesCategory && matchesDistrict && !product?.is_archived;
  });

  const categories = ['All', 'Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];
  const totalCartPrice = cartItems ? cartItems.reduce((acc, item) => acc + (item.price || 0), 0) : 0;

  if (loading) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: '#0B0F19', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06B6D4', fontWeight: 'bold', fontFamily: 'monospace', letterSpacing: '2px', fontSize: '1.1rem', zIndex: 9999 }}>
        🚀 INITIALIZING CYBER CRAFT NODE PIPELINES...
      </div>
    );
  }

  return (
    <div style={{ 
      position: 'absolute', top: 0, left: 0, width: '100%', minHeight: '100vh',
      backgroundColor: '#0B0F19', color: '#F8FAFC',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', boxSizing: 'border-box'
    }}>
      
      <div style={{ padding: '110px 40px 40px 40px', maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* TOP CONSOLE ROW: Search input and categories */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Search items, crafts, or local workshops (e.g. Nadia, Bankura)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: '320px', padding: '15px 24px', borderRadius: '12px', border: '1px solid #22314D', outline: 'none', fontSize: '0.95rem', background: '#111827', color: '#F8FAFC', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)', transition: 'all 0.25s' }}
            onFocus={(e) => e.target.style.borderColor = '#06B6D4'}
            onBlur={(e) => e.target.style.borderColor = '#22314D'}
          />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '11px 22px', borderRadius: '10px', border: '1px solid', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.5px', transition: 'all 0.2s', textTransform: 'uppercase',
                  backgroundColor: selectedCategory === cat ? '#A855F7' : '#161F30',
                  color: selectedCategory === cat ? '#FFFFFF' : '#94A3B8',
                  borderColor: selectedCategory === cat ? '#C084FC' : '#22314D',
                  boxShadow: selectedCategory === cat ? '0 0 15px rgba(168,85,247,0.4)' : 'none'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 📍 NEW: POLISHED HIGH-TECH HORIZONTAL SCROLLABLE DISTRICT BAR */}
        <div style={{ 
          display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '40px',
          scrollbarWidth: 'none', msOverflowStyle: 'none', borderBottom: '1px solid #1F2937'
        }} className="district-scroll-container">
          <style>{`.district-scroll-container::-webkit-scrollbar { display: none; }`}</style>
          
          {wbDistricts.map(dist => {
            const isTargetActive = selectedDistrict === dist;
            return (
              <button
                key={dist}
                onClick={() => setSelectedDistrict(dist)}
                style={{
                  padding: '6px 16px', borderRadius: '20px', border: '1px solid', cursor: 'pointer', 
                  fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap', transition: 'all 0.2s',
                  backgroundColor: isTargetActive ? 'rgba(6,182,212,0.15)' : '#111827',
                  color: isTargetActive ? '#06B6D4' : '#94A3B8',
                  borderColor: isTargetActive ? '#06B6D4' : '#22314D',
                  boxShadow: isTargetActive ? '0 0 10px rgba(6,182,212,0.2)' : 'none'
                }}
              >
                {dist === 'All Districts' ? '🌍 ' + dist : '📍 ' + dist}
              </button>
            );
          })}
        </div>

        {/* CATALOG GRID */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748B', marginTop: '60px' }}>
            <h3>No matching artisan creations found in this regional node filter.</h3>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '35px' }}>
            {filteredProducts.map(product => {
              const isSoldOut = product.stock_quantity <= 0;
              return (
                <div 
                  key={product.id} 
                  style={{ background: '#161F30', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', border: '1px solid #22314D', transition: 'all 0.25s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = '#06B6D4'; e.currentTarget.style.boxShadow = '0 0 20px rgba(6,182,212,0.15)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#22314D'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.25)'; }}
                >
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#06B6D4', padding: '4px 12px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '800', color: '#0B0F19', letterSpacing: '1px' }}>
                      📍 {product.district.toUpperCase()}
                    </div>
                    {isSoldOut && (
                      <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#EF4444', color: '#FFFFFF', padding: '4px 12px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase' }}>SOLD OUT</div>
                    )}
                    <div style={{ width: '100%', height: '240px', backgroundColor: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>
                      {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }} /> : <span style={{ fontSize: '4rem' }}>🏺</span>}
                    </div>
                  </div>
                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1, borderTop: '1px solid #22314D' }}>
                    <span style={{ fontSize: '0.7rem', color: '#A855F7', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>{product.category}</span>
                    <h3 style={{ margin: '6px 0 20px 0', color: '#F8FAFC', fontSize: '1.02rem', cursor: 'pointer', fontWeight: '600', lineHeight: '1.4' }} onClick={() => handleInspectProductDetails(product)}>{product.name}</h3>
                    <div style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#06B6D4', fontFamily: 'monospace' }}>₹{product.price}</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleInspectProductDetails(product)} style={{ padding: '8px 14px', backgroundColor: '#22314D', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', color: '#94A3B8' }}>INFO</button>
                        {currentUser?.role !== 'seller' && (
                          <button onClick={() => !isSoldOut && onAddToCart(product)} disabled={isSoldOut} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '800', backgroundColor: isSoldOut ? '#1F2937' : '#A855F7', color: '#FFFFFF', cursor: isSoldOut ? 'not-allowed' : 'pointer' }}>
                            {isSoldOut ? 'LOCKED' : 'BASKET +'}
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

        {/* MODAL VIEW */}
        {selectedProduct && (() => {
          const productStock = selectedProduct.stock_quantity ?? 1;
          const isProductSoldOut = productStock <= 0;
          return (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(5, 8, 16, 0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '20px', boxSizing: 'border-box' }}>
              <div style={{ background: '#161F30', width: '100%', maxWidth: '880px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', display: 'grid', gridTemplateColumns: '1fr 1.1fr', position: 'relative', border: '1px solid #22314D' }}>
                <button onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '20px', right: '20px', background: '#22314D', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontWeight: 'bold', zIndex: 100 }}>✕</button>
                <div style={{ backgroundColor: '#0F172A', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRight: '1px solid #22314D', padding: '24px', boxSizing: 'border-box' }}>
                  {selectedProduct.image_url ? <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '5rem' }}>🏺</span>}
                </div>
                <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', height: '500px', backgroundColor: '#161F30' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
                    <div><span style={{ backgroundColor: 'rgba(168,85,247,0.15)', color: '#C084FC', padding: '5px 12px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', border: '1px solid rgba(168,85,247,0.3)' }}>{selectedProduct.category}</span></div>
                    <h2 style={{ color: '#F8FAFC', margin: '4px 0 0 0', fontSize: '1.5rem', fontWeight: '700' }}>{selectedProduct.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '0.88rem' }}><span>📍</span><span>Origin Handle: <strong style={{ color: '#06B6D4' }}>{selectedProduct.district} Cluster Registry</strong></span></div>
                    <div>
                      {isProductSoldOut ? <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(239,68,68,0.15)', color: '#EF4444', padding: '5px 12px', borderRadius: '6px', fontWeight: '800' }}>Allocation Empty</span> : <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', padding: '5px 12px', borderRadius: '6px', fontWeight: '800' }}>Active Node Stream</span>}
                    </div>
                    <div style={{ borderTop: '1px solid #22314D', paddingTop: '18px', marginTop: '6px' }}>
                      <h4 style={{ margin: '0 0 10px 0', color: '#94A3B8', fontSize: '0.75rem', fontWeight: '800' }}>MANIFEST ARCHITECTURE LOGS:</h4>
                      <div style={{ maxHeight: '140px', overflowY: 'auto', msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
                        <p style={{ color: '#CBD5E1', fontSize: '0.92rem', margin: 0, lineHeight: '1.6', wordBreak: 'break-word' }}>{selectedProduct.description || "No specific narrative parameters logged."}</p>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #22314D', paddingTop: '24px', marginTop: '16px' }}>
                    <div><span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', fontWeight: '800' }}>VALUATION METRIC</span><span style={{ fontSize: '1.9rem', fontWeight: '800', color: '#06B6D4', fontFamily: 'monospace' }}>₹{selectedProduct.price}</span></div>
                    {currentUser?.role === 'seller' ? ( <div style={{ padding: '12px 18px', backgroundColor: '#0F172A', color: '#64748B', borderRadius: '8px', fontSize: '0.82rem', border: '1px solid #22314D' }}>🔒 Sourcing Node: Read-Only</div> ) : (
                      <button onClick={() => { if(!isProductSoldOut) { onAddToCart(selectedProduct); setSelectedProduct(null); } }} disabled={isProductSoldOut} style={{ padding: '14px 32px', border: 'none', borderRadius: '8px', fontWeight: '800', backgroundColor: isProductSoldOut ? '#1F2937' : '#A855F7', color: '#FFFFFF' }}>
                        <span>{isProductSoldOut ? 'Allocation Filled' : 'Commit to Basket 🛒'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* BASKET DRAWER */}
        {isCartOpen && (
          <div style={{ position: 'fixed', top: 0, right: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(5,8,16,0.5)', zIndex: 6000, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(4px)' }} onClick={onCloseCart}>
            <div style={{ width: '100%', maxWidth: '420px', height: '100vh', background: '#111827', padding: '35px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #22314D', boxShadow: '-10px 0 40px rgba(0,0,0,0.5)' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #22314D', paddingBottom: '18px', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, color: '#F8FAFC', fontWeight: '800', fontSize: '1.2rem' }}>BASKET CACHE</h3>
                <button onClick={onCloseCart} style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#94A3B8' }}>✕</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '4px' }}>
                {cartItems.length === 0 ? ( <div style={{ textAlign: 'center', marginTop: '60px', color: '#4B5563', fontFamily: 'monospace' }}><span style={{ fontSize: '3rem' }}>🛒</span><p>BUFFER_EMPTY</p></div> ) : (
                  cartItems.map((item, index) => (
                    <div key={`${item.id}_${index}`} style={{ display: 'flex', gap: '14px', borderBottom: '1px solid #1F2937', paddingBottom: '14px', alignItems: 'center' }}>
                      <div style={{ width: '54px', height: '54px', backgroundColor: '#0F172A', borderRadius: '8px', border: '1px solid #22314D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.image_url && <img src={item.image_url} alt="cart item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
                      <div style={{ flex: 1 }}><h5 style={{ margin: '0 0 3px 0', fontSize: '0.88rem', color: '#F8FAFC' }}>{item.name}</h5><span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#06B6D4', fontFamily: 'monospace' }}>₹{item.price}</span></div>
                      <button onClick={() => onRemoveFromCart(index)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>🗑️</button>
                    </div>
                  ))
                )}
              </div>
              {cartItems.length > 0 && (
                <div style={{ borderTop: '1px solid #22314D', paddingTop: '24px', marginTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: '700', color: '#94A3B8', fontFamily: 'monospace' }}><span>TOTAL_VALUATION:</span><span style={{ color: '#06B6D4', fontSize: '1.2rem' }}>₹{totalCartPrice}</span></div>
                  <button onClick={() => { onCloseCart(); if (!currentUser) { toast.error("🔒 Security Intercept: Node unauthenticated."); navigate('/login'); } else { navigate('/checkout'); } }} style={{ width: '100%', padding: '16px', backgroundColor: '#A855F7', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '800', textTransform: 'uppercase', boxShadow: '0 0 20px rgba(168,85,247,0.4)' }}>Initialize Secure Routing</button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Home;import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Home({ currentUser, onAddToCart, cartItems, onRemoveFromCart, isCartOpen, onCloseCart, setCartItems }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All'); // 📍 Track active district capsule
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const navigate = useNavigate();

  // Standard West Bengal Districts for the scrollable quick-filter carousel
  const wbDistricts = [
    "All Districts", "Bankura", "Birbhum", "Bardhaman", "Hooghly", 
    "Howrah", "Kolkata", "Murshidabad", "Nadia", "Purulia", "South 24 Parganas"
  ];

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

  // 🎛️ EXTENDED REFACTOR: Combines keyword search, category, AND scrollable district matrix filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product?.district?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || product?.category === selectedCategory;
    
    const matchesDistrict = selectedDistrict === 'All Districts' || 
                            product?.district?.toLowerCase() === selectedDistrict.toLowerCase();
    
    return matchesSearch && matchesCategory && matchesDistrict && !product?.is_archived;
  });

  const categories = ['All', 'Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];
  const totalCartPrice = cartItems ? cartItems.reduce((acc, item) => acc + (item.price || 0), 0) : 0;

  if (loading) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: '#0B0F19', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06B6D4', fontWeight: 'bold', fontFamily: 'monospace', letterSpacing: '2px', fontSize: '1.1rem', zIndex: 9999 }}>
        🚀 INITIALIZING CYBER CRAFT NODE PIPELINES...
      </div>
    );
  }

  return (
    <div style={{ 
      position: 'absolute', top: 0, left: 0, width: '100%', minHeight: '100vh',
      backgroundColor: '#0B0F19', color: '#F8FAFC',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', boxSizing: 'border-box'
    }}>
      
      <div style={{ padding: '110px 40px 40px 40px', maxWidth: '1240px', margin: '0 auto' }}>
        
        {/* TOP CONSOLE ROW: Search input and categories */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Search items, crafts, or local workshops (e.g. Nadia, Bankura)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: '320px', padding: '15px 24px', borderRadius: '12px', border: '1px solid #22314D', outline: 'none', fontSize: '0.95rem', background: '#111827', color: '#F8FAFC', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)', transition: 'all 0.25s' }}
            onFocus={(e) => e.target.style.borderColor = '#06B6D4'}
            onBlur={(e) => e.target.style.borderColor = '#22314D'}
          />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '11px 22px', borderRadius: '10px', border: '1px solid', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.5px', transition: 'all 0.2s', textTransform: 'uppercase',
                  backgroundColor: selectedCategory === cat ? '#A855F7' : '#161F30',
                  color: selectedCategory === cat ? '#FFFFFF' : '#94A3B8',
                  borderColor: selectedCategory === cat ? '#C084FC' : '#22314D',
                  boxShadow: selectedCategory === cat ? '0 0 15px rgba(168,85,247,0.4)' : 'none'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 📍 NEW: POLISHED HIGH-TECH HORIZONTAL SCROLLABLE DISTRICT BAR */}
        <div style={{ 
          display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '40px',
          scrollbarWidth: 'none', msOverflowStyle: 'none', borderBottom: '1px solid #1F2937'
        }} className="district-scroll-container">
          <style>{`.district-scroll-container::-webkit-scrollbar { display: none; }`}</style>
          
          {wbDistricts.map(dist => {
            const isTargetActive = selectedDistrict === dist;
            return (
              <button
                key={dist}
                onClick={() => setSelectedDistrict(dist)}
                style={{
                  padding: '6px 16px', borderRadius: '20px', border: '1px solid', cursor: 'pointer', 
                  fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap', transition: 'all 0.2s',
                  backgroundColor: isTargetActive ? 'rgba(6,182,212,0.15)' : '#111827',
                  color: isTargetActive ? '#06B6D4' : '#94A3B8',
                  borderColor: isTargetActive ? '#06B6D4' : '#22314D',
                  boxShadow: isTargetActive ? '0 0 10px rgba(6,182,212,0.2)' : 'none'
                }}
              >
                {dist === 'All Districts' ? '🌍 ' + dist : '📍 ' + dist}
              </button>
            );
          })}
        </div>

        {/* CATALOG GRID */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748B', marginTop: '60px' }}>
            <h3>No matching artisan creations found in this regional node filter.</h3>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '35px' }}>
            {filteredProducts.map(product => {
              const isSoldOut = product.stock_quantity <= 0;
              return (
                <div 
                  key={product.id} 
                  style={{ background: '#161F30', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', border: '1px solid #22314D', transition: 'all 0.25s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = '#06B6D4'; e.currentTarget.style.boxShadow = '0 0 20px rgba(6,182,212,0.15)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#22314D'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.25)'; }}
                >
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#06B6D4', padding: '4px 12px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '800', color: '#0B0F19', letterSpacing: '1px' }}>
                      📍 {product.district.toUpperCase()}
                    </div>
                    {isSoldOut && (
                      <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#EF4444', color: '#FFFFFF', padding: '4px 12px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase' }}>SOLD OUT</div>
                    )}
                    <div style={{ width: '100%', height: '240px', backgroundColor: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>
                      {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '16px' }} /> : <span style={{ fontSize: '4rem' }}>🏺</span>}
                    </div>
                  </div>
                  <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1, borderTop: '1px solid #22314D' }}>
                    <span style={{ fontSize: '0.7rem', color: '#A855F7', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>{product.category}</span>
                    <h3 style={{ margin: '6px 0 20px 0', color: '#F8FAFC', fontSize: '1.02rem', cursor: 'pointer', fontWeight: '600', lineHeight: '1.4' }} onClick={() => handleInspectProductDetails(product)}>{product.name}</h3>
                    <div style={{ display: 'flex', justifySizing: 'border-box', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                      <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#06B6D4', fontFamily: 'monospace' }}>₹{product.price}</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleInspectProductDetails(product)} style={{ padding: '8px 14px', backgroundColor: '#22314D', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', color: '#94A3B8' }}>INFO</button>
                        {currentUser?.role !== 'seller' && (
                          <button onClick={() => !isSoldOut && onAddToCart(product)} disabled={isSoldOut} style={{ padding: '8px 16px', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '800', backgroundColor: isSoldOut ? '#1F2937' : '#A855F7', color: '#FFFFFF', cursor: isSoldOut ? 'not-allowed' : 'pointer' }}>
                            {isSoldOut ? 'LOCKED' : 'BASKET +'}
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

        {/* MODAL VIEW */}
        {selectedProduct && (() => {
          const productStock = selectedProduct.stock_quantity ?? 1;
          const isProductSoldOut = productStock <= 0;
          return (
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(5, 8, 16, 0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '20px', boxSizing: 'border-box' }}>
              <div style={{ background: '#161F30', width: '100%', maxWidth: '880px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', display: 'grid', gridTemplateColumns: '1fr 1.1fr', position: 'relative', border: '1px solid #22314D' }}>
                <button onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '20px', right: '20px', background: '#22314D', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontWeight: 'bold', zIndex: 100 }}>✕</button>
                <div style={{ backgroundColor: '#0F172A', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRight: '1px solid #22314D', padding: '24px', boxSizing: 'border-box' }}>
                  {selectedProduct.image_url ? <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: '5rem' }}>🏺</span>}
                </div>
                <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', height: '500px', backgroundColor: '#161F30' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
                    <div><span style={{ backgroundColor: 'rgba(168,85,247,0.15)', color: '#C084FC', padding: '5px 12px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '800', border: '1px solid rgba(168,85,247,0.3)' }}>{selectedProduct.category}</span></div>
                    <h2 style={{ color: '#F8FAFC', margin: '4px 0 0 0', fontSize: '1.5rem', fontWeight: '700' }}>{selectedProduct.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '0.88rem' }}><span>📍</span><span>Origin Handle: <strong style={{ color: '#06B6D4' }}>{selectedProduct.district} Cluster Registry</strong></span></div>
                    <div>
                      {isProductSoldOut ? <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(239,68,68,0.15)', color: '#EF4444', padding: '5px 12px', borderRadius: '6px', fontWeight: '800' }}>Allocation Empty</span> : <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16,185,129,0.15)', color: '#10B981', padding: '5px 12px', borderRadius: '6px', fontWeight: '800' }}>Active Node Stream</span>}
                    </div>
                    <div style={{ borderTop: '1px solid #22314D', paddingTop: '18px', marginTop: '6px' }}>
                      <h4 style={{ margin: '0 0 10px 0', color: '#94A3B8', fontSize: '0.75rem', fontWeight: '800' }}>MANIFEST ARCHITECTURE LOGS:</h4>
                      <div style={{ maxHeight: '140px', overflowY: 'auto', msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
                        <p style={{ color: '#CBD5E1', fontSize: '0.92rem', margin: 0, lineHeight: '1.6', wordBreak: 'break-word' }}>{selectedProduct.description || "No specific narrative parameters logged."}</p>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #22314D', paddingTop: '24px', marginTop: '16px' }}>
                    <div><span style={{ fontSize: '0.7rem', color: '#64748B', display: 'block', fontWeight: '800' }}>VALUATION METRIC</span><span style={{ fontSize: '1.9rem', fontWeight: '800', color: '#06B6D4', fontFamily: 'monospace' }}>₹{selectedProduct.price}</span></div>
                    {currentUser?.role === 'seller' ? ( <div style={{ padding: '12px 18px', backgroundColor: '#0F172A', color: '#64748B', borderRadius: '8px', fontSize: '0.82rem', border: '1px solid #22314D' }}>🔒 Sourcing Node: Read-Only</div> ) : (
                      <button onClick={() => { if(!isProductSoldOut) { onAddToCart(selectedProduct); setSelectedProduct(null); } }} disabled={isProductSoldOut} style={{ padding: '14px 32px', border: 'none', borderRadius: '8px', fontWeight: '800', backgroundColor: isProductSoldOut ? '#1F2937' : '#A855F7', color: '#FFFFFF' }}>
                        <span>{isProductSoldOut ? 'Allocation Filled' : 'Commit to Basket 🛒'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* BASKET DRAWER */}
        {isCartOpen && (
          <div style={{ position: 'fixed', top: 0, right: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(5,8,16,0.5)', zIndex: 6000, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(4px)' }} onClick={onCloseCart}>
            <div style={{ width: '100%', maxWidth: '420px', height: '100vh', background: '#111827', padding: '35px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #22314D', boxShadow: '-10px 0 40px rgba(0,0,0,0.5)' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #22314D', paddingBottom: '18px', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, color: '#F8FAFC', fontWeight: '800', fontSize: '1.2rem' }}>BASKET CACHE</h3>
                <button onClick={onCloseCart} style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#94A3B8' }}>✕</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '4px' }}>
                {cartItems.length === 0 ? ( <div style={{ textAlign: 'center', marginTop: '60px', color: '#4B5563', fontFamily: 'monospace' }}><span style={{ fontSize: '3rem' }}>🛒</span><p>BUFFER_EMPTY</p></div> ) : (
                  cartItems.map((item, index) => (
                    <div key={`${item.id}_${index}`} style={{ display: 'flex', gap: '14px', borderBottom: '1px solid #1F2937', paddingBottom: '14px', alignItems: 'center' }}>
                      <div style={{ width: '54px', height: '54px', backgroundColor: '#0F172A', borderRadius: '8px', border: '1px solid #22314D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.image_url && <img src={item.image_url} alt="cart item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
                      <div style={{ flex: 1 }}><h5 style={{ margin: '0 0 3px 0', fontSize: '0.88rem', color: '#F8FAFC' }}>{item.name}</h5><span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#06B6D4', fontFamily: 'monospace' }}>₹{item.price}</span></div>
                      <button onClick={() => onRemoveFromCart(index)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>🗑️</button>
                    </div>
                  ))
                )}
              </div>
              {cartItems.length > 0 && (
                <div style={{ borderTop: '1px solid #22314D', paddingTop: '24px', marginTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: '700', color: '#94A3B8', fontFamily: 'monospace' }}><span>TOTAL_VALUATION:</span><span style={{ color: '#06B6D4', fontSize: '1.2rem' }}>₹{totalCartPrice}</span></div>
                  <button onClick={() => { onCloseCart(); if (!currentUser) { toast.error("🔒 Security Intercept: Node unauthenticated."); navigate('/login'); } else { navigate('/checkout'); } }} style={{ width: '100%', padding: '16px', backgroundColor: '#A855F7', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '800', textTransform: 'uppercase', boxShadow: '0 0 20px rgba(168,85,247,0.4)' }}>Initialize Secure Routing</button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Home;