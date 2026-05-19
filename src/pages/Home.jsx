import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';

function Home({ currentUser, onAddToCart, cartItems, onRemoveFromCart, isCartOpen, onCloseCart, setCartItems }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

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

  const handleInspectProductDetails = async (product) => {
    setSelectedProduct(product);
    try {
      await supabase.rpc('increment_view_count', { target_product_id: product.id });
    } catch (e) {
      console.warn("Background view telemetry logged natively.");
    }
  };

  const handleCheckoutSubmitPipeline = async () => {
    if (cartItems.length === 0) return;
    const checkoutToastId = toast.loading("Processing order transactions securely...");
    try {
      for (const item of cartItems) {
        await supabase.rpc('increment_purchase_count', { target_product_id: item.id });
      }
      toast.success("🎉 Order processed successfully! Artisan metrics updated live.", { id: checkoutToastId });
      if (typeof setCartItems === 'function') {
        setCartItems([]);
      }
      onCloseCart();
    } catch (err) {
      toast.error("Checkout transaction sync dropped.", { id: checkoutToastId });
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
      <div style={{ textAlign: 'center', marginTop: '100px', color: '#5C4033', fontWeight: 'bold' }}>
        ⏳ Loading authentic West Bengal artisan products...
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', position: 'relative', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif' }}>
      
      {/* Search and Filters */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Search products, crafts, or districts (e.g. Nadia, Bankura)..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: '300px', padding: '12px 20px', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '0.95rem' }}
        />
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '10px 20px', borderRadius: '8px', border: '1px solid #ddd', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
                backgroundColor: selectedCategory === cat ? '#4C6444' : '#fff',
                color: selectedCategory === cat ? 'white' : '#555',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Catalog Grid Layout */}
      {filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#888', marginTop: '60px' }}>
          <h3>No products listed in this category yet.</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
          {filteredProducts.map(product => {
            const isSoldOut = product.stock_quantity <= 0;
            return (
              <div 
                key={product.id} 
                style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', border: '1px solid #efefef' }}
              >
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: 'rgba(255,255,255,0.95)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', color: '#4C6444', border: '1px solid #e5e7eb' }}>
                    📍 {product.district}
                  </div>
                  
                  {isSoldOut && (
                    <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#FEE2E2', color: '#EF4444', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                      Sold Out
                    </div>
                  )}
                  
                  <div style={{ width: '100%', height: '240px', backgroundColor: '#fdfdfd', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }} onClick={() => handleInspectProductDetails(product)}>
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }} />
                    ) : (
                      <span style={{ fontSize: '4rem' }}>🏺</span>
                    )}
                  </div>
                </div>

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1, borderTop: '1px solid #f5f5f5' }}>
                  <span style={{ fontSize: '0.75rem', color: '#888', fontWeight: 'bold', textTransform: 'uppercase' }}>{product.category}</span>
                  <h3 style={{ margin: '4px 0 12px 0', color: '#333', fontSize: '1rem', cursor: 'pointer', fontWeight: '600' }} onClick={() => handleInspectProductDetails(product)}>{product.name}</h3>
                  <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: '700', color: '#333' }}>₹{product.price}</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleInspectProductDetails(product)} style={{ padding: '6px 12px', backgroundColor: '#f5f5f5', border: '1px solid #e5e7eb', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', color: '#444' }}>Details</button>
                      
                      {/* 🔒 SECURITY GUARD: Adds basket triggers ONLY if logged session is not an Artisan */}
                      {currentUser?.role !== 'seller' && (
                        <button onClick={() => !isSoldOut && onAddToCart(product)} disabled={isSoldOut} style={{ padding: '6px 12px', backgroundColor: isSoldOut ? '#E5E7EB' : '#4C6444', color: isSoldOut ? '#9CA3AF' : 'white', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold', cursor: isSoldOut ? 'not-allowed' : 'pointer' }}>
                          {isSoldOut ? 'Out' : '🛒 +'}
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

      {/* Expanded Product View Card Overlay Drawer */}
      {selectedProduct && (() => {
        const productStock = selectedProduct.stock_quantity ?? 1;
        const isProductSoldOut = productStock <= 0;

        return (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5000, padding: '20px', boxSizing: 'border-box' }}>
            <div style={{ background: '#ffffff', width: '100%', maxWidth: '850px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.15)', display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative' }}>
              
              <button 
                onClick={() => setSelectedProduct(null)} 
                style={{ position: 'absolute', top: '16px', right: '16px', background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontWeight: 'bold', zIndex: 10, transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
              >
                ✕
              </button>
              
              <div style={{ backgroundColor: '#fdfdfd', height: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRight: '1px solid #eee', padding: '20px', boxSizing: 'border-box' }}>
                {selectedProduct.image_url ? (
                  <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                ) : (
                  <span style={{ fontSize: '5rem' }}>🏺</span>
                )}
              </div>

              <div style={{ padding: '36px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', height: '480px', backgroundColor: '#ffffff' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
                  <div>
                    <span style={{ backgroundColor: '#f0f0f0', color: '#444', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {selectedProduct.category}
                    </span>
                  </div>

                  <h2 style={{ color: '#222', margin: '4px 0 0 0', fontSize: '1.65rem', fontWeight: '700', lineHeight: '1.3' }}>
                    {selectedProduct.name}
                  </h2>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#666', fontSize: '0.85rem', fontWeight: '500' }}>
                    <span>📍</span>
                    <span>Workshop Sourced: <strong style={{ color: '#333' }}>{selectedProduct.district} District</strong></span>
                  </div>
                  
                  <div>
                    {isProductSoldOut ? (
                      <span style={{ fontSize: '0.8rem', backgroundColor: '#FEE2E2', color: '#EF4444', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Out of Stock</span>
                    ) : productStock <= 3 ? (
                      <span style={{ fontSize: '0.8rem', backgroundColor: '#FEF3C7', color: '#D97706', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Hurry, Only {productStock} Left</span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', backgroundColor: '#D1FAE5', color: '#10B981', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>In Stock</span>
                    )}
                  </div>

                  <div style={{ borderTop: '1px solid #eee', paddingTop: '14px', marginTop: '6px' }}>
                    <h4 style={{ margin: '0 0 6px 0', color: '#333', fontSize: '0.9rem', fontWeight: '700' }}>Product Description:</h4>
                    <p style={{ color: '#666', fontSize: '0.88rem', margin: 0, lineHeight: '1.55' }}>
                      {selectedProduct.description || "No specific narrative provided for this handmade piece."}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #eee', paddingTop: '20px', marginTop: '16px', backgroundColor: '#ffffff' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#888', display: 'block', marginBottom: '2px', fontWeight: '600', letterSpacing: '0.5px' }}>PRICE</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: '700', color: '#333' }}>
                      ₹{selectedProduct.price}
                    </span>
                  </div>
                  
                  {/* 🔒 SECURITY GUARD: Replaces Add to Cart button layout inside active Artisan user sessions */}
                  {currentUser?.role === 'seller' ? (
                    <div style={{ padding: '10px 16px', backgroundColor: '#F3F4F6', color: '#4B5563', borderRadius: '6px', fontSize: '0.82rem', fontWeight: '600', border: '1px solid #E5E7EB' }}>
                      🔒 Control Profile: Storefront Purchases Disabled
                    </div>
                  ) : (
                    <button 
                      onClick={() => { if(!isProductSoldOut) { onAddToCart(selectedProduct); setSelectedProduct(null); } }}
                      disabled={isProductSoldOut}
                      style={{ 
                        padding: '12px 28px', 
                        backgroundColor: isProductSoldOut ? '#E5E7EB' : '#4C6444', 
                        color: isProductSoldOut ? '#9CA3AF' : '#FFFFFF', 
                        border: 'none', 
                        borderRadius: '6px', 
                        fontWeight: 'bold', 
                        fontSize: '0.95rem', 
                        cursor: isProductSoldOut ? 'not-allowed' : 'pointer',
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => { if(!isProductSoldOut) e.currentTarget.style.backgroundColor = '#3d5236'; }}
                      onMouseLeave={(e) => { if(!isProductSoldOut) e.currentTarget.style.backgroundColor = '#4C6444'; }}
                    >
                      <span>{isProductSoldOut ? '✖' : 'Add to Cart 🛒'}</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Slide-out Cart Sidebar drawer panel layout */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 6000, display: 'flex', justifyContent: 'flex-end' }} onClick={onCloseCart}>
          <div style={{ width: '100%', maxWidth: '400px', height: '100vh', background: 'white', padding: '30px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', borderBottom: '2px solid #f5f5f5', paddingBottom: '15px', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#5C4033' }}>Your Shopping Basket</h3>
              <button onClick={onCloseCart} style={{ background: 'none', border: 'none', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '40px', color: '#aaa' }}><span style={{ fontSize: '3rem' }}>🛒</span><p>Your cart is empty right now.</p></div>
              ) : (
                cartItems.map((item, index) => (
                  <div key={`${item.id}_${index}`} style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #f9f9f9', paddingBottom: '12px', alignItems: 'center' }}>
                    <div style={{ width: '50px', height: '50px', backgroundColor: '#F5EFE6', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                      {item.image_url && <img src={item.image_url} alt="cart item snapshot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ margin: '0 0 4px 0', fontSize: '0.9rem' }}>{item.name}</h5>
                      <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#4C6444' }}>₹{item.price}</span>
                    </div>
                    <button onClick={() => onRemoveFromCart(index)} style={{ background: 'none', border: 'none', color: '#cc3333', cursor: 'pointer' }}>🗑️</button>
                  </div>
                ))
              )}
            </div>
            {cartItems.length > 0 && (
              <div style={{ borderTop: '2px solid #f5f5f5', paddingTop: '20px', marginTop: '20px' }}>
                <div style={{ display: 'flex', justify: 'space-between', marginBottom: '15px', fontWeight: 'bold', fontSize: '1.1rem' }}>
                  <span>Total Bill:</span>
                  <span style={{ color: '#4C6444' }}>₹{totalCartPrice}</span>
                </div>
                <button onClick={handleCheckoutSubmitPipeline} style={{ width: '100%', padding: '14px', backgroundColor: '#4C6444', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}>Proceed to Secure Checkout</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;