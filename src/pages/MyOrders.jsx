import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

function MyOrders({ currentUser }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const fetchOrderHistoryTimeline = async () => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('created_at', { ascending: false }); 

        if (error) throw error;
        setOrders(data || []);
      } catch (err) {
        console.error("Order lookup matrix sync failure:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderHistoryTimeline();
  }, [currentUser, navigate]);

  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', color: '#4C6444', fontWeight: 'bold' }}>
        ⏳ Fetching secure purchase records and timestamps...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '850px', margin: '40px auto', padding: '0 20px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ margin: 0, color: '#1e293b', fontSize: '1.6rem' }}>My Order Purchase Logs</h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>Review timestamped receipt records synchronized securely from your account profile.</p>
        </div>
        <button onClick={() => navigate('/')} style={{ padding: '10px 18px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', color: '#334155', fontSize: '0.88rem' }}>
          🛒 Back to Shop
        </button>
      </div>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px', background: 'white', borderRadius: '12px', border: '1px dashed #cbd5e1', color: '#64748b' }}>
          <span style={{ fontSize: '3rem' }}>📦</span>
          <h4 style={{ margin: '15px 0 6px 0', color: '#334155' }}>No Orders Found</h4>
          <p style={{ margin: 0, fontSize: '0.85rem' }}>Purchased crafts will display an audit trail history grid panel interface here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => (
            <div key={order.id} style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', display: 'grid', gridTemplateColumns: '80px 1fr 150px', gap: '20px', alignItems: 'center' }}>
              
              <div style={{ width: '80px', height: '80px', backgroundColor: '#f8fafc', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {order.image_url ? (
                  <img src={order.image_url} alt="receipt thumbnail" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} />
                ) : (
                  <span style={{ fontSize: '2rem' }}>🏺</span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.05rem', fontWeight: '600' }}>{order.product_name}</h4>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  📦 Order Reference ID: <strong style={{ color: '#334155' }}>#FT-{order.id}</strong>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '400px' }}>
                  📍 Destination: <span style={{ color: '#475569', fontWeight: '500' }}>{order.shipping_address}</span>
                </div>
              </div>

              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '6px', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: '700', color: '#4C6444' }}>₹{order.price}</span>
                <span style={{ fontSize: '0.78rem', color: '#fff', backgroundColor: '#475569', padding: '3px 8px', borderRadius: '4px', display: 'inline-block', width: 'fit-content', marginLeft: 'auto', fontWeight: '600' }}>
                  {formatTimestamp(order.created_at)}
                </span>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default MyOrders;