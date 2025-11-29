import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Trophy, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/shared/ProductCard';
import Loader from '../components/ui/Loader';

const LeagueDetails = () => {
  const { id } = useParams();
  
  const [league, setLeague] = useState(null);
  const [teams, setTeams] = useState([]); // State for teams
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch League Details
        let leagueData = null;
        try {
            const res = await api.get(`/leagues/${id}`);
            leagueData = res.data;
        } catch (e) {
            // Fallback: search in all leagues if single endpoint fails
            const res = await api.get('/leagues');
            leagueData = res.data.find(l => l._id === id || l.id === id);
        }
        setLeague(leagueData);

        // 2. Fetch Teams and Filter by this League
        const { data: allTeams } = await api.get('/teams');
        const leagueTeams = allTeams.filter(t => {
            // Handle case where t.league is populated object OR just a string ID
            const teamLeagueId = (t.league && t.league._id) ? t.league._id : t.league;
            return teamLeagueId === id;
        });
        setTeams(leagueTeams);

        // 3. Fetch All Products and filter by League
        const { data: allProducts } = await api.get('/products');
        
        // Filter: Check deep nested property product.team.league
        const leagueProducts = allProducts.filter(p => 
           p.team && (p.team.league === id || p.team.league?._id === id)
        );

        setProducts(leagueProducts);

      } catch (error) {
        console.error("Error loading league details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader /></div>;

  return (
    <div className="pt-24 px-6 max-w-[1800px] mx-auto min-h-screen animate-fade-in">
      
      <Link to="/leagues" className="inline-flex items-center text-gray-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={20} className="mr-2" /> Back to All Leagues
      </Link>

      {/* --- LEAGUE HERO BANNER --- */}
      <div className="relative overflow-hidden bg-surface border border-white/10 p-8 md:p-16 mb-16 group">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Trophy size={300} strokeWidth={0.5} />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            {league?.image && (
                <div className="w-32 h-32 md:w-48 md:h-48 flex items-center justify-center p-4 bg-white/5 rounded-full border border-white/10">
                    <img src={league.image} alt={league.name} className="max-w-full max-h-full object-contain" />
                </div>
            )}
            <div className="text-center md:text-left">
                <span className="block text-red-600 font-bold tracking-widest uppercase mb-2">Competition Overview</span>
                <h1 className="text-5xl md:text-8xl font-oswald font-black uppercase italic leading-none">
                    {league?.name || 'League Collection'}
                </h1>
            </div>
        </div>
      </div>

      {/* --- TEAMS GRID SECTION --- */}
      {teams.length > 0 && (
        <section className="mb-20">
          <div className="flex items-end justify-between border-b border-border pb-4 mb-8">
            <h2 className="text-2xl font-oswald uppercase">Participating Clubs</h2>
            <span className="font-mono text-gray-400 text-sm hidden sm:block">SELECT A TEAM</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {teams.map((team) => (
              <Link 
                key={team._id} 
                to={`/team/${team._id}`}
                className="group flex flex-col items-center justify-center p-6 bg-surface border border-border hover:border-white transition-all duration-300"
              >
                <div className="h-20 w-20 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110">
                   <img 
                     src={team.image} 
                     alt={team.name} 
                     className="max-h-full max-w-full object-contain" 
                   />
                </div>
                <span className="text-sm font-bold uppercase tracking-wider text-gray-400 group-hover:text-white text-center">
                  {team.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* --- PRODUCTS SECTION --- */}
      <section>
        <div className="flex items-end justify-between border-b border-border pb-4 mb-8">
            <h2 className="text-2xl font-oswald uppercase">Latest Merchandise</h2>
            <span className="font-mono text-gray-400 text-sm">{products.length} ITEMS FOUND</span>
        </div>

        {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-20">
            {products.map((product) => (
                <ProductCard key={product._id} product={product} />
            ))}
            </div>
        ) : (
            <div className="text-center py-32 text-gray-500 border border-dashed border-border mb-20">
            <p className="text-xl font-oswald uppercase">No products available for this league yet.</p>
            </div>
        )}
      </section>

    </div>
  );
};

export default LeagueDetails;