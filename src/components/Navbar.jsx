import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const businessName = localStorage.getItem('businessName') || 'Inventory Admin';
  const role = localStorage.getItem('role');
  const isSuperAdmin = role === 'SUPER_ADMIN';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary-custom py-2 mb-4">
      <div className="container">
        <Link className="navbar-brand fw-bold" to={isSuperAdmin ? "/superadmin" : "/dashboard"}>
          {isSuperAdmin ? "⚙️ System Superadmin" : "📦 B2B Inventory"}
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {isSuperAdmin ? (
              <li className="nav-item">
                <Link className="nav-link" to="/superadmin">Superadmin Panel</Link>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/dashboard">Dashboard</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/products">Products</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/billing">Billing Counter</Link>
                </li>
              </>
            )}
          </ul>
          <div className="d-flex align-items-center">
            <span className="text-white me-3 fw-semibold text-truncate" style={{ maxWidth: '200px' }}>
              {isSuperAdmin ? "👑 System Admin" : `🏢 ${businessName}`}
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;