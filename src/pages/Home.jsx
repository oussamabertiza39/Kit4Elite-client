import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, TrendingUp, AlertCircle } from 'lucide-react';
import SectionHeader from '../components/ui/SectionHeader';
import ProductCard from '../components/shared/ProductCard';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import Marquee from '../components/ui/Marquee';
import { useLeagues, useProducts } from '../hooks/useData';

const Home = () => {
  const { leagues, loading: leaguesLoading, error: leaguesError } = useLeagues();
  const { products, loading: productsLoading, error: productsError } = useProducts();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // LOGIC: Get the 4 most recent products (Latest Drops)
  // We reverse the array to show the newest added items first
  const latestProducts = products && products.length > 0 
    ? [...products].reverse().slice(0, 4) 
    : [];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) setSubscribed(true);
  };

  return (
    <div className="animate-fade-in min-h-screen flex flex-col">

      {/* --- HERO SECTION --- */}
      <section className="relative h-[85vh] w-full flex items-center justify-center overflow-hidden border-b border-border bg-black">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=2564&auto=format&fit=crop" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-40 grayscale select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-10">
          <div className="inline-flex items-center gap-2 border border-white/20 bg-black/50 backdrop-blur-md px-4 py-1 mb-8 transform -skew-x-12 hover:bg-white/10 transition-colors cursor-default">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
            <span className="transform skew-x-12 text-xs font-bold uppercase tracking-widest text-gray-200">
              New Season 24/25 Available Now
            </span>
          </div>

          <h1 className="text-6xl md:text-9xl font-oswald font-black uppercase italic leading-[0.85] mb-8 tracking-tighter text-white drop-shadow-2xl">
            Forge <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-white to-gray-400">
              Legacy
            </span>
          </h1>

          <p className="text-gray-400 font-mono tracking-widest uppercase text-xs md:text-sm max-w-lg mx-auto mb-10 leading-relaxed">
            Engineered for the elite. Designed for the streets. <br className="hidden md:block"/>
            Authentic match wear for the modern game.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <Link to="/products">
              <Button variant="primary" className="py-4 px-12 w-full sm:w-auto text-sm tracking-widest">
                Shop Latest Drops
              </Button>
            </Link>
            <Link to="/leagues">
              <Button variant="outline" className="py-4 px-12 w-full sm:w-auto text-sm tracking-widest group">
                Browse Leagues <ChevronRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform"/>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* --- MARQUEE --- */}
      <Marquee text="GLOBAL SHIPPING AVAILABLE  •  OFFICIAL AUTHENTIC MERCHANDISE  •  SECURE CHECKOUT  •  LIMITED EDITION KITS" />

      {/* --- COMPETITIONS / LEAGUES --- */}
      <section className="py-24 px-6 max-w-[1800px] mx-auto w-full">
        <SectionHeader title="Competitions" subtitle="Select Your League" />
        
        {leaguesLoading ? (
          <div className="flex justify-center py-20"><Loader /></div>
        ) : leaguesError ? (
          <div className="text-center text-red-500 py-10">Unable to load leagues. Check backend connection.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {leagues.map((league) => (
              <Link 
                to={`/leagues/${league._id}`} 
                key={league._id}
                className="group relative h-96 bg-surface border border-border overflow-hidden block"
              >
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
                <div className="absolute inset-0 flex items-center justify-center p-12 transition-all duration-700 ease-out group-hover:scale-110">
                  <img 
                    src={league.image} 
                    alt={league.name} 
                    className="max-h-full max-w-full object-contain opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" 
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-8 z-10 bg-gradient-to-t from-black via-black/90 to-transparent">
                  <div className="border-l-2 border-transparent group-hover:border-red-600 pl-0 group-hover:pl-4 transition-all duration-300">
                    <h3 className="text-3xl font-oswald font-bold uppercase italic text-white">
                      {league.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-3 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">
                      View Collection <ArrowRight size={14} className="-ml-2 opacity-0 group-hover:ml-0 group-hover:opacity-100 transition-all duration-300" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* --- LATEST DROPS (REAL DATA) --- */}
      <section className="py-24 px-6 max-w-[1800px] mx-auto w-full border-t border-border bg-surface/30">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <SectionHeader title="Latest Drops" subtitle="Fresh From The Tunnel" />
          <Link to="/products">
            <Button variant="outline" className="hidden md:flex items-center gap-2">
              View Full Catalog <TrendingUp size={16} />
            </Button>
          </Link>
        </div>

        {productsLoading ? (
          <div className="flex justify-center py-20"><Loader /></div>
        ) : productsError ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <AlertCircle className="mb-2" />
            <p>Error loading products.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {latestProducts.length > 0 ? (
              latestProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center border border-dashed border-white/20 text-gray-500 uppercase font-mono tracking-widest">
                No products currently available.
              </div>
            )}
          </div>
        )}
        
        <div className="mt-12 md:hidden">
          <Link to="/products" className="block">
            <Button variant="outline" className="w-full">View All Products</Button>
          </Link>
        </div>
      </section>

      {/* --- NEWSLETTER --- */}
      <section className="py-24 px-4 md:px-6">
        <div className="max-w-[1800px] mx-auto bg-white text-black relative overflow-hidden transform md:-skew-x-2 border border-border group shadow-2xl shadow-white/5">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gray-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-red-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none"></div>
          
          <div className="relative z-10 p-10 md:p-24 transform md:skew-x-2">
            <div className="flex flex-col lg:flex-row gap-12 lg:items-center justify-between">
              
              <div className="max-w-2xl">
                <span className="inline-block py-1 px-3 border border-black text-xs font-bold uppercase tracking-widest mb-6">
                  Members Only
                </span>
                <h2 className="text-5xl md:text-8xl font-oswald font-black uppercase italic tracking-tighter leading-[0.9] mb-6">
                  Join The <br/> Elite Club
                </h2>
                <p className="text-lg md:text-xl font-bold uppercase tracking-widest text-gray-800 max-w-lg">
                  Unlock early access to limited kit drops and get <span className="text-red-600">15% off</span> your first order.
                </p>
              </div>

              <div className="w-full max-w-md">
                {!subscribed ? (
                  <form onSubmit={handleSubscribe} className="flex flex-col gap-4">
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ENTER YOUR EMAIL" 
                      required
                      className="w-full bg-transparent border-b-2 border-black py-4 text-xl font-bold uppercase placeholder:text-gray-400 outline-none focus:border-red-600 transition-colors"
                    />
                    <button type="submit" className="bg-black text-white px-8 py-4 text-lg font-bold uppercase tracking-widest hover:bg-red-600 hover:scale-[1.02] transition-all duration-300">
                      Sign Up Now
                    </button>
                  </form>
                ) : (
                  <div className="bg-black text-white p-8 text-center animate-fade-in border border-black">
                    <h3 className="text-2xl font-oswald font-bold italic uppercase mb-2">Welcome to the Club</h3>
                    <p className="font-mono text-sm text-gray-300 uppercase">Check your inbox for your code.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;