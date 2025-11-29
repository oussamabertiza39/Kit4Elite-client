import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../services/api';
import Loader from '../../components/ui/Loader';
import { DollarSign, ShoppingBag, Package, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import Badge from '../../components/ui/Badge';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    pendingOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch Orders (Admin Route)
        // Ensure your api instance attaches the Bearer token automatically
        // or add headers: { Authorization: `Bearer ${token}` }
        const { data: orders } = await api.get('/orders');
        
        // 2. Fetch Products
        const { data: products } = await api.get('/products');

        // 3. Calculate Stats
        const revenue = orders.reduce((acc, order) => acc + (order.totalPrice || 0), 0);
        const pending = orders.filter(order => !order.isDelivered).length;

        setStats({
          totalRevenue: revenue,
          totalOrders: orders.length,
          totalProducts: products.length,
          pendingOrders: pending
        });

        // 4. Get Recent Orders (Last 5)
        // Sort by date desc (assuming _id implies creation time or check createdAt)
        // If your backend sorts them, great. If not, we sort here.
        const sortedOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setRecentOrders(sortedOrders.slice(0, 5));

      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data. Are you an admin?");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <Loader />
      </div>
    </AdminLayout>
  );

  if (error) return (
    <AdminLayout>
      <div className="text-red-500 text-center mt-20">{error}</div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-2">Dashboard</h1>
        <p className="text-gray-400 text-sm">Overview of your store performance</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        
        {/* Revenue Card */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-green-500/20 text-green-500 rounded-lg">
              <DollarSign size={24} />
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-500 bg-black/30 px-2 py-1 rounded">Revenue</span>
          </div>
          <h3 className="text-3xl font-mono font-bold text-white mb-1">
            ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Total Earnings</p>
        </div>

        {/* Orders Card */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-500/20 text-blue-500 rounded-lg">
              <ShoppingBag size={24} />
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-500 bg-black/30 px-2 py-1 rounded">Sales</span>
          </div>
          <h3 className="text-3xl font-mono font-bold text-white mb-1">{stats.totalOrders}</h3>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Total Orders</p>
        </div>

        {/* Products Card */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-purple-500/20 text-purple-500 rounded-lg">
              <Package size={24} />
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-500 bg-black/30 px-2 py-1 rounded">Inventory</span>
          </div>
          <h3 className="text-3xl font-mono font-bold text-white mb-1">{stats.totalProducts}</h3>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Active Products</p>
        </div>

        {/* Pending Card */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-yellow-500/20 text-yellow-500 rounded-lg">
              <Clock size={24} />
            </div>
            <span className="text-[10px] uppercase font-bold text-gray-500 bg-black/30 px-2 py-1 rounded">Action Needed</span>
          </div>
          <h3 className="text-3xl font-mono font-bold text-white mb-1">{stats.pendingOrders}</h3>
          <p className="text-xs text-gray-500 uppercase tracking-wider">Pending Delivery</p>
        </div>
      </div>

      {/* RECENT ORDERS TABLE */}
      <div className="bg-white/5 border border-white/10 rounded-sm overflow-hidden">
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <h2 className="text-lg font-bold uppercase tracking-widest text-white">Recent Orders</h2>
          <button className="text-xs text-gray-400 hover:text-white uppercase font-bold underline">View All</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Paid</th>
                <th className="p-4">Delivered</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm text-gray-300">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono text-xs">{order._id.substring(0, 10)}...</td>
                  <td className="p-4 font-bold text-white">{order.user?.name || 'Guest'}</td>
                  <td className="p-4 text-xs">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                  <td className="p-4 font-mono font-bold">${order.totalPrice}</td>
                  <td className="p-4">
                    {/* Assuming logic for isPaid exists, otherwise using placeholder */}
                    {order.isPaid ? (
                       <Badge variant="success">Paid</Badge>
                    ) : (
                       <Badge variant="outline">Unpaid</Badge>
                    )}
                  </td>
                  <td className="p-4">
                    {order.isDelivered ? (
                       <div className="flex items-center gap-1 text-green-500 text-xs font-bold uppercase">
                         <CheckCircle size={12} /> Delivered
                       </div>
                    ) : (
                       <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold uppercase">
                         <Clock size={12} /> Processing
                       </div>
                    )}
                  </td>
                  <td className="p-4">
                    <button className="text-xs bg-white text-black px-3 py-1 font-bold uppercase hover:bg-gray-200">
                      Details
                    </button>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500 italic">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;