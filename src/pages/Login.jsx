import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiCall } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (response && response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('businessName', data.businessName);
        localStorage.setItem('tenantId', data.tenantId);
        localStorage.setItem('role', data.role);
        
        if (data.role === 'SUPER_ADMIN') {
          navigate('/superadmin');
        } else {
          navigate('/dashboard');
        }
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.message || 'Invalid email or password!');
      }
    } catch (err) {
      setError('Network error, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="card p-4 shadow-sm" style={{ width: '100%', maxWidth: '400px' }}>
        <h3 className="text-center fw-bold mb-4 text-primary-custom">B2B SaaS Login</h3>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Email address</label>
            <input
              type="email"
              className="form-control"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 py-2 mb-3 fw-semibold" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="text-center mt-2">
          <span>Don't have an account? </span>
          <Link to="/signup" className="text-primary-custom fw-semibold text-decoration-none">Register here</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
