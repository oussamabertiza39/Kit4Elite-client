import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  FaBoxOpen, 
  FaCalendarAlt, 
  FaArrowRight, 
  FaShoppingBag, 
  FaClock, 
  FaTruck, 
  FaCheckCircle 
} from 'react-icons/fa';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/myorders');
        // Sort orders by date (newest first)
        const sortedOrders = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(sortedOrders);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Helper for Status Styles
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Delivered':
        return { color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/20', icon: <FaCheckCircle /> };
      case 'Shipped':
        return { color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', icon: <FaTruck /> };
      default:
        return { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', icon: <FaClock /> };
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  if (loading) return (
    // Added pt-32 here as well to center the loader correctly
    <div className="min-h-screen pt-32 flex flex-col items-center justify-start text-white space-y-4">
      <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="uppercase font-bold tracking-widest animate-pulse">Loading History...</p>
    </div>
  );

  if (error) return <div className="text-center pt-40 text-red-500">Error: {error}</div>;

  return (
    // FIX: Changed 'py-12' to 'pt-32 pb-12'
    // This pushes content down by 128px (Navbar is 80px), leaving nice breathing room
    <div className="container mx-auto px-4 pt-32 pb-12 text-white min-h-[80vh]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-10 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-wider font-oswald mb-2">
            Order History
          </h1>
          <p className="text-gray-400 text-sm">
            Manage your recent purchases and track shipments.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="bg-white/10 px-4 py-2 rounded text-sm font-bold border border-white/10">
            Total Orders: {orders.length}
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        // Empty State
        <div className="flex flex-col items-center justify-center py-20 bg-white/5 border border-white/10 rounded-lg">
          <div className="bg-black p-6 rounded-full border border-white/10 mb-6">
            <FaBoxOpen className="text-4xl text-gray-600" />
          </div>
          <h2 className="text-2xl font-bold font-oswald uppercase mb-2">No Orders Found</h2>
          <p className="text-gray-400 mb-8 max-w-md text-center">
            Looks like you haven't made your debut yet. Check out our latest collection and gear up.
          </p>
          <Link 
            to="/products" 
            className="bg-white text-black font-bold py-3 px-8 rounded hover:bg-gray-200 transition uppercase flex items-center gap-2"
          >
            <FaShoppingBag /> Start Shopping
          </Link>
        </div>
      ) : (
        // Order Grid
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {orders.map((order) => {
            const statusStyle = getStatusStyle(order.status);
            
            return (
              <div 
                key={order._id} 
                className="group relative bg-[#0a0a0a] border border-white/10 rounded-lg overflow-hidden hover:border-white/30 transition-all duration-300 flex flex-col"
              >
                
                {/* Card Header */}
                <div className="p-5 border-b border-white/5 bg-white/[0.02]">
                  <div className="flex justify-between items-start mb-2">
                    <div className={`flex items-center gap-2 text-xs font-bold uppercase px-2 py-1 rounded border ${statusStyle.bg} ${statusStyle.color} ${statusStyle.border}`}>
                      {statusStyle.icon} {order.status}
                    </div>
                    <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
                      <FaCalendarAlt size={10} /> {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 font-mono">ID: {order._id}</div>
                </div>

                {/* Product Previews (Middle) */}
                <div className="p-5 flex-1">
                  <div className="flex items-center gap-3 mb-4 overflow-hidden">
                    {order.orderItems.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="relative w-12 h-12 bg-white/5 rounded border border-white/10 flex-shrink-0" title={item.name}>
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded opacity-80 group-hover:opacity-100 transition" />
                        <div className="absolute -bottom-1 -right-1 bg-black text-white text-[9px] font-bold px-1 rounded border border-white/20">
                          x{item.qty}
                        </div>
                      </div>
                    ))}
                    {order.orderItems.length > 3 && (
                      <div className="w-12 h-12 bg-white/5 rounded border border-white/10 flex items-center justify-center text-xs font-bold text-gray-400">
                        +{order.orderItems.length - 3}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-300 line-clamp-1">
                    {order.orderItems.map(i => i.name).join(', ')}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.orderItems.reduce((acc, item) => acc + item.qty, 0)} Items Total
                  </p>
                </div>

                {/* Card Footer */}
                <div className="p-5 border-t border-white/10 bg-white/[0.02] flex justify-between items-center mt-auto">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Total Amount</p>
                    <p className="text-xl font-bold font-oswald text-white group-hover:text-yellow-400 transition">
                      ${order.totalPrice.toFixed(2)}
                    </p>
                  </div>
                  
                  <Link 
                    to={`/order/${order._id}`} 
                    className="flex items-center gap-2 text-sm font-bold bg-white text-black px-4 py-2 rounded hover:bg-gray-200 transition"
                  >
                    Details <FaArrowRight size={12} />
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;