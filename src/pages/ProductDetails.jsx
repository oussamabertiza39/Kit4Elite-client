import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Truck, Type, Maximize2, Check, AlertCircle, ShoppingBag } from 'lucide-react'; // Added ShoppingBag
import api from '../services/api';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import DataNotFound from '../components/ui/DataNotFound'; // <--- IMPORT THIS

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ... (Keep existing state: image, gallery, zoom, sizes, customization) ...
  // [Copy your existing state variables here]
  const [activeImage, setActiveImage] = useState('');
  const [gallery, setGallery] = useState([]);
  const [showZoom, setShowZoom] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [customizationError, setCustomizationError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        // Note: It's better to use the specific endpoint if available: await api.get(`/products/${id}`)
        // But keeping your logic for now:
        const { data } = await api.get('/products');
        const found = data.find(p => (p._id === id || p.id === id));
        
        if (found) {
          setProduct(found);
          let imagesList = [];
          if (found.images && Array.isArray(found.images) && found.images.length > 0) {
            imagesList = found.images;
          } else if (found.image) {
            imagesList = [found.image];
          }
          setGallery(imagesList);
          setActiveImage(imagesList[0]);
        } else {
          setError("Product not found");
        }
      } catch (err) {
        setError("Failed to load product");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // ... (Keep existing useEffects for error clearing and handlers) ...
  useEffect(() => {
    if (!isCustomizing) {
      setCustomizationError('');
      setCustomName('');
      setCustomNumber('');
    }
  }, [isCustomizing]);

  const handleMouseMove = (e) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  const handleAddToCart = () => {
    if (!selectedSize) return;
    if (isCustomizing) {
        const hasName = customName.trim().length > 0;
        const hasNumber = customNumber.trim().length > 0;
        if (!hasName && !hasNumber) {
            setCustomizationError('Please enter a Name or Number (or both) to proceed.');
            return;
        }
    }
    setCustomizationError('');
    addToCart(product, {
      size: selectedSize,
      customization: {
        hasPrinting: isCustomizing,
        name: isCustomizing ? customName.toUpperCase() : '',
        number: isCustomizing ? customNumber : ''
      }
    });
  };

  if (loading) return <div className="min-h-screen pt-32"><Loader /></div>;

  // --- CHANGED SECTION STARTS HERE ---
  if (error || !product) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 max-w-[1600px] mx-auto">
        <DataNotFound 
          title="Product Not Found"
          message="We couldn't find the kit you are looking for. It might have been sold out or removed from the store."
          icon={ShoppingBag}
          backLabel="Browse All Products"
          onBack={() => navigate('/products')}
        />
      </div>
    );
  }
  // --- CHANGED SECTION ENDS HERE ---

  const hasMultipleImages = gallery.length > 1;

  // ... (Keep the rest of your return statement exactly as it was) ...
  return (
    <div className="animate-fade-in min-h-screen pt-32 pb-20 px-6 max-w-[1600px] mx-auto">
       {/* Breadcrumb / Back */}
      <div className="mb-8 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
        </button>
        {product.countInStock < 5 && product.countInStock > 0 && (
           <span className="text-red-500 text-xs font-bold uppercase tracking-widest animate-pulse">
             Low Stock: Only {product.countInStock} left
           </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* --- LEFT: GALLERY --- */}
        {hasMultipleImages && (
          <div className="hidden lg:flex lg:col-span-1 flex-col gap-4">
            {gallery.map((img, idx) => (
              <button 
                key={idx}
                onClick={() => setActiveImage(img)}
                className={`w-full aspect-square border overflow-hidden transition-all duration-300 ${activeImage === img ? 'border-white opacity-100 ring-1 ring-white' : 'border-transparent opacity-50 hover:opacity-100 hover:border-gray-700'}`}
              >
                <img src={img} alt={`View ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* --- MIDDLE: MAIN IMAGE --- */}
        <div className={`relative ${hasMultipleImages ? 'lg:col-span-6' : 'lg:col-span-7'}`}>
          <div 
            ref={imageContainerRef}
            className="aspect-[4/5] w-full bg-[#0a0a0a] border border-white/10 flex items-center justify-center relative overflow-hidden cursor-crosshair group"
            onMouseEnter={() => setShowZoom(true)}
            onMouseLeave={() => setShowZoom(false)}
            onMouseMove={handleMouseMove}
          >
            {/* Main Image */}
            <img 
              src={activeImage} 
              alt={product.name} 
              className={`w-full h-full object-contain drop-shadow-2xl transition-opacity duration-300 ${showZoom ? 'opacity-0' : 'opacity-100'}`} 
            />

            {/* Zoomed Image Overlay */}
            <div 
              className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${showZoom ? 'opacity-100' : 'opacity-0'}`}
              style={{
                backgroundImage: `url(${activeImage})`,
                backgroundPosition: `${mousePosition.x}% ${mousePosition.y}%`,
                backgroundSize: '250%', 
                backgroundRepeat: 'no-repeat'
              }}
            />
            
            {/* Hints */}
            {!showZoom && (
              <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/70 flex items-center gap-2">
                <Maximize2 size={12} /> Hover to Zoom
              </div>
            )}

            {/* Badge */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <Badge variant="accent">{product.type} Kit</Badge>
            </div>
          </div>
          
          {/* Mobile Gallery */}
          {hasMultipleImages && (
            <div className="flex lg:hidden gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
              {gallery.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 flex-shrink-0 border ${activeImage === img ? 'border-white' : 'border-transparent opacity-60'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* --- RIGHT: DETAILS & FORM --- */}
        <div className="lg:col-span-5 flex flex-col pt-4">
          
          <div className="mb-8 border-b border-white/10 pb-8">
            <h2 className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-2">
                {product.team?.name || 'Official Merchandise'}
            </h2>
            <h1 className="text-4xl md:text-6xl font-oswald font-black uppercase italic tracking-tighter leading-[0.9] mb-6">
                {product.name}
            </h1>
            <div className="flex items-center gap-4">
               <span className="text-3xl font-mono font-bold text-white">${product.price}</span>
            </div>
          </div>

          {/* SIZE SELECTOR */}
          <div className="mb-10">
            <div className="flex justify-between items-end mb-4">
              <span className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
                Select Size {selectedSize && <Check size={14} className="text-green-500" />}
              </span>
              <button className="text-[10px] text-gray-400 underline uppercase tracking-widest hover:text-white">Size Guide</button>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {['S', 'M', 'L', 'XL', '2XL'].map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`relative h-12 border transition-all font-mono font-bold group overflow-hidden ${selectedSize === size ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-white/20 hover:border-white hover:text-white'}`}
                >
                  <span className="relative z-10">{size}</span>
                  {selectedSize === size && (
                    <span className="absolute inset-0 bg-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* PERSONALIZATION */}
          <div className={`mb-10 border transition-all duration-300 ${customizationError ? 'border-red-500 bg-red-500/5' : (isCustomizing ? 'border-white bg-white/5' : 'border-white/10 bg-transparent')} p-6 rounded-sm`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${isCustomizing ? 'bg-white text-black' : 'bg-white/10 text-gray-400'}`}>
                  <Type size={16} />
                </div>
                <div>
                  <span className="block text-sm font-bold uppercase tracking-widest">Player Printing</span>
                  <span className="text-[10px] text-gray-500 uppercase">Official League Fonts (+ $15.00)</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isCustomizing} 
                  onChange={(e) => setIsCustomizing(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>

            <div className={`grid grid-cols-3 gap-4 transition-all duration-300 ease-in-out overflow-hidden ${isCustomizing ? 'max-h-52 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <div className="col-span-2">
                <Input 
                  placeholder="NAME (e.g. MESSI)" 
                  maxLength={12}
                  value={customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    if(customizationError) setCustomizationError('');
                  }}
                  className={`uppercase ${customizationError ? 'border-red-500 focus:border-red-500' : ''}`}
                />
              </div>
              <div className="col-span-1">
                <Input 
                  placeholder="10" 
                  type="number"
                  maxLength={2}
                  value={customNumber}
                  onChange={(e) => {
                    setCustomNumber(e.target.value);
                    if(customizationError) setCustomizationError('');
                  }}
                  className={`text-center ${customizationError ? 'border-red-500 focus:border-red-500' : ''}`}
                />
              </div>
              
              {/* Validation Error Message */}
              {customizationError ? (
                <div className="col-span-3 flex items-center justify-center gap-2 text-red-400 animate-pulse">
                    <AlertCircle size={12} />
                    <p className="text-[10px] font-bold uppercase">{customizationError}</p>
                </div>
              ) : (
                <p className="col-span-3 text-[10px] text-gray-400 text-center uppercase">
                    * Personalized items cannot be returned or exchanged
                </p>
              )}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col gap-4 mb-8">
            <Button 
              variant="primary" 
              className="w-full py-5 text-sm tracking-[0.2em] relative overflow-hidden group" 
              onClick={handleAddToCart} 
              disabled={product.countInStock === 0}
            >
              <span className="relative z-10">
                {product.countInStock === 0 ? 'Sold Out' : (selectedSize ? 'Add To Cart' : 'Select Size to Add')}
              </span>
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
            </Button>
          </div>

          {/* TRUST BADGES */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
              <ShieldCheck className="text-gray-400 mt-1" size={20} />
              <div>
                <h4 className="text-xs font-bold uppercase text-white">100% Authentic</h4>
                <p className="text-[10px] text-gray-500 leading-tight mt-1">Sourced directly from manufacturers.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
              <Truck className="text-gray-400 mt-1" size={20} />
              <div>
                <h4 className="text-xs font-bold uppercase text-white">Global Shipping</h4>
                <p className="text-[10px] text-gray-500 leading-tight mt-1">Tracked delivery to over 150 countries.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetails;