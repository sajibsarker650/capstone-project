import React, { useState } from 'react';

function AISearch({ products, onAddToCart, onToggleCompare, compareList, onViewDetails }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', border: '1px solid #334155' }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#f8fafc' }}>🤖 AI Purpose-Based Search</h3>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px' }}>
        {filteredProducts.map(product => {
          const isCompared = compareList.find(item => item.id === product.id);
          return (
            <div key={product.id} style={{ backgroundColor: '#0f172a', borderRadius: '8px', overflow: 'hidden', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
              <img src={product.image_url} alt={product.title} style={{ width: '100%', height: '140px', objectFit: 'cover', cursor: 'pointer' }} onClick={() => onViewDetails(product)} />
              <div style={{ padding: '15px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h4 style={{ margin: '0 0 5px 0', color: '#f8fafc', cursor: 'pointer' }} onClick={() => onViewDetails(product)}>{product.title}</h4>
                <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#94a3b8', flex: 1 }}>{product.description.substring(0, 40)}...</p>
                <span style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '10px' }}>{product.price} BDT</span>
                
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => onAddToCart(product)} style={{ flex: 1, backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize:'12px' }}>Add 🛒</button>
                  <button onClick={() => onToggleCompare(product)} style={{ flex: 1, backgroundColor: isCompared ? '#ef4444' : '#3b82f6', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize:'12px' }}>
                    {isCompared ? 'Remove' : 'Compare'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {filteredProducts.length === 0 && <p style={{ color: '#ef4444' }}>No products found!</p>}
    </div>
  );
}

export default AISearch;