import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Ghost } from 'lucide-react';
import Button from '../components/ui/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-center px-6 relative overflow-hidden">
      {/* Background Watermark */}
      <h1 className="text-[150px] md:text-[250px] font-oswald font-black italic leading-none text-white/5 select-none pointer-events-none">
        404
      </h1>
      
      {/* Foreground Content */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center w-full">
         <Ghost size={48} className="text-gray-500 mb-4" />
         <h2 className="text-3xl font-bold uppercase tracking-widest text-white mb-2">Page Not Found</h2>
         <p className="text-gray-500 text-xs uppercase tracking-widest mb-6">
           The page you are looking for has been moved or deleted.
         </p>
         
         <Button variant="outline" onClick={() => navigate('/')}>
           Back to Shop
         </Button>
      </div>
    </div>
  );
};

export default NotFound;