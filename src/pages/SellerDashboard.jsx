import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '../supabaseClient';

function SellerDashboard({ currentUser }) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Saree');
  const [description, setDescription] = useState('');
  const [stockQuantity, setStockQuantity] = useState('1'); 
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [publishing, setPublishing] = useState(false);
  
  const [artisanProducts, setArtisanProducts] = useState([]);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  // 🎯 IN-APP MODAL STATE CHANNELS
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [activeRestockProduct, setActiveRestockProduct] = useState(null);
  const [restockAmountInput, setRestockAmountInput] = useState('1');

  const categories = ['Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];

  const fetchArtisanInventoryMetrics = async () => {
    if (!currentUser?.id) return;
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`id, name, price, category, created_at, description, stock_quantity, is_archived, product_analytics ( view_count, purchase_count )`)
        .eq('seller_id', currentUser.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArtisanProducts(data || []);
    } catch (error) {
      console.error("Failed to sync metrics from cloud:", error);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchArtisanInventoryMetrics();
  }, [currentUser]);

  // 🔄 Trigger state modal drawer instead of window.prompt
  const handleOpenRestockModal = (product) => {
    setActiveRestockProduct(product);
    setRestockAmountInput('1');
    setIsRestockModalOpen(true);
  };

  // ➕ Cloud handler transaction block matching your custom modal
  const handleRestockInventorySubmit = async (e) => {
    e.preventDefault();
    if (!activeRestockProduct) return;

    const parsedAmount = parseInt(restockAmountInput);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid positive number for stock adjustment!");
      return;
    }

    const restockToastId = toast.loading("Updating stock values on PostgreSQL cloud matrix...");
    try {
      const newStockTotal = (activeRestockProduct.stock_quantity || 0) + parsedAmount;

      const { error } = await supabase
        .from('products')
        .update({ stock_quantity: newStockTotal })
        .eq('id', activeRestockProduct.id);

      if (error) throw error;

      toast.success(`🎉 Successfully restocked! Added ${parsedAmount} units to ${activeRestockProduct.name}.`, { id: restockToastId });
      setIsRestockModalOpen(false);
      setActiveRestockProduct(null);
      fetchArtisanInventoryMetrics(); 
    } catch (error) {
      toast.error(`Adjustment Failed: ${error.message}`, { id: restockToastId });
    }
  };

  const handleToggleArchive = async (productId, currentStatus) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_archived: !currentStatus })
        .eq('id', productId);

      if (error) throw error;
      toast.success(currentStatus ? "Product unarchived and live!" : "Product hidden/archived successfully.");
      fetchArtisanInventoryMetrics();
    } catch (error) {
      toast.error("Failed to update status: " + error.message);
    }
  };

  const handleMarkSoldOut = async (productId) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ stock_quantity: 0 })
        .eq('id', productId);

      if (error) throw error;
      toast.success("Item marked as Sold Out.");
      fetchArtisanInventoryMetrics();
    } catch (error) {
      toast.error("Failed to update stock: " + error.message);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProductUploadSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.role !== 'seller') {
      toast.error("Unauthorized entry layer.");
      return;
    }
    if (!imageFile) {
      toast.error("Please select a product photo before publishing!");
      return;
    }

    setPublishing(true);
    const uploadToastId = toast.loading("Uploading photo and writing product details to cloud...");
    try {
      const fileExtension = imageFile.name.split('.').pop();
      const uniqueFileName = `${currentUser.id}_${Date.now()}.${fileExtension}`;
      
      const { error: storageError } = await supabase.storage
        .from('products').upload(uniqueFileName, imageFile, { cacheControl: '3600', upsert: true });

      if (storageError) throw storageError;

      const { data: urlData } = supabase.storage.from('products').getPublicUrl(uniqueFileName);

      const { error: dbError } = await supabase.from('products').insert([
        { 
          seller_id: currentUser.id, 
          name: productName, 
          price: parseFloat(price), 
          category, 
          description, 
          district: currentUser.district || 'Kolkata', 
          image_url: urlData.publicUrl,
          stock_quantity: parseInt(stockQuantity) || 0,
          is_archived: false
        }
      ]);

      if (dbError) throw dbError;

      setProductName('');
      setPrice('');
      setDescription('');
      setCategory('Saree');
      setStockQuantity('1');
      setImageFile(null);
      setImagePreview(null);

      toast.success("🎉 Product published live with inventory metrics!", { id: uploadToastId });
      fetchArtisanInventoryMetrics();
    } catch (error) {
      toast.error(`Listing Failure: ${error.message}`, { id: uploadToastId });
    } finally {
      setPublishing(false);
    }
  };

  const totalItemsCount = artisanProducts.length;
  const totalSalesCount = artisanProducts.reduce((acc, p) => acc + (p.product_analytics?.[0]?.purchase_count || 0), 0);
  const totalRevenueGenerated = artisanProducts.reduce((acc, p) => acc + ((p.product_analytics?.[0]?.purchase_count || 0) * p.price), 0);
  const outOfStockCount = artisanProducts.filter(p => p.stock_quantity === 0).length;

  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '30px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif' }}>
      
      {/* HEADER BANNER */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'stretch' }}>
        <div style={{ background: 'linear-gradient(135deg, #4C6444 0%, #2E3D29 100%)', padding: '30px', borderRadius: '24px', color: 'white', boxShadow: '0 10px 25px rgba(76,100,68,0.15)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 style={{ margin: '0 0 8px 0', textTransform: 'capitalize', fontSize: '1.75rem' }}>Namaskar, {currentUser?.name || "Artisan"}! 👋</h2>
          <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>Manage your live stock levels, quickly add inventory, or toggle storefront visibility properties.</p>
        </div>

        <div style={{ background: '#FFFDF9', border: '2px solid #E6D5BC', padding: '25px', borderRadius: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
          <span style={{ fontSize: '2rem', marginBottom: '8px' }}>📜</span>
          <h4 style={{ margin: '0 0 4px 0', color: '#5C4033', fontSize: '0.95rem', fontWeight: 'bold' }}>GI Origin Verified</h4>
          <span style={{ backgroundColor: '#F4EBE1', color: '#8B5A2B', padding: '3px 12px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
            {currentUser?.district || "West Bengal"} Region
          </span>
        </div>
      </div>

      {/* METRIC TILES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '5px solid #4C6444' }}>
          <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: '600', textTransform: 'uppercase' }}>Active Catalog</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.6rem', color: '#333' }}>{totalItemsCount} <span style={{ fontSize: '0.9rem', color: '#666', fontWeight: 'normal' }}>Items</span></h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '5px solid #EF4444' }}>
          <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: '600', textTransform: 'uppercase' }}>Out of Stock</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.6rem', color: '#333' }}>{outOfStockCount} <span style={{ fontSize: '0.9rem', color: '#666', fontWeight: 'normal' }}>Alerts</span></h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '5px solid #B25E2B' }}>
          <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: '600', textTransform: 'uppercase' }}>Total Orders</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.6rem', color: '#333' }}>{totalSalesCount} <span style={{ fontSize: '0.9rem', color: '#666', fontWeight: 'normal' }}>Units</span></h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '5px solid #10B981' }}>
          <span style={{ fontSize: '0.8rem', color: '#888', fontWeight: '600', textTransform: 'uppercase' }}>Net Earnings</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.6rem', color: '#10B981', fontWeight: 'bold' }}>₹{totalRevenueGenerated}</h3>
        </div>
      </div>

      {/* UPLOAD FORM CARD */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '24px', boxShadow: '0 5px 25px rgba(0,0,0,0.04)' }}>
        <h3 style={{ margin: '0 0 25px 0', color: '#5C4033', fontSize: '1.25rem', borderBottom: '1px solid #f5f5f5', paddingBottom: '10px' }}>List a New Authentic Creation</h3>
        <form onSubmit={handleProductUploadSubmit} style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '30px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center', background: '#fcfcfc', padding: '20px', borderRadius: '16px', border: '2px dashed #ddd', textAlign: 'center' }}>
            <label style={{ cursor: 'pointer', width: '100%' }}>
              {imagePreview ? <img src={imagePreview} alt="preview" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }} /> : (
                <div style={{ height: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', color: '#777', borderRadius: '8px', fontSize: '0.9rem', gap: '10px' }}>
                  <span style={{ fontSize: '2.5rem' }}>📸</span><span>Click to Upload Product Photo</span>
                </div>
              )}
              <input type="file" accept="image/*" disabled={publishing} onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Craft Name / Product Title</label>
              <input type="text" required disabled={publishing} value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g., Handcrafted Dhakai Jamdani Saree" style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Price (INR ₹)</label>
                <input type="number" required min="1" disabled={publishing} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="₹ 4500" style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Initial Stock Units</label>
                <input type="number" required min="1" disabled={publishing} value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} placeholder="10" style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Category Mapping</label>
                <select disabled={publishing} value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Artisan Craft Narrative</label>
              <textarea rows="3" disabled={publishing} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe materials, patterns..." style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={publishing} style={{ padding: '14px 40px', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer', background: '#4C6444', color: 'white', border: 'none', fontWeight: 'bold' }}>Publish Item to Live Catalog ✓</button>
            </div>
          </div>
        </form>
      </div>

      {/* INVENTORY MANAGEMENT TABLE */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '24px', boxShadow: '0 5px 25px rgba(0,0,0,0.04)' }}>
        <h3 style={{ margin: '0 0 5px 0', color: '#5C4033', fontSize: '1.25rem' }}>Inventory Status & Controls</h3>
        <p style={{ margin: '0 0 25px 0', color: '#777', fontSize: '0.88rem' }}>Control stock levels, instantly add fresh workshop stock units, or manage archive settings.</p>

        {loadingMetrics ? <div style={{ textAlign: 'center', padding: '20px' }}>Syncing rows with database...</div> : artisanProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#999', borderRadius: '12px', border: '1px dashed #eee' }}>No live metrics available.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8F9FA', borderBottom: '2px solid #EAEAEA' }}>
                  <th style={{ padding: '14px', color: '#555', fontSize: '0.9rem' }}>Craft Title</th>
                  <th style={{ padding: '14px', color: '#555', fontSize: '0.9rem' }}>Price</th>
                  <th style={{ padding: '14px', color: '#555', fontSize: '0.9rem' }}>Stock Levels</th>
                  <th style={{ padding: '14px', color: '#555', fontSize: '0.9rem' }}>Visibility</th>
                  <th style={{ padding: '14px', color: '#555', fontSize: '0.9rem', textAlign: 'center' }}>Dashboard Control Actions</th>
                </tr>
              </thead>
              <tbody>
                {artisanProducts.map((product) => {
                  const isOutOfStock = product.stock_quantity <= 0;
                  return (
                    <tr key={product.id} style={{ borderBottom: '1px solid #F0F0F0', opacity: product.is_archived ? 0.6 : 1 }}>
                      <td style={{ padding: '14px', fontSize: '0.92rem', fontWeight: '600' }}>
                        {product.name}
                        {product.is_archived && <span style={{ marginLeft: '8px', fontSize: '0.75rem', backgroundColor: '#E5E7EB', color: '#374151', padding: '2px 6px', borderRadius: '4px' }}>Archived</span>}
                      </td>
                      <td style={{ padding: '14px', fontSize: '0.92rem', fontWeight: 'bold', color: '#4C6444' }}>₹{product.price}</td>
                      
                      <td style={{ padding: '14px', fontSize: '0.88rem' }}>
                        {isOutOfStock ? (
                          <span style={{ backgroundColor: '#FFE2E2', color: '#EF4444', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>🔴 Sold Out</span>
                        ) : product.stock_quantity <= 3 ? (
                          <span style={{ backgroundColor: '#FEF3C7', color: '#D97706', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>⚠️ Low Stock ({product.stock_quantity})</span>
                        ) : (
                          <span style={{ backgroundColor: '#D1FAE5', color: '#10B981', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold' }}>🍏 Available ({product.stock_quantity})</span>
                        )}
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.88rem' }}>
                        {product.is_archived ? <span style={{ color: '#9CA3AF' }}>Hidden</span> : <span style={{ color: '#10B981', fontWeight: '600' }}>Live</span>}
                      </td>

                      <td style={{ padding: '14px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        
                        {/* Fires our smooth modal popup trigger */}
                        <button 
                          onClick={() => handleOpenRestockModal(product)}
                          style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#EAF0EB', color: '#4C6444', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                        >
                          ➕ Add Stock
                        </button>

                        <button 
                          onClick={() => handleToggleArchive(product.id, product.is_archived)}
                          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}
                        >
                          {product.is_archived ? "📁 Show" : "👁️ Hide"}
                        </button>
                        
                        {!isOutOfStock && (
                          <button 
                            onClick={() => handleMarkSoldOut(product.id)}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#FEE2E2', color: '#EF4444', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                          >
                            Sold Out
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 🎯 INTEGRATED NATIVE IN-APP MODAL INSTEAD OF WINDOW.PROMPT */}
      {/* ========================================================= */}
      {isRestockModalOpen && activeRestockProduct && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>
            
            <h3 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '1.2rem' }}>Restock Inventory Workshop</h3>
            <p style={{ margin: '0 0 20px 0', color: '#666', fontSize: '0.88rem', lineHeight: '1.4' }}>
              How many new units of <strong style={{ color: '#4C6444' }}>{activeRestockProduct.name}</strong> would you like to add to your current stock level of ({activeRestockProduct.stock_quantity})?
            </p>

            <form onSubmit={handleRestockInventorySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem', color: '#444' }}>Additional Units to Add</label>
                <input 
                  type="number" 
                  required 
                  min="1"
                  autoFocus
                  value={restockAmountInput} 
                  onChange={(e) => setRestockAmountInput(e.target.value)} 
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '1rem', outline: 'none' }} 
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                <button 
                  type="button" 
                  onClick={() => { setIsRestockModalOpen(false); setActiveRestockProduct(null); }}
                  style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', color: '#555' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{ padding: '10px 20px', borderRadius: '6px', border: 'none', background: '#4C6444', color: 'white', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 'bold' }}
                >
                  Confirm Restock
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default SellerDashboard;