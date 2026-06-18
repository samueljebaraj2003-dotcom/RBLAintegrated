import React, { useState, useEffect } from 'react';
import { getAllOrders, getOrderById, updateOrderStatus } from '../../../services/superadmin/orderAPI';
import './Orders.css';
import { FaSearch, FaFilter, FaEye, FaSpinner, FaTimes, FaArrowLeft } from 'react-icons/fa';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewingDetails, setViewingDetails] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    fromDate: '',
    toDate: '',
    search: ''
  });

  useEffect(() => {
    fetchOrders();
  }, [filters]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getAllOrders(filters);
      setOrders(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      fetchOrders();
    } catch (err) {
      setError(err.message || 'Failed to update order status');
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      setViewingDetails(true);
      setDetailLoading(true);
      setDetailError(null);
      const order = await getOrderById(orderId);
      setSelectedOrder(order);
    } catch (err) {
      setDetailError(err.message || 'Failed to fetch order details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBackToOrders = () => {
    setViewingDetails(false);
    setSelectedOrder(null);
    setDetailError(null);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending': return '#ffa726';
      case 'processing': return '#29b6f6';
      case 'delivered': return '#66bb6a';
      case 'canceled': return '#ef5350';
      default: return '#9e9e9e';
    }
  };

  if (loading) return (
    <div className="loading">
      <FaSpinner className="spinner" />
      <span>Loading orders...</span>
    </div>
  );
  
  if (error) return <div className="error">{error}</div>;

  if (viewingDetails) {
    return (
      <div className="orders-container">
        <div className="order-details-header">
          <button onClick={handleBackToOrders} className="back-to-orders-btn">
            <FaArrowLeft /> Back to Orders
          </button>
          <h2 className="details-title">Order Details</h2>
        </div>

        {detailLoading ? (
          <div className="details-loading">
            <FaSpinner className="spinner" />
            <span>Loading order details...</span>
          </div>
        ) : detailError ? (
          <div className="error">{detailError}</div>
        ) : selectedOrder ? (
          <div className="order-details-content">
            <div className="meta-card">
              <div className="meta-row">
                <span className="meta-label">Order Number:</span>
                <span className="meta-value order-num">{selectedOrder.orderNumber || selectedOrder._id}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Customer:</span>
                <span className="meta-value">{selectedOrder.user?.name || 'N/A'}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Email:</span>
                <span className="meta-value">{selectedOrder.user?.email || 'N/A'}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Status:</span>
                <span className="meta-value status-val" style={{ color: getStatusColor(selectedOrder.orderStatus) }}>
                  {selectedOrder.orderStatus}
                </span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Order Date:</span>
                <span className="meta-value">
                  {new Date(selectedOrder.orderDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Total Amount:</span>
                <span className="meta-value amount-val">
                  ₹{selectedOrder.totalAmount?.toFixed(2) || 
                    selectedOrder.products.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="details-section">
              <h3 className="section-title">Products</h3>
              <div className="details-products-table-wrapper">
                <table className="details-products-table">
                  <thead>
                    <tr>
                      <th className="th-product">Product</th>
                      <th className="th-quantity text-center">Quantity</th>
                      <th className="th-price text-right">Price</th>
                      <th className="th-subtotal text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.products.map((item, index) => (
                      <tr key={index}>
                        <td className="product-name-link">{item.product?.name || 'Unknown Product'}</td>
                        <td className="text-center">{item.quantity}</td>
                        <td className="text-right">₹{item.price?.toFixed(2)}</td>
                        <td className="text-right">₹{(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="details-section">
              <h3 className="section-title">Shipping Address</h3>
              {selectedOrder.shippingAddress && (selectedOrder.shippingAddress.address || selectedOrder.shippingAddress.fullName) ? (
                <div className="shipping-address-box">
                  <p className="shipping-name">{selectedOrder.shippingAddress.fullName || 'N/A'}</p>
                  <p className="shipping-addr-line">{selectedOrder.shippingAddress.address || 'N/A'}</p>
                  <p className="shipping-city-line">
                    {selectedOrder.shippingAddress.city || ''}
                    {selectedOrder.shippingAddress.city && selectedOrder.shippingAddress.state ? ', ' : ''}
                    {selectedOrder.shippingAddress.state || ''}
                    {selectedOrder.shippingAddress.pincode ? ` - ${selectedOrder.shippingAddress.pincode}` : ''}
                  </p>
                  {selectedOrder.shippingAddress.phone && (
                    <p className="shipping-phone"><strong>Phone:</strong> {selectedOrder.shippingAddress.phone}</p>
                  )}
                </div>
              ) : (
                <div className="shipping-address-box empty">
                  <p>No shipping address provided.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="details-error">No order details available.</div>
        )}
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h2>Order Management</h2>
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search orders..."
            className="search-input"
          />
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            name="status" 
            value={filters.status}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Delivered">Delivered</option>
            <option value="Canceled">Canceled</option>
          </select>
        </div>

        <div className="date-filters">
          <div className="date-group">
            <label>From:</label>
            <input
              type="date"
              name="fromDate"
              value={filters.fromDate}
              onChange={handleFilterChange}
              className="date-input"
            />
          </div>
          <div className="date-group">
            <label>To:</label>
            <input
              type="date"
              name="toDate"
              value={filters.toDate}
              onChange={handleFilterChange}
              className="date-input"
            />
          </div>
        </div>
      </div>

      <div className="orders-table">
        <table>
          <thead>
            <tr>
              <th>Order Number</th>
              <th>Customer</th>
              <th>Products</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Order Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="order-row">
                <td className="order-number">{order.orderNumber || order._id}</td>
                <td className="customer-name">{order.user?.name || 'N/A'}</td>
                <td className="products-list">
                  {order.products.map((item, index) => (
                    <div key={index} className="product-item">
                      <span className="product-name">{item.product?.name}</span>
                      <span className="product-quantity">×{item.quantity}</span>
                      <span className="product-price">₹{item.price}</span>
                    </div>
                  ))}
                </td>
                <td className="total-amount">
                  ₹{order.products.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2)}
                </td>
                <td>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="status-select"
                    style={{ 
                      '--status-color': getStatusColor(order.orderStatus),
                      backgroundColor: `${getStatusColor(order.orderStatus)}15`
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Canceled">Canceled</option>
                  </select>
                </td>
                <td className="order-date">
                  {new Date(order.orderDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </td>
                <td>
                  <button 
                    onClick={() => handleViewOrder(order._id)}
                    className="view-details-btn"
                  >
                    <FaEye /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;
