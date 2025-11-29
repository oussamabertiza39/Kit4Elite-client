import React from 'react';

const KFLogo = ({ onClick, className }) => (
  <div 
    onClick={onClick} 
    className={`flex items-center gap-4 select-none group cursor-pointer z-50 relative ${className}`}
  >
    {/* SVG Icon - Exact recreation of the KF Monogram */}
    <div className="w-12 h-12 relative flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
      <svg 
        viewBox="0 0 100 60" 
        fill="currentColor" 
        className="w-full h-full text-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* The 'K' vertical part and top arm */}
        <path d="M0 0H20V60H0V0Z" /> 
        <path d="M25 0H55L35 25H25V0Z" />
        
        {/* The 'K' bottom leg / 'F' bottom part */}
        <path d="M25 35H45L65 60H35L25 35Z" />
        
        {/* The 'F' Top bar extension */}
        <path d="M60 0H100L75 25H60L85 0Z" />
        
        {/* The 'F' middle bar */}
        <path d="M50 35H80L65 50H50V35Z" />
      </svg>
    </div>

    {/* Text Section */}
    <div className="leading-none uppercase flex flex-col justify-center">
      <h1 className="text-2xl font-black tracking-tighter text-white italic font-chakra transform -skew-x-6">
        KIT<span className="text-gray-400">4</span>ELITE
      </h1>
      <div className="flex items-center gap-2 mt-1">
        <div className="h-[2px] w-4 bg-white/50 group-hover:w-8 transition-all duration-500"></div>
        <span className="text-[9px] tracking-[0.4em] text-gray-400 font-bold group-hover:text-white transition-colors">
          PERFORMANCE
        </span>
      </div>
    </div>
  </div>
);

export default KFLogo;