import React from 'react';

const Loader = () => {
  return (
    <div className="flex items-center justify-center w-full h-40">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-2 border-white/20"></div>
        <div className="absolute inset-0 border-2 border-white border-t-transparent animate-spin"></div>
      </div>
    </div>
  );
};

export default Loader;
