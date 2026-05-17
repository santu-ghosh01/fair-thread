import React from 'react';
import { wbDistricts } from '../data/districts';

function DistrictMap({ activeDistrict, onSelectDistrict }) {
  return (
    <div className="district-explorer">
      <div className="explorer-header">
        <h3 className="section-title">Shop by District</h3>
        <p>Support artisans from specific regions of West Bengal</p>
      </div>
      
      <div className="district-scroll-container">
        <button 
          className={`district-pill ${activeDistrict === 'All' ? 'active' : ''}`}
          onClick={() => onSelectDistrict('All')}
        >
          All Districts
        </button>
        
        {wbDistricts.map(district => (
          <button 
            key={district}
            className={`district-pill ${activeDistrict === district ? 'active' : ''}`}
            onClick={() => onSelectDistrict(district)}
          >
            <span className="location-icon">📍</span>
            {district}
          </button>
        ))}
      </div>
    </div>
  );
}

export default DistrictMap;