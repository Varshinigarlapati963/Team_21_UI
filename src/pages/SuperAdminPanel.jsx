import React, { useState, useEffect } from 'react';
import { apiCall } from '../services/api';

const SuperAdminPanel = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const fetchTenants = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiCall('/superadmin/tenants');
      if (response && response.ok) {
        const data = await response.json();
        setTenants(data);
      } else {
        setError('Failed to fetch businesses.');
      }
    } catch (err) {
      setError('Network error loading business registry.');
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (tenant) => {
    setTenantToDelete(tenant);
    setDeleteError('');
    setShowModal(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteError('');
    if (!tenantToDelete) return;

    try {
      const response = await apiCall(`/superadmin/tenants/${tenantToDelete.tenantId}`, {
        method: 'DELETE',
      });

      if (response && response.ok) {
        setSuccess(`Business "${tenantToDelete.businessName}" deleted successfully.`);
        setShowModal(false);
        fetchTenants();
        setTimeout(() => setSuccess(''), 4500);
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        setDeleteError(errData.message || 'Failed to delete business.');
      }
    } catch (err) {
      setDeleteError('Network error deleting business.');
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-0">System Admin Control Center</h2>
          <span className="text-muted small">Manage global SaaS tenant businesses</span>
        </div>
        <button className="btn btn-primary fw-semibold" onClick={fetchTenants}>
          🔄 Refresh Registry
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Retrieving SaaS registry...</p>
        </div>
      ) : (
        <>
          {/* KPI Dashboard Card */}
          <div className="row g-4 mb-4">
            <div className="col-12 col-md-6 col-lg-4">
              <div className="card bg-white p-3 border-start border-primary border-4 shadow-sm">
                <div className="text-muted small fw-semibold text-uppercase">Total Businesses</div>
                <div className="fs-1 fw-bold text-dark my-1">
                  {tenants.filter(t => t.tenantId !== 'superadmin').length}
                </div>
                <span className="small text-muted">Registered tenants on platform</span>
              </div>
            </div>
          </div>

          {/* Tenants Registry Listing Table */}
          <div className="card bg-white p-4 shadow-sm">
            <h5 className="fw-bold mb-3 text-dark">Business Tenant Directory</h5>
            {tenants.length === 0 ? (
              <div className="text-muted text-center py-4">No active businesses found.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Business Name</th>
                      <th>Tenant ID</th>
                      <th>Owner</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Registration Date</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenants.map((tenant) => {
                      // Skip rendering superadmin itself in the deletion list
                      if (tenant.tenantId === 'superadmin') return null;

                      return (
                        <tr key={tenant.id}>
                          <td>
                            <strong className="text-dark fs-6">{tenant.businessName}</strong>
                          </td>
                          <td>
                            <code className="text-dark bg-light px-2 py-1 rounded small">{tenant.tenantId}</code>
                          </td>
                          <td className="text-secondary">{tenant.ownerName || 'N/A'}</td>
                          <td className="text-secondary">{tenant.phone || 'N/A'}</td>
                          <td>
                            <span className="badge bg-success text-white px-2 py-1">
                              {tenant.status}
                            </span>
                          </td>
                          <td className="text-muted small">
                            {tenant.createdAt ? new Date(tenant.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-outline-danger btn-sm px-3 fw-semibold"
                              onClick={() => openDeleteModal(tenant)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 1055 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger fs-4">⚠️ Delete SaaS Tenant</h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body py-4">
                {deleteError && <div className="alert alert-danger py-2">{deleteError}</div>}
                <p className="fs-6 text-secondary mb-0">
                  Are you sure you want to delete the business tenant <strong className="text-dark">"{tenantToDelete?.businessName}"</strong>?<br /><br />
                  <span className="text-danger fw-bold">⚠️ Warning:</span> This will permanently delete this business, its administrator accounts, and all inventory products, barcode configurations, order logs, and activity records. This action cannot be reversed.
                </p>
              </div>
              <div className="modal-footer bg-light border-0 py-3" style={{ borderBottomLeftRadius: '14px', borderBottomRightRadius: '14px' }}>
                <button type="button" className="btn btn-outline-secondary px-4 py-2 border-0 fw-semibold" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger px-4 py-2 fw-semibold"
                  onClick={handleConfirmDelete}
                >
                  Delete Business
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminPanel;
