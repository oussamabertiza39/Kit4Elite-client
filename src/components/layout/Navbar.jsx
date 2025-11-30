import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ChevronDown, ChevronRight, User, LogOut, Package } from 'lucide-react';
import KFLogo from '../ui/KFLogo';
import NavLoader from '../ui/NavLoader';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLeagues, useTeams } from '../../hooks/useData';

const Navbar = ({ onHomeClick, onTeamClick }) => {
  const { cartItems, setIsCartOpen } = useCart();
  const { user, logout } = useAuth();
  const { leagues } = useLeagues();
  const { teams } = useTeams();
  const navigate = useNavigate();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [hoveredLeagueId, setHoveredLeagueId] = useState(null);

  // Safe checks for arrays
  const safeLeagues = Array.isArray(leagues) ? leagues : [];
  const safeTeams = Array.isArray(teams) ? teams : [];

  // Automatically select the first league (International) when data loads
  useEffect(() => {
    if (safeLeagues.length > 0 && !hoveredLeagueId) {
      setHoveredLeagueId(safeLeagues[0]._id || safeLeagues[0].id);
    }
  }, [safeLeagues, hoveredLeagueId]);

  const handleLeagueHover = (id) => setHoveredLeagueId(id);

  // Filter teams based on hovered league
  const filteredTeams = safeTeams.filter(t => {
    // Handle both populated object or direct ID string
    const teamLeagueId = (t.league && t.league._id) ? t.league._id : t.league;
    return teamLeagueId === hoveredLeagueId;
  });

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  return (
    <nav 
      className="fixed w-full z-50 top-0 bg-black/95 border-b border-border transition-all" 
      onMouseLeave={() => { setIsMenuOpen(false); setIsUserMenuOpen(false); }}
    >
      <div className="w-full max-w-[1800px] mx-auto px-6 h-20 flex justify-between items-center relative z-50">
        <KFLogo onClick={onHomeClick} />
        
        <div className="flex gap-6 md:gap-8 items-center h-full">
          {/* --- LEAGUES MEGA MENU TRIGGER --- */}
          <div className="hidden md:flex items-center justify-center w-6"> 
             <NavLoader /> 
          </div>
          <div 
            className="h-full flex items-center"
            onMouseEnter={() => { setIsMenuOpen(true); setIsUserMenuOpen(false); }}
          >
            <button className={`text-xs font-bold uppercase tracking-widest flex items-center gap-1 transition-colors ${isMenuOpen ? 'text-white' : 'text-gray-400 hover:text-white'}`}>
              Shop By Competition <ChevronDown size={14} className={`transform transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* --- USER MENU --- */}
          <div className="relative h-full flex items-center">
            {user ? (
              <button 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
              >
                <User size={18} />
                <span className="hidden md:inline">{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <Link to="/login" className="text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors">
                Login
              </Link>
            )}

            {/* Dropdown */}
            {user && isUserMenuOpen && (
              <div className="absolute top-16 right-0 w-56 bg-surface border border-border shadow-xl animate-fade-in z-50">
                <div className="p-4 border-b border-border bg-white/5">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest">Signed in as</p>
                  <p className="font-bold italic text-sm truncate text-white">{user.email}</p>
                </div>
                {user.isAdmin && (
                   <Link to="/admin" className="flex items-center gap-3 px-4 py-3 hover:bg-white hover:text-black transition-colors text-xs font-bold uppercase tracking-wide text-gray-300">
                     Dashboard
                   </Link>
                )}
                <Link to="/orders" className="flex items-center gap-3 px-4 py-3 hover:bg-white hover:text-black transition-colors text-xs font-bold uppercase tracking-wide text-gray-300">
                  <Package size={14} /> My Orders
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-600 hover:text-white text-gray-400 transition-colors text-xs font-bold uppercase tracking-wide">
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            )}
          </div>

          {/* --- CART TRIGGER --- */}
          <button onClick={() => setIsCartOpen(true)} className="flex items-center gap-2 group px-2 py-2">
             <div className="relative">
               <ShoppingCart size={22} className="text-white group-hover:text-gray-300 transition" />
               {cartItems.length > 0 && (
                 <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full animate-pulse">
                   {cartItems.length}
                 </span>
               )}
             </div>
          </button>
        </div>
      </div>

      {/* --- MEGA MENU CONTENT --- */}
      <div 
        className={`absolute top-full left-0 w-full bg-surface border-b border-border transition-all duration-300 overflow-hidden shadow-2xl ${isMenuOpen ? 'max-h-[600px] opacity-100 visible' : 'max-h-0 opacity-0 invisible'}`}
      >
        <div className="w-full max-w-[1800px] mx-auto flex h-[450px]">
          
          {/* Left Column: League List */}
          <div className="w-1/4 border-r border-white/10 bg-black/95 py-8 overflow-y-auto custom-scrollbar">
            <p className="px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Select Competition</p>
            <ul>
              {safeLeagues.map((league) => (
                <li 
                  key={league._id || league.id}
                  onMouseEnter={() => handleLeagueHover(league._id || league.id)}
                  onClick={() => {
                    navigate(`/leagues/${league._id || league.id}`);
                    setIsMenuOpen(false);
                  }}
                  className={`px-8 py-4 cursor-pointer flex items-center justify-between group transition-all duration-200 
                    ${hoveredLeagueId === (league._id || league.id) ? 'bg-white text-black pl-10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                >
                  <span className="font-bold uppercase italic tracking-wider text-lg font-oswald">{league.name}</span>
                  <ChevronRight size={16} className={`transition-transform duration-300 ${hoveredLeagueId === (league._id || league.id) ? 'translate-x-1' : ''}`}/>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Teams Grid */}
          <div className="w-3/4 bg-surface p-10 overflow-y-auto relative">
             {/* Background Watermark */}
             <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <img 
                  src={safeLeagues.find(l => (l._id || l.id) === hoveredLeagueId)?.image} 
                  alt="League Watermark"
                  className="w-64 h-64 object-contain grayscale"
                />
             </div>

            <div className="relative z-10">
              <div className="flex justify-between items-end mb-8 border-b border-white/10 pb-4">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  Teams Available
                </p>
                <Link 
                  to={`/leagues/${hoveredLeagueId}`} 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-xs font-bold uppercase text-red-500 hover:text-white transition-colors"
                >
                  View Full Collection
                </Link>
              </div>
              
              <div className="grid grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredTeams.map((team) => (
                  <div 
                    key={team._id || team.id}
                    onClick={() => {
                      onTeamClick(team);
                      setIsMenuOpen(false);
                    }}
                    className="group bg-black border border-white/10 p-6 flex flex-col items-center gap-4 cursor-pointer hover:bg-white hover:border-white transition-all duration-300"
                  >
                    <div className="h-16 w-16 flex items-center justify-center">
                      <img 
                        src={team.image} 
                        alt={team.name} 
                        className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-300 transform group-hover:scale-110" 
                      />
                    </div>
                    <span className="text-[10px] font-bold uppercase text-center leading-tight tracking-wider text-gray-400 group-hover:text-black">
                      {team.name}
                    </span>
                  </div>
                ))}
                
                {filteredTeams.length === 0 && (
                   <div className="col-span-full flex flex-col items-center justify-center text-gray-500 text-sm font-mono border border-dashed border-white/10 p-12 h-48">
                     <span className="uppercase tracking-widest">Coming Soon</span>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;