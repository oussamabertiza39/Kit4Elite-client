import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { 
  FaCheckCircle, 
  FaBox, 
  FaTruck, 
  FaCopy, 
  FaCheck, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaCreditCard,
  FaArrowLeft
} from 'react-icons/fa';

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(order._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Helper to determine active step in timeline
  const getStatusStep = (status) => {
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    return steps.indexOf(status) + 1; // 1-based index for easy logic
  };

  if (loading) return <div className="text-center py-20 text-white animate-pulse">Loading Order Details...</div>;
  if (error) return <div className="text-center py-20 text-red-500">Error: {error}</div>;

  const currentStep = getStatusStep(order.status);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 text-white max-w-5xl">
      
      {/* Back Link */}
      <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition">
        <FaArrowLeft /> Back to Shop
      </Link>

      {/* Success Banner */}
      <div className="bg-green-500/10 border border-green-500/50 text-green-400 p-8 rounded-lg text-center mb-8 backdrop-blur-sm">
        <FaCheckCircle className="inline-block text-5xl mb-4 animate-bounce-short" />
        <h1 className="text-3xl font-bold uppercase font-oswald tracking-wide mb-2">Order Placed Successfully!</h1>
        <p className="text-green-300/80">Thank you for your purchase. We will contact you shortly regarding payment.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: DETAILS */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Order Items */}
          <div className="bg-[#111] rounded-lg border border-white/10 overflow-hidden">
            <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-lg font-bold uppercase font-oswald tracking-wider">Items Ordered</h2>
              <span className="text-xs text-gray-400 font-mono">{order.orderItems.length} ITEM(S)</span>
            </div>
            <div className="divide-y divide-white/5">
              {order.orderItems.map((item, index) => (
                <div key={index} className="p-4 flex gap-4 items-start hover:bg-white/5 transition">
                  <div className="w-20 h-20 bg-white/5 rounded overflow-hidden flex-shrink-0 border border-white/10">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm md:text-base truncate">{item.name}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-gray-300">Size: {item.selectedSize}</span>
                      <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-gray-300">Qty: {item.qty}</span>
                    </div>
                    {item.customization?.hasPrinting && (
                      <div className="mt-2 text-xs text-yellow-400/90 bg-yellow-400/10 inline-block px-2 py-1 rounded border border-yellow-400/20">
                        PRINT: <span className="font-bold">{item.customization.name} #{item.customization.number}</span>
                      </div>
                    )}
                  </div>
                  <div className="font-mono font-bold text-lg">${(item.price * item.qty).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping & Customer Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#111] p-6 rounded-lg border border-white/10">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 font-oswald text-gray-200">
                <FaMapMarkerAlt className="text-gray-500" /> Shipping Address
              </h2>
              <div className="text-sm text-gray-400 space-y-1 leading-relaxed">
                <p className="text-white font-bold text-base mb-1">{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                <p className="uppercase tracking-widest text-xs font-bold mt-2">{order.shippingAddress.country}</p>
              </div>
            </div>

            <div className="bg-[#111] p-6 rounded-lg border border-white/10">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 font-oswald text-gray-200">
                <FaCreditCard className="text-gray-500" /> Payment & User
              </h2>
              <div className="text-sm text-gray-400 space-y-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500">Method</p>
                  <p className="text-white font-medium">{order.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500">Customer</p>
                  <p className="text-white">{order.user.name}</p>
                  <p className="text-gray-500">{order.user.email}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STATUS & TOTALS */}
        <div className="space-y-6">
          
          {/* Order ID Card with Copy Function */}
          <div className="bg-gradient-to-br from-gray-900 to-black p-6 rounded-lg border border-white/20 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Order Identifier</h3>
            
            <div 
              onClick={copyToClipboard}
              className="group cursor-pointer relative bg-black/50 border border-white/10 rounded-md p-3 flex justify-between items-center hover:border-yellow-400/50 transition duration-300"
            >
              <span className="font-mono text-sm sm:text-base text-yellow-400 truncate pr-4">
                {order._id}
              </span>
              <button className="text-gray-400 group-hover:text-white transition">
                {copied ? <FaCheck className="text-green-400" /> : <FaCopy />}
              </button>
              
              {/* Tooltip for Copy Feedback */}
              <div className={`absolute -top-8 right-0 bg-white text-black text-xs font-bold px-2 py-1 rounded transition-opacity duration-300 ${copied ? 'opacity-100' : 'opacity-0'}`}>
                Copied!
              </div>
            </div>
            
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              <FaCalendarAlt /> {formatDate(order.createdAt)}
            </div>
          </div>

          {/* Status Timeline */}
          <div className="bg-[#111] p-6 rounded-lg border border-white/10">
            <h2 className="text-lg font-bold mb-6 font-oswald border-b border-white/10 pb-2">Order Status</h2>
            <div className="space-y-6 relative">
              {/* Vertical Line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-white/10"></div>

              {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step, index) => {
                const stepNum = index + 1;
                const isActive = stepNum <= currentStep;
                const isCurrent = stepNum === currentStep;

                return (
                  <div key={step} className="relative flex items-center gap-4">
                    <div className={`z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300
                      ${isActive ? 'bg-yellow-400 border-yellow-400 text-black' : 'bg-[#111] border-white/20 text-gray-500'}
                    `}>
                      {isActive ? <FaCheck size={12} /> : <span className="text-xs">{stepNum}</span>}
                    </div>
                    <div>
                      <p className={`text-sm font-bold uppercase tracking-wider ${isActive ? 'text-white' : 'text-gray-500'}`}>
                        {step}
                      </p>
                      {isCurrent && <p className="text-[10px] text-yellow-400">Current Stage</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-[#111] p-6 rounded-lg border border-white/10">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>${(order.totalPrice > 100 ? order.totalPrice : order.totalPrice - 15).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                <span>{order.totalPrice > 100 ? 'Free' : '$15.00'}</span>
              </div>
            </div>
            <div className="flex justify-between mt-6 text-2xl font-bold text-white pt-6 border-t border-white/10 font-oswald">
              <span>Total</span>
              <span>${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderDetails;