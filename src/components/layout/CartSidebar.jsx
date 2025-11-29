import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate
import { X, Trash2, Plus, Minus, Edit2, Check, RotateCcw } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Button from '../ui/Button';

// Internal Component for Individual Cart Item (No changes needed here)
const CartItem = ({ item }) => {
  const { updateCartItem, removeFromCart } = useCart();
  const [isEditing, setIsEditing] = useState(false);
  
  const [editSize, setEditSize] = useState(item.selectedSize);
  const [editName, setEditName] = useState(item.customization?.name || '');
  const [editNumber, setEditNumber] = useState(item.customization?.number || '');

  const handleSave = () => {
    updateCartItem(item.cartId, {
      selectedSize: editSize,
      customization: {
        ...item.customization,
        name: editName.toUpperCase(),
        number: editNumber
      }
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditSize(item.selectedSize);
    setEditName(item.customization?.name || '');
    setEditNumber(item.customization?.number || '');
    setIsEditing(false);
  };

  const basePrice = item.price;
  const extraPrice = item.customization?.hasPrinting ? 15 : 0;
  const itemTotal = (basePrice + extraPrice) * item.qty;

  return (
    <div className="flex gap-4 mb-6 border-b border-white/10 pb-6 last:border-0 relative group">
      <div className="w-24 h-32 bg-[#111] border border-white/10 relative flex-shrink-0">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-90" />
        <div className="absolute top-0 left-0 bg-white text-black text-[10px] font-bold px-1.5 py-0.5">
          {item.selectedSize}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
        {!isEditing ? (
          <>
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-bold uppercase italic text-sm leading-none mb-1 pr-6 font-oswald tracking-wide truncate">
                  {item.name}
                </h3>
                <button onClick={() => removeFromCart(item.cartId)} className="text-gray-600 hover:text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
              
              <div className="text-[10px] text-gray-500 uppercase tracking-widest space-y-1">
                <p>{item.type} Kit</p>
                {item.customization?.hasPrinting && (
                  <p className="text-white">
                    Print: {item.customization.name} {item.customization.number}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-between items-end mt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-white/20 bg-black">
                  <button onClick={() => updateCartItem(item.cartId, { qty: Math.max(1, item.qty - 1) })} className="p-1 hover:bg-white hover:text-black"><Minus size={12} /></button>
                  <span className="px-2 text-xs font-mono font-bold">{item.qty}</span>
                  <button onClick={() => updateCartItem(item.cartId, { qty: item.qty + 1 })} className="p-1 hover:bg-white hover:text-black"><Plus size={12} /></button>
                </div>
                <button onClick={() => setIsEditing(true)} className="text-[10px] underline uppercase font-bold text-gray-500 hover:text-white flex items-center gap-1">
                  <Edit2 size={10} /> Edit
                </button>
              </div>
              <div className="text-right text-sm font-mono font-bold text-white">${itemTotal.toFixed(2)}</div>
            </div>
          </>
        ) : (
          <div className="animate-fade-in space-y-2">
            <div className="grid grid-cols-5 gap-1">
              {['S','M','L','XL','2XL'].map(s => (
                <button 
                  key={s} 
                  onClick={() => setEditSize(s)}
                  className={`text-[9px] font-bold border py-1 ${editSize === s ? 'bg-white text-black' : 'border-white/20 text-gray-500'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            {item.customization?.hasPrinting && (
              <div className="flex gap-2">
                <input 
                  className="w-2/3 bg-black border border-white/20 text-[10px] p-1 text-white uppercase placeholder:text-gray-600"
                  placeholder="NAME"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  maxLength={10}
                />
                <input 
                  className="w-1/3 bg-black border border-white/20 text-[10px] p-1 text-white uppercase placeholder:text-gray-600"
                  placeholder="#"
                  value={editNumber}
                  onChange={e => setEditNumber(e.target.value)}
                  type="number"
                />
              </div>
            )}
            <div className="flex gap-2 mt-2">
              <button onClick={handleSave} className="flex-1 bg-white text-black text-[10px] font-bold uppercase py-1 flex items-center justify-center gap-1 hover:bg-gray-200">
                <Check size={12} /> Save
              </button>
              <button onClick={handleCancel} className="flex-1 border border-white/20 text-white text-[10px] font-bold uppercase py-1 flex items-center justify-center gap-1 hover:bg-white/10">
                <RotateCcw size={12} /> Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const CartSidebar = () => {
  const navigate = useNavigate(); // 2. Initialize hook
  // 3. Destructure getCartTotal instead of cartTotal
  const { isCartOpen, setIsCartOpen, cartItems, getCartTotal } = useCart();

  if (!isCartOpen) return null;

  // 4. Calculate total manually using the function
  const total = getCartTotal(); 

  const handleCheckout = () => {
    setIsCartOpen(false); // Close sidebar
    navigate('/checkout'); // Redirect to checkout page
  };

  return (
    <>
      <div onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black/80 z-[60] backdrop-blur-sm animate-fade-in" />
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0a0a0a] border-l border-white/10 z-[70] shadow-2xl flex flex-col animate-slide-in">
         
         <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black">
            <h2 className="text-2xl font-black uppercase italic font-oswald">Your Cart</h2>
            <button onClick={() => setIsCartOpen(false)}><X size={24} /></button>
         </div>

         <div className="flex-1 p-6 overflow-y-auto">
            {cartItems.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <p className="uppercase font-bold tracking-widest mb-4">Cart is Empty</p>
                  <Button variant="outline" onClick={() => setIsCartOpen(false)}>Start Shopping</Button>
               </div>
            ) : (
               cartItems.map((item) => (
                  <CartItem key={item.cartId} item={item} />
               ))
            )}
         </div>

         {cartItems.length > 0 && (
            <div className="p-6 bg-black border-t border-white/10 space-y-4">
               <div className="flex justify-between text-lg font-bold uppercase tracking-widest text-white font-oswald">
                  <span>Total</span>
                  {/* 5. Use the calculated total variable */}
                  <span>${total.toFixed(2)}</span>
               </div>
               
               {/* 6. Attach handleCheckout */}
               <Button onClick={handleCheckout} className="w-full py-4 text-sm">
                  Proceed to Checkout
               </Button>
            </div>
         )}
      </div>
    </>
  );
};

export default CartSidebar;