import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiCall } from '../services/api';

const AddProduct = () => {
  const { id } = useParams(); // Exists if we are editing
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [productData, setProductData] = useState({
    productName: '',
    price: '',
    stockQuantity: '0',
    minStockThreshold: '5',
    description: '',
    categoryId: '1', // default hardcoded category ID
  });
  const [imageFile, setImageFile] = useState(null);
  const [barcodeInfo, setBarcodeInfo] = useState(null); // Stores saved product details to show barcode
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchProductDetails = async () => {
        try {
          setLoading(true);
          const response = await apiCall(`/products/${id}`);
          if (response && response.ok) {
            const data = await response.json();
            setProductData({
              productName: data.productName || '',
              price: data.price ? data.price.toString() : '',
              stockQuantity: data.stockQuantity ? data.stockQuantity.toString() : '0',
              minStockThreshold: data.minStockThreshold ? data.minStockThreshold.toString() : '5',
              description: data.description || '',
              categoryId: '1', // Default category
            });
          } else {
            setError('Failed to fetch product details.');
          }
        } catch (err) {
          setError('Network error loading product details.');
        } finally {
          setLoading(false);
        }
      };
      fetchProductDetails();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setProductData({
      ...productData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBarcodeInfo(null);

    if (!productData.productName || !productData.price) {
      setError('Product Name and Price are required.');
      return;
    }

    setLoading(true);

    // Format DTO data
    const payload = {
      productName: productData.productName,
      price: parseFloat(productData.price),
      stockQuantity: parseInt(productData.stockQuantity, 10) || 0,
      minStockThreshold: parseInt(productData.minStockThreshold, 10) || 5,
      description: productData.description,
      categoryId: parseInt(productData.categoryId, 10) || 1,
    };

    const formData = new FormData();
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      let response;
      if (isEditMode) {
        // Edit mode: Send product details as application/json Blob inside FormData
        formData.append(
          'product',
          new Blob([JSON.stringify(payload)], { type: 'application/json' })
        );
        response = await apiCall(`/products/${id}`, {
          method: 'PUT',
          body: formData,
        });
      } else {
        // Add mode: Send product details as simple JSON string
        formData.append('product', JSON.stringify(payload));
        response = await apiCall('/products/add', {
          method: 'POST',
          body: formData,
        });
      }

      if (response && response.ok) {
        const data = await response.json();
        setSuccess(isEditMode ? 'Product updated successfully!' : 'Product created successfully!');
        
        // Show barcode information
        if (data && (data.barcode || data.barcodeImageUrl)) {
          setBarcodeInfo(data);
        }

        // If editing, redirect back after a short delay
        if (isEditMode) {
          setTimeout(() => {
            navigate('/products');
          }, 2000);
        } else {
          // Reset form fields for next entry
          setProductData({
            productName: '',
            price: '',
            stockQuantity: '0',
            minStockThreshold: '5',
            description: '',
            categoryId: '1',
          });
          setImageFile(null);
          // Reset input file element
          const fileInput = document.getElementById('imageFileInput');
          if (fileInput) fileInput.value = '';
        }
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.message || 'Operation failed. Check input details.');
      }
    } catch (err) {
      setError('Network error processing request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="mb-4">
        <Link to="/products" className="text-primary-custom text-decoration-none fw-semibold">
          &larr; Back to Catalog
        </Link>
        <h2 className="fw-bold mt-2">{isEditMode ? 'Edit Product Details' : 'Add New Product'}</h2>
      </div>

      <div className="row g-4">
        {/* Form Column */}
        <div className="col-12 col-lg-8">
          <div className="card bg-white p-4">
            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row">
                {/* Product Name */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Product Name *</label>
                  <input
                    type="text"
                    name="productName"
                    className="form-control"
                    placeholder="e.g. Wireless Mouse"
                    value={productData.productName}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Price */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Price (INR) *</label>
                  <input
                    type="number"
                    name="price"
                    step="0.01"
                    className="form-control"
                    placeholder="e.g. 499.00"
                    value={productData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Stock Quantity */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Initial Stock Quantity</label>
                  <input
                    type="number"
                    name="stockQuantity"
                    className="form-control"
                    placeholder="e.g. 50"
                    value={productData.stockQuantity}
                    onChange={handleChange}
                    disabled={isEditMode} // Disable stock modification in edit mode (use Add/Reduce stock buttons on catalog instead)
                  />
                </div>

                {/* Min Stock Threshold */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Minimum Stock Alert Threshold</label>
                  <input
                    type="number"
                    name="minStockThreshold"
                    className="form-control"
                    placeholder="e.g. 5"
                    value={productData.minStockThreshold}
                    onChange={handleChange}
                  />
                </div>

                {/* Category ID */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Category ID</label>
                  <input
                    type="number"
                    name="categoryId"
                    className="form-control"
                    placeholder="Category ID (e.g. 1)"
                    value={productData.categoryId}
                    onChange={handleChange}
                  />
                </div>

                {/* Image Upload */}
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-semibold">Product Image</label>
                  <input
                    id="imageFileInput"
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleFileChange}
                  />
                </div>

                {/* Description */}
                <div className="col-12 mb-4">
                  <label className="form-label fw-semibold">Product Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="3"
                    placeholder="Enter details about this product..."
                    value={productData.description}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary px-4 py-2 fw-semibold" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Product'}
                </button>
                <Link to="/products" className="btn btn-outline-secondary px-4 py-2">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>

        {/* Barcode & Visual Info Column */}
        <div className="col-12 col-lg-4">
          {barcodeInfo && (
            <div className="card bg-white p-4 text-center border-success border-top border-4">
              <h5 className="fw-bold text-success mb-3">Barcode Generated!</h5>
              <div className="p-3 bg-light rounded d-inline-block mb-3 border">
                {barcodeInfo.barcodeImageUrl ? (
                  <img
                    src={`http://localhost:8080${barcodeInfo.barcodeImageUrl}`}
                    alt="Product Barcode"
                    style={{ maxWidth: '100%', height: 'auto' }}
                  />
                ) : (
                  <span className="text-muted">No Image</span>
                )}
                <div className="mt-2 fw-bold text-muted small">CODE: {barcodeInfo.barcode}</div>
              </div>
              <p className="text-muted small mb-0">
                This barcode was generated automatically by the server. Scan or search this code in the billing section.
              </p>
            </div>
          )}

          {!barcodeInfo && (
            <div className="card bg-white p-4 text-center text-muted">
              <div className="fs-1">🏷️</div>
              <h5 className="fw-bold mt-2 text-dark">Barcode Preview</h5>
              <p className="small mb-0">
                A barcode will be auto-generated for the product and shown here upon successful creation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
