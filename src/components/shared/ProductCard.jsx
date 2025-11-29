import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false);

  // Safely get the first image
  const getFirstImage = () => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    if (product.image) {
      return product.image;
    }
    return 'https://via.placeholder.com/400x500/1a1a1a/666666?text=No+Image';
  };

  const firstImage = getFirstImage();
  const hasMultipleImages = product.images && Array.isArray(product.images) && product.images.length > 1;

  const handleImageError = (e) => {
    if (!imageError) {
      console.log('Image failed to load:', firstImage);
      setImageError(true);
      e.target.src = 'https://via.placeholder.com/400x500/1a1a1a/666666?text=Image+Error';
    }
  };

  return (
    <Link 
      to={`/products/${product._id}`} 
      className="group block animate-fade-in"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] bg-black border border-white/10 overflow-hidden mb-4">
        <img 
          src={firstImage}
          alt={product.name}
          className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
          onError={handleImageError}
          loading="lazy"
        />
        
        {/* Multiple Images Badge */}
        {hasMultipleImages && (
          <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded">
            +{product.images.length - 1}
          </div>
        )}

        {/* Kit Type Badge */}
        <div className="absolute top-2 left-2">
          <Badge variant="accent">{product.type || 'Kit'}</Badge>
        </div>

        {/* Low Stock Warning */}
        {product.countInStock > 0 && product.countInStock < 5 && (
          <div className="absolute bottom-2 left-2">
            <Badge variant="warning">Only {product.countInStock} left</Badge>
          </div>
        )}

        {/* Out of Stock */}
        {product.countInStock === 0 && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <span className="text-white text-sm font-bold uppercase tracking-widest">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-400 group-hover:text-white transition-colors">
          {product.team?.name || 'Team'}
        </h3>
        <h2 className="text-lg font-oswald font-bold uppercase italic leading-tight text-white group-hover:text-gray-300 transition-colors">
          {product.name}
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-xl font-mono font-bold text-white">
            ${product.price}
          </span>
          <span className="text-xs text-gray-500 uppercase tracking-wider">
            {product.type} Kit
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;