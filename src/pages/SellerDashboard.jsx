import React, { useState } from 'react';

function SellerDashboard({ onAddNewProduct, currentUser }) {
  // 1. Form Field States
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Pottery');
  const [customCategory, setCustomCategory] = useState('');
  
  // Local state to simulate live inventory updates in the dashboard list
  const [myInventory, setMyInventory] = useState([
    { id: 101, name: "Traditional Terracotta Radha-Krishna", price: 1200, category: "Pottery", sales: 14 },
    { id: 102, name: "Premium Lalpar cotton handloom", price: 2400, category: "Clothing", sales: 8 }
  ]);

  const handleAddProductSubmit = (e) => {
    e.preventDefault();

    if (!productName.trim() || !price.trim()) {
      alert("Please fill out all fields.");
      return;
    }

    // Determine the finalized craft category segment label
    const finalizedCategory = category === 'Other' ? customCategory : category;

    // Create a normalized product object
    const newCraftProduct = {
      id: Date.now(), // Simulates auto-increment primary key
      name: productName,
      price: parseFloat(price),
      category: finalizedCategory || "General Craft",
      // Pulls the artisan's registered home region dynamically from their auth profile session!
      district: currentUser?.district || "Nadia", 
      sales: 0
    };

    // 🎯 Step A: Inject it into the central marketplace state (App.jsx)
    onAddNewProduct(newCraftProduct);

    // Step B: Update the seller's local dashboard view list
    setMyInventory(prev => [newCraftProduct, ...prev]);

    // Clear form inputs
    setProductName('');
    setPrice('');
    setCustomCategory('');
    alert(`🎉 Successfully Listed "${productName}"! It is now live under ${newCraftProduct.district} district filters.`);
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '20px', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Dashboard Top Header Banner */}
      <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, var(--earth-brown), #5d4037)', color: 'white', padding: '30px', borderRadius: '20px', marginBottom: '40px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Welcome to Your Workshop Panel</h2>
          <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>
            Artisan Entity: <b>{currentUser?.name || "Santu Ghosh Crafts"}</b> | Sourcing Hub: <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '20px', fontSize: '0.85rem' }}>📍 {currentUser?.district || "Bankura"}</span>
          </p>
        </div>
        <span style={{ fontSize: '3rem' }}>🏬</span>
      </div>

      {/* Analytics Counter Row Layout Component */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px var(--shadow)', borderLeft: '5px solid var(--leaf-green)' }}>
          <small style={{ color: '#888', fontWeight: 'bold' }}>MONTHLY EARNINGS</small>
          <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: 'var(--text-main)' }}>₹36,000</h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px var(--shadow)', borderLeft: '5px solid #1e88e5' }}>
          <small style={{ color: '#888', fontWeight: 'bold' }}>ITEMS HAND-SHIPPED</small>
          <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: 'var(--text-main)' }}>22 Orders</h3>
        </div>
        <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 4px 15px var(--shadow)', borderLeft: '5px solid var(--earth-brown)' }}>
          <small style={{ color: '#888', fontWeight: 'bold' }}>ACTIVE LISTINGS</small>
          <h3 style={{ margin: '5px 0 0 0', fontSize: '1.6rem', color: 'var(--text-main)' }}>{myInventory.length} Crafts</h3>
        </div>
      </div>

      {/* Main Two-Column Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '30px', alignItems: 'start' }}>
        
        {/* COLUMN 1: DYNAMIC INVENTORY INTAKE UPLOAD FORM */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 6px 25px var(--shadow)' }}>
          <h3 style={{ margin: '0 0 20px 0', borderBottom: '2px solid #f5f5f5', paddingBottom: '10px', color: 'var(--earth-brown)' }}>List a New Craft</h3>
          
          <form onSubmit={handleAddProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Product Title / Item Name</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)} placeholder="e.g., Hand-painted Dhokra Figure" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Selling Price (₹ INR)</label>
              <input type="number" required value={price} onChange={e => setPrice(e.target.value)} placeholder="Price value" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Primary Craft Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
                <option value="Pottery">Pottery / Terracotta</option>
                <option value="Clothing">Clothing / Handloom Sarees</option>
                <option value="Home Decor">Home Decor / Woodcraft</option>
                <option value="Eco-friendly">Eco-friendly / Jute & Bamboo</option>
                <option value="Other">Other Specialized Heritage Style</option>
              </select>
            </div>

            {category === 'Other' && (
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Specify Custom Category</label>
                <input type="text" required value={customCategory} onChange={e => setCustomCategory(e.target.value)} placeholder="e.g., Sholapith, Chhau Mask" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>
            )}

            <button type="submit" className="add-btn" style={{ padding: '14px', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', marginTop: '10px' }}>
              Publish Product Live ✓
            </button>
          </form>
        </div>

        {/* COLUMN 2: ACTIVE STOCK INVENTORY TRACKING TABLE */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 6px 25px var(--shadow)' }}>
          <h3 style={{ margin: '0 0 20px 0', borderBottom: '2px solid #f5f5f5', paddingBottom: '10px', color: 'var(--text-main)' }}>Current Live Workshop Inventory</h3>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee', color: '#888', fontSize: '0.9rem' }}>
                  <th style={{ padding: '12px' }}>Craft Details</th>
                  <th style={{ padding: '12px' }}>Category</th>
                  <th style={{ padding: '12px' }}>Unit Price</th>
                  <th style={{ padding: '12px' }}>Units Sold</th>
                  <th style={{ padding: '12px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {myInventory.map((craft) => (
                  <tr key={craft.id} style={{ borderBottom: '1px solid #f5f5f5', fontSize: '0.95rem' }}>
                    <td style={{ padding: '15px 12px', fontWeight: '600', color: 'var(--text-main)' }}>{craft.name}</td>
                    <td style={{ padding: '15px 12px' }}><span className="category-tag" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{craft.category}</span></td>
                    <td style={{ padding: '15px 12px', fontWeight: 'bold', color: 'var(--earth-brown)' }}>₹{craft.price}</td>
                    <td style={{ padding: '15px 12px', textAlign: 'center', fontWeight: 'bold' }}>{craft.sales}</td>
                    <td style={{ padding: '15px 12px' }}>
                      <span style={{ color: 'var(--leaf-green)', background: '#e8f5e9', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>Active Live</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default SellerDashboard;