import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaCreditCard, FaShippingFast } from 'react-icons/fa';
import api from '../services/api'; // Import your axios instance

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart } = useCart(); 
  const { user } = useAuth();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    zip: '',
    country: ''
  });

  // Pre-fill email if user is logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, email: user.email || '' }));
    }
  }, [user]);

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/products');
    }
  }, [cart, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Calculate Totals
  const total = getCartTotal();
  const shippingCost = total > 100 ? 0 : 15; // Free shipping over $100
  const finalTotal = total + shippingCost;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // 1. Map Cart Items to Backend Schema
      // The backend expects: product (id), name, qty, image, price, selectedSize, etc.
      const orderItems = cart.map((item) => ({
        product: item._id, // This links the order item to the Product ID in MongoDB
        name: item.name,
        qty: item.qty,
        image: item.image,
        price: item.price,
        selectedSize: item.selectedSize,
        customization: item.customization || { hasPrinting: false, name: '', number: '' }
      }));

      // 2. Prepare the Order Payload
      const orderData = {
        orderItems: orderItems,
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          postalCode: formData.zip,
          country: formData.country,
        },
        paymentMethod: 'Manual Processing', // Or 'Pay Later', since we aren't doing real Stripe yet
        totalPrice: finalTotal,
      };

      // 3. Send Request to Backend
      // Post to /orders (Authentication header is handled by api.js interceptor)
      const { data } = await api.post('/orders', orderData);

      // 4. Handle Success
      console.log('Order created successfully:', data);
      clearCart(); // Clear local storage/context cart
      setIsProcessing(false);
      
      // Redirect to the newly created Order ID page
      navigate(`/order/${data._id}`);

    } catch (error) {
      console.error('Checkout Error:', error);
      setIsProcessing(false);
      const errorMsg = error.response?.data?.message || 'Failed to place order. Please try again.';
      alert(errorMsg);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 text-white">
      <h1 className="text-3xl font-bold mb-8 uppercase tracking-wider">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: FORMS */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Shipping Section */}
          <div className="bg-white/5 p-6 rounded-lg border border-white/10 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaShippingFast className="text-yellow-400" /> Shipping Details
            </h2>
            <form id="checkout-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                required type="text" name="firstName" placeholder="First Name" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition"
              />
              <input 
                required type="text" name="lastName" placeholder="Last Name" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition"
              />
              <input 
                required type="email" name="email" placeholder="Email Address" 
                value={formData.email} onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition md:col-span-2"
              />
              <input 
                required type="text" name="address" placeholder="Street Address" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition md:col-span-2"
              />
              <input 
                required type="text" name="city" placeholder="City" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition"
              />
              <input 
                required type="text" name="zip" placeholder="Zip / Postal Code" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition"
              />
              <input 
                required type="text" name="country" placeholder="Country" 
                onChange={handleChange}
                className="bg-black/40 border border-white/20 rounded p-3 focus:outline-none focus:border-yellow-400 transition md:col-span-2"
              />
            </form>
          </div>

          {/* Payment Section */}
          <div className="bg-white/5 p-6 rounded-lg border border-white/10 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaCreditCard className="text-yellow-400" /> Payment Method
            </h2>
            <div className="grid grid-cols-1 gap-4 opacity-75">
               {/* Informational Message */}
               <div className="bg-blue-500/20 border border-blue-500/50 rounded p-4 text-sm text-blue-200">
                  <p className="font-bold mb-1">Manual Processing / Pay Later</p>
                  <p>Your order will be placed immediately. We will contact you via email for payment details.</p>
               </div>
               
               <p className="text-xs text-gray-400 flex items-center gap-1 mt-2">
                 <FaLock /> Your personal data will be used to process your order.
               </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-white/5 p-6 rounded-lg border border-white/10 backdrop-blur-sm sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded overflow-hidden">
                       <img src={item.image} alt={item.name} className="w-full h-full object-cover"/>
                    </div>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                    </div>
                  </div>
                  <p>${(item.price * item.qty).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-xl font-bold mt-4 pt-4 border-t border-white/10">
                <span>Total</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button 
              form="checkout-form"
              disabled={isProcessing}
              type="submit"
              className="w-full mt-6 bg-white text-black font-bold py-3 rounded hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed uppercase"
            >
              {isProcessing ? 'Processing Order...' : `Place Order $${finalTotal.toFixed(2)}`}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Checkout;