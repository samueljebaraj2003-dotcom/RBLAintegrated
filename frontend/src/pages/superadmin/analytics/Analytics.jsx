import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import './Analytics.css';

const COLORS = ['#80002f', '#a83262', '#d94b80', '#e373a1', '#f0a8c2', '#fcd7e5'];

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data states
  const [revenueData, setRevenueData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [lowStockData, setLowStockData] = useState([]);
  
  // Filter state
  const [timeRange, setTimeRange] = useState('30days'); // '7days' | '30days' | '12months'

  // Helper to format date strings for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    if (dateStr.includes('-W')) {
      return dateStr; // Week format
    }
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      // YYYY-MM-DD
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
    if (parts.length === 2) {
      // YYYY-MM
      const date = new Date(dateStr + '-01');
      return date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
    }
    return dateStr;
  };

  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('superadminToken');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      // Calculate start and end dates based on filter selection
      const endDate = new Date();
      let startDate = new Date();
      let groupBy = 'day';

      if (timeRange === '7days') {
        startDate.setDate(endDate.getDate() - 7);
        groupBy = 'day';
      } else if (timeRange === '30days') {
        startDate.setDate(endDate.getDate() - 30);
        groupBy = 'day';
      } else if (timeRange === '12months') {
        startDate.setMonth(endDate.getMonth() - 12);
        groupBy = 'month';
      }

      const formattedStartDate = startDate.toISOString().split('T')[0];
      const formattedEndDate = endDate.toISOString().split('T')[0];

      // Fetch all required data concurrently
      const [revRes, catRes, prodRes, stockRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/superadmin/sales/revenue?startDate=${formattedStartDate}&endDate=${formattedEndDate}&groupBy=${groupBy}`, config),
        axios.get(`http://localhost:5000/api/superadmin/sales/categories?startDate=${formattedStartDate}&endDate=${formattedEndDate}`, config),
        axios.get(`http://localhost:5000/api/superadmin/sales/products?startDate=${formattedStartDate}&endDate=${formattedEndDate}`, config),
        axios.get('http://localhost:5000/api/superadmin/sales/low-stock-products', config)
      ]);

      setRevenueData(revRes.data || []);
      setCategoryData(catRes.data || []);
      setProductData(prodRes.data || []);
      setLowStockData(stockRes.data || []);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to retrieve analytics data from the database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  // Aggregate KPI values
  const totalRevenue = categoryData.reduce((sum, item) => sum + (item.revenue || 0), 0);
  const totalOrders = revenueData.reduce((sum, item) => sum + (item.orderCount || 0), 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  if (loading) {
    return (
      <div className="analytics-container loading-container">
        <div className="spinner"></div>
        <p>Loading analytics data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-container error-container">
        <div className="error-icon">⚠️</div>
        <h2>Analytics Load Failed</h2>
        <p>{error}</p>
        <button onClick={fetchAnalyticsData} className="retry-btn">Retry Loading</button>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h1>Analytics Dashboard</h1>
        <div className="filter-group">
          <button 
            className={`filter-btn ${timeRange === '7days' ? 'active' : ''}`}
            onClick={() => setTimeRange('7days')}
          >
            Last 7 Days
          </button>
          <button 
            className={`filter-btn ${timeRange === '30days' ? 'active' : ''}`}
            onClick={() => setTimeRange('30days')}
          >
            Last 30 Days
          </button>
          <button 
            className={`filter-btn ${timeRange === '12months' ? 'active' : ''}`}
            onClick={() => setTimeRange('12months')}
          >
            Last Year
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <h3>Total Revenue</h3>
          <p className="kpi-value">₹{totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <span className="kpi-subtitle">Completed Sales</span>
        </div>
        <div className="kpi-card">
          <h3>Total Orders</h3>
          <p className="kpi-value">{totalOrders}</p>
          <span className="kpi-subtitle">Delivered/Processing Orders</span>
        </div>
        <div className="kpi-card">
          <h3>Average Order Value</h3>
          <p className="kpi-value">₹{averageOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <span className="kpi-subtitle">Value per Ticket</span>
        </div>
        <div className="kpi-card alert">
          <h3>Low Stock Items</h3>
          <p className="kpi-value">{lowStockData.length}</p>
          <span className="kpi-subtitle">Stock level under 10</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="analytics-grid">
        {/* Revenue Trend Area Chart */}
        <div className="chart-card large-chart">
          <h2>Revenue Over Time</h2>
          <div className="chart-wrapper">
            {revenueData.length === 0 ? (
              <div className="empty-chart">No sales records for the selected period</div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#80002f" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#80002f" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis 
                    dataKey="_id" 
                    tickFormatter={formatDate} 
                    stroke="#888" 
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#888" 
                    fontSize={12} 
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip 
                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                    labelFormatter={(label) => `Period: ${formatDate(label)}`}
                    contentStyle={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="totalRevenue" stroke="#80002f" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Categories Distribution Pie Chart */}
        <div className="chart-card">
          <h2>Sales by Category</h2>
          <div className="chart-wrapper flex-center">
            {categoryData.length === 0 ? (
              <div className="empty-chart">No category sales data</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="revenue"
                    nameKey="categoryName"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Product Sales Bar Chart */}
        <div className="chart-card large-chart">
          <h2>Top Selling Products</h2>
          <div className="chart-wrapper">
            {productData.length === 0 ? (
              <div className="empty-chart">No top selling products found</div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={productData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="productName" stroke="#888" fontSize={11} tickLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Bar dataKey="totalRevenue" fill="#80002f" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="chart-card">
          <h2>Low Stock Warnings</h2>
          <div className="stock-table-wrapper">
            {lowStockData.length === 0 ? (
              <div className="empty-stock flex-center">
                <span>✅ All products are well stocked!</span>
              </div>
            ) : (
              <table className="stock-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockData.slice(0, 6).map((item) => (
                    <tr key={item._id}>
                      <td className="stock-prod-name">{item.name}</td>
                      <td>{item.category}</td>
                      <td>
                        <span className={`stock-badge ${item.stock === 0 ? 'out' : 'low'}`}>
                          {item.stock} left
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
