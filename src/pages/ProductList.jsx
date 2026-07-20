import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiCall } from '../services/api';

const ProductList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null); // 'add' | 'reduce' | 'delete'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockQtyInput, setStockQtyInput] = useState('');
  const [modalError, setModalError] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiCall('/products');
      if (response && response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        setError('Failed to retrieve products.');
      }
    } catch (err) {
      setError('Network error, please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) {
      fetchProducts();
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      const response = await apiCall(`/products/search?keyword=${encodeURIComponent(keyword)}`);
      if (response && response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        setError('Failed to search products.');
      }
    } catch (err) {
      setError('Search failed due to network error.');
    } finally {
      setLoading(false);
    }
  };

  const openStockModal = (product, type) => {
    setSelectedProduct(product);
    setModalType(type);
    setStockQtyInput('');
    setModalError('');
    setShowModal(true);
  };

  const openDeleteModal = (product) => {
    setSelectedProduct(product);
    setModalType('delete');
    setModalError('');
    setShowModal(true);
  };

  const handleModalConfirm = async () => {
    setModalError('');

    if (modalType === 'delete') {
      try {
        const response = await apiCall(`/products/${selectedProduct.id}`, {
          method: 'DELETE',
        });
        if (response && response.ok) {
          setSuccess(`Product "${selectedProduct.productName}" deleted successfully.`);
          setShowModal(false);
          fetchProducts();
          setTimeout(() => setSuccess(''), 4500);
        } else {
          setModalError('Failed to delete product.');
        }
      } catch (err) {
        setModalError('Network error deleting product.');
      }
      return;
    }

    const quantity = parseInt(stockQtyInput, 10);
    if (isNaN(quantity) || quantity <= 0) {
      setModalError('Please enter a valid positive number.');
      return;
    }

    if (modalType === 'reduce' && quantity > selectedProduct.stockQuantity) {
      setModalError('Cannot reduce more than the current available stock.');
      return;
    }

    try {
      const endpoint = modalType === 'add'
        ? `/products/${selectedProduct.id}/add-stock?quantity=${quantity}`
        : `/products/${selectedProduct.id}/reduce-stock?quantity=${quantity}`;

      const response = await apiCall(endpoint, {
        method: 'POST',
      });

      if (response && response.ok) {
        setSuccess(`Stock ${modalType === 'add' ? 'added' : 'reduced'} successfully for "${selectedProduct.productName}".`);
        setShowModal(false);
        fetchProducts();
        setTimeout(() => setSuccess(''), 4500);
      } else {
        setModalError(`Failed to ${modalType === 'add' ? 'add' : 'reduce'} stock.`);
      }
    } catch (err) {
      setModalError('Network error adjusting stock.');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark">Product Catalog</h2>
        <Link to="/products/add" className="btn btn-primary fw-semibold">
          ➕ Add New Product
        </Link>
      </div>

      {/* Search Bar */}
      <div className="card p-3 mb-4">
        <form onSubmit={handleSearch} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search by product name or scan/type barcode..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="btn btn-primary px-4 fw-semibold">
            Search
          </button>
          {keyword && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setKeyword('');
                fetchProducts();
              }}
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Retrieving products...</p>
        </div>
      ) : (
        <div className="card bg-white p-3">
          {products.length === 0 ? (
            <div className="text-center py-4 text-muted">No products found. Add a product to get started.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Product Name</th>
                    <th>Barcode</th>
                    <th>Price</th>
                    <th>Stock Qty</th>
                    <th>Min Threshold</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          {product.imageUrl && product.imageUrl !== 'null' && product.imageUrl.trim() !== '' ? (
                            <img
                              src={`http://localhost:8080${product.imageUrl}`}
                              alt={product.productName}
                              className="rounded me-2 border"
                              style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              className="bg-secondary rounded me-2 text-white d-flex align-items-center justify-content-center"
                              style={{ width: '40px', height: '40px', fontSize: '12px' }}
                            >
                              No Img
                            </div>
                          )}
                          <span className="fw-semibold text-dark">{product.productName}</span>
                        </div>
                      </td>
                      <td>
                        <code className="text-dark bg-light px-2 py-1 rounded">{product.barcode}</code>
                      </td>
                      <td className="fw-bold">₹{product.price.toFixed(2)}</td>
                      <td>
                        <span className={`badge ${product.stockQuantity <= product.minStockThreshold ? 'bg-danger text-white' : 'bg-success text-white'}`}>
                          {product.stockQuantity} units
                        </span>
                      </td>
                      <td className="text-muted">{product.minStockThreshold} units</td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-1">
                          <button
                            className="btn btn-sm btn-outline-success"
                            onClick={() => openStockModal(product, 'add')}
                            title="Add Stock"
                          >
                            ➕ Stock
                          </button>
                          <button
                            className="btn btn-sm btn-outline-warning"
                            onClick={() => openStockModal(product, 'reduce')}
                            title="Reduce Stock"
                          >
                            ➖ Stock
                          </button>
                          <Link
                            to={`/products/edit/${product.id}`}
                            className="btn btn-sm btn-outline-primary"
                            title="Edit"
                          >
                            Edit
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => openDeleteModal(product)}
                            title="Delete"
                          >
                            Del
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Custom Unified Modal */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 1055 }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark fs-4">
                  {modalType === 'add' && '📈 Add Stock'}
                  {modalType === 'reduce' && '📉 Reduce Stock'}
                  {modalType === 'delete' && '⚠️ Delete Product'}
                </h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body py-4">
                {modalError && <div className="alert alert-danger py-2">{modalError}</div>}
                
                {modalType === 'delete' ? (
                  <p className="fs-6 mb-0 text-secondary">
                    Are you sure you want to delete <strong className="text-dark">"{selectedProduct?.productName}"</strong>?<br />
                    <span className="small text-muted">This action is permanent and cannot be undone.</span>
                  </p>
                ) : (
                  <>
                    <p className="mb-2 text-secondary">Product: <strong className="text-dark">{selectedProduct?.productName}</strong></p>
                    <p className="mb-3 text-secondary">Current Stock: <span className="badge bg-secondary px-2 py-1">{selectedProduct?.stockQuantity} units</span></p>
                    <div>
                      <label className="form-label fw-semibold text-dark">
                        Quantity to {modalType === 'add' ? 'add' : 'reduce'}:
                      </label>
                      <input
                        type="number"
                        className="form-control form-control-lg text-center"
                        value={stockQtyInput}
                        onChange={(e) => setStockQtyInput(e.target.value)}
                        min="1"
                        placeholder="e.g. 10"
                        autoFocus
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer bg-light border-0 py-3" style={{ borderBottomLeftRadius: '14px', borderBottomRightRadius: '14px' }}>
                <button type="button" className="btn btn-outline-secondary px-4 py-2 border-0 fw-semibold" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`btn px-4 py-2 fw-semibold ${modalType === 'delete' ? 'btn-danger' : 'btn-primary'}`} 
                  onClick={handleModalConfirm}
                >
                  {modalType === 'delete' ? 'Delete' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
