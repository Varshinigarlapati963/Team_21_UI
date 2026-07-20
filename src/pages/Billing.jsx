import React, { useState } from 'react';
import { apiCall } from '../services/api';

const Billing = () => {
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle barcode scanner input / manual submission
  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const barcode = barcodeInput.trim();
    if (!barcode) return;

    try {
      const response = await apiCall(`/products/barcode/${encodeURIComponent(barcode)}`);
      
      if (response && response.ok) {
        const product = await response.json();
        
        if (product.stockQuantity <= 0) {
          setError(`Product "${product.productName}" is out of stock!`);
          setBarcodeInput('');
          return;
        }

        setCart((prevCart) => {
          const existingIndex = prevCart.findIndex((item) => item.productId === product.id);
          
          if (existingIndex > -1) {
            const existingItem = prevCart[existingIndex];
            // Validate if we exceed stock limits
            if (existingItem.quantity + 1 > product.stockQuantity) {
              setError(`Cannot add more units. Only ${product.stockQuantity} in stock.`);
              return prevCart;
            }
            const updatedCart = [...prevCart];
            updatedCart[existingIndex] = {
              ...existingItem,
              quantity: existingItem.quantity + 1,
              subtotal: existingItem.price * (existingItem.quantity + 1),
            };
            return updatedCart;
          } else {
            // Add new item to cart
            return [
              ...prevCart,
              {
                productId: product.id,
                productName: product.productName,
                barcode: product.barcode,
                price: product.price,
                quantity: 1,
                subtotal: product.price,
                maxStock: product.stockQuantity,
              },
            ];
          }
        });
        setBarcodeInput('');
      } else if (response) {
        setError(`Product with barcode "${barcode}" not found.`);
      }
    } catch (err) {
      setError('Error fetching product. Please check your network connection.');
    }
  };

  // Adjust quantity manually in table input
  const handleQtyChange = (productId, newQtyStr) => {
    const qty = parseInt(newQtyStr, 10);
    if (isNaN(qty) || qty <= 0) return;

    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.productId === productId) {
          if (qty > item.maxStock) {
            window.alert(`Only ${item.maxStock} units available in stock.`);
            return item;
          }
          return {
            ...item,
            quantity: qty,
            subtotal: item.price * qty,
          };
        }
        return item;
      })
    );
  };

  // Remove single item from cart
  const handleRemoveItem = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  // Calculate cart total amount
  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.subtotal, 0.0);
  };

  // Submit order to API
  const handlePlaceOrder = async () => {
    setError('');
    setSuccess('');

    if (cart.length === 0) {
      setError('Your shopping cart is empty.');
      return;
    }

    setLoading(true);

    // Format request payload as expected by backend DTO
    const payload = {
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    try {
      const response = await apiCall('/orders/place', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (response && response.ok) {
        const orderRes = await response.json();
        setSuccess(`Order placed successfully! Invoice: ${orderRes.invoiceNumber}`);
        window.alert(`🎉 Success!\nInvoice Number: ${orderRes.invoiceNumber}\nTotal Amount: ₹${orderRes.totalAmount}`);
        setCart([]); // Clear cart
      } else if (response) {
        const errData = await response.json().catch(() => ({}));
        setError(errData.message || 'Failed to place the order. Stock levels may have changed.');
      }
    } catch (err) {
      setError('Network error placing order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2 className="fw-bold text-dark mb-4">Barcode Billing Counter</h2>

      <div className="row g-4">
        {/* Cart Listing & Input */}
        <div className="col-12 col-lg-8">
          {/* Barcode Scanner Form */}
          <div className="card p-4 mb-4">
            <h5 className="fw-bold mb-3">Scan Product Barcode</h5>
            <form onSubmit={handleBarcodeSubmit} className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Scan or type barcode number here..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary px-4 fw-semibold">
                Enter
              </button>
            </form>
            <div className="text-muted small mt-2">
              💡 Simulates hardware scanners. Type a barcode and press Enter.
            </div>
          </div>

          {/* Cart Table */}
          <div className="card p-4">
            <h5 className="fw-bold mb-3">Billing Cart Items</h5>
            
            {cart.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <div className="fs-1 mb-2">🛒</div>
                Cart is empty. Scan barcodes to add items.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th style={{ width: '120px' }}>Qty</th>
                      <th>Subtotal</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.productId}>
                        <td>
                          <div className="fw-bold text-dark">{item.productName}</div>
                          <small className="text-muted">{item.barcode}</small>
                        </td>
                        <td>₹{item.price.toFixed(2)}</td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={item.quantity}
                            min="1"
                            max={item.maxStock}
                            onChange={(e) => handleQtyChange(item.productId, e.target.value)}
                          />
                          <small className="text-muted d-block" style={{ fontSize: '11px' }}>
                            Max: {item.maxStock}
                          </small>
                        </td>
                        <td className="fw-semibold">₹{item.subtotal.toFixed(2)}</td>
                        <td className="text-end">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleRemoveItem(item.productId)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Checkout Summary Column */}
        <div className="col-12 col-lg-4">
          <div className="card p-4 border-primary border-top border-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h5 className="fw-bold mb-4">Invoice Summary</h5>
              
              {error && <div className="alert alert-danger py-2">{error}</div>}
              {success && <div className="alert alert-success py-2">{success}</div>}

              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted">Total Items:</span>
                <span className="fw-bold">{cart.reduce((sum, item) => sum + item.quantity, 0)} units</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted">Subtotal:</span>
                <span className="fw-bold">₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between py-3">
                <span className="fs-5 fw-bold text-dark">Grand Total:</span>
                <span className="fs-5 fw-bold text-primary-custom">₹{calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <button
              className="btn btn-primary w-100 py-3 mt-4 fw-bold fs-5"
              onClick={handlePlaceOrder}
              disabled={loading || cart.length === 0}
            >
              {loading ? 'Processing Order...' : 'Place Order & Checkout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;
