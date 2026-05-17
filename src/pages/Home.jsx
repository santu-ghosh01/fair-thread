import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';

function Home({ onAdd, searchKeyword, clearSearch }) {
  // 1. Core State Hooks
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeDistrict, setActiveDistrict] = useState('All');

  // 🔄 Smart State Sync: Clear local filters automatically when global search is active
  useEffect(() => {
    if (searchKeyword.trim() !== '') {
      setActiveCategory('All');
      setActiveDistrict('All');
    }
  }, [searchKeyword]);

  // 2. West Bengal Official 23 District Domain Dataset
  const wbDistricts = [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ];

  // 3. Central Inventory Products Cache Mapping
  const products = [
    { id: 1, name: "Handmade Clay Pot", price: 450, category: "Pottery", district: "Nadia" },
    { id: 2, name: "Cotton Handloom Saree", price: 1200, category: "Clothing", district: "Nadia" },
    { id: 3, name: "Wooden Wall Hanging", price: 800, category: "Home Decor", district: "Kolkata" },
    { id: 4, name: "Bamboo Basket", price: 300, category: "Eco-friendly", district: "Nadia" },
    { id: 5, name: "Bankura Terracotta Horse", price: 650, category: "Pottery", district: "Bankura" },
    { id: 6, name: "Jute Tote Bag", price: 380, category: "Eco-friendly", district: "Hooghly" },
    { id: 7, name: "Darjeeling Organic Tea Blend", price: 499, category: "Eco-friendly", district: "Darjeeling" },
    { id: 8, name: "Traditional Chhau Mask", price: 950, category: "Home Decor", district: "Purulia" },
    { id: 9, name: "Baluchari Silk Saree", price: 4500, category: "Clothing", district: "Bankura" }
  ];

  const categories = ['All', ...new Set(products.map(p => p.category))];

  // 4. Combined Processing Multi-Filter Pipeline
  const filteredProducts = products.filter(product => {
    const cleanSearch = searchKeyword.toLowerCase().trim();
    
    const matchesSearch = cleanSearch === '' || 
                          product.name.toLowerCase().includes(cleanSearch) ||
                          product.category.toLowerCase().includes(cleanSearch) ||
                          product.district.toLowerCase().includes(cleanSearch);
                          
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesDistrict = activeDistrict === 'All' || product.district === activeDistrict;
    
    return matchesSearch && matchesCategory && matchesDistrict;
  });

  // 5. The Component Interface Return Layer (Now strictly wrapped inside the function bounds)
  return (
    <div className="home-page" style={{ animation: 'fadeIn 0.4s ease' }}>
      
      {/* Search Tracker Alert Block */}
      {searchKeyword && (
        <div style={{ marginBottom: '25px', padding: '15px 20px', background: '#e8f5e9', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Showing results for: <b style={{ color: 'var(--leaf-green)' }}>"{searchKeyword}"</b></span>
          <button onClick={clearSearch} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}>
            Clear Search ×
          </button>
        </div>
      )}

      {/* Region Filter Segment Map Grid (Hidden during global keyword trace queries) */}
      {!searchKeyword && (
        <div className="district-explorer" style={{ background: '#fff', padding: '25px', borderRadius: '24px', marginBottom: '30px', boxShadow: '0 10px 30px var(--shadow)' }}>
          <div style={{ marginBottom: '15px', borderLeft: '4px solid var(--leaf-green)', paddingLeft: '12px' }}>
            <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)' }}>Explore by Region</h4>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#888' }}>Select a district to filter regional crafts</p>
          </div>
          
          <div className="district-scroll-container" style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
            <button 
              className={`district-pill ${activeDistrict === 'All' ? 'active' : ''}`}
              onClick={() => setActiveDistrict('All')}
            >
              All West Bengal
            </button>
            {wbDistricts.map(district => (
              <button 
                key={district}
                className={`district-pill ${activeDistrict === district ? 'active' : ''}`}
                onClick={() => setActiveDistrict(district)}
              >
                <span>📍</span> {district}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Craft Style Filter Badges Panel (Hidden during keyword query traces) */}
      {!searchKeyword && (
        <div className="filter-bar" style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '40px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button 
              key={cat}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Total Found Count Monitor */}
      <div style={{ marginBottom: '20px', fontSize: '0.9rem', color: '#666' }}>
        Found <b>{filteredProducts.length}</b> items
      </div>

      {/* Main Grid View */}
      <section className="product-grid">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((item) => (
            <ProductCard 
              key={item.id} 
              id={item.id}
              name={item.name}
              price={item.price}
              category={item.category}
              district={item.district}
              onAdd={onAdd} 
            />
          ))
        ) : (
          <div className="empty-msg" style={{ textAlign: 'center', width: '100%', gridColumn: '1 / -1', padding: '60px 20px' }}>
            <span style={{ fontSize: '3rem' }}>🍃</span>
            <h3>No results match your description</h3>
            <p style={{ color: '#888' }}>Try adjustments or search an alternate regional specialty.</p>
          </div>
        )}
      </section>
    </div>
  );
} // 👈 This closing bracket secures the entire execution block!

export default Home;