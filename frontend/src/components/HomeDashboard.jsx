import React from 'react';

const HomeDashboard = ({ products, onAddToCart, onViewDetails, branch, setBranch, branches }) => {
  return (
    <div style={{ backgroundColor: '#0f172a', color: '#fff', minHeight: '100vh', padding: '25px', fontFamily: 'Segoe UI, sans-serif' }}>
      
      {/* Top Navigation & Branch Selector */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '20px', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <h1 style={{ color: '#38bdf8', margin: 0, fontSize: '24px' }}>🛒 AI Smart Cart Dashboard</h1>
        
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <select 
            value={branch} 
            onChange={(e) => setBranch(e.target.value)} 
            style={{ padding: '10px 15px', borderRadius: '8px', backgroundColor: '#1e293b', color: '#38bdf8', border: '1px solid #38bdf8', fontWeight: 'bold' }}
          >
            <option value="main">📍 Main City Branch (Dhaka)</option>
            <option value="gulshan">📍 Gulshan Express Hub</option>
          </select>
          
          <div style={{ backgroundColor: '#1e293b', padding: '8px 16px', borderRadius: '8px', border: '1px solid #475569', fontSize: '14px' }}>
            👤 <b>Active User</b>
          </div>
        </div>
      </header>

      {/* Hero Banner / AI Notice */}
      <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '12px', border: '1px solid #38bdf8', marginBottom: '30px', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
        <h2 style={{ color: '#38bdf8', margin: '0 0 10px 0' }}>⚡ Welcome to Next-Gen AI Commerce</h2>
        <p style={{ color: '#94a3b8', margin: 0, fontSize: '15px' }}>
          Experience real-time AI fraud detection, smart delivery routing, and intelligent product recommendations.
        </p>
      </div>

      {/* Product Catalog Grid */}
      <h3 style={{ color: '#f8fafc', marginBottom: '20px' }}>📦 Available Products & Inventory</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
        {products.map(prod => (
          <div key={prod._id || prod.id} style={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: '0.3s' }}>
            <img src={prod.image_url} alt={prod.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
            
            <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', flex: 1 }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff' }}>{prod.title}</h4>
              <p style={{ color: '#10b981', fontWeight: 'bold', fontSize: '15px', margin: '0 0 15px 0' }}>{prod.price} BDT</p>
              
              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <button 
                  onClick={() => onViewDetails(prod)} 
                  style={{ flex: 1, backgroundColor: '#475569', color: '#fff', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
                >
                  Details
                </button>
                <button 
                  onClick={() => onAddToCart(prod)} 
                  style={{ flex: 1, backgroundColor: '#3b82f6', color: '#fff', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                >
                  Add 🛒
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default HomeDashboard;