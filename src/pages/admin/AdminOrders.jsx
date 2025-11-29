import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../services/api';
import Loader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import { 
  Search, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Truck, 
  Eye, 
  Trash2, 
  X, 
  MapPin, 
  Package, 
  CreditCard,
  Ban,
  Box
} from 'lucide-react';
import Input from '../../components/ui/Input';

// Helper to get color based on status string
const getStatusColor = (status) => {
  switch (status) {
    case 'Pending': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    case 'Processing': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    case 'Shipped': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
    case 'Delivered': return 'text-green-500 bg-green-500/10 border-green-500/20';
    case 'Cancelled': return 'text-red-500 bg-red-500/10 border-red-500/20';
    default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
  }
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    status: 'Pending',
    isPaid: false,
    shippingAddress: { address: '', city: '', postalCode: '', country: '' }
  });
  const [saving, setSaving] = useState(false);

  const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchTerm, statusFilter, orders]);

  // --- API ACTIONS ---

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/orders');
      // Sort by newest first
      const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(sorted);
    } catch (err) {
      setError("Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order? This cannot be undone.")) return;
    try {
      await api.delete(`/orders/${id}`);
      setOrders(prev => prev.filter(o => o._id !== id));
      if (selectedOrder?._id === id) closeModal();
    } catch (err) {
      alert("Failed to delete order.");
    }
  };

  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      
      const payload = { 
        status: editFormData.status, 
        isPaid: editFormData.isPaid, 
        shippingAddress: editFormData.shippingAddress 
      };

      // Call API
      const { data } = await api.put(`/orders/${selectedOrder._id}/status`, payload);
      
      // Update local state without refetching entire list for speed
      setOrders(prev => prev.map(o => o._id === selectedOrder._id ? { ...o, ...data } : o));
      
      alert("Order updated successfully");
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Failed to update order details.");
    } finally {
      setSaving(false);
    }
  };

  // --- FILTER LOGIC ---

  const filterData = () => {
    let temp = [...orders];

    // Filter by Search
    if (searchTerm) {
      temp = temp.filter(
        (order) =>
          order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (order.user && order.user.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by Status
    if (statusFilter !== 'All') {
      temp = temp.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(temp);
  };

  // --- MODAL HANDLERS ---

  const openModal = (order) => {
    setSelectedOrder(order);
    // Initialize form with order data, ensuring no undefined values
    setEditFormData({
      status: order.status || 'Pending',
      isPaid: order.isPaid || false,
      shippingAddress: {
        address: order.shippingAddress?.address || '',
        city: order.shippingAddress?.city || '',
        postalCode: order.shippingAddress?.postalCode || '',
        country: order.shippingAddress?.country || ''
      }
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      shippingAddress: { ...prev.shippingAddress, [name]: value }
    }));
  };

  if (loading) return (
    <AdminLayout>
      <div className="h-[50vh] flex items-center justify-center"><Loader /></div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-1">Orders Management</h1>
          <p className="text-gray-400 text-sm">View details, update status, and manage shipments</p>
        </div>
        <div className="flex gap-4">
            <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-sm text-center">
                <span className="block text-xl font-bold text-white">{orders.length}</span>
                <span className="text-[10px] text-gray-500 uppercase">Total</span>
            </div>
            <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-sm text-center">
                <span className="block text-xl font-bold text-blue-500">
                    {orders.filter(o => o.status === 'Processing').length}
                </span>
                <span className="text-[10px] text-gray-500 uppercase">Processing</span>
            </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-sm mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <Input 
            placeholder="Search by ID or Customer..." 
            className="pl-10 bg-black/50 border-white/10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {['All', ...STATUS_OPTIONS].map((status) => (
                <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 text-xs font-bold uppercase border transition-colors whitespace-nowrap ${
                        statusFilter === status 
                        ? 'bg-white text-black border-white' 
                        : 'bg-transparent text-gray-400 border-white/20 hover:border-white'
                    }`}
                >
                    {status}
                </button>
            ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white/5 border border-white/10 rounded-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/40 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Date</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm text-gray-300">
              {filteredOrders.map((order) => (
                <tr key={order._id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4 font-mono text-xs text-gray-500">{order._id.substring(0, 8)}...</td>
                  <td className="p-4 text-xs">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 font-bold text-white">
                    {order.user?.name || 'Guest'}
                  </td>
                  <td className="p-4 font-mono font-bold text-green-400">
                    ${order.totalPrice?.toFixed(2)}
                  </td>
                  <td className="p-4">
                    {order.isPaid ? 
                       <span className="flex items-center gap-1 text-[10px] font-bold text-green-500 uppercase"><CheckCircle size={12}/> Paid</span> : 
                       <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 uppercase"><AlertCircle size={12}/> Unpaid</span>
                    }
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${getStatusColor(order.status)}`}>
                        {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                        <button 
                            onClick={() => openModal(order)}
                            className="p-2 hover:bg-white text-gray-400 hover:text-black transition-colors rounded-full"
                            title="Edit Order"
                        >
                            <Eye size={16} />
                        </button>
                        <button 
                            onClick={() => handleDeleteOrder(order._id)}
                            className="p-2 hover:bg-red-500 text-gray-400 hover:text-white transition-colors rounded-full"
                            title="Delete Order"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-500 uppercase text-xs">No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- EDIT / DETAILS MODAL --- */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111] border border-white/20 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-sm flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-start bg-[#0a0a0a]">
                <div>
                    <h2 className="text-xl font-oswald font-bold uppercase italic text-white">Edit Order</h2>
                    <p className="text-xs text-gray-500 font-mono">ID: {selectedOrder._id}</p>
                </div>
                <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* LEFT: Order Items (Read Only) */}
                <div className="space-y-6">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
                        <Package size={16} /> Items ({selectedOrder.orderItems.length})
                    </h3>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                        {selectedOrder.orderItems.map((item, idx) => (
                            <div key={idx} className="flex gap-4 p-4 border border-white/5 bg-white/5 rounded-sm">
                                <div className="w-16 h-16 bg-black border border-white/10 flex-shrink-0">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white">{item.name}</h4>
                                    <div className="flex gap-2 text-xs text-gray-400 mt-1">
                                        <span>Size: <span className="text-white font-mono">{item.selectedSize || 'N/A'}</span></span>
                                        <span>Qty: {item.qty}</span>
                                    </div>
                                    {/* Customization Details */}
                                    {item.customization && item.customization.hasPrinting && (
                                        <div className="mt-2 text-[10px] bg-black/50 p-2 border-l-2 border-green-500">
                                            <span className="block text-gray-500 uppercase">Personalization:</span>
                                            <div className="font-mono text-white">
                                                {item.customization.name && <span>NAME: {item.customization.name} </span>}
                                                {item.customization.number && <span>#{item.customization.number}</span>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="ml-auto font-mono text-sm text-white">
                                    ${item.price}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-white/10">
                        <span className="text-sm uppercase text-gray-400">Total Amount</span>
                        <span className="text-2xl font-mono font-bold text-white">${selectedOrder.totalPrice.toFixed(2)}</span>
                    </div>
                </div>

                {/* RIGHT: Editing Controls */}
                <div className="space-y-8">
                    
                    {/* Status Controls */}
                    <div className="bg-white/5 p-4 border border-white/10 rounded-sm space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                           <Box size={14} /> Update Status
                        </h3>
                        
                        {/* Order Status Select */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs text-gray-500 uppercase">Order Lifecycle</label>
                            <select 
                                value={editFormData.status}
                                onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                                className="bg-black border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none w-full"
                            >
                                {STATUS_OPTIONS.map(opt => (
                                    <option key={opt} value={opt}>{opt}</option>
                                ))}
                            </select>
                        </div>

                        {/* Payment Toggle */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/5 mt-2">
                            <div className="flex items-center gap-2">
                                <CreditCard size={16} className={editFormData.isPaid ? "text-green-500" : "text-gray-500"} />
                                <span className="text-sm text-white">Payment Received?</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  className="sr-only peer"
                                  checked={editFormData.isPaid}
                                  onChange={(e) => setEditFormData({...editFormData, isPaid: e.target.checked})} 
                                />
                                <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-white rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>
                    </div>

                    {/* Address Editing */}
                    <div className="bg-white/5 p-4 border border-white/10 rounded-sm space-y-4">
                         <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-2">
                             <MapPin size={14} /> Shipping Address
                         </h3>
                         <div className="grid grid-cols-1 gap-3">
                             <Input 
                                name="address"
                                label="Address"
                                value={editFormData.shippingAddress.address} 
                                onChange={handleAddressChange}
                                className="text-xs bg-black"
                             />
                             <div className="grid grid-cols-2 gap-3">
                                <Input 
                                    name="city"
                                    label="City"
                                    value={editFormData.shippingAddress.city} 
                                    onChange={handleAddressChange}
                                    className="text-xs bg-black"
                                />
                                <Input 
                                    name="postalCode"
                                    label="Postal Code"
                                    value={editFormData.shippingAddress.postalCode} 
                                    onChange={handleAddressChange}
                                    className="text-xs bg-black"
                                />
                             </div>
                             <Input 
                                name="country"
                                label="Country"
                                value={editFormData.shippingAddress.country} 
                                onChange={handleAddressChange}
                                className="text-xs bg-black"
                             />
                         </div>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-white/10 bg-[#0a0a0a] flex justify-end gap-3 sticky bottom-0">
                <Button variant="outline" onClick={closeModal}>Cancel</Button>
                <Button variant="primary" onClick={handleSaveChanges} disabled={saving}>
                    {saving ? 'Updating...' : 'Save Updates'}
                </Button>
            </div>

          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminOrders;