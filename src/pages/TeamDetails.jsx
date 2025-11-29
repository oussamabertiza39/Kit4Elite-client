import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/shared/ProductCard';
import SectionHeader from '../components/ui/SectionHeader';
import Loader from '../components/ui/Loader';
import Button from '../components/ui/Button';

const TeamDetails = () => {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Team Details (to get name/logo even if no products exist)
        // We try to get specific team, if that endpoint fails, we fetch all and find one.
        let teamData = null;
        try {
            const res = await api.get(`/teams/${id}`);
            teamData = res.data;
        } catch (e) {
            // Fallback: Fetch all teams and find match
            const res = await api.get('/teams');
            teamData = res.data.find(t => t._id === id || t.id === id);
        }
        setTeam(teamData);

        // 2. Fetch All Products and filter
        const { data: allProducts } = await api.get('/products');
        
        // Filter logic: Check if product.team is an object (populated) or string (id)
        const teamProducts = allProducts.filter(p => 
           p.team && (p.team._id === id || p.team === id)
        );

        setProducts(teamProducts);

      } catch (error) {
        console.error("Error loading team details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;

  return (
    <div className="pt-24 px-6 max-w-[1800px] mx-auto min-h-screen">
      
      {/* Back Button */}
      <Link to="/leagues" className="inline-flex items-center text-gray-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={20} className="mr-2" /> Back to Competitions
      </Link>

      {/* Header with Team Logo if available */}
      <div className="flex flex-col md:flex-row items-center gap-8 mb-16 border-b border-border pb-12">
        {team?.image && (
          <div className="w-32 h-32 md:w-48 md:h-48 bg-white/5 p-4 rounded-full flex items-center justify-center border border-white/10">
            <img src={team.image} alt={team.name} className="max-w-full max-h-full object-contain" />
          </div>
        )}
        <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-7xl font-oswald font-black uppercase italic tracking-tighter">
                {team?.name || 'Unknown Team'}
            </h1>
            <p className="text-gray-400 font-mono uppercase tracking-widest mt-2">
                Official Club Collection
            </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="mb-20">
        <h3 className="text-2xl font-oswald uppercase mb-6 flex items-center gap-2">
            Available Kits <span className="text-xs bg-red-600 text-white px-2 py-1 rounded-sm align-top">{products.length}</span>
        </h3>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/20">
            <p className="text-xl font-oswald uppercase text-gray-500 mb-4">No kits currently in stock.</p>
            <Link to="/products"><Button variant="outline">Browse All Items</Button></Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamDetails;