import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiCall } from '../services/api';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.businessName || !formData.email || !formData.password) {
      setError('Business Name, Email and Password are required.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (response && response.ok) {
        setSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.message || 'Signup failed, please try again.');
      }
    } catch (err) {
      setError('Network error, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="card p-4 shadow-sm my-4" style={{ width: '100%', maxWidth: '500px' }}>
        <h3 className="text-center fw-bold mb-4 text-primary-custom">Register Business</h3>
        
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {success && <div className="alert alert-success py-2">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Business Name *</label>
            <input
              type="text"
              name="businessName"
              className="form-control"
              placeholder="Acme Corporation"
              value={formData.businessName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Owner Name</label>
            <input
              type="text"
              name="ownerName"
              className="form-control"
              placeholder="John Doe"
              value={formData.ownerName}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Email address *</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="admin@acme.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Password *</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Phone</label>
            <input
              type="text"
              name="phone"
              className="form-control"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">Address</label>
            <textarea
              name="address"
              className="form-control"
              rows="2"
              placeholder="123 Corporate Blvd, City, Country"
              value={formData.address}
              onChange={handleChange}
            ></textarea>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 mb-3 fw-semibold" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div className="text-center mt-2">
          <span>Already have an account? </span>
          <Link to="/login" className="text-primary-custom fw-semibold text-decoration-none">Login here</Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
