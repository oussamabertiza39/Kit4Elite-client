import React, { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/shared/ProductCard';
import SectionHeader from '../components/ui/SectionHeader';
import Loader from '../components/ui/Loader';

const ProductList = () => {
  const { id } = useParams();
  const location = useLocation();
  
  const [products, setProducts] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  // Check if we are on a Team page or a League page
  const isLeaguePage = location.pathname.includes('/leagues/');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch all products (Real backend approach)
        // Ideally, your backend supports: /api/products?team=ID or /api/products?league=ID
        // But assuming generic /products based on your data structure:
        const { data: allProducts } = await api.get('/products');

        let filteredProducts = [];
        let pageTitle = '';

        if (isLeaguePage) {
            // Filter products where product.team.league matches the ID
            // Note: This relies on product.team being populated as an object in your JSON
            filteredProducts = allProducts.filter(p => 
                p.team && (p.team.league === id || p.team.league._id === id)
            );
            
            // Try to find the league name from the first matching product
            if (filteredProducts.length > 0) {
                 // Assuming you might need to fetch league details separately to get the name if no products exist
                 // But for now, we try to extract it safely
                 pageTitle = "League Collection"; 
            } else {
                pageTitle = "League Collection";
            }
        } else {
            // Filter by Team ID
            filteredProducts = allProducts.filter(p => 
                p.team && (p.team._id === id || p.team === id)
            );
            
            if (filteredProducts.length > 0) {
                pageTitle = filteredProducts[0].team.name || "Team Collection";
            } else {
                pageTitle = "Team Collection";
            }
        }

        setProducts(filteredProducts);
        setTitle(pageTitle);

      } catch (error) {
        console.error("Error loading products", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isLeaguePage]);

  return (
    <div className="pt-24 px-6 max-w-[1800px] mx-auto min-h-screen">
      <SectionHeader title={title} subtitle={isLeaguePage ? "League Overview" : "Team Overview"} />
      
      {loading ? (
        <Loader />
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500 border border-dashed border-border">
          <p className="text-xl font-oswald uppercase">No products found in this collection.</p>
        </div>
      )}
    </div>
  );
};

export default ProductList;