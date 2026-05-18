import React from 'react';
import { Link } from 'react-router-dom';

function ProductCard({ id, name, price, category, district, onAdd }) {
  // Matches icons automatically based on category
  const getIcon = (cat) => {
    switch(cat) {
      case 'Pottery': return '🏺';
      case 'Clothing': return '🧵';
      case 'Home Decor': return '🖼️';
      case 'Eco-friendly': return '🌱';
      default: return '📦';
    }
  };

  return (
    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)', position: 'relative' }}>
      <Link to={`/product/${id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="img-container" style={{ height: '180px', fontSize: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f9f9', borderRadius: '15px', marginBottom: '15px' }}>
          {getIcon(category)}
        </div>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <span className="category-tag" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{category}</span>
          <span className="category-tag" style={{ fontSize: '0.75rem', padding: '4px 10px', background: '#e3f2fd', color: '#1e88e5' }}>📍 {district}</span>
        </div>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem' }}>{name}</h3>
      </Link>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '15px' }}>
        <p className="price" style={{ margin: 0, fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--earth-brown)' }}>₹{price}</p>
        <button 
          className="add-btn" 
          style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem' }}
          // 🎯 Secure structural object transfer wrapper payload
          onClick={() => onAdd({ id, name, price, category, district })}
        >
          Add to Basket
        </button>
      </div>
    </div>
  );
}

export default ProductCard;