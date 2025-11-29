import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import SectionHeader from '../components/ui/SectionHeader';
import Loader from '../components/ui/Loader';
import Button from '../components/ui/Button';
import { useLeagues } from '../hooks/useData';

const AllLeagues = () => {
  const { leagues, loading, error } = useLeagues();

  return (
    <div className="animate-fade-in pt-32 pb-24 px-6 max-w-[1800px] mx-auto min-h-screen w-full flex flex-col">
      
      {/* Header */}
      <div className="mb-16">
        <SectionHeader title="Competitions" subtitle="Browse Global Leagues" />
        <p className="text-gray-400 max-w-2xl mt-4 font-mono text-sm uppercase tracking-widest">
          Select a league to view all available kits, training wear, and accessories for the 24/25 season.
        </p>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex-grow flex items-center justify-center">
          <Loader />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-red-500 border border-red-900/30 bg-red-900/10 rounded-lg">
          <AlertCircle size={48} className="mb-4" />
          <h3 className="text-xl font-bold uppercase">Unable to load competitions</h3>
          <p className="font-mono text-sm mt-2">Please try refreshing the page.</p>
        </div>
      ) : leagues.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 border border-dashed border-white/20">
          <h3 className="text-2xl font-oswald text-gray-500 uppercase">No Leagues Found</h3>
          <Link to="/" className="mt-6">
            <Button variant="outline">Return Home</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {leagues.map((league) => (
            <Link 
              to={`/leagues/${league._id}`} 
              key={league._id}
              className="group relative h-[400px] bg-surface border border-border overflow-hidden block transition-all duration-300 hover:border-red-600/50"
            >
              {/* Background Hover Flash */}
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>

              {/* League Image */}
              <div className="absolute inset-0 flex items-center justify-center p-16 transition-all duration-700 ease-out group-hover:scale-110">
                <img 
                  src={league.image} 
                  alt={league.name} 
                  className="max-h-full max-w-full object-contain opacity-60 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" 
                />
              </div>
              
              {/* Content Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-8 z-10 bg-gradient-to-t from-black via-black/95 to-transparent">
                <div className="border-l-4 border-transparent group-hover:border-red-600 pl-0 group-hover:pl-4 transition-all duration-300">
                  <h3 className="text-4xl font-oswald font-bold uppercase italic text-white leading-none">
                    {league.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-4 text-xs font-bold uppercase tracking-[0.2em] text-gray-400 group-hover:text-white transition-colors">
                    Explore Collection <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AllLeagues;