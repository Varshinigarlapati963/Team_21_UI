import React, { useState, useEffect } from 'react';
import { apiCall } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [kpis, setKpis] = useState({
    totalProducts: 0,
    totalStockValue: 0.0,
    todaySales: 0.0,
    lowStockCount: 0,
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch KPIs
      const kpiRes = await apiCall('/dashboard/kpis');
      let kpiData = { totalProducts: 0, totalStockValue: 0, todaySales: 0, lowStockCount: 0 };
      if (kpiRes && kpiRes.ok) {
        kpiData = await kpiRes.json();
      }

      // Fetch Activities
      const actRes = await apiCall('/dashboard/activities?limit=10');
      let actData = [];
      if (actRes && actRes.ok) {
        actData = await actRes.json();
      }

      setKpis(kpiData);
      setActivities(actData);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark">Dashboard Overview</h2>
        <button className="btn btn-primary fw-semibold" onClick={fetchDashboardData}>
          🔄 Refresh Data
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading metrics...</p>
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="row g-4 mb-5">
            {/* Total Products */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card bg-white p-3 h-100 border-start border-primary border-4">
                <div className="text-muted small fw-semibold text-uppercase">Total Products</div>
                <div className="fs-2 fw-bold text-dark my-2">{kpis.totalProducts}</div>
                <Link to="/products" className="small text-primary-custom text-decoration-none">
                  View Products &rarr;
                </Link>
              </div>
            </div>

            {/* Total Stock Value */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card bg-white p-3 h-100 border-start border-success border-4">
                <div className="text-muted small fw-semibold text-uppercase">Stock Value</div>
                <div className="fs-2 fw-bold text-dark my-2">₹{kpis.totalStockValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                <span className="small text-muted">Valued at current cost</span>
              </div>
            </div>

            {/* Today's Sales */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card bg-white p-3 h-100 border-start border-info border-4">
                <div className="text-muted small fw-semibold text-uppercase">Today's Sales</div>
                <div className="fs-2 fw-bold text-dark my-2">₹{kpis.todaySales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                <Link to="/billing" className="small text-info text-decoration-none">
                  Billing Counter &rarr;
                </Link>
              </div>
            </div>

            {/* Low Stock alerts count */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="card bg-white p-3 h-100 border-start border-danger border-4">
                <div className="text-muted small fw-semibold text-uppercase">Low Stock Items</div>
                <div className={`fs-2 fw-bold my-2 ${kpis.lowStockCount > 0 ? 'text-danger' : 'text-dark'}`}>
                  {kpis.lowStockCount}
                </div>
                <span className="small text-muted">Below min threshold</span>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Recent Activities */}
            <div className="col-12">
              <div className="card bg-white p-4">
                <h4 className="fw-bold mb-3">Recent Activity Logs</h4>
                {activities.length === 0 ? (
                  <div className="text-muted text-center py-4">No recent activities found. Place an order or adjust stock.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th scope="col" style={{ width: '80px' }}>Log ID</th>
                          <th scope="col">Activity Description</th>
                          <th scope="col" style={{ width: '220px' }}>Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activities.map((log) => (
                          <tr key={log.id}>
                            <td className="text-muted">#{log.id}</td>
                            <td className="fw-semibold text-dark">{log.activity}</td>
                            <td className="text-muted">{new Date(log.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
