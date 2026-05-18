import React, { useState } from 'react';

function MyProfile({ currentUser, setCurrentUser }) {
  // 1. Core Profile Field Data States (Pre-filled from current user session)
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [profilePreview, setProfilePreview] = useState(currentUser?.profilePic || null);

  // Address Parameters Book Data States
  const [streetAddress, setStreetAddress] = useState(currentUser?.address?.street || '');
  const [city, setCity] = useState(currentUser?.address?.city || '');
  const [pinCode, setPinCode] = useState(currentUser?.address?.pinCode || '');
  const [district, setDistrict] = useState(currentUser?.address?.district || 'Kolkata');

  const wbDistricts = [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram",
    "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ];

  // Handler: Formats image streams for local element mapping previews
  const handleAvatarUpload = (e) => {
    if (e.target.files[0]) {
      setProfilePreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleUpdateProfileSubmit = (e) => {
    e.preventDefault();

    // 🛑 Hard Validation Gate: Check 10-Digit Mobile Metric
    if (phone.length !== 10) {
      alert("Validation Error: Phone Number must be exactly 10 digits.");
      return;
    }

    // Update global app state payload mapping parameters
    const updatedUserSession = {
      ...currentUser,
      name: name,
      email: email,
      phone: phone,
      profilePic: profilePreview,
      address: {
        street: streetAddress,
        city: city,
        pinCode: pinCode,
        district: district
      }
    };

    setCurrentUser(updatedUserSession);
    alert("⚙️ Changes Saved! Your account information and delivery book have been securely updated.");
  };

  return (
    <div style={{ maxWidth: '850px', margin: '40px auto', padding: '20px', animation: 'fadeIn 0.3s ease' }}>
      <h2 style={{ color: 'var(--earth-brown)', marginBottom: '25px', borderBottom: '2px solid #f5f5f5', paddingBottom: '10px' }}>
        Account Settings & Profile Management
      </h2>

      <form onSubmit={handleUpdateProfileSubmit} style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px', alignItems: 'start' }}>
        
        {/* LEFT COMPONENT COLUMN: AVATAR CARD ELEMENT */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)', textAlign: 'center' }}>
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--leaf-green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', fontWeight: 'bold', margin: '0 auto 20px auto', overflow: 'hidden', border: '3px solid #fff', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            {profilePreview ? (
              <img src={profilePreview} alt="avatar preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </div>
          <h4 style={{ margin: '0 0 5px 0' }}>{name || 'Guest User'}</h4>
          <p style={{ color: '#888', fontSize: '0.8rem', margin: '0 0 20px 0' }}>Customer Account Tier</p>
          
          <label className="filter-btn" style={{ display: 'inline-block', padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', background: '#f5f5f5', color: '#333', border: '1px solid #ddd' }}>
            Choose New Photo
            <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {/* RIGHT COMPONENT COLUMN: GENERAL OPTIONS & ADDRESS SETTINGS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          
          {/* Sub-Card 1: Contact Parameters */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--earth-brown)', borderBottom: '1px solid #f5f5f5', paddingBottom: '8px' }}>Personal Information</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Full Identity Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Address</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Number (Strict 10-Digits)</label>
                  <input 
                    type="tel" 
                    required 
                    maxLength="10" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} // Strips letters dynamically
                    style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Card 2: Sourcing/Delivery Address parameters */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--earth-brown)', borderBottom: '1px solid #f5f5f5', paddingBottom: '8px' }}>Default Delivery Address</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Street Address / Landmark</label>
                <input type="text" placeholder="e.g., 12/A, Phoolbagan Crossing Area" value={streetAddress} onChange={e => setStreetAddress(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>City / Town</label>
                  <input type="text" placeholder="Kolkata" value={city} onChange={e => setCity(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>PIN Code</label>
                  <input type="text" maxLength="6" placeholder="700001" value={pinCode} onChange={e => setPinCode(e.target.value.replace(/\D/g, ''))} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', textAlign: 'center' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Region (District)</label>
                  <select value={district} onChange={e => setDistrict(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
                    {wbDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Master Submit Operation Wrapper Row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="submit" className="add-btn" style={{ padding: '14px 45px', borderRadius: '50px', fontSize: '1rem', fontWeight: 'bold' }}>
              Commit Settings Upgrades ✓
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}

export default MyProfile;