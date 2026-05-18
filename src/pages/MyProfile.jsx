import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient'; // 👈 Connects directly with your cloud bucket engine

function MyProfile({ currentUser, setCurrentUser }) {
  // 🎯 THE PLACEHOLDER FIX: Show helpful guiding text if logging in for the first time
  const initialName = currentUser?.name?.startsWith('Customer_') ? 'Please add name' : (currentUser?.name || '');
  const initialEmail = currentUser?.email?.endsWith('@fairthread.com') ? 'Please add email' : (currentUser?.email || '');
  
  // 1. Core Profile Parameter States
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [profilePreview, setProfilePreview] = useState(currentUser?.profile_pic || null);
  const [updating, setUpdating] = useState(false);

  // 2. Address Parameter Fields State Book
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

  // Sync profile pic instantly if global session updates
  useEffect(() => {
    if (currentUser?.profile_pic) {
      setProfilePreview(currentUser.profile_pic);
    }
  }, [currentUser]);

  // 📦 CLOUD STORAGE ROUTINE: Uploads raw image file to Supabase Public Bucket
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser?.id) return;

    try {
      setUpdating(true);
      
      // Define unique file naming convention path based on active user primary ID key
      const fileExtension = file.name.split('.').pop();
      const filePath = `${currentUser.id}.${fileExtension}`;

      // Upload binary to 'avatars' storage bucket container. upsert overwrites old files safely.
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      // Extract the absolute permanent public URL endpoint string
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const publicProfileUrl = urlData.publicUrl;

      // Immediately write this cloud image address directly to your users table data row
      const { error: dbUpdateError } = await supabase
        .from('users')
        .update({ profile_pic: publicProfileUrl })
        .eq('id', currentUser.id);

      if (dbUpdateError) throw dbUpdateError;

      // Reflect change dynamically onto frontend components layout
      setProfilePreview(publicProfileUrl);
      setCurrentUser({
        ...currentUser,
        profile_pic: publicProfileUrl
      });

      alert("🎉 Profile photo uploaded");

    } catch (error) {
      console.error("Cloud Asset Upload Failed:", error);
      alert(`🛑 Storage Error: ${error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  // 📝 DATA FIELDS ROUTINE: Commits form values down to your live cloud SQL tables
  const handleUpdateProfileSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      // Direct update call payload to your Supabase users table rows
      const { error: profileUpdateError } = await supabase
        .from('users')
        .update({
          name: name,
          email: email
        })
        .eq('id', currentUser.id);

      if (profileUpdateError) throw profileUpdateError;

      // Local State Persistence Map Book
      const updatedUserSession = {
        ...currentUser,
        name: name,
        email: email,
        address: {
          street: streetAddress,
          city: city,
          pinCode: pinCode,
          district: district
        }
      };

      setCurrentUser(updatedUserSession);
      alert("⚙️ Changes Saved! Account parameters updated successfully across your cluster.");

    } catch (error) {
      console.error("Database Save Failure:", error);
      alert(`🛑 Update Failed: ${error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '40px auto', padding: '20px', animation: 'fadeIn 0.3s ease' }}>
      <h2 style={{ color: 'var(--earth-brown)', marginBottom: '25px', borderBottom: '2px solid #f5f5f5', paddingBottom: '10px' }}>
        Account Settings & Profile Management
      </h2>

      <form onSubmit={handleUpdateProfileSubmit} style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px', alignItems: 'start' }}>
        
        {/* LEFT COLUMN COMPONENT LAYER: DISPLAY CLOUD AVATAR */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)', textAlign: 'center' }}>
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: 'var(--leaf-green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', fontWeight: 'bold', margin: '0 auto 20px auto', overflow: 'hidden', border: '3px solid #fff', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            {profilePreview ? (
              <img src={profilePreview} alt="avatar content preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              (name && name !== 'Please add name' ? name.charAt(0).toUpperCase() : '👤')
            )}
          </div>
          <h4 style={{ margin: '0 0 5px 0', textTransform: 'capitalize' }}>
            {name === 'Please add name' ? 'Complete Your Profile' : name}
          </h4>
          <p style={{ color: '#888', fontSize: '0.8rem', margin: '0 0 20px 0' }}>
            {currentUser?.role === 'seller' ? 'Artisan Account Tier' : 'Customer Account Tier'}
          </p>
          
          <label className="filter-btn" style={{ display: 'inline-block', padding: '8px 16px', fontSize: '0.85rem', cursor: updating ? 'not-allowed' : 'pointer', background: '#f5f5f5', color: '#333', border: '1px solid #ddd', opacity: updating ? 0.6 : 1 }}>
            {updating ? "Uploading..." : "Choose New Photo"}
            <input type="file" accept="image/*" disabled={updating} onChange={handleAvatarUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {/* RIGHT COLUMN COMPONENT LAYER: DATA INPUT FORMS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          
          {/* Section Card A: Contact Parameters */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--earth-brown)', borderBottom: '1px solid #f5f5f5', paddingBottom: '8px' }}>Personal Information</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Full Identity Name</label>
                <input type="text" required disabled={updating} value={name} onClick={() => name === 'Please add name' && setName('')} onChange={e => setName(e.target.value)} placeholder="Santu Ghosh" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email Address</label>
                  <input type="email" required disabled={updating} value={email} onClick={() => email === 'Please add email' && setEmail('')} onChange={e => setEmail(e.target.value)} placeholder="santu@example.com" style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Mobile Number (Locked ID)</label>
                  <input 
                    type="tel" 
                    readOnly 
                    disabled
                    value={phone} 
                    style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #e2e2e2', outline: 'none', backgroundColor: '#f9f9f9', color: '#777', cursor: 'not-allowed' }} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section Card B: Address Data Entries */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px var(--shadow)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: 'var(--earth-brown)', borderBottom: '1px solid #f5f5f5', paddingBottom: '8px' }}>Default Delivery Address</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Street Address / Landmark</label>
                <input type="text" disabled={updating} placeholder="e.g., 12/A, Phoolbagan Crossing Area" value={streetAddress} onChange={e => setStreetAddress(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>City / Town</label>
                  <input type="text" disabled={updating} placeholder="Kolkata" value={city} onChange={e => setCity(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>PIN Code</label>
                  <input type="text" maxLength="6" disabled={updating} placeholder="700001" value={pinCode} onChange={e => setPinCode(e.target.value.replace(/\D/g, ''))} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', textAlign: 'center' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Region (District)</label>
                  <select disabled={updating} value={district} onChange={e => setDistrict(e.target.value)} style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}>
                    {wbDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="submit" className="add-btn" disabled={updating} style={{ padding: '14px 45px', borderRadius: '50px', fontSize: '1rem', fontWeight: 'bold', cursor: updating ? 'not-allowed' : 'pointer', opacity: updating ? 0.7 : 1 }}>
              {updating ? "Saving Changes..." : "Commit Settings Upgrades ✓"}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}

export default MyProfile;