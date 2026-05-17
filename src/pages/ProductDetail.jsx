import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function ProductDetail() {
  const { id } = useParams(); // Gets the ID from the URL
  const navigate = useNavigate();

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="filter-btn">← Back</button>
      <div style={{ marginTop: '40px', display: 'flex', gap: '50px', flexWrap: 'wrap' }}>
        <div className="img-container" style={{ width: '400px', height: '400px', fontSize: '5rem' }}>🏺</div>
        <div>
          <span className="category-tag">Artisan Pottery</span>
          <h2 style={{ fontSize: '2.5rem', margin: '10px 0' }}>Product ID: {id}</h2>
          <p className="price">₹ Price will come from data</p>
          <p style={{ maxWidth: '500px' }}>This is a handcrafted piece made by local artisans. Every detail tells a story of tradition and skill.</p>
          <button className="add-btn" style={{ width: '200px' }}>Add to Collection</button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;