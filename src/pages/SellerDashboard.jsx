import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { supabase } from '../supabaseClient';

function SellerDashboard({ currentUser }) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Saree');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [publishing, setPublishing] = useState(false);
  
  // Analytics tracking state vectors
  const [artisanProducts, setArtisanProducts] = useState([]);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  const categories = ['Saree', 'Clay Art', 'Handloom Clothes', 'Traditional Crafts'];

  // 📥 Fetch existing products along with their live cloud analytics counters
  const fetchArtisanInventoryMetrics = async () => {
    if (!currentUser?.id) return;
    try {
      // Performs a relational lookup linking products to their product_analytics rows
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          name,
          price,
          category,
          created_at,
          product_analytics (
            view_count,
            purchase_count
          )
        `)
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
      toast.error("Unauthorized: You must be logged into an Artisan account to publish items.");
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
        .from('products')
        .upload(uniqueFileName, imageFile, { cacheControl: '3600', upsert: true });

      if (storageError) throw storageError;

      const { data: urlData } = supabase.storage
        .from('products')
        .getPublicUrl(uniqueFileName);

      const publicImageUrl = urlData.publicUrl;

      const { error: dbError } = await supabase
        .from('products')
        .insert([
          {
            seller_id: currentUser.id,
            name: productName,
            price: parseFloat(price),
            category: category,
            description: description || null,
            district: currentUser.district || 'Kolkata',
            image_url: publicImageUrl 
          }
        ]);

      if (dbError) throw dbError;

      setProductName('');
      price('');
      setDescription('');
      setCategory('Saree');
      setImageFile(null);
      setImagePreview(null);

      toast.success("🎉 Product published beautifully with its photo! It is now live.", { id: uploadToastId });
      
      // Refresh the metrics view array so the item immediately pops into the dashboard metrics table below!
      fetchArtisanInventoryMetrics();

    } catch (error) {
      console.error("Database listing creation sequence failed:", error);
      toast.error(`Listing Failure: ${error.message}`, { id: uploadToastId });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div style={{ maxWidth: '950px', margin: '40px auto', padding: '20px' }}>
      
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg, #4C6444 0%, #2E3D29 100%)', padding: '30px', borderRadius: '20px', color: 'white', marginBottom: '35px', boxShadow: '0 10px 25px rgba(76,100,68,0.15)' }}>
        <h2 style={{ margin: '0 0 8px 0', textTransform: 'capitalize' }}>Namaskar, {currentUser?.name || "Artisan"}! 👋</h2>
        <p style={{ margin: 0, opacity: 0.9, fontSize: '0.95rem' }}>
          Manage your inventory workshop registry for your studio located in <strong>📍 {currentUser?.district || "West Bengal"}</strong>.
        </p>
      </div>

      {/* Main Upload Form Container */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '24px', boxShadow: '0 5px 25px rgba(0,0,0,0.04)', marginBottom: '40px' }}>
        <h3 style={{ margin: '0 0 25px 0', color: '#5C4033', fontSize: '1.25rem', borderBottom: '1px solid #f5f5f5', paddingBottom: '10px' }}>
          List a New Authentic Creation
        </h3>

        <form onSubmit={handleProductUploadSubmit} style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '30px', alignItems: 'start' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center', background: '#fcfcfc', padding: '20px', borderRadius: '16px', border: '2px dashed #ddd', textAlign: 'center' }}>
            <label style={{ cursor: publishing ? 'not-allowed' : 'pointer', width: '100%' }}>
              {imagePreview ? (
                <img src={imagePreview} alt="product asset preview" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }} />
              ) : (
                <div style={{ height: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', color: '#777', borderRadius: '8px', fontSize: '0.9rem', gap: '10px' }}>
                  <span style={{ fontSize: '2.5rem' }}>📸</span>
                  <span>Click to Upload Product Photo</span>
                </div>
              )}
              <input type="file" accept="image/*" disabled={publishing} onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
            {imageFile && <span style={{ fontSize: '0.8rem', color: '#666', wordBreak: 'break-all' }}>{imageFile.name}</span>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>Craft Name / Product Title</label>
              <input type="text" required disabled={publishing} value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g., Authentic Handcrafted Dhakai Jamdani Saree" style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>Price (INR ₹)</label>
                <input type="number" required min="1" disabled={publishing} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="₹ 4500" style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>Product Category Mapping</label>
                <select disabled={publishing} value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>Artisan Craft Narrative / Description</label>
              <textarea rows="4" disabled={publishing} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the materials used, historical weaving patterns..." style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={publishing} style={{ padding: '14px 40px', borderRadius: '8px', fontSize: '1rem', cursor: publishing ? 'not-allowed' : 'pointer', background: '#4C6444', color: 'white', border: 'none', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(76,100,68,0.2)' }}>
                {publishing ? "Publishing Upload Rows..." : "Publish Item to Live Catalog ✓"}
              </button>
            </div>
          </div>

        </form>
      </div>

      {/* 📊 LIVE ARTISAN ANALYTICS ENGINE SCORECARD MATRIX TABLE */}
      <div style={{ background: 'white', padding: '35px', borderRadius: '24px', boxShadow: '0 5px 25px rgba(0,0,0,0.04)' }}>
        <h3 style={{ margin: '0 0 5px 0', color: '#5C4033', fontSize: '1.25rem' }}>
          Live Product Performance Analytics
        </h3>
        <p style={{ margin: '0 0 25px 0', color: '#777', fontSize: '0.88rem' }}>
          Monitor live customer impression matrices and purchase frequencies mapped from your server metrics.
        </p>

        {loadingMetrics ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Syncing data rows with PostgreSQL...</div>
        ) : artisanProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#999', backgroundColor: '#fdfdfd', borderRadius: '12px', border: '1px dashed #eee' }}>
            No live metrics available. Once you list a craft, its click tracking stream will render here.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8F9FA', borderBottom: '2px solid #EAEAEA' }}>
                  <th style={{ padding: '14px', color: '#555', fontWeight: '600', fontSize: '0.9rem' }}>Product ID</th>
                  <th style={{ padding: '14px', color: '#555', fontWeight: '600', fontSize: '0.9rem' }}>Craft Title</th>
                  <th style={{ padding: '14px', color: '#555', fontWeight: '600', fontSize: '0.9rem' }}>Category</th>
                  <th style={{ padding: '14px', color: '#555', fontWeight: '600', fontSize: '0.9rem' }}>Price</th>
                  <th style={{ padding: '14px', color: '#4C6444', fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: '#EDF4EC' }}>👁 View Count</th>
                  <th style={{ padding: '14px', color: '#B25E2B', fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: '#FFF5EE' }}>🛍 Purchase Count</th>
                </tr>
              </thead>
              <tbody>
                {artisanProducts.map((product) => {
                  // Safely extracts the linked tracking row array values generated by your SQL triggers
                  const analytics = Array.isArray(product.product_analytics) 
                    ? product.product_analytics[0] 
                    : product.product_analytics;

                  return (
                    <tr key={product.id} style={{ borderBottom: '1px solid #F0F0F0', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FAFBF9'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                      <td style={{ padding: '14px', fontSize: '0.88rem', color: '#777', fontWeight: 'bold' }}>#{product.id}</td>
                      <td style={{ padding: '14px', fontSize: '0.92rem', fontWeight: '600', color: '#333' }}>{product.name}</td>
                      <td style={{ padding: '14px', fontSize: '0.88rem', color: '#666' }}><span style={{ backgroundColor: '#F0F0F0', padding: '4px 10px', borderRadius: '12px' }}>{product.category}</span></td>
                      <td style={{ padding: '14px', fontSize: '0.92rem', fontWeight: 'bold', color: '#4C6444' }}>₹{product.price}</td>
                      <td style={{ padding: '14px', fontSize: '1rem', fontWeight: 'bold', color: '#2E3D29', backgroundColor: '#F5FAF4' }}>
                        {analytics?.view_count ?? 0}
                      </td>
                      <td style={{ padding: '14px', fontSize: '1rem', fontWeight: 'bold', color: '#A04E1B', backgroundColor: '#FFFAF7' }}>
                        {analytics?.purchase_count ?? 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default SellerDashboard;