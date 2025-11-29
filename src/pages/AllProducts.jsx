import React, { useState, useEffect } from 'react';
import { Filter, X, ChevronDown, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/shared/ProductCard';
import Loader from '../components/ui/Loader';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const AllProducts = () => {
  // --- DATA STATE ---
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- FILTER STATE ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    league: 'all',
    team: 'all',
    type: 'all',
    sort: 'newest'
  });

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [prodRes, teamRes, leagueRes] = await Promise.all([
          api.get('/products'),
          api.get('/teams'),
          api.get('/leagues')
        ]);

        setProducts(prodRes.data);
        setTeams(teamRes.data);
        setLeagues(leagueRes.data);
      } catch (error) {
        console.error("Error loading shop:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  // --- FILTERING & SORTING ENGINE ---
  useEffect(() => {
    let result = [...products];

    // 1. Search Query
    if (searchQuery) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 2. Filter by League
    if (filters.league !== 'all') {
      result = result.filter(product => {
        const teamId = product.team?._id || product.team || product.teamId;
        const teamObj = teams.find(t => (t._id === teamId || t.id === teamId));
        const leagueId = teamObj?.league?._id || teamObj?.league;
        return leagueId === filters.league;
      });
    }

    // 3. Filter by Team
    if (filters.team !== 'all') {
      result = result.filter(product => {
        const teamId = product.team?._id || product.team || product.teamId;
        return teamId === filters.team;
      });
    }

    // 4. Filter by Type
    if (filters.type !== 'all') {
      result = result.filter(product => 
        product.type.toLowerCase() === filters.type.toLowerCase()
      );
    }

    // 5. Sort
    if (filters.sort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (filters.sort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
    setCurrentPage(1); // Reset to page 1 on filter change
  }, [filters, searchQuery, products, teams]);

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // --- HANDLERS ---
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const removeFilter = (key) => {
    setFilters(prev => ({ ...prev, [key]: 'all' }));
  };

  const clearAll = () => {
    setFilters({ league: 'all', team: 'all', type: 'all', sort: 'newest' });
    setSearchQuery('');
  };

  // --- HELPERS FOR UI ---
  const getLeagueName = (id) => leagues.find(l => (l._id === id || l.id === id))?.name || id;
  const getTeamName = (id) => teams.find(t => (t._id === id || t.id === id))?.name || id;

  if (loading) return <div className="min-h-screen pt-32"><Loader /></div>;

  return (
    <div className="animate-fade-in min-h-screen pt-28 pb-20 px-6 max-w-[1600px] mx-auto">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-end mb-8 border-b border-white/10 pb-6 gap-6">
        <div>
          <h1 className="text-5xl md:text-7xl font-oswald font-black uppercase italic tracking-tighter leading-none">
            Full <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-white">Inventory</span>
          </h1>
        </div>
        
        {/* Search Bar */}
        <div className="w-full lg:w-1/3 relative">
          <Input 
            placeholder="SEARCH PRODUCTS..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Search size={18} className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-500" />
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="sticky top-20 z-30 bg-[#050505]/95 backdrop-blur-md border-b border-white/10 py-4 mb-8">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
          
          {/* Filters Row */}
          <div className="flex flex-wrap gap-4 w-full lg:w-auto">
            
            {/* League Dropdown */}
            <div className="relative group">
              <select 
                value={filters.league}
                onChange={(e) => handleFilterChange('league', e.target.value)}
                className="appearance-none bg-surface border border-white/20 text-white text-xs font-bold uppercase tracking-widest py-3 pl-4 pr-10 hover:border-white transition-colors cursor-pointer outline-none min-w-[160px]"
              >
                <option value="all">Competition</option>
                {leagues.map(l => (
                  <option key={l._id || l.id} value={l._id || l.id}>{l.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>

            {/* Team Dropdown */}
            <div className="relative group">
              <select 
                value={filters.team}
                onChange={(e) => handleFilterChange('team', e.target.value)}
                className="appearance-none bg-surface border border-white/20 text-white text-xs font-bold uppercase tracking-widest py-3 pl-4 pr-10 hover:border-white transition-colors cursor-pointer outline-none min-w-[160px]"
              >
                <option value="all">Club</option>
                {teams
                  .filter(t => filters.league === 'all' || (t.league === filters.league || t.league?._id === filters.league))
                  .map(t => (
                    <option key={t._id || t.id} value={t._id || t.id}>{t.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>

            {/* Type Dropdown */}
            <div className="relative group">
              <select 
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="appearance-none bg-surface border border-white/20 text-white text-xs font-bold uppercase tracking-widest py-3 pl-4 pr-10 hover:border-white transition-colors cursor-pointer outline-none min-w-[120px]"
              >
                <option value="all">Kit Type</option>
                <option value="Home">Home</option>
                <option value="Away">Away</option>
                <option value="Third">Third</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>
          </div>

          {/* Sort & Count */}
          <div className="flex gap-4 items-center w-full lg:w-auto justify-between lg:justify-end">
             <span className="text-gray-500 font-mono text-xs uppercase hidden xl:block">
               Showing {filteredProducts.length} Results
             </span>
             
             <div className="relative group">
              <select 
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="appearance-none bg-surface border border-white/20 text-white text-xs font-bold uppercase tracking-widest py-3 pl-4 pr-10 hover:border-white transition-colors cursor-pointer outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
            </div>
          </div>
        </div>

        {/* ACTIVE FILTER CHIPS */}
        {(filters.league !== 'all' || filters.team !== 'all' || filters.type !== 'all' || searchQuery) && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5 animate-fade-in">
            <span className="text-xs font-bold uppercase text-gray-500 self-center mr-2">Active Filters:</span>
            
            {filters.league !== 'all' && (
              <button onClick={() => removeFilter('league')} className="bg-white text-black text-[10px] font-bold uppercase px-3 py-1 flex items-center gap-2 hover:bg-gray-200">
                {getLeagueName(filters.league)} <X size={12} />
              </button>
            )}
            {filters.team !== 'all' && (
              <button onClick={() => removeFilter('team')} className="bg-white text-black text-[10px] font-bold uppercase px-3 py-1 flex items-center gap-2 hover:bg-gray-200">
                {getTeamName(filters.team)} <X size={12} />
              </button>
            )}
            {filters.type !== 'all' && (
              <button onClick={() => removeFilter('type')} className="bg-white text-black text-[10px] font-bold uppercase px-3 py-1 flex items-center gap-2 hover:bg-gray-200">
                {filters.type} <X size={12} />
              </button>
            )}
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="bg-white text-black text-[10px] font-bold uppercase px-3 py-1 flex items-center gap-2 hover:bg-gray-200">
                "{searchQuery}" <X size={12} />
              </button>
            )}
            
            <button onClick={clearAll} className="text-[10px] font-bold uppercase px-3 py-1 text-red-500 hover:text-red-400 underline">
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* PRODUCT GRID */}
      {currentItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {currentItems.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>

          {/* PAGINATION CONTROLS */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 border-t border-white/10 pt-8">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-white/20 hover:bg-white hover:text-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              
              <span className="font-mono text-sm font-bold">
                PAGE {currentPage} / {totalPages}
              </span>

              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border border-white/20 hover:bg-white hover:text-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="py-32 text-center border border-dashed border-white/10 flex flex-col items-center justify-center">
          <Filter size={48} className="text-gray-700 mb-4" />
          <h3 className="text-xl font-bold uppercase text-gray-500">No Inventory Found</h3>
          <p className="text-xs text-gray-600 font-mono mt-2">Adjust your filters to see more results</p>
          <Button variant="outline" className="mt-6" onClick={clearAll}>Reset Filters</Button>
        </div>
      )}
    </div>
  );
};

export default AllProducts;