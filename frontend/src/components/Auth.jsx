import React, { useState } from 'react';

const Auth = ({ onLoginSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('customer');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate successful login/registration
    onLoginSuccess({ email, role, name: name || 'User' });
  };

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'Segoe UI, sans-serif' }}>
      <div style={{ backgroundColor: '#1e293b', padding: '40px', borderRadius: '16px', border: '1px solid #334155', width: '100%', maxWidth: '420px', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <h2 style={{ color: '#38bdf8', margin: '0 0 8px 0', fontSize: '28px' }}>🛒 AI Smart Cart</h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
            {isLoginMode ? 'Sign in to access your intelligent cart' : 'Create your corporate account'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <div style={{ marginBottom: '15px' }}>
              <label style={{ color: '#cbd5e1', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
                style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', boxSizing: 'border-box' }} 
              />
            </div>
          )}

          <div style={{ marginBottom: '15px' }}>
            <label style={{ color: '#cbd5e1', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Email Address</label>
            <input 
              type="email" 
              placeholder="name@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', boxSizing: 'border-box' }} 
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ color: '#cbd5e1', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569', boxSizing: 'border-box' }} 
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ color: '#cbd5e1', fontSize: '13px', display: 'block', marginBottom: '6px' }}>Account Role</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', border: '1px solid #475569' }}
            >
              <option value="customer">Customer</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <button 
            type="submit" 
            style={{ width: '100%', backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px', transition: '0.2s' }}
          >
            {isLoginMode ? 'Secure Login' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <span 
            onClick={() => setIsLoginMode(!isLoginMode)} 
            style={{ color: '#38bdf8', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}
          >
            {isLoginMode ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
          </span>
        </div>

      </div>
    </div>
  );
};

export default Auth;