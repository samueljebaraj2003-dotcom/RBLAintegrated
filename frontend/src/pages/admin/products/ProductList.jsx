// Architect: SP
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    getAllProducts, 
    toggleProductActive, 
    deleteProduct,
    updateAllProductStocks
} from '../../../services/adminapi/index';
import { isAdminLoggedIn, getAdminStore } from '../../../services/adminAuthService';
import { FaEdit, FaTrash, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import './ProductList.css';

const ProductList = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [adminStore, setAdminStore] = useState('');
    const [filter, setFilter] = useState({
        category: '',
        isActive: ''
    });
    const [bulkStock, setBulkStock] = useState('');
    const [updateLoading, setUpdateLoading] = useState(false);

    useEffect(() => {
        const checkAuthAndFetchData = async () => {
            try {
                const isLoggedIn = await isAdminLoggedIn();
                if (!isLoggedIn) {
                    navigate('/admin/login');
                    return;
                }
                
                // Get admin's store
                const store = getAdminStore();
                if (store) {
                    setAdminStore(store);
                }
                
                await fetchProducts();
            } catch (error) {
                console.error('Authentication check failed:', error);
                navigate('/admin/login');
            }
        };
        checkAuthAndFetchData();
    }, [navigate]);

    const handleUnauthorized = () => {
        // Clear any error state
        setError('');
        setLoading(false);
        // Redirect to login
        navigate('/admin/login');
    };

    const fetchProducts = async () => {
        try {
            const queryParams = {};
            if (filter.category) queryParams.category = filter.category;
            if (filter.isActive !== '') queryParams.isActive = filter.isActive;

            const data = await getAllProducts(queryParams);
            setProducts(data);
            setError('');
        } catch (error) {
            console.error('Error fetching products:', error);
            if (error.response?.status === 401) {
                handleUnauthorized();
            } else {
                setError('Failed to load products. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = async (e) => {
        const { name, value } = e.target;
        setFilter(prev => ({
            ...prev,
            [name]: value
        }));
        setLoading(true);
        await fetchProducts();
    };

    const handleToggleActive = async (productId) => {
        try {
            setLoading(true);
            await toggleProductActive(productId);
            await fetchProducts(); // Refresh the list
            setError('');
        } catch (error) {
            console.error('Error toggling product status:', error);
            if (error.response?.status === 401) {
                handleUnauthorized();
            } else {
                setError('Failed to update product status. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                setLoading(true);
                await deleteProduct(productId);
                await fetchProducts(); // Refresh the list
                setError('');
            } catch (error) {
                console.error('Error deleting product:', error);
                if (error.response?.status === 401) {
                    handleUnauthorized();
                } else {
                    setError('Failed to delete product. Please try again.');
                }
            } finally {
                setLoading(false);
            }
        }
    };

    const handleBulkStockUpdate = async () => {
        if (!bulkStock || isNaN(bulkStock) || parseInt(bulkStock) < 0) {
            setError('Please enter a valid stock number');
            return;
        }

        try {
            setUpdateLoading(true);
            await updateAllProductStocks(parseInt(bulkStock));
            await fetchProducts(); // Refresh the list
            setBulkStock(''); // Clear input
            setError('');
        } catch (error) {
            console.error('Error updating stocks:', error);
            if (error.response?.status === 401) {
                handleUnauthorized();
            } else {
                setError('Failed to update stocks. Please try again.');
            }
        } finally {
            setUpdateLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
                <p>Loading products...</p>
            </div>
        );
    }

    return (
        <div className="product-list-container">
            <div className="product-list-header">
                <h2>Product List</h2>
                <div className="filters">
                    <select
                        name="category"
                        value={filter.category}
                        onChange={handleFilterChange}
                        disabled={loading}
                    >
                        <option value="">All Categories</option>
                        {products.map(product => (
                            product.category && (
                                <option key={product.category._id} value={product.category._id}>
                                    {product.category.name}
                                </option>
                            )
                        )).filter((option, index, self) => 
                            option && // Remove null/undefined
                            self.findIndex(t => 
                                t && t.props.value === option.props.value
                            ) === index // Remove duplicates
                        )}
                    </select>
                    <select
                        name="isActive"
                        value={filter.isActive}
                        onChange={handleFilterChange}
                        disabled={loading}
                    >
                        <option value="">All Status</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                    <div className="bulk-stock-update">
                        <input
                            type="number"
                            min="0"
                            value={bulkStock}
                            onChange={(e) => setBulkStock(e.target.value)}
                            placeholder="Enter stock value"
                            disabled={updateLoading}
                        />
                        <button 
                            onClick={handleBulkStockUpdate}
                            disabled={updateLoading || !bulkStock}
                            className="update-stock-btn"
                        >
                            {updateLoading ? 'Updating...' : 'Update All Stocks'}
                        </button>
                    </div>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="product-cards-grid">
                {products.length === 0 ? (
                    <div className="no-products">No products found</div>
                ) : (
                    products.map(product => (
                        <div className="admin-product-card" key={product._id}>
                            <div className="product-card-image-wrapper">
                                <img 
                                    src={product.image_url ? `http://localhost:5000${product.image_url}` : '/placeholder-image.jpg'}
                                    alt={product.name}
                                    className="admin-product-image"
                                    onError={(e) => {
                                        console.error('Image failed to load:', e.target.src);
                                        e.target.src = '/placeholder-image.jpg';
                                    }}
                                />
                                {product.category && (
                                    <span className="product-category-badge">
                                        {product.category.name}
                                    </span>
                                )}
                            </div>
                            
                            <div className="product-card-info">
                                <h3 className="product-card-name" title={product.name}>{product.name}</h3>
                                
                                <div className="product-card-details">
                                    <span className="product-card-price">₹{product.new_price}</span>
                                    <span className="product-card-size">
                                        {product.size ? `${product.size.breadth}x${product.size.height}` : '-'} {product.unit?.name || ''}
                                    </span>
                                </div>

                                <div className="product-card-status-row">
                                    <div className={`product-card-stock ${
                                        product.stock === 0 ? 'out-of-stock' : 
                                        product.stock <= 5 ? 'low-stock' : 
                                        'in-stock'
                                    }`}>
                                        <span className="stock-dot"></span>
                                        <span className="stock-text">
                                            {product.stock === 0 ? 'Out of Stock' :
                                             product.stock <= 5 ? `Low Stock (${product.stock})` :
                                             `In Stock (${product.stock})`}
                                        </span>
                                    </div>
                                    
                                    <div className="product-card-toggle">
                                        <span className="toggle-label">{product.isActive ? 'Active' : 'Inactive'}</span>
                                        <button
                                            className={`status-toggle-btn ${product.isActive ? 'active' : 'inactive'}`}
                                            onClick={() => handleToggleActive(product._id)}
                                            title={product.isActive ? 'Deactivate' : 'Activate'}
                                        >
                                            {product.isActive ? <FaToggleOn /> : <FaToggleOff />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="product-card-actions">
                                <button
                                    onClick={() => navigate(`/admin/products/edit/${product._id}`)}
                                    className="product-action-btn edit"
                                    title="Edit"
                                >
                                    <FaEdit /> Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(product._id)}
                                    className="product-action-btn delete"
                                    title="Delete"
                                >
                                    <FaTrash /> Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProductList;
